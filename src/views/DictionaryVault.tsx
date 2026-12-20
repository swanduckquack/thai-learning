import React, { useMemo, useState } from 'react';
import { Bookmark, BookmarkCheck, Download, Search, Trash2, Volume2 } from 'lucide-react';
import { THAI_WORDS, WORD_CATEGORIES } from '../data/thaiData';
import { TONE_META } from '../lib/thaiToneEngine';
import { speakThai } from '../lib/thaiAudio';
import { useApp } from '../context/AppContext';

export const DictionaryVault: React.FC = () => {
  const { state, isWordSaved, saveWordFromDict, toggleSavedWord, exportData } = useApp();
  const [subTab, setSubTab] = useState<'dict' | 'vault'>('dict');
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('All');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return THAI_WORDS.filter((w) => {
      if (category !== 'All' && w.category !== category) return false;
      if (!q) return true;
      return (
        w.thai.includes(q) ||
        w.english.toLowerCase().includes(q) ||
        w.phonetic.toLowerCase().includes(q)
      );
    });
  }, [query, category]);

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between gap-3">
        <h1 className="text-[32px] font-bold tracking-tight">Dictionary</h1>
        <div className="ios-segment">
          <button
            type="button"
            data-active={subTab === 'dict'}
            onClick={() => setSubTab('dict')}
            className="ios-segment-btn px-3 py-1.5 text-[12px]"
          >
            All ({THAI_WORDS.length})
          </button>
          <button
            type="button"
            data-active={subTab === 'vault'}
            onClick={() => setSubTab('vault')}
            className="ios-segment-btn px-3 py-1.5 text-[12px]"
          >
            Saved ({state.savedWords.length})
          </button>
        </div>
      </div>

      {subTab === 'dict' ? (
        <div className="ios-enter space-y-4">
          <div className="relative">
            <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-tertiary)]" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search"
              className="w-full rounded-xl bg-[var(--surface-secondary)] py-2 pl-9 pr-4 text-[15px] outline-none placeholder:text-[var(--text-tertiary)] focus:ring-2 focus:ring-[var(--accent)]/40"
            />
          </div>

          <div className="flex gap-1.5 overflow-x-auto pb-1">
            {['All', ...WORD_CATEGORIES].map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={`shrink-0 rounded-full px-3 py-1 text-[12px] font-medium transition ${
                  category === cat
                    ? 'bg-[var(--accent)] text-white'
                    : 'bg-[var(--surface-secondary)] text-[var(--text-secondary)] hover:text-[var(--text)]'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="ios-group divide-y ios-divider">
            {filtered.map((w) => {
              const saved = isWordSaved(w.thai);
              const toneMeta = TONE_META[w.tone];
              return (
                <div
                  key={w.thai}
                  className="ios-row flex items-center justify-between gap-3 px-4 py-3"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex items-baseline gap-2.5">
                      <span
                        className={`font-thai text-[20px] font-medium ${
                          state.scaffolding.showToneColors ? toneMeta.colorClass : ''
                        }`}
                      >
                        {w.thai}
                      </span>
                      {state.scaffolding.showGloss && (
                        <span className="text-[14px] text-[var(--text)] truncate">
                          {w.english}
                        </span>
                      )}
                    </div>
                    {(state.scaffolding.showPhonetics || state.scaffolding.showIpa) && (
                      <div className="text-[12px] text-[var(--text-secondary)] space-x-2">
                        {state.scaffolding.showPhonetics && <span>{w.phonetic}</span>}
                        {state.scaffolding.showIpa && (
                          <span className="font-mono text-[11px]">/{w.ipa}/</span>
                        )}
                      </div>
                    )}
                  </div>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => speakThai(w.thai, state.scaffolding.audioRate)}
                      className="btn-icon p-2"
                      aria-label="Listen"
                    >
                      <Volume2 className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => saveWordFromDict(w)}
                      className={`btn-icon p-2 ${saved ? 'text-[var(--accent)]' : ''}`}
                      aria-label="Save"
                    >
                      {saved ? (
                        <BookmarkCheck className="h-4 w-4" />
                      ) : (
                        <Bookmark className="h-4 w-4" />
                      )}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      ) : (
        <div className="ios-enter space-y-4">
          {state.savedWords.length > 0 && (
            <div className="flex justify-end">
              <button
                type="button"
                onClick={exportData}
                className="inline-flex items-center gap-1.5 text-[13px] font-medium text-[var(--accent)]"
              >
                <Download className="h-3.5 w-3.5" />
                Export
              </button>
            </div>
          )}

          {state.savedWords.length === 0 ? (
            <div className="ios-card p-10 text-center text-[14px] text-[var(--text-secondary)]">
              No saved words yet.
            </div>
          ) : (
            <div className="ios-group divide-y ios-divider">
              {state.savedWords.map((w) => (
                <div
                  key={w.id}
                  className="ios-row flex items-center justify-between gap-3 px-4 py-3"
                >
                  <div className="min-w-0">
                    <div className="flex items-baseline gap-2.5">
                      <span
                        className={`font-thai text-[20px] font-medium ${
                          state.scaffolding.showToneColors ? TONE_META[w.tone].colorClass : ''
                        }`}
                      >
                        {w.thai}
                      </span>
                      <span className="text-[14px] truncate">{w.english}</span>
                    </div>
                    {w.phonetic && (
                      <div className="text-[12px] text-[var(--text-secondary)]">{w.phonetic}</div>
                    )}
                  </div>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => speakThai(w.thai, state.scaffolding.audioRate)}
                      className="btn-icon p-2"
                      aria-label="Listen"
                    >
                      <Volume2 className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => toggleSavedWord(w)}
                      className="btn-icon p-2 hover:text-red-500"
                      aria-label="Remove"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
