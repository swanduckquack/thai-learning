import React, { useMemo, useState } from 'react';
import { RotateCcw, Volume2 } from 'lucide-react';
import { KEDMANEE_CHAR_MAP, KEDMANEE_ROWS, TYPING_LESSONS } from '../data/typingData';
import { WORD_LOOKUP } from '../data/thaiData';
import { speakThai } from '../lib/thaiAudio';
import { useApp } from '../context/AppContext';
import { Button, SegmentedControl } from '../ui';

export const TypingTrainer: React.FC = () => {
  const { state } = useApp();
  const [lessonIdx, setLessonIdx] = useState(0);
  const [targetIdx, setTargetIdx] = useState(0);
  const [typed, setTyped] = useState('');
  const [doneCount, setDoneCount] = useState(0);

  const lesson = TYPING_LESSONS[lessonIdx];
  const target = lesson.targets[targetIdx];
  const dictEntry = WORD_LOOKUP.get(target);
  const nextChar = target[typed.length] ?? '';
  const nextKey = useMemo(
    () => (nextChar ? KEDMANEE_CHAR_MAP.get(nextChar) ?? null : null),
    [nextChar]
  );
  const isOk = target.startsWith(typed);
  const isComplete = typed === target;

  const handleInput = (val: string) => {
    setTyped(val);
    if (val === target) {
      speakThai(target, state.scaffolding.audioRate);
      setDoneCount((c) => c + 1);
      setTimeout(() => {
        setTyped('');
        setTargetIdx((p) => (p + 1) % lesson.targets.length);
      }, 550);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-baseline justify-between">
        <h1 className="text-[32px] font-bold tracking-tight">Typing</h1>
        <span className="text-[13px] tabular-nums text-[var(--text-secondary)]">
          {doneCount} done
        </span>
      </div>

      <SegmentedControl
        fullWidth
        glass
        value={String(lessonIdx)}
        onChange={(v) => {
          setLessonIdx(Number(v));
          setTargetIdx(0);
          setTyped('');
        }}
        options={TYPING_LESSONS.map((l, i) => ({
          value: String(i),
          label: `${i + 1}. ${l.title.split(' ')[0]}`,
        }))}
      />

      <div className="ds-card px-6 py-8 text-center space-y-5">
        <div className="flex items-center justify-center gap-3">
          <div className="font-thai text-[42px] sm:text-[52px] font-medium tracking-wide">
            {Array.from(target).map((ch, i) => {
              const matched = i < typed.length && typed[i] === ch;
              const wrong = i < typed.length && typed[i] !== ch;
              return (
                <span
                  key={i}
                  className={
                    matched
                      ? 'text-[var(--accent)]'
                      : wrong
                      ? 'text-red-500'
                      : i === typed.length
                      ? 'underline decoration-[var(--accent)] decoration-2 underline-offset-8'
                      : 'text-[var(--text-tertiary)]'
                  }
                >
                  {ch}
                </span>
              );
            })}
          </div>
          <Button
            variant="icon"
            onClick={() => speakThai(target, state.scaffolding.audioRate)}
            aria-label="Listen"
          >
            <Volume2 className="h-5 w-5" />
          </Button>
        </div>

        {dictEntry && state.scaffolding.showGloss && (
          <p className="text-[13px] text-[var(--text-secondary)]">
            {state.scaffolding.showPhonetics ? `${dictEntry.phonetic} · ` : ''}
            {dictEntry.english}
          </p>
        )}

        <div className="mx-auto flex max-w-sm items-center gap-2">
          <input
            type="text"
            autoFocus
            value={typed}
            onChange={(e) => handleInput(e.target.value)}
            placeholder="Type…"
            className={`font-thai w-full rounded-[14px] bg-[var(--surface-secondary)] px-4 py-2.5 text-center text-[22px] outline-none ring-2 transition ${
              isComplete
                ? 'ring-[var(--accent)]'
                : !isOk
                ? 'ring-red-500'
                : 'ring-transparent focus:ring-[var(--accent)]/60'
            }`}
          />
          <Button variant="icon" onClick={() => setTyped('')} aria-label="Reset">
            <RotateCcw className="h-4 w-4" />
          </Button>
        </div>

        {nextKey && (
          <p className="text-[12px] text-[var(--text-secondary)]">
            <span className="font-thai font-semibold text-[var(--text)]">{nextChar}</span>
            {' → '}
            <span className="font-mono font-medium text-[var(--text)]">
              {nextKey.shift ? `⇧${nextKey.en.toUpperCase()}` : nextKey.en.toUpperCase()}
            </span>
          </p>
        )}
      </div>

      <div className="overflow-x-auto pb-1">
        <div className="min-w-[580px] space-y-1.5">
          {KEDMANEE_ROWS.map((row, rIdx) => (
            <div
              key={rIdx}
              className="flex justify-center gap-1.5"
              style={{ paddingLeft: rIdx === 1 ? '1rem' : rIdx === 2 ? '2rem' : 0 }}
            >
              {row.map((key) => {
                const isN = nextChar === key.normal;
                const isS = nextChar === key.shift;
                const active = isN || isS;
                return (
                  <button
                    key={key.en}
                    type="button"
                    onClick={() => handleInput(typed + (isS ? key.shift : key.normal))}
                    className={`flex h-11 w-11 flex-col items-center justify-center rounded-[10px] text-xs cursor-pointer transition active:scale-95 ${
                      active
                        ? 'bg-[var(--accent)] text-white shadow-sm'
                        : 'glass-pill hover:opacity-90'
                    }`}
                  >
                    <span className={`font-thai text-[9px] leading-none ${isS ? 'font-bold' : 'opacity-40'}`}>
                      {key.shift}
                    </span>
                    <span className="font-thai text-[15px] leading-tight font-medium">
                      {key.normal}
                    </span>
                  </button>
                );
              })}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
