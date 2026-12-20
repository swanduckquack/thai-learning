import React, { useMemo, useState } from 'react';
import { Volume2 } from 'lucide-react';
import type { ConsonantClass } from '../types/app';
import { THAI_CONSONANTS, THAI_VOWELS } from '../data/thaiData';
import {
  calculateTone,
  CLASS_META,
  TONE_META,
  type ToneCalculationInput,
} from '../lib/thaiToneEngine';
import { speakThai } from '../lib/thaiAudio';
import { useApp } from '../context/AppContext';

export const ScriptToneLab: React.FC = () => {
  const { state } = useApp();
  const [subTab, setSubTab] = useState<'consonants' | 'vowels' | 'calculator'>('consonants');
  const [classFilter, setClassFilter] = useState<'all' | ConsonantClass>('all');
  const [commonOnly, setCommonOnly] = useState(true);

  const [calcCls, setCalcCls] = useState<ConsonantClass>('mid');
  const [calcMark, setCalcMark] = useState<ToneCalculationInput['mark']>('none');
  const [calcSyl, setCalcSyl] = useState<ToneCalculationInput['syllableType']>('live');

  const toneResult = useMemo(
    () => calculateTone({ cls: calcCls, mark: calcMark, syllableType: calcSyl }),
    [calcCls, calcMark, calcSyl]
  );
  const toneMeta = TONE_META[toneResult.tone];

  const filteredConsonants = useMemo(
    () =>
      THAI_CONSONANTS.filter(
        (c) =>
          (classFilter === 'all' || c.cls === classFilter) &&
          (!commonOnly || c.common)
      ),
    [classFilter, commonOnly]
  );

  const exampleSyllable = useMemo(() => {
    const base = calcCls === 'mid' ? 'ก' : calcCls === 'high' ? 'ข' : 'ค';
    const markChar =
      calcMark === 'ek'
        ? '\u0E48'
        : calcMark === 'tho'
        ? '\u0E49'
        : calcMark === 'tri'
        ? '\u0E4A'
        : calcMark === 'chattawa'
        ? '\u0E4B'
        : '';
    if (calcMark !== 'none') return `${base}${markChar}า`;
    if (calcSyl === 'live') return `${base}า`;
    if (calcSyl === 'dead-short') return `${base}ะ`;
    return `${base}าก`;
  }, [calcCls, calcMark, calcSyl]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <h1 className="text-[32px] font-bold tracking-tight">Script</h1>
        <div className="ios-segment self-start">
          {(
            [
              { id: 'consonants', label: 'Consonants' },
              { id: 'vowels', label: 'Vowels' },
              { id: 'calculator', label: 'Tones' },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              data-active={subTab === tab.id}
              onClick={() => setSubTab(tab.id)}
              className="ios-segment-btn px-3.5 py-1.5 text-[13px]"
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {subTab === 'consonants' && (
        <div className="ios-enter space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="ios-segment">
              {(['all', 'high', 'mid', 'low'] as const).map((cls) => (
                <button
                  key={cls}
                  type="button"
                  data-active={classFilter === cls}
                  onClick={() => setClassFilter(cls)}
                  className="ios-segment-btn px-3 py-1 text-[12px]"
                >
                  {cls === 'all' ? 'All' : CLASS_META[cls].label}
                </button>
              ))}
            </div>
            <label className="inline-flex cursor-pointer items-center gap-2 text-[13px] text-[var(--text-secondary)]">
              <input
                type="checkbox"
                checked={commonOnly}
                onChange={(e) => setCommonOnly(e.target.checked)}
                className="accent-[var(--accent)]"
              />
              Common ({filteredConsonants.length})
            </label>
          </div>

          <div className="grid grid-cols-3 gap-2.5 sm:grid-cols-4 md:grid-cols-5">
            {filteredConsonants.map((c) => {
              const clsMeta = CLASS_META[c.cls];
              return (
                <button
                  key={c.char}
                  type="button"
                  onClick={() => speakThai(c.nameThai, state.scaffolding.audioRate)}
                  className="ios-card ios-row flex flex-col items-center py-4 px-2 text-center"
                >
                  <span
                    className={`font-thai text-[34px] font-medium leading-tight ${
                      state.scaffolding.showToneColors ? clsMeta.colorClass : ''
                    }`}
                  >
                    {c.char}
                  </span>
                  {state.scaffolding.showPhonetics && (
                    <span className="mt-1 text-[11px] text-[var(--text-secondary)]">
                      {c.initialSound}
                    </span>
                  )}
                  <span className="mt-0.5 text-[10px] text-[var(--text-tertiary)]">
                    {clsMeta.label}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {subTab === 'vowels' && (
        <div className="ios-enter ios-group divide-y ios-divider">
          {THAI_VOWELS.map((v) => (
            <button
              key={v.pattern}
              type="button"
              onClick={() => speakThai(v.exampleWord, state.scaffolding.audioRate)}
              className="ios-row flex w-full items-center justify-between px-4 py-3 text-left"
            >
              <div className="flex items-center gap-4">
                <span className="font-thai w-16 text-[22px] font-medium">{v.pattern}</span>
                <div>
                  <div className="text-[14px] font-medium">
                    {v.phonetic}
                    {state.scaffolding.showIpa && (
                      <span className="ml-2 font-mono text-[12px] text-[var(--text-secondary)]">
                        /{v.ipa}/
                      </span>
                    )}
                  </div>
                  <div className="text-[12px] text-[var(--text-secondary)]">
                    <span className="font-thai">{v.exampleWord}</span> · {v.exampleMeaning}
                  </div>
                </div>
              </div>
              <Volume2 className="h-4 w-4 text-[var(--text-tertiary)]" />
            </button>
          ))}
        </div>
      )}

      {subTab === 'calculator' && (
        <div className="ios-enter mx-auto max-w-md space-y-5">
          <div className="ios-card py-10 text-center space-y-3">
            <div className="flex items-center justify-center gap-3">
              <span className={`font-thai text-7xl font-semibold ${toneMeta.colorClass}`}>
                {exampleSyllable}
              </span>
              <button
                type="button"
                onClick={() => speakThai(exampleSyllable, state.scaffolding.audioRate)}
                className="btn-icon p-2.5"
                aria-label="Listen"
              >
                <Volume2 className="h-5 w-5" />
              </button>
            </div>
            <div className={`text-[15px] font-semibold ${toneMeta.colorClass}`}>
              {toneMeta.arrow} {toneMeta.label}
            </div>
            <p className="text-[12px] text-[var(--text-secondary)]">{toneResult.rule}</p>
          </div>

          <div className="ios-group divide-y ios-divider">
            <div className="flex items-center justify-between px-4 py-3">
              <span className="text-[14px]">Class</span>
              <div className="ios-segment">
                {(['high', 'mid', 'low'] as ConsonantClass[]).map((cls) => (
                  <button
                    key={cls}
                    type="button"
                    data-active={calcCls === cls}
                    onClick={() => setCalcCls(cls)}
                    className="ios-segment-btn px-3 py-1 text-[12px]"
                  >
                    {CLASS_META[cls].label}
                  </button>
                ))}
              </div>
            </div>
            <div className="flex items-center justify-between px-4 py-3">
              <span className="text-[14px]">Mark</span>
              <div className="ios-segment">
                {(
                  [
                    { id: 'none', label: '–' },
                    { id: 'ek', label: '่' },
                    { id: 'tho', label: '้' },
                    { id: 'tri', label: '๊' },
                    { id: 'chattawa', label: '๋' },
                  ] as const
                ).map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    data-active={calcMark === m.id}
                    onClick={() => setCalcMark(m.id)}
                    className="ios-segment-btn font-thai px-2.5 py-1 text-[14px]"
                  >
                    {m.label}
                  </button>
                ))}
              </div>
            </div>
            <div className="flex items-center justify-between px-4 py-3">
              <span className="text-[14px]">Ending</span>
              <div className="ios-segment">
                {(
                  [
                    { id: 'live', label: 'Live' },
                    { id: 'dead-short', label: 'Short' },
                    { id: 'dead-long', label: 'Long' },
                  ] as const
                ).map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    disabled={calcMark !== 'none'}
                    data-active={calcSyl === s.id}
                    onClick={() => setCalcSyl(s.id)}
                    className="ios-segment-btn px-2.5 py-1 text-[12px] disabled:opacity-35"
                  >
                    {s.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
