import type {
  AppStateData,
  CustomText,
  PracticeSessionLog,
  SavedWord,
  ScaffoldingSettings,
} from '../types/app';
import { supabase } from './supabase';

const STORAGE_KEY = 'thaiflow_state_v1';

export const DEFAULT_SCAFFOLDING: ScaffoldingSettings = {
  showToneColors: true,
  showToneMarkers: true,
  showPhonetics: true,
  showIpa: false,
  showGloss: true,
  audioRate: 1,
  theme: 'light',
};

export const DEFAULT_STATE: AppStateData = {
  currentLevel: 'script',
  scaffolding: DEFAULT_SCAFFOLDING,
  savedWords: [],
  sessions: [],
  customTexts: [],
  xp: 0,
};

export function loadLocalState(): AppStateData {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_STATE;
    const parsed = JSON.parse(raw) as Partial<AppStateData>;
    return {
      currentLevel: parsed.currentLevel ?? DEFAULT_STATE.currentLevel,
      scaffolding: { ...DEFAULT_SCAFFOLDING, ...(parsed.scaffolding ?? {}) },
      savedWords: Array.isArray(parsed.savedWords) ? parsed.savedWords : [],
      sessions: Array.isArray(parsed.sessions) ? parsed.sessions : [],
      customTexts: Array.isArray(parsed.customTexts) ? parsed.customTexts : [],
      xp: typeof parsed.xp === 'number' ? parsed.xp : 0,
    };
  } catch {
    return DEFAULT_STATE;
  }
}

export function saveLocalState(state: AppStateData): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function exportStateAsJson(state: AppStateData): string {
  return JSON.stringify(
    {
      version: 1,
      exportedAt: new Date().toISOString(),
      data: state,
    },
    null,
    2
  );
}

export function parseImportedState(raw: string): AppStateData | null {
  try {
    const parsed = JSON.parse(raw) as { data?: Partial<AppStateData> } & Partial<AppStateData>;
    const src = parsed.data ?? parsed;
    if (!src || typeof src !== 'object') return null;
    return {
      currentLevel: src.currentLevel ?? DEFAULT_STATE.currentLevel,
      scaffolding: { ...DEFAULT_SCAFFOLDING, ...(src.scaffolding ?? {}) },
      savedWords: Array.isArray(src.savedWords) ? src.savedWords : [],
      sessions: Array.isArray(src.sessions) ? src.sessions : [],
      customTexts: Array.isArray(src.customTexts) ? src.customTexts : [],
      xp: typeof src.xp === 'number' ? src.xp : 0,
    };
  } catch {
    return null;
  }
}

export async function pullSupabaseState(userId: string): Promise<Partial<AppStateData> | null> {
  if (!supabase) return null;
  try {
    const [profileRes, wordsRes, sessionsRes, textsRes] = await Promise.all([
      supabase.from('user_profiles').select('*').eq('user_id', userId).maybeSingle(),
      supabase.from('saved_words').select('*').eq('user_id', userId).order('created_at', { ascending: false }),
      supabase.from('practice_sessions').select('*').eq('user_id', userId).order('completed_at', { ascending: false }).limit(100),
      supabase.from('custom_texts').select('*').eq('user_id', userId).order('created_at', { ascending: false }).limit(50),
    ]);

    const result: Partial<AppStateData> = {};

    if (profileRes.data) {
      const p = profileRes.data;
      result.currentLevel = p.current_level;
      result.scaffolding = {
        showToneColors: p.show_tone_colors,
        showToneMarkers: p.show_tone_markers,
        showPhonetics: p.show_phonetics,
        showIpa: p.show_ipa,
        showGloss: p.show_gloss,
        audioRate: p.audio_rate === 0.7 ? 0.7 : 1,
        theme: p.theme === 'dark' ? 'dark' : 'light',
      };
    }

    if (wordsRes.data) {
      result.savedWords = wordsRes.data.map((w): SavedWord => ({
        id: w.id,
        thai: w.thai,
        english: w.english,
        phonetic: w.phonetic,
        ipa: w.ipa,
        tone: w.tone,
        note: w.note ?? '',
        category: w.category ?? 'personal',
        mastery: w.mastery ?? 0,
        createdAt: w.created_at,
      }));
    }

    if (sessionsRes.data) {
      result.sessions = sessionsRes.data.map((s): PracticeSessionLog => ({
        id: s.id,
        energyMode: s.energy_mode,
        level: s.level,
        correctCount: s.correct_count,
        totalCount: s.total_count,
        durationSeconds: s.duration_seconds,
        completedAt: s.completed_at,
      }));
    }

    if (textsRes.data) {
      result.customTexts = textsRes.data.map((t): CustomText => ({
        id: t.id,
        title: t.title,
        content: t.content,
        createdAt: t.created_at,
      }));
    }

    return result;
  } catch {
    return null;
  }
}

export async function pushProfileToSupabase(
  userId: string,
  state: Pick<AppStateData, 'currentLevel' | 'scaffolding'>
): Promise<void> {
  if (!supabase) return;
  await supabase.from('user_profiles').upsert({
    user_id: userId,
    current_level: state.currentLevel,
    theme: state.scaffolding.theme,
    show_tone_colors: state.scaffolding.showToneColors,
    show_tone_markers: state.scaffolding.showToneMarkers,
    show_phonetics: state.scaffolding.showPhonetics,
    show_ipa: state.scaffolding.showIpa,
    show_gloss: state.scaffolding.showGloss,
    audio_rate: state.scaffolding.audioRate,
    updated_at: new Date().toISOString(),
  });
}

export async function upsertSavedWordSupabase(userId: string, word: SavedWord): Promise<void> {
  if (!supabase) return;
  await supabase.from('saved_words').upsert(
    {
      user_id: userId,
      thai: word.thai,
      english: word.english,
      phonetic: word.phonetic,
      ipa: word.ipa,
      tone: word.tone,
      note: word.note,
      category: word.category,
      mastery: word.mastery,
    },
    { onConflict: 'user_id,thai' }
  );
}

export async function deleteSavedWordSupabase(userId: string, thai: string): Promise<void> {
  if (!supabase) return;
  await supabase.from('saved_words').delete().eq('user_id', userId).eq('thai', thai);
}

export async function insertSessionSupabase(userId: string, session: PracticeSessionLog): Promise<void> {
  if (!supabase) return;
  await supabase.from('practice_sessions').insert({
    user_id: userId,
    energy_mode: session.energyMode,
    level: session.level,
    correct_count: session.correctCount,
    total_count: session.totalCount,
    duration_seconds: session.durationSeconds,
    completed_at: session.completedAt,
  });
}

export async function insertCustomTextSupabase(userId: string, text: CustomText): Promise<void> {
  if (!supabase) return;
  await supabase.from('custom_texts').insert({
    user_id: userId,
    title: text.title,
    content: text.content,
    created_at: text.createdAt,
  });
}

export async function deleteCustomTextSupabase(userId: string, id: string): Promise<void> {
  if (!supabase) return;
  await supabase.from('custom_texts').delete().eq('user_id', userId).eq('id', id);
}
