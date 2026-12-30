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
import { Button, ListGroup, ListRow, SegmentedControl, Switch } from '../ui';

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
        <SegmentedControl
          glass
          value={subTab}
          onChange={setSubTab}
          options={[
            { value: 'consonants', label: 'Consonants' },
            { value: 'vowels', label: 'Vowels' },
            { value: 'calculator', label: 'Tones' },
          ]}
        />
      </div>

      {subTab === 'consonants' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <SegmentedControl
              size="sm"
              value={classFilter}
              onChange={setClassFilter}
              options={[
                { value: 'all', label: 'All' },
                { value: 'high', label: 'High' },
                { value: 'mid', label: 'Mid' },
                { value: 'low', label: 'Low' },
              ]}
            />
            <div className="inline-flex items-center gap-2 text-[13px] text-[var(--text-secondary)]">
              <span>Common ({filteredConsonants.length})</span>
              <Switch checked={commonOnly} onChange={setCommonOnly} label="Common only" />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2.5 sm:grid-cols-4 md:grid-cols-5">
            {filteredConsonants.map((c) => {
              const clsMeta = CLASS_META[c.cls];
              return (
                <button
                  key={c.char}
                  type="button"
                  onClick={() => speakThai(c.nameThai, state.scaffolding.audioRate)}
                  className="ds-card ios-row flex flex-col items-center py-4 px-2 text-center cursor-pointer"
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
        <ListGroup>
          {THAI_VOWELS.map((v) => (
            <ListRow
              key={v.pattern}
              onClick={() => speakThai(v.exampleWord, state.scaffolding.audioRate)}
              leading={<span className="font-thai inline-block w-14 text-[22px] font-medium">{v.pattern}</span>}
              title={
                <span>
                  {v.phonetic}
                  {state.scaffolding.showIpa && (
                    <span className="ml-2 font-mono text-[12px] text-[var(--text-secondary)]">
                      /{v.ipa}/
                    </span>
                  )}
                </span>
              }
              subtitle={
                <>
                  <span className="font-thai">{v.exampleWord}</span> · {v.exampleMeaning}
                </>
              }
              trailing={<Volume2 className="h-4 w-4 text-[var(--text-tertiary)]" />}
            />
          ))}
        </ListGroup>
      )}

      {subTab === 'calculator' && (
        <div className="mx-auto max-w-md space-y-5">
          <div className="ds-card py-10 text-center space-y-3">
            <div className="flex items-center justify-center gap-3">
              <span className={`font-thai text-7xl font-semibold ${toneMeta.colorClass}`}>
                {exampleSyllable}
              </span>
              <Button
                variant="icon"
                onClick={() => speakThai(exampleSyllable, state.scaffolding.audioRate)}
                aria-label="Listen"
              >
                <Volume2 className="h-5 w-5" />
              </Button>
            </div>
            <div className={`text-[15px] font-semibold ${toneMeta.colorClass}`}>
              {toneMeta.arrow} {toneMeta.label}
            </div>
            <p className="text-[12px] text-[var(--text-secondary)]">{toneResult.rule}</p>
          </div>

          <ListGroup>
            <ListRow
              title="Class"
              trailing={
                <SegmentedControl
                  size="sm"
                  value={calcCls}
                  onChange={setCalcCls}
                  options={[
                    { value: 'high', label: 'High' },
                    { value: 'mid', label: 'Mid' },
                    { value: 'low', label: 'Low' },
                  ]}
                />
              }
            />
            <ListRow
              title="Mark"
              trailing={
                <SegmentedControl
                  size="sm"
                  value={calcMark}
                  onChange={setCalcMark}
                  options={[
                    { value: 'none', label: '–' },
                    { value: 'ek', label: '่' },
                    { value: 'tho', label: '้' },
                    { value: 'tri', label: '๊' },
                    { value: 'chattawa', label: '๋' },
                  ]}
                />
              }
            />
            <ListRow
              title="Ending"
              trailing={
                <SegmentedControl
                  size="sm"
                  value={calcSyl}
                  onChange={setCalcSyl}
                  options={[
                    { value: 'live', label: 'Live' },
                    { value: 'dead-short', label: 'Short' },
                    { value: 'dead-long', label: 'Long' },
                  ]}
                />
              }
            />
          </ListGroup>
        </div>
      )}
    </div>
  );
};
