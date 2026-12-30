import React, { useMemo, useState } from 'react';
import { Bookmark, BookmarkCheck, Download, Trash2, Volume2 } from 'lucide-react';
import { THAI_WORDS, WORD_CATEGORIES } from '../data/thaiData';
import { TONE_META } from '../lib/thaiToneEngine';
import { speakThai } from '../lib/thaiAudio';
import { useApp } from '../context/AppContext';
import { Button, ListGroup, ListRow, SearchField, SegmentedControl } from '../ui';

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
        <SegmentedControl
          glass
          value={subTab}
          onChange={setSubTab}
          options={[
            { value: 'dict', label: `All (${THAI_WORDS.length})` },
            { value: 'vault', label: `Saved (${state.savedWords.length})` },
          ]}
        />
      </div>

      {subTab === 'dict' ? (
        <div className="space-y-4">
          <SearchField value={query} onChange={setQuery} placeholder="Search Thai or English" />

          <div className="flex gap-1.5 overflow-x-auto pb-1">
            {['All', ...WORD_CATEGORIES].map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={`shrink-0 rounded-full px-3 py-1 text-[12px] font-medium cursor-pointer transition ${
                  category === cat
                    ? 'bg-[var(--accent)] text-white'
                    : 'bg-[var(--surface-secondary)] text-[var(--text-secondary)] hover:text-[var(--text)]'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          <ListGroup>
            {filtered.map((w) => {
              const saved = isWordSaved(w.thai);
              const toneMeta = TONE_META[w.tone];
              return (
                <ListRow
                  key={w.thai}
                  title={
                    <div className="flex items-baseline gap-2.5">
                      <span
                        className={`font-thai text-[20px] font-medium ${
                          state.scaffolding.showToneColors ? toneMeta.colorClass : ''
                        }`}
                      >
                        {w.thai}
                      </span>
                      {state.scaffolding.showGloss && (
                        <span className="text-[14px] text-[var(--text)] truncate">{w.english}</span>
                      )}
                    </div>
                  }
                  subtitle={
                    state.scaffolding.showPhonetics || state.scaffolding.showIpa ? (
                      <span className="space-x-2">
                        {state.scaffolding.showPhonetics && <span>{w.phonetic}</span>}
                        {state.scaffolding.showIpa && (
                          <span className="font-mono text-[11px]">/{w.ipa}/</span>
                        )}
                      </span>
                    ) : undefined
                  }
                  trailing={
                    <div className="flex items-center gap-0.5">
                      <Button
                        variant="icon"
                        onClick={() => speakThai(w.thai, state.scaffolding.audioRate)}
                        aria-label="Listen"
                      >
                        <Volume2 className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="icon"
                        onClick={() => saveWordFromDict(w)}
                        className={saved ? '!text-[var(--accent)]' : ''}
                        aria-label="Save"
                      >
                        {saved ? <BookmarkCheck className="h-4 w-4" /> : <Bookmark className="h-4 w-4" />}
                      </Button>
                    </div>
                  }
                />
              );
            })}
          </ListGroup>
        </div>
      ) : (
        <div className="space-y-4">
          {state.savedWords.length > 0 && (
            <div className="flex justify-end">
              <Button variant="ghost" size="sm" onClick={exportData}>
                <Download className="h-3.5 w-3.5" />
                Export
              </Button>
            </div>
          )}

          {state.savedWords.length === 0 ? (
            <div className="ds-card p-10 text-center text-[14px] text-[var(--text-secondary)]">
              No saved words yet.
            </div>
          ) : (
            <ListGroup>
              {state.savedWords.map((w) => (
                <ListRow
                  key={w.id}
                  title={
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
                  }
                  subtitle={w.phonetic || undefined}
                  trailing={
                    <div className="flex items-center gap-0.5">
                      <Button
                        variant="icon"
                        onClick={() => speakThai(w.thai, state.scaffolding.audioRate)}
                        aria-label="Listen"
                      >
                        <Volume2 className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="icon"
                        onClick={() => toggleSavedWord(w)}
                        aria-label="Remove"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  }
                />
              ))}
            </ListGroup>
          )}
        </div>
      )}
    </div>
  );
};
