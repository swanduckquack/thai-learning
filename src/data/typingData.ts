export interface KedmaneeKey {
  en: string;
  normal: string;
  shift: string;
  finger: 'lp' | 'lr' | 'lm' | 'li' | 'ri' | 'rm' | 'rr' | 'rp';
}

export const KEDMANEE_ROWS: KedmaneeKey[][] = [
  [
    { en: 'q', normal: 'ๆ', shift: '๐', finger: 'lp' },
    { en: 'w', normal: 'ไ', shift: '"', finger: 'lr' },
    { en: 'e', normal: 'ำ', shift: 'ฎ', finger: 'lm' },
    { en: 'r', normal: 'พ', shift: 'ฑ', finger: 'li' },
    { en: 't', normal: 'ะ', shift: 'ธ', finger: 'li' },
    { en: 'y', normal: 'ั', shift: 'ํ', finger: 'ri' },
    { en: 'u', normal: 'ี', shift: '๊', finger: 'ri' },
    { en: 'i', normal: 'ร', shift: 'ณ', finger: 'rm' },
    { en: 'o', normal: 'น', shift: 'ฯ', finger: 'rr' },
    { en: 'p', normal: 'ย', shift: 'ญ', finger: 'rp' },
    { en: '[', normal: 'บ', shift: 'ฐ', finger: 'rp' },
    { en: ']', normal: 'ล', shift: ',', finger: 'rp' },
  ],
  [
    { en: 'a', normal: 'ฟ', shift: 'ฤ', finger: 'lp' },
    { en: 's', normal: 'ห', shift: 'ฆ', finger: 'lr' },
    { en: 'd', normal: 'ก', shift: 'ฏ', finger: 'lm' },
    { en: 'f', normal: 'ด', shift: 'โ', finger: 'li' },
    { en: 'g', normal: 'เ', shift: 'ฌ', finger: 'li' },
    { en: 'h', normal: '้', shift: '็', finger: 'ri' },
    { en: 'j', normal: '่', shift: '๋', finger: 'ri' },
    { en: 'k', normal: 'า', shift: 'ษ', finger: 'rm' },
    { en: 'l', normal: 'ส', shift: 'ศ', finger: 'rr' },
    { en: ';', normal: 'ว', shift: 'ซ', finger: 'rp' },
    { en: "'", normal: 'ง', shift: '.', finger: 'rp' },
  ],
  [
    { en: 'z', normal: 'ผ', shift: '(', finger: 'lp' },
    { en: 'x', normal: 'ป', shift: ')', finger: 'lr' },
    { en: 'c', normal: 'แ', shift: 'ฉ', finger: 'lm' },
    { en: 'v', normal: 'อ', shift: 'ฮ', finger: 'li' },
    { en: 'b', normal: 'ิ', shift: 'ฺ', finger: 'li' },
    { en: 'n', normal: 'ื', shift: '์', finger: 'ri' },
    { en: 'm', normal: 'ท', shift: '?', finger: 'ri' },
    { en: ',', normal: 'ม', shift: 'ฒ', finger: 'rm' },
    { en: '.', normal: 'ใ', shift: 'ฬ', finger: 'rr' },
    { en: '/', normal: 'ฝ', shift: 'ฦ', finger: 'rp' },
  ],
];

export const KEDMANEE_CHAR_MAP = new Map<
  string,
  { en: string; shift: boolean; finger: KedmaneeKey['finger'] }
>();

for (const row of KEDMANEE_ROWS) {
  for (const key of row) {
    KEDMANEE_CHAR_MAP.set(key.normal, {
      en: key.en,
      shift: false,
      finger: key.finger,
    });
    KEDMANEE_CHAR_MAP.set(key.shift, {
      en: key.en,
      shift: true,
      finger: key.finger,
    });
  }
}

export interface TypingLesson {
  id: string;
  title: string;
  description: string;
  targets: string[];
}

export const TYPING_LESSONS: TypingLesson[] = [
  {
    id: 'home-row',
    title: 'Home Row Basics',
    description: 'Start with ก ด เ า ส ว ง right under your resting fingers.',
    targets: ['กา', 'ดา', 'สา', 'วา', 'งา', 'เก', 'ดี', 'สด'],
  },
  {
    id: 'tone-marks',
    title: 'Adding Tone Marks (่ / ้)',
    description: 'Master the two most common tone marks on J and H.',
    targets: ['ไก่', 'ได้', 'ไม่', 'บ้าน', 'แม่', 'พ่อ', 'น้ำ', 'นี้'],
  },
  {
    id: 'everyday-words',
    title: 'Everyday Core Words',
    description: 'High-frequency words you will actually text and search.',
    targets: ['สวัสดี', 'ขอบคุณ', 'กิน', 'อร่อย', 'ไป', 'มา', 'ชอบ', 'เข้าใจ'],
  },
  {
    id: 'short-phrases',
    title: 'Real-World Short Phrases',
    description: 'Put whole phrases together smoothly.',
    targets: ['กินข้าว', 'ไม่เป็นไร', 'กาแฟไม่หวาน', 'เรียนภาษาไทย', 'วันนี้อร่อยมาก'],
  },
];
