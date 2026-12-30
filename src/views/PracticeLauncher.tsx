import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ChevronDown,
  ChevronUp,
  Heart,
  Shuffle,
  Volume2,
  Zap,
} from 'lucide-react';
import type { AppLevel, ConsonantClass, ThaiTone, ThaiWord } from '../types/app';
import { THAI_CONSONANTS, THAI_WORDS } from '../data/thaiData';
import { CLASS_META, TONE_META } from '../lib/thaiToneEngine';
import { speakThai } from '../lib/thaiAudio';
import { useApp } from '../context/AppContext';
import { Badge, Button, SegmentedControl, springs } from '../ui';

type FeedFilter = 'all' | AppLevel;

interface DrillItem {
  id: string;
  kind: 'vocab' | 'tone' | 'class';
  prompt: string;
  thai: string;
  audioText: string;
  hint?: string;
  tone: ThaiTone;
  options: { value: string; label: string }[];
  correctValue: string;
  note: string;
}

function shuffle<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function buildDrillDeck(words: ThaiWord[], count: number): DrillItem[] {
  const pool = words.length >= 4 ? words : THAI_WORDS;
  const consonants = THAI_CONSONANTS.filter((c) => c.common);
  const deck: DrillItem[] = [];

  for (let i = 0; i < count; i++) {
    const pick = i % 4 === 0 ? 'tone' : i % 5 === 0 ? 'class' : 'vocab';

    if (pick === 'class') {
      const t = consonants[Math.floor(Math.random() * consonants.length)];
      deck.push({
        id: `c-${i}-${t.char}`,
        kind: 'class',
        prompt: 'Consonant class',
        thai: t.char,
        audioText: t.nameThai,
        hint: t.namePhonetic,
        tone: t.cls === 'high' ? 'rising' : t.cls === 'mid' ? 'low' : 'falling',
        options: (['high', 'mid', 'low'] as ConsonantClass[]).map((cls) => ({
          value: cls,
          label: CLASS_META[cls].label,
        })),
        correctValue: t.cls,
        note: `${t.nameThai} · ${CLASS_META[t.cls].label}`,
      });
    } else if (pick === 'tone') {
      const t = pool[Math.floor(Math.random() * pool.length)];
      deck.push({
        id: `t-${i}-${t.thai}`,
        kind: 'tone',
        prompt: 'Tone',
        thai: t.thai,
        audioText: t.thai,
        hint: t.phonetic,
        tone: t.tone,
        options: (['mid', 'low', 'falling', 'high', 'rising'] as ThaiTone[]).map((tone) => ({
          value: tone,
          label: `${TONE_META[tone].arrow} ${TONE_META[tone].label}`,
        })),
        correctValue: t.tone,
        note: `${t.thai} · ${TONE_META[t.tone].label}`,
      });
    } else {
      const t = pool[Math.floor(Math.random() * pool.length)];
      const distractors = shuffle(
        THAI_WORDS.filter((w) => w.thai !== t.thai && w.english !== t.english)
      ).slice(0, 3);
      deck.push({
        id: `v-${i}-${t.thai}`,
        kind: 'vocab',
        prompt: 'Meaning',
        thai: t.thai,
        audioText: t.thai,
        hint: t.phonetic,
        tone: t.tone,
        options: shuffle([t, ...distractors]).map((w) => ({
          value: w.thai,
          label: w.english,
        })),
        correctValue: t.thai,
        note: `${t.thai} — ${t.english}`,
      });
    }
  }
  return deck;
}

