import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import type { User } from '@supabase/supabase-js';
import type {
  AppLevel,
  AppStateData,
  CustomText,
  PracticeSessionLog,
  SavedWord,
  ScaffoldingSettings,
  ThaiWord,
} from '../types/app';
import {
  deleteCustomTextSupabase,
  deleteSavedWordSupabase,
  exportStateAsJson,
  insertCustomTextSupabase,
  insertSessionSupabase,
  loadLocalState,
  parseImportedState,
  pullSupabaseState,
  pushProfileToSupabase,
  saveLocalState,
  upsertSavedWordSupabase,
} from '../lib/storage';
import { isSupabaseConfigured, supabase } from '../lib/supabase';
import { setPreferredThaiVoice } from '../lib/thaiAudio';

interface AppContextValue {
  state: AppStateData;
  user: User | null;
  authReady: boolean;
  syncStatus: 'local' | 'syncing' | 'synced' | 'error';
  supabaseConfigured: boolean;
  setLevel: (level: AppLevel) => void;
  updateScaffolding: (patch: Partial<ScaffoldingSettings>) => void;
  toggleSavedWord: (word: Omit<SavedWord, 'id' | 'mastery' | 'createdAt' | 'note'> & { note?: string }) => void;
  isWordSaved: (thai: string) => boolean;
  saveWordFromDict: (word: ThaiWord) => void;
  logSession: (session: Omit<PracticeSessionLog, 'id' | 'completedAt'>) => void;
  addCustomText: (title: string, content: string) => void;
  removeCustomText: (id: string) => void;
  exportData: () => void;
  importData: (rawJson: string) => boolean;
  signOut: () => Promise<void>;
  refreshCloud: () => Promise<void>;
}

