import type { ConsonantClass, ThaiTone } from '../types/app';

export const HIGH_CONSONANTS = new Set([
  'ข', 'ฃ', 'ฉ', 'ฐ', 'ถ', 'ผ', 'ฝ', 'ศ', 'ษ', 'ส', 'ห',
]);

export const MID_CONSONANTS = new Set([
  'ก', 'จ', 'ฎ', 'ฏ', 'ด', 'ต', 'บ', 'ป', 'อ',
]);

export const LOW_CONSONANTS = new Set([
  'ค', 'ฅ', 'ฆ', 'ง', 'ช', 'ซ', 'ฌ', 'ญ', 'ฑ', 'ฒ', 'ณ',
  'ท', 'ธ', 'น', 'พ', 'ฟ', 'ภ', 'ม', 'ย', 'ร', 'ล', 'ว', 'ฬ', 'ฮ',
]);

export const SONORANT_FINALS = new Set([
  'ง', 'น', 'ญ', 'ณ', 'ร', 'ล', 'ฬ', 'ม', 'ย', 'ว',
]);

export const SHORT_VOWELS = new Set(['ะ', 'ั', 'ิ', 'ึ', 'ุ', '็']);
export const LONG_VOWELS = new Set(['า', 'ี', 'ื', 'ู', 'เ', 'แ', 'โ', 'ใ', 'ไ', 'ำ', 'อ', 'ว', 'ย']);

export interface ToneMeta {
  tone: ThaiTone;
  label: string;
  marker: string;
  arrow: string;
  contour: string;
  colorClass: string;
  bgClass: string;
  borderClass: string;
  hex: string;
}

export const TONE_META: Record<ThaiTone, ToneMeta> = {
  mid: {
    tone: 'mid',
    label: 'Mid',
    marker: '—',
    arrow: '→',
    contour: 'Steady neutral pitch',
    colorClass: 'tone-mid',
    bgClass: 'tone-bg-mid',
    borderClass: 'tone-border-mid',
    hex: '#475569',
  },
  low: {
    tone: 'low',
    label: 'Low',
    marker: 'ˋ',
    arrow: '↘',
    contour: 'Drops low and stays flat',
    colorClass: 'tone-low',
    bgClass: 'tone-bg-low',
    borderClass: 'tone-border-low',
    hex: '#1d4ed8',
  },
  falling: {
    tone: 'falling',
    label: 'Falling',
    marker: 'ˆ',
    arrow: '⤵',
    contour: 'Starts high, drops quickly',
    colorClass: 'tone-falling',
    bgClass: 'tone-bg-falling',
    borderClass: 'tone-border-falling',
    hex: '#be123c',
  },
  high: {
    tone: 'high',
    label: 'High',
    marker: 'ˊ',
    arrow: '↗',
    contour: 'High, slightly rising peak',
    colorClass: 'tone-high',
    bgClass: 'tone-bg-high',
    borderClass: 'tone-border-high',
    hex: '#b45309',
  },
  rising: {
    tone: 'rising',
    label: 'Rising',
    marker: 'ˇ',
    arrow: '⤴',
    contour: 'Dips down, then rises up',
    colorClass: 'tone-rising',
    bgClass: 'tone-bg-rising',
    borderClass: 'tone-border-rising',
    hex: '#047857',
  },
};

export const CLASS_META: Record<
  ConsonantClass,
  { label: string; badgeClass: string; colorClass: string; description: string }
> = {
  high: {
    label: 'High',
    badgeClass: 'cls-badge-high',
    colorClass: 'cls-high',
    description: '11 consonants — naturally rising on live syllables',
  },
  mid: {
    label: 'Mid',
    badgeClass: 'cls-badge-mid',
    colorClass: 'cls-mid',
    description: '9 consonants — can produce all 5 tones',
  },
  low: {
    label: 'Low',
    badgeClass: 'cls-badge-low',
    colorClass: 'cls-low',
    description: '24 consonants — shifts upward with tone marks',
  },
};

export function getConsonantClass(ch: string): ConsonantClass | null {
  if (HIGH_CONSONANTS.has(ch)) return 'high';
  if (MID_CONSONANTS.has(ch)) return 'mid';
  if (LOW_CONSONANTS.has(ch)) return 'low';
  return null;
}

export interface ToneCalculationInput {
  cls: ConsonantClass;
  mark: 'none' | 'ek' | 'tho' | 'tri' | 'chattawa';
  syllableType: 'live' | 'dead-short' | 'dead-long';
}

export interface ToneCalculationResult {
  tone: ThaiTone;
  rule: string;
}

