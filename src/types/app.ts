export type ThaiTone = 'mid' | 'low' | 'falling' | 'high' | 'rising';
export type ConsonantClass = 'high' | 'mid' | 'low';
export type AppLevel = 'script' | 'core' | 'reading' | 'fluency';
export type EnergyMode = '1m' | '3m' | 'deep';
export type AppTab = 'practice' | 'script' | 'reader' | 'typing' | 'dictionary';

export interface ScaffoldingSettings {
  showToneColors: boolean;
  showToneMarkers: boolean;
  showPhonetics: boolean;
  showIpa: boolean;
  showGloss: boolean;
  audioRate: 0.7 | 1;
  theme: 'light' | 'dark';
  voiceName?: string;
}

export interface ThaiConsonant {
  char: string;
  nameThai: string;
  namePhonetic: string;
  meaning: string;
  cls: ConsonantClass;
  initialSound: string;
  initialIpa: string;
  finalSound: string;
  finalIpa: string;
  common: boolean;
}

export interface ThaiVowel {
  pattern: string;
  example: string;
  exampleWord: string;
  exampleMeaning: string;
  phonetic: string;
  ipa: string;
  length: 'short' | 'long' | 'special';
  position: 'before' | 'after' | 'above' | 'below' | 'around';
}

export interface ThaiWord {
  thai: string;
  english: string;
  phonetic: string;
  ipa: string;
  tone: ThaiTone;
  category: string;
  level: AppLevel;
  note?: string;
  exampleThai?: string;
  exampleEn?: string;
}

export interface GradedStory {
  id: string;
  titleThai: string;
  titleEn: string;
  level: AppLevel;
  summary: string;
  text: string;
}

export interface SavedWord {
  id: string;
  thai: string;
  english: string;
  phonetic: string;
  ipa: string;
  tone: ThaiTone;
  note: string;
  category: string;
  mastery: number;
  createdAt: string;
}

export interface PracticeSessionLog {
  id: string;
  energyMode: EnergyMode;
  level: AppLevel;
  correctCount: number;
  totalCount: number;
  durationSeconds: number;
  completedAt: string;
}

export interface CustomText {
  id: string;
  title: string;
  content: string;
  createdAt: string;
}

export interface AppStateData {
  currentLevel: AppLevel;
  scaffolding: ScaffoldingSettings;
  savedWords: SavedWord[];
  sessions: PracticeSessionLog[];
  customTexts: CustomText[];
  xp: number;
}
