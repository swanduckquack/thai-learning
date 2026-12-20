import React, { useState } from 'react';
import {
  BookOpen,
  Keyboard,
  Languages,
  Moon,
  Search,
  SlidersHorizontal,
  Sun,
  Zap,
} from 'lucide-react';
import type { AppTab } from './types/app';
import { useApp } from './context/AppContext';
import { SettingsModal } from './components/SettingsModal';
import { PracticeLauncher } from './views/PracticeLauncher';
import { ScriptToneLab } from './views/ScriptToneLab';
import { ReadingAssistant } from './views/ReadingAssistant';
import { TypingTrainer } from './views/TypingTrainer';
import { DictionaryVault } from './views/DictionaryVault';

const NAV_ITEMS: { id: AppTab; label: string; icon: React.FC<{ className?: string }> }[] = [
  { id: 'practice', label: 'Practice', icon: Zap },
  { id: 'script', label: 'Script', icon: Languages },
  { id: 'reader', label: 'Reader', icon: BookOpen },
  { id: 'typing', label: 'Typing', icon: Keyboard },
  { id: 'dictionary', label: 'Dictionary', icon: Search },
];

export default function App() {
  const { state, user, updateScaffolding } = useApp();
  const [activeTab, setActiveTab] = useState<AppTab>('practice');
  const [settingsOpen, setSettingsOpen] = useState(false);
  const { scaffolding } = state;

  return (
    <div className="min-h-screen flex flex-col pb-20 md:pb-12">
      {/* Single Clean Translucent Header */}
      <header
        className="sticky top-0 z-30 border-b ios-divider"
        style={{ backgroundColor: 'var(--nav-bg)', backdropFilter: 'blur(20px)', WebkitBackdropFilter: 'blur(20px)' }}
      >
        <div className="mx-auto flex h-14 max-w-4xl items-center justify-between gap-4 px-4 sm:px-6">
          <button
            type="button"
            onClick={() => setActiveTab('practice')}
            className="flex items-center gap-2 text-left transition active:scale-95"
          >
            <span className="font-thai text-xl font-bold tracking-tight text-[var(--text)]">
              ไทย
            </span>
            <span className="text-[15px] font-semibold tracking-tight text-[var(--text)] hidden sm:inline">
              Thai
            </span>
          </button>

          {/* Desktop Segmented Nav */}
          <nav className="hidden md:flex ios-segment">
            {NAV_ITEMS.map((item) => (
              <button
                key={item.id}
                type="button"
                data-active={activeTab === item.id}
                onClick={() => setActiveTab(item.id)}
                className="ios-segment-btn px-3.5 py-1 text-[13px]"
              >
                {item.label}
              </button>
            ))}
          </nav>

          {/* Minimal Right Controls */}
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() =>
                updateScaffolding({
                  theme: scaffolding.theme === 'dark' ? 'light' : 'dark',
                })
              }
              className="btn-icon p-2"
              aria-label="Toggle appearance"
            >
              {scaffolding.theme === 'dark' ? (
                <Sun className="h-[18px] w-[18px]" />
              ) : (
                <Moon className="h-[18px] w-[18px]" />
              )}
            </button>
            <button
              type="button"
              onClick={() => setSettingsOpen(true)}
              className="btn-icon relative p-2"
              aria-label="Display & sync settings"
            >
              <SlidersHorizontal className="h-[18px] w-[18px]" />
              {user && (
                <span className="absolute right-1.5 top-1.5 h-1.5 w-1.5 rounded-full bg-[var(--accent)]" />
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main
        key={activeTab}
        className="ios-enter mx-auto w-full max-w-4xl flex-1 px-4 pt-6 pb-8 sm:px-6"
      >
        {activeTab === 'practice' && <PracticeLauncher />}
        {activeTab === 'script' && <ScriptToneLab />}
        {activeTab === 'reader' && <ReadingAssistant />}
        {activeTab === 'typing' && <TypingTrainer />}
        {activeTab === 'dictionary' && <DictionaryVault />}
      </main>

      {/* Mobile iOS Tab Bar */}
      <nav
        className="fixed bottom-0 inset-x-0 z-30 flex md:hidden items-center justify-around border-t ios-divider px-1 pt-2 pb-2"
        style={{ backgroundColor: 'var(--nav-bg)', backdropFilter: 'blur(20px)', WebkitBackdropFilter: 'blur(20px)' }}
      >
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const active = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setActiveTab(item.id)}
              className={`flex flex-col items-center gap-0.5 px-3 py-0.5 text-[10px] font-medium transition active:scale-95 ${
                active ? 'text-[var(--accent)]' : 'text-[var(--text-secondary)]'
              }`}
            >
              <Icon className="h-[20px] w-[20px]" />
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>

      <SettingsModal open={settingsOpen} onClose={() => setSettingsOpen(false)} />
    </div>
  );
}
