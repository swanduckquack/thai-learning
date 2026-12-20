import React, { useMemo, useState } from 'react';
import { Bookmark, BookmarkCheck, Trash2, Volume2 } from 'lucide-react';
import { GRADED_STORIES, WORD_LOOKUP } from '../data/thaiData';
import { estimateThaiWordTone, isThaiText, segmentThaiText, TONE_META } from '../lib/thaiToneEngine';
import { speakThai } from '../lib/thaiAudio';
import { useApp } from '../context/AppContext';
import type { ThaiTone } from '../types/app';

interface WordInfo {
  thai: string;
  english: string;
  phonetic: string;
  ipa: string;
  tone: ThaiTone;
  inDict: boolean;
}

export const ReadingAssistant: React.FC = () => {
  const { state, isWordSaved, toggleSavedWord, addCustomText, removeCustomText } = useApp();
  const [text, setText] = useState(GRADED_STORIES[0].text);
  const [activeStoryId, setActiveStoryId] = useState<string | null>(GRADED_STORIES[0].id);
  const [pasteMode, setPasteMode] = useState(false);
  const [customTitle, setCustomTitle] = useState('');
  const [selected, setSelected] = useState<WordInfo | null>(null);

  const tokens = useMemo(() => segmentThaiText(text), [text]);

  const inspect = (seg: string) => {
    const clean = seg.trim();
    if (!clean || !isThaiText(clean)) return;
    const found = WORD_LOOKUP.get(clean);
    const tone = found ? found.tone : estimateThaiWordTone(clean);
    setSelected(
      found
        ? { thai: found.thai, english: found.english, phonetic: found.phonetic, ipa: found.ipa, tone, inDict: true }
        : { thai: clean, english: 'Custom word', phonetic: '', ipa: '', tone, inDict: false }
    );
    speakThai(clean, state.scaffolding.audioRate);
  };

  const handleSave = () => {
    if (!text.trim()) return;
    addCustomText(customTitle.trim() || 'Saved', text.trim());
    setCustomTitle('');
    setPasteMode(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-3">
        <h1 className="text-[32px] font-bold tracking-tight">Reader</h1>
        <button
          type="button"
          onClick={() => setPasteMode((p) => !p)}
          className="text-[14px] font-medium text-[var(--accent)] transition active:opacity-60"
        >
          {pasteMode ? 'Cancel' : 'Paste'}
        </button>
      </div>

      <div className="ios-segment w-full overflow-x-auto">
        {GRADED_STORIES.map((story) => (
          <button
            key={story.id}
            type="button"
            data-active={activeStoryId === story.id}
            onClick={() => {
              setText(story.text);
              setActiveStoryId(story.id);
              setSelected(null);
              setPasteMode(false);
            }}
            className="ios-segment-btn flex-1 whitespace-nowrap px-3 py-1.5 text-[12px]"
          >
            {story.titleEn}
          </button>
        ))}
      </div>

      {pasteMode && (
        <div className="ios-enter ios-card p-4 space-y-3">
          <input
            type="text"
            placeholder="Title"
            value={customTitle}
            onChange={(e) => setCustomTitle(e.target.value)}
            className="w-full rounded-xl bg-[var(--bg)] px-3.5 py-2 text-[14px] outline-none"
          />
          <textarea
            rows={4}
            placeholder="Paste Thai text…"
            value={text}
            onChange={(e) => {
              setText(e.target.value);
              setActiveStoryId(null);
            }}
            className="font-thai w-full rounded-xl bg-[var(--bg)] px-3.5 py-2.5 text-[16px] outline-none"
          />
          <button type="button" onClick={handleSave} className="btn-primary px-4 py-2 text-[13px]">
            Save
          </button>
        </div>
      )}

      <div className="ios-card p-6 sm:p-8 space-y-5">
        <div className="flex justify-end">
          <button
            type="button"
            onClick={() => speakThai(text, state.scaffolding.audioRate)}
            className="btn-icon inline-flex items-center gap-1.5 px-2.5 py-1 text-[13px]"
          >
            <Volume2 className="h-4 w-4" />
            Listen
          </button>
        </div>
        <div className="font-thai flex flex-wrap gap-x-1 gap-y-2 text-[26px] sm:text-[30px] leading-[1.95]">
          {tokens.map((seg, i) => {
            if (!isThaiText(seg)) {
              return (
                <span key={i} className="whitespace-pre text-[var(--text-tertiary)]">
                  {seg}
                </span>
              );
            }
            const found = WORD_LOOKUP.get(seg.trim());
            const tone = found ? found.tone : estimateThaiWordTone(seg.trim());
            const active = selected?.thai === seg.trim();
            return (
              <button
                key={i}
                type="button"
                onClick={() => inspect(seg)}
                className={`rounded-lg px-1.5 py-0.5 transition active:scale-95 ${
                  state.scaffolding.showToneColors ? TONE_META[tone].colorClass : ''
                } ${active ? 'bg-[var(--accent-soft)]' : 'hover:bg-[var(--bg)]'}`}
              >
                {seg}
              </button>
            );
          })}
        </div>
      </div>

      {selected && (
        <div className="ios-enter ios-card flex items-center justify-between gap-4 p-4">
          <div className="min-w-0">
            <div className="flex items-center gap-2.5">
              <span
                className={`font-thai text-[26px] font-semibold ${
                  state.scaffolding.showToneColors ? TONE_META[selected.tone].colorClass : ''
                }`}
              >
                {selected.thai}
              </span>
              <span className="text-[12px] text-[var(--text-secondary)]">
                {TONE_META[selected.tone].arrow} {TONE_META[selected.tone].label}
              </span>
            </div>
            <div className="text-[14px] font-medium">{selected.english}</div>
            {state.scaffolding.showPhonetics && selected.phonetic && (
              <div className="text-[12px] text-[var(--text-secondary)]">
                {selected.phonetic}
                {state.scaffolding.showIpa && selected.ipa ? ` · /${selected.ipa}/` : ''}
              </div>
            )}
          </div>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => speakThai(selected.thai, state.scaffolding.audioRate)}
              className="btn-icon p-2"
              aria-label="Listen"
            >
              <Volume2 className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() =>
                toggleSavedWord({
                  thai: selected.thai,
                  english: selected.english,
                  phonetic: selected.phonetic,
                  ipa: selected.ipa,
                  tone: selected.tone,
                  category: 'Reading',
                })
              }
              className={`btn-icon p-2 ${isWordSaved(selected.thai) ? 'text-[var(--accent)]' : ''}`}
              aria-label="Save word"
            >
              {isWordSaved(selected.thai) ? (
                <BookmarkCheck className="h-4 w-4" />
              ) : (
                <Bookmark className="h-4 w-4" />
              )}
            </button>
          </div>
        </div>
      )}

      {state.customTexts.length > 0 && (
        <section className="space-y-2">
          <h2 className="px-3 text-[12px] font-medium uppercase tracking-wide text-[var(--text-secondary)]">
            Saved
          </h2>
          <div className="ios-group divide-y ios-divider">
            {state.customTexts.map((ct) => (
              <div key={ct.id} className="flex items-center justify-between px-4 py-3 gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setText(ct.content);
                    setActiveStoryId(null);
                    setSelected(null);
                  }}
                  className="text-left min-w-0 flex-1"
                >
                  <div className="text-[14px] font-medium truncate">{ct.title}</div>
                  <div className="font-thai text-[12px] text-[var(--text-secondary)] truncate">
                    {ct.content}
                  </div>
                </button>
                <button
                  type="button"
                  onClick={() => removeCustomText(ct.id)}
                  className="btn-icon p-1.5 hover:text-red-500"
                  aria-label="Delete"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
};
