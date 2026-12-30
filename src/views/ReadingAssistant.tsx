import React, { useMemo, useState } from 'react';
import { Bookmark, BookmarkCheck, Trash2, Volume2 } from 'lucide-react';
import { GRADED_STORIES, WORD_LOOKUP } from '../data/thaiData';
import { estimateThaiWordTone, isThaiText, segmentThaiText, TONE_META } from '../lib/thaiToneEngine';
import { speakThai } from '../lib/thaiAudio';
import { useApp } from '../context/AppContext';
import type { ThaiTone } from '../types/app';
import { Button, ListGroup, ListRow, SegmentedControl } from '../ui';

interface WordInfo {
  thai: string;
  english: string;
  phonetic: string;
  ipa: string;
  tone: ThaiTone;
}

export const ReadingAssistant: React.FC = () => {
  const { state, isWordSaved, toggleSavedWord, addCustomText, removeCustomText } = useApp();
  const [text, setText] = useState(GRADED_STORIES[0].text);
  const [activeStoryId, setActiveStoryId] = useState<string>(GRADED_STORIES[0].id);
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
        ? { thai: found.thai, english: found.english, phonetic: found.phonetic, ipa: found.ipa, tone }
        : { thai: clean, english: 'Custom word', phonetic: '', ipa: '', tone }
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
        <Button variant="ghost" size="sm" onClick={() => setPasteMode((p) => !p)}>
          {pasteMode ? 'Cancel' : 'Paste'}
        </Button>
      </div>

      <SegmentedControl
        fullWidth
        glass
        value={activeStoryId}
        onChange={(id) => {
          const story = GRADED_STORIES.find((s) => s.id === id);
          if (!story) return;
          setText(story.text);
          setActiveStoryId(id);
          setSelected(null);
          setPasteMode(false);
        }}
        options={GRADED_STORIES.map((s) => ({ value: s.id, label: s.titleEn }))}
      />

      {pasteMode && (
        <div className="ds-card p-4 space-y-3">
          <input
            type="text"
            placeholder="Title"
            value={customTitle}
            onChange={(e) => setCustomTitle(e.target.value)}
            className="w-full rounded-[12px] bg-[var(--surface-secondary)] px-3.5 py-2 text-[14px] outline-none"
          />
          <textarea
            rows={4}
            placeholder="Paste Thai text…"
            value={text}
            onChange={(e) => setText(e.target.value)}
            className="font-thai w-full rounded-[12px] bg-[var(--surface-secondary)] px-3.5 py-2.5 text-[16px] outline-none"
          />
          <Button variant="primary" size="sm" onClick={handleSave}>
            Save
          </Button>
        </div>
      )}

      <div className="ds-card p-6 sm:p-8 space-y-5">
        <div className="flex justify-end">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => speakThai(text, state.scaffolding.audioRate)}
          >
            <Volume2 className="h-4 w-4" />
            Listen
          </Button>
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
                className={`rounded-lg px-1.5 py-0.5 cursor-pointer transition active:scale-95 ${
                  state.scaffolding.showToneColors ? TONE_META[tone].colorClass : ''
                } ${active ? 'bg-[var(--accent-soft)]' : 'hover:bg-[var(--surface-hover)]'}`}
              >
                {seg}
              </button>
            );
          })}
        </div>
      </div>

      {selected && (
        <div className="glass-surface flex items-center justify-between gap-4 rounded-[18px] p-4">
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
          <div className="flex items-center gap-1">
            <Button
              variant="icon"
              onClick={() => speakThai(selected.thai, state.scaffolding.audioRate)}
              aria-label="Listen"
            >
              <Volume2 className="h-4 w-4" />
            </Button>
            <Button
              variant="icon"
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
              className={isWordSaved(selected.thai) ? '!text-[var(--accent)]' : ''}
              aria-label="Save word"
            >
              {isWordSaved(selected.thai) ? (
                <BookmarkCheck className="h-4 w-4" />
              ) : (
                <Bookmark className="h-4 w-4" />
              )}
            </Button>
          </div>
        </div>
      )}

      {state.customTexts.length > 0 && (
        <ListGroup title="Saved">
          {state.customTexts.map((ct) => (
            <ListRow
              key={ct.id}
              onClick={() => {
                setText(ct.content);
                setSelected(null);
              }}
              title={ct.title}
              subtitle={<span className="font-thai">{ct.content}</span>}
              trailing={
                <Button
                  variant="icon"
                  onClick={(e) => {
                    e.stopPropagation();
                    removeCustomText(ct.id);
                  }}
                  aria-label="Delete"
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              }
            />
          ))}
        </ListGroup>
      )}
    </div>
  );
};
