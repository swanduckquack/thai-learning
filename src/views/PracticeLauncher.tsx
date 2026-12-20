import React, { useMemo, useState } from 'react';
import { ChevronRight, Volume2 } from 'lucide-react';
import type { AppLevel, ConsonantClass, EnergyMode, ThaiTone } from '../types/app';
import { THAI_CONSONANTS, THAI_WORDS } from '../data/thaiData';
import { CLASS_META, TONE_META } from '../lib/thaiToneEngine';
import { speakThai } from '../lib/thaiAudio';
import { useApp } from '../context/AppContext';

const LEVELS: { id: AppLevel; label: string }[] = [
  { id: 'script', label: 'Script' },
  { id: 'core', label: 'Core' },
  { id: 'reading', label: 'Reading' },
  { id: 'fluency', label: 'Fluency' },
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

  // Active drill
  if (activeMode && !finished && deck[index]) {
    const item = deck[index];
    const pct = Math.round(((index + (selected ? 1 : 0)) / deck.length) * 100);
    const toneMeta = TONE_META[item.tone];
    const isCorrect = selected === item.correctValue;

    return (
      <div className="ios-enter mx-auto max-w-lg space-y-5">
        <div className="flex items-center gap-4">
          <button
            type="button"
            onClick={exit}
            className="text-[15px] font-medium text-[var(--accent)] transition active:opacity-60"
          >
            Done
          </button>
          <div className="h-[3px] flex-1 overflow-hidden rounded-full bg-[var(--surface-secondary)]">
            <div
              className="h-full rounded-full bg-[var(--accent)] transition-all duration-300 ease-out"
              style={{ width: `${pct}%` }}
            />
          </div>
          <span className="text-[13px] tabular-nums text-[var(--text-secondary)]">
            {index + 1}/{deck.length}
          </span>
        </div>

        <div className="ios-card px-6 py-10 text-center space-y-5">
          <div className="text-[12px] font-medium uppercase tracking-wider text-[var(--text-secondary)]">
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
            <button
              type="button"
              onClick={() => speakThai(item.audioText, state.scaffolding.audioRate)}
              className="btn-icon p-2.5"
              aria-label="Listen"
            >
              <Volume2 className="h-5 w-5" />
            </button>
          </div>

          {state.scaffolding.showPhonetics && item.hint && (
            <p className="text-[14px] text-[var(--text-secondary)]">{item.hint}</p>
          )}
        </div>

        <div className="ios-group divide-y ios-divider">
          {item.options.map((opt) => {
            const chosen = selected === opt.value;
            const right = opt.value === item.correctValue;
            let textClass = 'text-[var(--text)]';
            if (selected !== null) {
              if (right) textClass = 'text-emerald-600 dark:text-emerald-400 font-semibold';
              else if (chosen) textClass = 'text-red-500 font-semibold';
              else textClass = 'text-[var(--text-tertiary)]';
            }
            return (
              <button
                key={opt.value}
                type="button"
                disabled={selected !== null}
                onClick={() => handleAnswer(opt.value)}
                className={`ios-row flex w-full items-center justify-between px-4 py-3.5 text-[16px] ${textClass}`}
              >
                <span>{opt.label}</span>
                {selected !== null && right && <span className="text-[13px]">✓</span>}
                {selected !== null && chosen && !right && <span className="text-[13px]">✕</span>}
              </button>
            );
          })}
        </div>

        {selected !== null && (
          <div className="ios-enter flex items-center justify-between gap-3 pt-1">
            <span className="text-[13px] text-[var(--text-secondary)]">
              {isCorrect ? item.note : `Answer: ${item.note}`}
            </span>
            <button
              type="button"
              onClick={handleNext}
              className="btn-primary px-5 py-2.5 text-[14px]"
            >
              {index + 1 >= deck.length ? 'Finish' : 'Next'}
            </button>
          </div>
        )}
      </div>
    );
  }

  // Done screen
  if (activeMode && finished) {
    return (
      <div className="ios-enter mx-auto max-w-sm ios-card p-8 text-center space-y-6">
        <div className="space-y-1">
          <div className="text-[40px] font-semibold tabular-nums tracking-tight">
            {correctCount}/{deck.length}
          </div>
          <p className="text-[14px] text-[var(--text-secondary)]">Session complete</p>
        </div>
        <div className="flex flex-col gap-2.5">
          <button
            type="button"
            onClick={() => startSession(activeMode)}
            className="btn-primary w-full py-3 text-[15px]"
          >
            Again
          </button>
          <button
            type="button"
            onClick={exit}
            className="btn-secondary w-full py-3 text-[15px]"
          >
            Done
          </button>
        </div>
      </div>
    );
  }

  // Home launcher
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

      {/* Session Picker — iOS inset grouped list */}
      <section className="space-y-2">
        <h2 className="px-3 text-[12px] font-medium uppercase tracking-wide text-[var(--text-secondary)]">
          Session
        </h2>
        <div className="ios-group divide-y ios-divider">
          {SESSIONS.map((s) => (
            <button
              key={s.id}
              type="button"
              onClick={() => startSession(s.id)}
              className="ios-row flex w-full items-center justify-between px-4 py-3.5 text-left"
            >
              <div>
                <div className="text-[16px] font-medium">{s.label}</div>
                <div className="text-[13px] text-[var(--text-secondary)]">{s.meta}</div>
              </div>
              <ChevronRight className="h-4 w-4 text-[var(--text-tertiary)]" />
            </button>
          ))}
        </div>
      </section>

      {/* Level Picker — clean segmented control */}
      <section className="space-y-2">
        <h2 className="px-3 text-[12px] font-medium uppercase tracking-wide text-[var(--text-secondary)]">
          Level
        </h2>
        <div className="ios-segment w-full">
          {LEVELS.map((lvl) => (
            <button
              key={lvl.id}
              type="button"
              data-active={state.currentLevel === lvl.id}
              onClick={() => setLevel(lvl.id)}
              className="ios-segment-btn flex-1 py-2 text-[13px]"
            >
              {lvl.label}
            </button>
          ))}
        </div>
      </section>
    </div>
  );
};