const AppContext = createContext<AppContextValue | null>(null);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<AppStateData>(() => loadLocalState());
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(!isSupabaseConfigured);
  const [syncStatus, setSyncStatus] = useState<'local' | 'syncing' | 'synced' | 'error'>('local');

  // Apply theme class to document root
  useEffect(() => {
    const root = document.documentElement;
    if (state.scaffolding.theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [state.scaffolding.theme]);

  // Sync preferred Thai voice to audio helper
  useEffect(() => {
    setPreferredThaiVoice(state.scaffolding.voiceName);
  }, [state.scaffolding.voiceName]);

  // Persist locally whenever state changes
  useEffect(() => {
    saveLocalState(state);
  }, [state]);

  const pullFromCloud = useCallback(async (uid: string) => {
    setSyncStatus('syncing');
    const cloud = await pullSupabaseState(uid);
    if (!cloud) {
      setSyncStatus('error');
      return;
    }
    setState((prev) => ({
      currentLevel: cloud.currentLevel ?? prev.currentLevel,
      scaffolding: cloud.scaffolding ?? prev.scaffolding,
      savedWords: cloud.savedWords && cloud.savedWords.length > 0 ? cloud.savedWords : prev.savedWords,
      sessions: cloud.sessions && cloud.sessions.length > 0 ? cloud.sessions : prev.sessions,
      customTexts: cloud.customTexts && cloud.customTexts.length > 0 ? cloud.customTexts : prev.customTexts,
      xp: cloud.sessions
        ? cloud.sessions.reduce((acc, s) => acc + s.correctCount * 10 + 5, 0)
        : prev.xp,
    }));
    setSyncStatus('synced');
  }, []);

  // Wire up Supabase Auth session
  useEffect(() => {
    if (!supabase) return;
    let active = true;

    supabase.auth.getSession().then(({ data }) => {
      if (!active) return;
      const u = data.session?.user ?? null;
      setUser(u);
      setAuthReady(true);
      if (u) {
        void pullFromCloud(u.id);
      }
    });

    const { data: sub } = supabase.auth.onAuthStateChange((_event, session) => {
      const u = session?.user ?? null;
      setUser(u);
      if (u) {
        void pullFromCloud(u.id);
      } else {
        setSyncStatus('local');
      }
    });

    return () => {
      active = false;
      sub.subscription.unsubscribe();
    };
  }, [pullFromCloud]);

  const setLevel = useCallback(
    (level: AppLevel) => {
      setState((prev) => {
        const next = { ...prev, currentLevel: level };
        if (user) {
          void pushProfileToSupabase(user.id, next);
        }
        return next;
      });
    },
    [user]
  );

  const updateScaffolding = useCallback(
    (patch: Partial<ScaffoldingSettings>) => {
      setState((prev) => {
        const next = {
          ...prev,
          scaffolding: { ...prev.scaffolding, ...patch },
        };
        if (user) {
          void pushProfileToSupabase(user.id, next);
        }
        return next;
      });
    },
    [user]
  );

  const isWordSaved = useCallback(
    (thai: string) => state.savedWords.some((w) => w.thai === thai),
    [state.savedWords]
  );

  const toggleSavedWord = useCallback(
    (input: Omit<SavedWord, 'id' | 'mastery' | 'createdAt' | 'note'> & { note?: string }) => {
      setState((prev) => {
        const exists = prev.savedWords.some((w) => w.thai === input.thai);
        if (exists) {
          if (user) void deleteSavedWordSupabase(user.id, input.thai);
          return {
            ...prev,
            savedWords: prev.savedWords.filter((w) => w.thai !== input.thai),
          };
        }
        const entry: SavedWord = {
          id: crypto.randomUUID(),
          thai: input.thai,
          english: input.english,
          phonetic: input.phonetic,
          ipa: input.ipa,
          tone: input.tone,
          note: input.note ?? '',
          category: input.category,
          mastery: 0,
          createdAt: new Date().toISOString(),
        };
        if (user) void upsertSavedWordSupabase(user.id, entry);
        return {
          ...prev,
          savedWords: [entry, ...prev.savedWords],
        };
      });
    },
    [user]
  );

  const saveWordFromDict = useCallback(
    (word: ThaiWord) => {
      toggleSavedWord({
        thai: word.thai,
        english: word.english,
        phonetic: word.phonetic,
        ipa: word.ipa,
        tone: word.tone,
        category: word.category,
        note: word.note ?? '',
      });
    },
    [toggleSavedWord]
  );

  const logSession = useCallback(
    (session: Omit<PracticeSessionLog, 'id' | 'completedAt'>) => {
      const entry: PracticeSessionLog = {
        ...session,
        id: crypto.randomUUID(),
        completedAt: new Date().toISOString(),
      };
      setState((prev) => ({
        ...prev,
        sessions: [entry, ...prev.sessions].slice(0, 100),
        xp: prev.xp + session.correctCount * 10 + 5,
      }));
      if (user) {
        void insertSessionSupabase(user.id, entry);
      }
    },
    [user]
  );

  const addCustomText = useCallback(
    (title: string, content: string) => {
      const entry: CustomText = {
        id: crypto.randomUUID(),
        title: title.trim() || 'Untitled Passage',
        content: content.trim(),
        createdAt: new Date().toISOString(),
      };
      setState((prev) => ({
        ...prev,
        customTexts: [entry, ...prev.customTexts],
      }));
      if (user) {
        void insertCustomTextSupabase(user.id, entry);
      }
    },
    [user]
  );

  const removeCustomText = useCallback(
    (id: string) => {
      setState((prev) => ({
        ...prev,
        customTexts: prev.customTexts.filter((t) => t.id !== id),
      }));
      if (user) {
        void deleteCustomTextSupabase(user.id, id);
      }
    },
    [user]
  );

  const exportData = useCallback(() => {
    const blob = new Blob([exportStateAsJson(state)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `thaiflow-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  }, [state]);

  const importData = useCallback((rawJson: string): boolean => {
    const parsed = parseImportedState(rawJson);
    if (!parsed) return false;
    setState(parsed);
    return true;
  }, []);

  const signOut = useCallback(async () => {
    if (!supabase) return;
    await supabase.auth.signOut();
    setUser(null);
    setSyncStatus('local');
  }, []);

  const refreshCloud = useCallback(async () => {
    if (!user) return;
    await pullFromCloud(user.id);
  }, [pullFromCloud, user]);

  return (
    <AppContext.Provider
      value={{
        state,
        user,
        authReady,
        syncStatus,
        supabaseConfigured: isSupabaseConfigured,
        setLevel,
        updateScaffolding,
        toggleSavedWord,
        isWordSaved,
        saveWordFromDict,
        logSession,
        addCustomText,
        removeCustomText,
        exportData,
        importData,
        signOut,
        refreshCloud,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