export const PracticeLauncher: React.FC = () => {
  const { state, isWordSaved, saveWordFromDict, logSession } = useApp();
  const [filter, setFilter] = useState<FeedFilter>('all');
  const [seed, setSeed] = useState(0);
  const [cardIdx, setCardIdx] = useState(0);
  const [direction, setDirection] = useState(1);
  const [expanded, setExpanded] = useState(false);

  // Instant Quiz state
  const [mode, setMode] = useState<'feed' | 'quiz'>('feed');
  const [deck, setDeck] = useState<DrillItem[]>([]);
  const [quizIdx, setQuizIdx] = useState(0);
  const [selected, setSelected] = useState<string | null>(null);
  const [correctCount, setCorrectCount] = useState(0);
  const [startedAt, setStartedAt] = useState(0);
  const [finished, setFinished] = useState(false);

  const feedWords = useMemo(() => {
    const base = filter === 'all' ? THAI_WORDS : THAI_WORDS.filter((w) => w.level === filter);
    return shuffle(base);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filter, seed]);

  const currentWord = feedWords[cardIdx % Math.max(1, feedWords.length)];

  const stepCard = useCallback(
    (delta: number) => {
      if (feedWords.length === 0) return;
      setDirection(delta);
      setExpanded(false);
      setCardIdx((prev) => (prev + delta + feedWords.length) % feedWords.length);
    },
    [feedWords.length]
  );

  // Keyboard navigation in Feed mode (↑ / ↓ / Space)
  useEffect(() => {
    if (mode !== 'feed') return;
    const onKey = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (e.key === 'ArrowDown' || e.key === 'j') {
        e.preventDefault();
        stepCard(1);
      } else if (e.key === 'ArrowUp' || e.key === 'k') {
        e.preventDefault();
        stepCard(-1);
      } else if (e.key === ' ' && currentWord) {
        e.preventDefault();
        speakThai(currentWord.thai, state.scaffolding.audioRate);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [mode, stepCard, currentWord, state.scaffolding.audioRate]);

  const startQuiz = () => {
    const nextDeck = buildDrillDeck(feedWords, 8);
    setDeck(nextDeck);
    setQuizIdx(0);
    setSelected(null);
    setCorrectCount(0);
    setStartedAt(Date.now());
    setFinished(false);
    setMode('quiz');
    if (nextDeck[0]) speakThai(nextDeck[0].audioText, state.scaffolding.audioRate);
  };

  const handleAnswer = (value: string) => {
    if (selected !== null) return;
    setSelected(value);
    if (value === deck[quizIdx].correctValue) setCorrectCount((c) => c + 1);
  };

  const handleNextQuiz = () => {
    if (quizIdx + 1 >= deck.length) {
      logSession({
        energyMode: '3m',
        level: filter === 'all' ? state.currentLevel : filter,
        correctCount,
        totalCount: deck.length,
        durationSeconds: Math.max(5, Math.round((Date.now() - startedAt) / 1000)),
      });
      setFinished(true);
      return;
    }
    const nextIdx = quizIdx + 1;
    setQuizIdx(nextIdx);
    setSelected(null);
    speakThai(deck[nextIdx].audioText, state.scaffolding.audioRate);
  };

  // --- QUIZ MODE ---
  if (mode === 'quiz') {
    if (finished) {
      return (
        <div className="mx-auto max-w-sm pt-10 text-center space-y-6">
          <div className="ds-card px-8 py-12 space-y-2">
            <div className="text-[52px] font-bold tracking-tight tabular-nums leading-none">
              {correctCount}/{deck.length}
            </div>
            <p className="text-[14px] text-[var(--text-secondary)]">Nice round</p>
          </div>
          <div className="flex gap-2.5">
            <Button variant="primary" size="lg" className="flex-1" onClick={startQuiz}>
              Again
            </Button>
            <Button variant="secondary" size="lg" className="flex-1" onClick={() => setMode('feed')}>
              Back to Feed
            </Button>
          </div>
        </div>
      );
    }

    const item = deck[quizIdx];
    const pct = ((quizIdx + (selected ? 1 : 0)) / deck.length) * 100;
    const toneMeta = TONE_META[item.tone];
    const isCorrect = selected === item.correctValue;

    return (
      <div className="mx-auto max-w-md space-y-5">
        <div className="flex items-center gap-3">
          <Button variant="ghost" size="sm" onClick={() => setMode('feed')} className="!px-2">
            Feed
          </Button>
          <div className="h-[3px] flex-1 overflow-hidden rounded-full bg-[var(--surface-secondary)]">
            <motion.div
              animate={{ width: `${pct}%` }}
              transition={springs.gentle}
              className="h-full rounded-full bg-[var(--accent)]"
            />
          </div>
          <span className="text-[12px] tabular-nums text-[var(--text-secondary)]">
            {quizIdx + 1}/{deck.length}
          </span>
        </div>

        <motion.div
          key={item.id}
          initial={{ opacity: 0, y: 12, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={springs.gentle}
          className="ds-card px-6 py-12 text-center space-y-4"
        >
          <div className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--text-tertiary)]">
            {item.prompt}
          </div>
          <div className="flex items-center justify-center gap-3">
            <span
              className={`font-thai text-[64px] font-semibold leading-none ${
                state.scaffolding.showToneColors && item.kind !== 'tone'
                  ? toneMeta.colorClass
                  : ''
              }`}
            >
              {item.thai}
            </span>
            <Button
              variant="icon"
              onClick={() => speakThai(item.audioText, state.scaffolding.audioRate)}
              aria-label="Listen"
            >
              <Volume2 className="h-5 w-5" />
            </Button>
          </div>
          {state.scaffolding.showPhonetics && item.hint && (
            <p className="text-[14px] text-[var(--text-secondary)]">{item.hint}</p>
          )}
        </motion.div>

        <div className="grid grid-cols-2 gap-2.5">
          {item.options.map((opt) => {
            const chosen = selected === opt.value;
            const right = opt.value === item.correctValue;
            let cls = 'ds-card hover:bg-[var(--surface-hover)] text-[var(--text)]';
            if (selected !== null) {
              if (right) cls = 'bg-[var(--accent)] text-[var(--accent-text)]';
              else if (chosen) cls = 'bg-red-500/15 text-red-500';
              else cls = 'ds-card opacity-40 text-[var(--text-secondary)]';
            }
            return (
              <motion.button
                key={opt.value}
                type="button"
                whileTap={selected === null ? { scale: 0.96 } : undefined}
                transition={springs.press}
                disabled={selected !== null}
                onClick={() => handleAnswer(opt.value)}
                className={`rounded-[16px] px-4 py-4 text-[15px] font-semibold cursor-pointer transition ${cls}`}
              >
                {opt.label}
              </motion.button>
            );
          })}
        </div>

        {selected !== null && (
          <motion.div
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={springs.snappy}
            className="flex items-center justify-between gap-3 pt-1"
          >
            <span className="text-[13px] text-[var(--text-secondary)]">
              {isCorrect ? item.note : `Answer: ${item.note}`}
            </span>
            <Button variant="primary" onClick={handleNextQuiz}>
              {quizIdx + 1 >= deck.length ? 'Finish' : 'Next'}
            </Button>
          </motion.div>
        )}
      </div>
    );
  }

  // --- WURRD-STYLE VERTICAL WORD FEED ---
  const toneMeta = currentWord ? TONE_META[currentWord.tone] : TONE_META.mid;
  const saved = currentWord ? isWordSaved(currentWord.thai) : false;

  return (
    <div className="mx-auto flex max-w-md flex-col gap-5">
      {/* Minimal Filter + Instant Quiz */}
      <div className="flex items-center justify-between gap-2">
        <div className="overflow-x-auto no-scrollbar">
          <SegmentedControl
            size="sm"
            glass
            value={filter}
            onChange={(v) => {
              setFilter(v);
              setCardIdx(0);
              setExpanded(false);
            }}
            options={[
              { value: 'all', label: 'All' },
              { value: 'script', label: 'Script' },
              { value: 'core', label: 'Core' },
              { value: 'reading', label: 'Reading' },
              { value: 'fluency', label: 'Fluency' },
            ]}
          />
        </div>
        <Button variant="primary" size="sm" onClick={startQuiz} className="!rounded-full shrink-0">
          <Zap className="h-3.5 w-3.5" />
          Quiz
        </Button>
      </div>

      {/* Center Stage Word Card (gesture/drag + scroll arrows) */}
      {currentWord && (
        <div className="relative">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={`${currentWord.thai}-${seed}-${cardIdx}`}
              initial={{ opacity: 0, y: direction * 36, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -direction * 30, scale: 0.97 }}
              transition={springs.gentle}
              drag="y"
              dragConstraints={{ top: 0, bottom: 0 }}
              dragElastic={0.22}
              onDragEnd={(_e, info) => {
                if (info.offset.y < -60) stepCard(1);
                else if (info.offset.y > 60) stepCard(-1);
              }}
              className="ds-card flex min-h-[380px] sm:min-h-[430px] flex-col justify-between p-7 sm:p-9 select-none cursor-grab active:cursor-grabbing"
            >
              {/* Top meta row */}
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--text-tertiary)]">
                  {currentWord.category}
                </span>
                {state.scaffolding.showToneMarkers && (
                  <Badge variant="neutral">
                    <span className={toneMeta.colorClass}>{toneMeta.arrow}</span>
                    <span>{toneMeta.label}</span>
                  </Badge>
                )}
              </div>

              {/* Bold editorial Thai word */}
              <div className="my-auto py-6 text-center space-y-3">
                <div
                  className={`font-thai text-[68px] sm:text-[82px] font-bold tracking-tight leading-none ${
                    state.scaffolding.showToneColors ? toneMeta.colorClass : ''
                  }`}
                >
                  {currentWord.thai}
                </div>

                {(state.scaffolding.showPhonetics || state.scaffolding.showIpa) && (
                  <div className="flex items-center justify-center gap-2 text-[15px] text-[var(--text-secondary)]">
                    {state.scaffolding.showPhonetics && <span>{currentWord.phonetic}</span>}
                    {state.scaffolding.showIpa && (
                      <span className="font-mono text-[13px] opacity-75">/{currentWord.ipa}/</span>
                    )}
                  </div>
                )}

                {state.scaffolding.showGloss && (
                  <p className="pt-2 text-[22px] font-semibold tracking-tight text-[var(--text)]">
                    {currentWord.english}
                  </p>
                )}

                {/* Expandable context/note */}
                <AnimatePresence>
                  {expanded && (currentWord.exampleThai || currentWord.note) && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      className="overflow-hidden pt-3"
                    >
                      <div className="rounded-[14px] bg-[var(--surface-secondary)] px-4 py-3 text-center space-y-1">
                        {currentWord.exampleThai && (
                          <>
                            <div className="font-thai text-[18px] font-medium">
                              {currentWord.exampleThai}
                            </div>
                            <div className="text-[12px] text-[var(--text-secondary)]">
                              {currentWord.exampleEn}
                            </div>
                          </>
                        )}
                        {currentWord.note && (
                          <div className="text-[12px] text-[var(--text-secondary)]">
                            {currentWord.note}
                          </div>
                        )}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* Bottom action rail */}
              <div className="flex items-center justify-between pt-2">
                <span className="text-[12px] tabular-nums text-[var(--text-tertiary)]">
                  {(cardIdx % feedWords.length) + 1} / {feedWords.length}
                </span>

                <div className="flex items-center gap-1.5">
                  {(currentWord.exampleThai || currentWord.note) && (
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() => setExpanded((e) => !e)}
                      className="!rounded-full"
                    >
                      {expanded ? 'Hide' : 'Context'}
                    </Button>
                  )}
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => speakThai(currentWord.thai, state.scaffolding.audioRate)}
                    className="!rounded-full !p-2.5"
                    aria-label="Listen"
                  >
                    <Volume2 className="h-4 w-4" />
                  </Button>
                  <Button
                    variant={saved ? 'primary' : 'secondary'}
                    size="sm"
                    onClick={() => saveWordFromDict(currentWord)}
                    className="!rounded-full !p-2.5"
                    aria-label="Save word"
                  >
                    <Heart className={`h-4 w-4 ${saved ? 'fill-current' : ''}`} />
                  </Button>
                </div>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
      )}

      {/* Subtle swipe/step controls */}
      <div className="flex items-center justify-center gap-2">
        <Button
          variant="glass"
          size="sm"
          onClick={() => stepCard(-1)}
          className="!rounded-full !p-2.5"
          aria-label="Previous word"
        >
          <ChevronUp className="h-4 w-4" />
        </Button>
        <Button
          variant="glass"
          size="sm"
          onClick={() => {
            setSeed((s) => s + 1);
            setCardIdx(0);
            setExpanded(false);
          }}
          className="!rounded-full px-4"
        >
          <Shuffle className="h-3.5 w-3.5" />
          Shuffle
        </Button>
        <Button
          variant="glass"
          size="sm"
          onClick={() => stepCard(1)}
          className="!rounded-full !p-2.5"
          aria-label="Next word"
        >
          <ChevronDown className="h-4 w-4" />
        </Button>
      </div>
    </div>
  );
};
