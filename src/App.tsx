import React, { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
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
import { Button, SegmentedControl, viewMotion } from './ui';
import { SettingsModal } from './components/SettingsModal';
import { PracticeLauncher } from './views/PracticeLauncher';
import { ScriptToneLab } from './views/ScriptToneLab';
import { ReadingAssistant } from './views/ReadingAssistant';
import { TypingTrainer } from './views/TypingTrainer';
import { DictionaryVault } from './views/DictionaryVault';
import { DesignSystemView } from './views/DesignSystemView';

const NAV_ITEMS: { value: AppTab; label: string; icon: React.FC<{ className?: string }> }[] = [
  { value: 'practice', label: 'Practice', icon: Zap },
  { value: 'script', label: 'Script', icon: Languages },
  { value: 'reader', label: 'Reader', icon: BookOpen },
  { value: 'typing', label: 'Typing', icon: Keyboard },
  { value: 'dictionary', label: 'Dictionary', icon: Search },
];

export default function App() {
  const { state, user, updateScaffolding } = useApp();
  const [activeTab, setActiveTab] = useState<AppTab>('practice');
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [showDesignSystem, setShowDesignSystem] = useState(false);
  const { scaffolding } = state;

  return (
    <div className="min-h-screen flex flex-col pb-24 md:pb-12">
      {/* Floating Glass Header */}
      <header className="sticky top-0 z-30 px-3 pt-3 sm:px-6">
        <div className="mx-auto flex h-12 max-w-4xl items-center justify-between gap-3">
          <Button
            variant="glass"
            size="sm"
            onClick={() => {
              setShowDesignSystem(false);
              setActiveTab('practice');
            }}
            className="!rounded-full px-3.5 h-10"
          >
            <span className="font-thai text-[17px] font-bold leading-none">ไทย</span>
            <span className="text-[13px] font-semibold hidden sm:inline">Thai</span>
          </Button>

          {/* Desktop Glass Segmented Nav with shared-element sliding thumb */}
          <div className="hidden md:block">
            <SegmentedControl
              glass
              value={activeTab}
              onChange={(val) => {
                setShowDesignSystem(false);
                setActiveTab(val);
              }}
              options={NAV_ITEMS.map((i) => ({ value: i.value, label: i.label }))}
            />
          </div>

          <div className="glass-pill inline-flex h-10 items-center gap-0.5 rounded-full px-1">
            <Button
              variant="icon"
              onClick={() =>
                updateScaffolding({
                  theme: scaffolding.theme === 'dark' ? 'light' : 'dark',
                })
              }
              className="!rounded-full !p-2"
              aria-label="Toggle appearance"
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

      {/* Main Content with smooth spring/fade view transitions */}
      <main className="mx-auto w-full max-w-4xl flex-1 px-4 pt-7 pb-8 sm:px-6">
        <AnimatePresence mode="wait">
          <motion.div
            key={showDesignSystem ? 'design-system' : activeTab}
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

      {/* Mobile Floating Liquid Glass Tab Bar */}
      <nav className="fixed bottom-4 inset-x-4 z-30 flex md:hidden justify-center pointer-events-none">
        <div className="glass-surface-strong pointer-events-auto flex w-full max-w-sm items-center justify-around rounded-full px-2 py-2">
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
                className={`relative flex flex-col items-center gap-0.5 rounded-full px-3 py-1 text-[10px] font-medium cursor-pointer transition-colors ${
                  active ? 'text-[var(--accent)]' : 'text-[var(--text-secondary)]'
                }`}
              >
                <Icon className="h-[19px] w-[19px]" />
                <span>{item.label}</span>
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