export function calculateTone({
  cls,
  mark,
  syllableType,
}: ToneCalculationInput): ToneCalculationResult {
  if (mark === 'tri') {
    return {
      tone: 'high',
      rule: 'Mai tri ( ๊ ) always produces a high tone (typically on mid consonants).',
    };
  }
  if (mark === 'chattawa') {
    return {
      tone: 'rising',
      rule: 'Mai chattawa ( ๋ ) always produces a rising tone (typically on mid consonants).',
    };
  }

  if (cls === 'mid') {
    if (mark === 'ek') return { tone: 'low', rule: 'Mid class + mai ek ( ่ ) → Low tone.' };
    if (mark === 'tho') return { tone: 'falling', rule: 'Mid class + mai tho ( ้ ) → Falling tone.' };
    if (syllableType === 'live') return { tone: 'mid', rule: 'Mid class + live ending → Mid tone.' };
    return { tone: 'low', rule: 'Mid class + dead ending → Low tone.' };
  }

  if (cls === 'high') {
    if (mark === 'ek') return { tone: 'low', rule: 'High class + mai ek ( ่ ) → Low tone.' };
    if (mark === 'tho') return { tone: 'falling', rule: 'High class + mai tho ( ้ ) → Falling tone.' };
    if (syllableType === 'live') return { tone: 'rising', rule: 'High class + live ending → Rising tone.' };
    return { tone: 'low', rule: 'High class + dead ending → Low tone.' };
  }

  // low class
  if (mark === 'ek') return { tone: 'falling', rule: 'Low class + mai ek ( ่ ) → Falling tone.' };
  if (mark === 'tho') return { tone: 'high', rule: 'Low class + mai tho ( ้ ) → High tone.' };
  if (syllableType === 'live') return { tone: 'mid', rule: 'Low class + live ending → Mid tone.' };
  if (syllableType === 'dead-short') {
    return { tone: 'high', rule: 'Low class + dead short vowel → High tone.' };
  }
  return { tone: 'falling', rule: 'Low class + dead long vowel → Falling tone.' };
}

/**
 * Heuristic tone estimate for an arbitrary Thai word/syllable so the Reading Assistant
 * can offer color hints even for words not in the starter dictionary.
 */
export function estimateThaiWordTone(word: string): ThaiTone {
  const chars = [...word];
  const leadingH =
    chars.length >= 2 &&
    chars[0] === 'ห' &&
    LOW_CONSONANTS.has(chars[1]);
  const leadingO =
    chars.length >= 2 &&
    chars[0] === 'อ' &&
    chars[1] === 'ย';

  let cls: ConsonantClass | null = null;
  if (leadingH) cls = 'high';
  else if (leadingO) cls = 'mid';
  else {
    for (const c of chars) {
      const found = getConsonantClass(c);
      if (found) {
        cls = found;
        break;
      }
    }
  }
  if (!cls) return 'mid';

  let mark: ToneCalculationInput['mark'] = 'none';
  if (word.includes('\u0E4A')) mark = 'tri';
  else if (word.includes('\u0E4B')) mark = 'chattawa';
  else if (word.includes('\u0E49')) mark = 'tho';
  else if (word.includes('\u0E48')) mark = 'ek';

  if (mark !== 'none') {
    return calculateTone({ cls, mark, syllableType: 'live' }).tone;
  }

  // Check vowel length & final consonant
  const hasShort =
    chars.some((c) => SHORT_VOWELS.has(c)) || word.includes('็');
  const consonants = chars.filter((c) => getConsonantClass(c) !== null);
  const lastConsonant = consonants[consonants.length - 1];
  const hasFinalAfterVowel =
    consonants.length >= 2 &&
    lastConsonant !== undefined &&
    word.indexOf(lastConsonant) > 0 &&
    !word.endsWith('ะ') &&
    !word.endsWith('า') &&
    !word.endsWith('ี') &&
    !word.endsWith('ู') &&
    !word.endsWith('ิ') &&
    !word.endsWith('ึ') &&
    !word.endsWith('ุ') &&
    !word.endsWith('ำ');

  const isLive =
    !hasFinalAfterVowel
      ? !hasShort && !word.endsWith('ะ')
      : SONORANT_FINALS.has(lastConsonant);

  const syllableType: ToneCalculationInput['syllableType'] = isLive
    ? 'live'
    : hasShort
    ? 'dead-short'
    : 'dead-long';

  return calculateTone({ cls, mark, syllableType }).tone;
}

/**
 * Segment Thai text into words using native Intl.Segmenter when available.
 */
export function segmentThaiText(text: string): string[] {
  if (!text.trim()) return [];
  const SegmenterCtor = (Intl as unknown as { Segmenter?: new (loc: string, opts: { granularity: string }) => { segment: (s: string) => Iterable<{ segment: string }> } }).Segmenter;
  if (SegmenterCtor) {
    const seg = new SegmenterCtor('th', { granularity: 'word' });
    return Array.from(seg.segment(text), (part) => part.segment);
  }
  // Simple fallback splitting on whitespace and punctuation
  return text.split(/(\s+|[.,!?;:()"'“”]+)/).filter(Boolean);
}

export function isThaiText(text: string): boolean {
  return /[\u0E00-\u0E7F]/.test(text);
}
