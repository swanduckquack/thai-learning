import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowLeft,
  ChevronDown,
  ChevronUp,
  Heart,
  Info,
  RotateCcw,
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
  thai: string;
  audioText: string;
  hint?: string;
  tone: ThaiTone;
  options: { value: string; label: string }[];
  correctValue: string;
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
        thai: t.char,
        audioText: t.nameThai,
        hint: t.namePhonetic,
        tone: t.cls === 'high' ? 'rising' : t.cls === 'mid' ? 'low' : 'falling',
        options: (['high', 'mid', 'low'] as ConsonantClass[]).map((cls) => ({
          value: cls,
          label: CLASS_META[cls].label,
        })),
        correctValue: t.cls,
      });
    } else if (pick === 'tone') {
      const t = pool[Math.floor(Math.random() * pool.length)];
      deck.push({
        id: `t-${i}-${t.thai}`,
        kind: 'tone',
        thai: t.thai,
        audioText: t.thai,
        hint: t.phonetic,
        tone: t.tone,
        options: (['mid', 'low', 'falling', 'high', 'rising'] as ThaiTone[]).map((tone) => ({
          value: tone,
          label: TONE_META[tone].arrow,
        })),
        correctValue: t.tone,
      });
    } else {
      const t = pool[Math.floor(Math.random() * pool.length)];
      const distractors = shuffle(
        THAI_WORDS.filter((w) => w.thai !== t.thai && w.english !== t.english)
      ).slice(0, 3);
      deck.push({
        id: `v-${i}-${t.thai}`,
        kind: 'vocab',
        thai: t.thai,
        audioText: t.thai,
        hint: t.phonetic,
        tone: t.tone,
        options: shuffle([t, ...distractors]).map((w) => ({
          value: w.thai,
          label: w.english,
        })),
        correctValue: t.thai,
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

  if (mode === 'quiz') {
    if (finished) {
      return (
        <div className="mx-auto max-w-sm pt-12 text-center space-y-6">
          <div className="ds-card px-8 py-14">
            <div className="text-[56px] font-bold tracking-tight tabular-nums leading-none">
              {correctCount}/{deck.length}
            </div>
          </div>
          <div className="flex justify-center gap-3">
            <Button variant="primary" size="lg" onClick={startQuiz} className="!rounded-full px-6">
              <RotateCcw className="h-4 w-4" />
            </Button>
            <Button variant="secondary" size="lg" onClick={() => setMode('feed')} className="!rounded-full px-6">
              <ArrowLeft className="h-4 w-4" />
            </Button>
          </div>
        </div>
      );
    }

    const item = deck[quizIdx];
    const pct = ((quizIdx + (selected ? 1 : 0)) / deck.length) * 100;
    const toneMeta = TONE_META[item.tone];

    return (
      <div className="mx-auto max-w-md space-y-5">
        <div className="flex items-center gap-3">
          <Button variant="icon" onClick={() => setMode('feed')} aria-label="Back">
            <ArrowLeft className="h-4 w-4" />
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
          className="ds-card px-6 py-12 text-center space-y-3"
        >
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
              aria-label="Audio"
            >
              <Volume2 className="h-5 w-5" />
            </Button>
          </div>
          {state.scaffolding.showPhonetics && item.hint && (
            <p className="text-[14px] text-[var(--text-secondary)]">{item.hint}</p>
          )}
        </motion.div>

        <div className={`grid gap-2.5 ${item.kind === 'tone' ? 'grid-cols-5' : item.kind === 'class' ? 'grid-cols-3' : 'grid-cols-2'}`}>
          {item.options.map((opt) => {
            const chosen = selected === opt.value;
            const right = opt.value === item.correctValue;
            let cls = 'ds-card hover:bg-[var(--surface-hover)] text-[var(--text)]';
            if (selected !== null) {
              if (right) cls = 'bg-[var(--accent)] text-[var(--accent-text)]';
              else if (chosen) cls = 'bg-red-500/15 text-red-500';
              else cls = 'ds-card opacity-35 text-[var(--text-secondary)]';
            }
            return (
              <motion.button
                key={opt.value}
                type="button"
                whileTap={selected === null ? { scale: 0.96 } : undefined}
                transition={springs.press}
                disabled={selected !== null}
                onClick={() => handleAnswer(opt.value)}
                className={`rounded-[16px] px-3 py-4 text-[15px] font-semibold cursor-pointer transition ${cls}`}
              >
                {opt.label}
              </motion.button>
            );
          })}
        </div>

        {selected !== null && (
          <div className="flex justify-end pt-1">
            <Button variant="primary" onClick={handleNextQuiz} className="!rounded-full px-6">
              →
            </Button>
          </div>
        )}
      </div>
    );
  }

  const toneMeta = currentWord ? TONE_META[currentWord.tone] : TONE_META.mid;
  const saved = currentWord ? isWordSaved(currentWord.thai) : false;

  return (
    <div className="mx-auto flex max-w-md flex-col gap-5">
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
              { value: 'script', label: '1' },
              { value: 'core', label: '2' },
              { value: 'reading', label: '3' },
              { value: 'fluency', label: '4' },
            ]}
          />
        </div>
        <Button
          variant="primary"
          size="sm"
          onClick={startQuiz}
          className="!rounded-full h-9 w-9 !p-0 shrink-0"
          aria-label="Quiz"
        >
          <Zap className="h-4 w-4" />
        </Button>
      </div>

      {currentWord && (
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
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-medium text-[var(--text-tertiary)] tabular-nums">
                {(cardIdx % feedWords.length) + 1}/{feedWords.length}
              </span>
              {state.scaffolding.showToneMarkers && (
                <Badge variant="neutral">
                  <span className={toneMeta.colorClass}>{toneMeta.arrow}</span>
                </Badge>
              )}
            </div>

            <div className="my-auto py-6 text-center space-y-3">
              <div
                className={`font-thai text-[72px] sm:text-[86px] font-bold tracking-tight leading-none ${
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

            <div className="flex items-center justify-center gap-2">
              <Button
                variant="secondary"
                size="sm"
                onClick={() => speakThai(currentWord.thai, state.scaffolding.audioRate)}
                className="!rounded-full h-10 w-10 !p-0"
                aria-label="Audio"
              >
                <Volume2 className="h-4 w-4" />
              </Button>
              <Button
                variant={saved ? 'primary' : 'secondary'}
                size="sm"
                onClick={() => saveWordFromDict(currentWord)}
                className="!rounded-full h-10 w-10 !p-0"
                aria-label="Save"
              >
                <Heart className={`h-4 w-4 ${saved ? 'fill-current' : ''}`} />
              </Button>
              {(currentWord.exampleThai || currentWord.note) && (
                <Button
                  variant={expanded ? 'primary' : 'secondary'}
                  size="sm"
                  onClick={() => setExpanded((e) => !e)}
                  className="!rounded-full h-10 w-10 !p-0"
                  aria-label="Info"
                >
                  <Info className="h-4 w-4" />
                </Button>
              )}
            </div>
          </motion.div>
        </AnimatePresence>
      )}

      <div className="flex items-center justify-center gap-2">
        <Button
          variant="glass"
          size="sm"
          onClick={() => stepCard(-1)}
          className="!rounded-full h-9 w-9 !p-0"
          aria-label="Previous"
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
          className="!rounded-full h-9 w-9 !p-0"
          aria-label="Shuffle"
        >
          <Shuffle className="h-3.5 w-3.5" />
        </Button>
        <Button
          variant="glass"
          size="sm"
          onClick={() => stepCard(1)}
          className="!rounded-full h-9 w-9 !p-0"
          aria-label="Next"
        >
          <ChevronDown className="h-4 w-4" />
        </Button>
      </div>
    </div>
  );
};
