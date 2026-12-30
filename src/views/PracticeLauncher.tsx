import React, { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { Volume2 } from 'lucide-react';
import type { AppLevel, ConsonantClass, EnergyMode, ThaiTone } from '../types/app';
import { THAI_CONSONANTS, THAI_WORDS } from '../data/thaiData';
import { CLASS_META, TONE_META } from '../lib/thaiToneEngine';
import { speakThai } from '../lib/thaiAudio';
import { useApp } from '../context/AppContext';
import { Button, ListGroup, ListRow, SegmentedControl, springs } from '../ui';

const LEVELS: { value: AppLevel; label: string }[] = [
  { value: 'script', label: 'Script' },
  { value: 'core', label: 'Core' },
  { value: 'reading', label: 'Reading' },
  { value: 'fluency', label: 'Fluency' },
];

const SESSIONS: { id: EnergyMode; label: string; count: number; meta: string }[] = [
  { id: '1m', label: 'Quick', count: 5, meta: '5 items · 1 min' },
  { id: '3m', label: 'Standard', count: 10, meta: '10 items · 3 min' },
  { id: 'deep', label: 'Deep', count: 18, meta: '18 items · 6 min' },
];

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

function buildDrillDeck(level: AppLevel, count: number): DrillItem[] {
  const order: AppLevel[] = ['script', 'core', 'reading', 'fluency'];
  const maxIdx = order.indexOf(level);
  const words = THAI_WORDS.filter((w) => order.indexOf(w.level) <= maxIdx);
  const consonants = THAI_CONSONANTS.filter((c) => c.common);
  const deck: DrillItem[] = [];

  for (let i = 0; i < count; i++) {
    const pick =
      level === 'script'
        ? i % 3 === 0
          ? 'class'
          : i % 3 === 1
          ? 'tone'
          : 'vocab'
        : i % 4 === 0
        ? 'tone'
        : i % 5 === 0
        ? 'class'
        : 'vocab';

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
        note: `${t.nameThai} — ${CLASS_META[t.cls].label}`,
      });
    } else if (pick === 'tone') {
      const t = words[Math.floor(Math.random() * words.length)];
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
      const t = words[Math.floor(Math.random() * words.length)];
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
  const { state, setLevel, logSession } = useApp();
  const [activeMode, setActiveMode] = useState<EnergyMode | null>(null);
  const [deck, setDeck] = useState<DrillItem[]>([]);
  const [index, setIndex] = useState(0);
  const [selected, setSelected] = useState<string | null>(null);
  const [correctCount, setCorrectCount] = useState(0);
  const [startedAt, setStartedAt] = useState(0);
  const [finished, setFinished] = useState(false);

  const todayCount = useMemo(() => {
    const today = new Date().toDateString();
    return state.sessions.filter((s) => new Date(s.completedAt).toDateString() === today).length;
  }, [state.sessions]);

  const startSession = (mode: EnergyMode) => {
    const cfg = SESSIONS.find((s) => s.id === mode)!;
    const nextDeck = buildDrillDeck(state.currentLevel, cfg.count);
    setActiveMode(mode);
    setDeck(nextDeck);
    setIndex(0);
    setSelected(null);
    setCorrectCount(0);
    setStartedAt(Date.now());
    setFinished(false);
    if (nextDeck[0]) speakThai(nextDeck[0].audioText, state.scaffolding.audioRate);
  };

  const handleAnswer = (value: string) => {
    if (selected !== null) return;
    setSelected(value);
    if (value === deck[index].correctValue) setCorrectCount((c) => c + 1);
  };

  const handleNext = () => {
    if (index + 1 >= deck.length) {
      logSession({
        energyMode: activeMode!,
        level: state.currentLevel,
        correctCount,
        totalCount: deck.length,
        durationSeconds: Math.max(5, Math.round((Date.now() - startedAt) / 1000)),
      });
      setFinished(true);
      return;
    }
    const nextIdx = index + 1;
    setIndex(nextIdx);
    setSelected(null);
    speakThai(deck[nextIdx].audioText, state.scaffolding.audioRate);
  };

  const exit = () => {
    setActiveMode(null);
    setFinished(false);
    setDeck([]);
  };

  if (activeMode && !finished && deck[index]) {
    const item = deck[index];
    const pct = ((index + (selected ? 1 : 0)) / deck.length) * 100;
    const toneMeta = TONE_META[item.tone];
    const isCorrect = selected === item.correctValue;

    return (
      <div className="mx-auto max-w-lg space-y-5">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="sm" onClick={exit} className="!px-2">
            Done
          </Button>
          <div className="h-[4px] flex-1 overflow-hidden rounded-full bg-[var(--surface-secondary)]">
            <motion.div
              animate={{ width: `${pct}%` }}
              transition={springs.gentle}
              className="h-full rounded-full bg-[var(--accent)]"
            />
          </div>
          <span className="text-[13px] tabular-nums text-[var(--text-secondary)]">
            {index + 1}/{deck.length}
          </span>
        </div>

        <motion.div
          key={item.id}
          initial={{ opacity: 0, y: 10, scale: 0.985 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={springs.gentle}
          className="ds-card px-6 py-10 text-center space-y-4"
        >
          <div className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[var(--text-secondary)]">
            {item.prompt}
          </div>
          <div className="flex items-center justify-center gap-3">
            <span
              className={`font-thai text-6xl font-semibold ${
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

        <ListGroup>
          {item.options.map((opt) => {
            const chosen = selected === opt.value;
            const right = opt.value === item.correctValue;
            let textClass = 'text-[var(--text)]';
            if (selected !== null) {
              if (right) textClass = 'text-[var(--accent)] font-semibold';
              else if (chosen) textClass = 'text-red-500 font-semibold';
              else textClass = 'text-[var(--text-tertiary)]';
            }
            return (
              <ListRow
                key={opt.value}
                onClick={selected === null ? () => handleAnswer(opt.value) : undefined}
                title={<span className={textClass}>{opt.label}</span>}
                trailing={
                  selected !== null && right ? (
                    <span className="text-[13px] font-semibold text-[var(--accent)]">✓</span>
                  ) : selected !== null && chosen ? (
                    <span className="text-[13px] font-semibold text-red-500">✕</span>
                  ) : null
                }
              />
            );
          })}
        </ListGroup>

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
            <Button variant="primary" onClick={handleNext}>
              {index + 1 >= deck.length ? 'Finish' : 'Next'}
            </Button>
          </motion.div>
        )}
      </div>
    );
  }

  if (activeMode && finished) {
    return (
      <div className="mx-auto max-w-sm ds-card p-8 text-center space-y-6">
        <div className="space-y-1">
          <div className="text-[44px] font-semibold tabular-nums tracking-tight">
            {correctCount}/{deck.length}
          </div>
          <p className="text-[14px] text-[var(--text-secondary)]">Session complete</p>
        </div>
        <div className="flex flex-col gap-2.5">
          <Button variant="primary" size="lg" className="w-full" onClick={() => startSession(activeMode)}>
            Again
          </Button>
          <Button variant="secondary" size="lg" className="w-full" onClick={exit}>
            Done
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-lg space-y-8">
      <div className="flex items-baseline justify-between">
        <h1 className="text-[32px] font-bold tracking-tight">Practice</h1>
        {todayCount > 0 && (
          <span className="text-[13px] text-[var(--text-secondary)] tabular-nums">
            {todayCount} today
          </span>
        )}
      </div>

      <ListGroup title="Session">
        {SESSIONS.map((s) => (
          <ListRow
            key={s.id}
            title={s.label}
            subtitle={s.meta}
            chevron
            onClick={() => startSession(s.id)}
          />
        ))}
      </ListGroup>

      <section className="space-y-2">
        <h2 className="px-3.5 text-[11px] font-semibold uppercase tracking-[0.06em] text-[var(--text-secondary)]">
          Level
        </h2>
        <SegmentedControl
          fullWidth
          glass
          value={state.currentLevel}
          onChange={setLevel}
          options={LEVELS}
        />
      </section>
    </div>
  );
};
