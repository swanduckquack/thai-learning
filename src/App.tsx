import React, { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Bookmark,
  BookOpen,
  Keyboard,
  Languages,
  Layers,
  Moon,
  SlidersHorizontal,
  Sun,
} from 'lucide-react';
import type { AppTab } from './types/app';
import { useApp } from './context/AppContext';
import { Button, viewMotion } from './ui';
import { SettingsModal } from './components/SettingsModal';
import { PracticeLauncher } from './views/PracticeLauncher';
import { ScriptToneLab } from './views/ScriptToneLab';
import { ReadingAssistant } from './views/ReadingAssistant';
import { TypingTrainer } from './views/TypingTrainer';
import { DictionaryVault } from './views/DictionaryVault';
import { DesignSystemView } from './views/DesignSystemView';

const NAV_ITEMS: { value: AppTab; label: string; icon: React.FC<{ className?: string }> }[] = [
  { value: 'practice', label: 'Feed', icon: Layers },
  { value: 'script', label: 'Script', icon: Languages },
  { value: 'reader', label: 'Reader', icon: BookOpen },
  { value: 'typing', label: 'Typing', icon: Keyboard },
  { value: 'dictionary', label: 'Bank', icon: Bookmark },
];

export default function App() {
  const { state, user, updateScaffolding } = useApp();
  const [activeTab, setActiveTab] = useState<AppTab>('practice');
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [showDesignSystem, setShowDesignSystem] = useState(false);
  const { scaffolding } = state;

  return (
    <div className="min-h-screen flex flex-col pb-24 md:pb-12">
      <header className="sticky top-0 z-30 px-3 pt-3 sm:px-6">
        <div className="mx-auto flex h-12 max-w-4xl items-center justify-between gap-3">
          <Button
            variant="glass"
            size="sm"
            onClick={() => {
              setShowDesignSystem(false);
              setActiveTab('practice');
            }}
            className="!rounded-full h-10 w-10 !p-0"
            aria-label="Home"
          >
            <span className="font-thai text-[17px] font-bold leading-none">ท</span>
          </Button>

          {/* Desktop Icon Dock */}
          <nav className="hidden md:flex glass-pill items-center gap-1 rounded-full p-1">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const active = !showDesignSystem && activeTab === item.value;
              return (
                <button
                  key={item.value}
                  type="button"
                  onClick={() => {
                    setShowDesignSystem(false);
                    setActiveTab(item.value);
                  }}
                  aria-label={item.label}
                  title={item.label}
                  className={`relative flex h-8 w-10 items-center justify-center rounded-full cursor-pointer transition-colors ${
                    active
                      ? 'text-[var(--accent-text)]'
                      : 'text-[var(--text-secondary)] hover:text-[var(--text)]'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="nav-active-pill"
                      transition={{ type: 'spring', stiffness: 520, damping: 38 }}
                      className="absolute inset-0 -z-10 rounded-full bg-[var(--accent)]"
                    />
                  )}
                  <Icon className="h-[17px] w-[17px]" />
                </button>
              );
            })}
          </nav>

          <div className="glass-pill inline-flex h-10 items-center gap-0.5 rounded-full px-1">
            <Button
              variant="icon"
              onClick={() =>
                updateScaffolding({
                  theme: scaffolding.theme === 'dark' ? 'light' : 'dark',
                })
              }
              className="!rounded-full !p-2"
              aria-label="Theme"
            >
              {scaffolding.theme === 'dark' ? (
                <Sun className="h-[16px] w-[16px]" />
              ) : (
                <Moon className="h-[16px] w-[16px]" />
              )}
            </Button>
            <Button
              variant="icon"
              onClick={() => setSettingsOpen(true)}
              className="relative !rounded-full !p-2"
              aria-label="Settings"
            >
              <SlidersHorizontal className="h-[16px] w-[16px]" />
              {user && (
                <span className="absolute right-1.5 top-1.5 h-1.5 w-1.5 rounded-full bg-[var(--accent)]" />
              )}
            </Button>
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-4xl flex-1 px-4 pt-6 pb-8 sm:px-6">
        <AnimatePresence mode="wait">
          <motion.div
            key={showDesignSystem ? 'ds' : activeTab}
            initial={viewMotion.initial}
            animate={viewMotion.animate}
            exit={viewMotion.exit}
            transition={viewMotion.transition}
          >
            {showDesignSystem ? (
              <DesignSystemView onBack={() => setShowDesignSystem(false)} />
            ) : (
              <>
                {activeTab === 'practice' && <PracticeLauncher />}
                {activeTab === 'script' && <ScriptToneLab />}
                {activeTab === 'reader' && <ReadingAssistant />}
                {activeTab === 'typing' && <TypingTrainer />}
                {activeTab === 'dictionary' && <DictionaryVault />}
              </>
            )}
          </motion.div>
        </AnimatePresence>
      </main>

      {/* Mobile Icon Dock */}
      <nav className="fixed bottom-4 inset-x-4 z-30 flex md:hidden justify-center pointer-events-none">
        <div className="glass-surface-strong pointer-events-auto flex w-full max-w-xs items-center justify-around rounded-full px-2 py-2">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = !showDesignSystem && activeTab === item.value;
            return (
              <button
                key={item.value}
                type="button"
                onClick={() => {
                  setShowDesignSystem(false);
                  setActiveTab(item.value);
                }}
                aria-label={item.label}
                className={`flex h-10 w-10 items-center justify-center rounded-full cursor-pointer transition-colors ${
                  active
                    ? 'bg-[var(--accent)] text-[var(--accent-text)]'
                    : 'text-[var(--text-secondary)]'
                }`}
              >
                <Icon className="h-[19px] w-[19px]" />
              </button>
            );
          })}
        </div>
      </nav>

      <SettingsModal
        open={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        onOpenDesignSystem={() => {
          setSettingsOpen(false);
          setShowDesignSystem(true);
        }}
      />
    </div>
  );
}
