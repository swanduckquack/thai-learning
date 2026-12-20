import React from 'react';
import { Volume2 } from 'lucide-react';
import type { ThaiTone } from '../types/app';
import { TONE_META } from '../lib/thaiToneEngine';
import { speakThai } from '../lib/thaiAudio';
import { useApp } from '../context/AppContext';

interface ThaiDisplayProps {
  thai: string;
  tone: ThaiTone;
  phonetic?: string;
  ipa?: string;
  english?: string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  showAudio?: boolean;
  align?: 'left' | 'center';
}

export const ThaiDisplay: React.FC<ThaiDisplayProps> = ({
  thai,
  tone,
  phonetic,
  ipa,
  english,
  size = 'md',
  showAudio = true,
  align = 'left',
}) => {
  const { state } = useApp();
  const { showToneColors, showToneMarkers, showPhonetics, showIpa, showGloss, audioRate } =
    state.scaffolding;
  const meta = TONE_META[tone];

  const sizeClass =
    size === 'xl'
      ? 'text-5xl sm:text-6xl font-semibold'
      : size === 'lg'
      ? 'text-3xl sm:text-4xl font-semibold'
      : size === 'sm'
      ? 'text-lg font-medium'
      : 'text-2xl font-medium';

  return (
    <div className={`flex flex-col ${align === 'center' ? 'items-center text-center' : 'items-start'}`}>
      <div className="flex items-center gap-2">
        <span
          className={`font-thai ${sizeClass} ${showToneColors ? meta.colorClass : ''}`}
          title={`${meta.label} tone — ${meta.contour}`}
        >
          {thai}
        </span>

        {showToneMarkers && (
          <span
            className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium ${meta.bgClass} ${meta.colorClass}`}
            title={meta.contour}
          >
            <span>{meta.arrow}</span>
            <span>{meta.label}</span>
          </span>
        )}

        {showAudio && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              speakThai(thai, audioRate);
            }}
            className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[var(--border)] text-[var(--text-muted)] transition hover:bg-[var(--surface-muted)] hover:text-[var(--text)]"
            title={`Listen (${audioRate}×)`}
            aria-label={`Play audio for ${thai}`}
          >
            <Volume2 className="h-4 w-4" />
          </button>
        )}
      </div>

      {(showPhonetics && phonetic) || (showIpa && ipa) ? (
        <div className="mt-1 flex flex-wrap items-center gap-x-2.5 gap-y-0.5 text-sm text-[var(--text-muted)]">
          {showPhonetics && phonetic && <span>{phonetic}</span>}
          {showIpa && ipa && <span className="font-mono text-xs opacity-85">/{ipa}/</span>}
        </div>
      ) : null}

      {showGloss && english && (
        <div className="mt-0.5 text-sm font-medium text-[var(--text)]">{english}</div>
      )}
    </div>
  );
};
