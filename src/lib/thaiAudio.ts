export interface SpeakResult {
  supported: boolean;
  usedThaiVoice: boolean;
  voiceName?: string;
}

const PREFERRED_VOICE_PATTERNS = [
  /premwadee.*neural/i,
  /niwat.*neural/i,
  /natural/i,
  /neural/i,
  /google.*ไทย|google.*thai/i,
  /kanya/i, // Apple enhanced Thai voice
  /narisa/i,
  /premwadee/i,
  /niwat/i,
];

function voiceQualityScore(voice: SpeechSynthesisVoice): number {
  const hay = `${voice.name} ${voice.voiceURI}`;
  let score = 0;
  if (voice.lang.toLowerCase() === 'th-th') score += 10;
  else if (voice.lang.toLowerCase().startsWith('th')) score += 5;
  else return -1;

  for (let i = 0; i < PREFERRED_VOICE_PATTERNS.length; i++) {
    if (PREFERRED_VOICE_PATTERNS[i].test(hay)) {
      score += 100 - i * 8;
      break;
    }
  }
  // Prefer remote/online neural voices slightly over robotic offline SAPI voices
  if (!voice.localService) score += 6;
  return score;
}

export function getThaiVoices(): SpeechSynthesisVoice[] {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return [];
  return window.speechSynthesis
    .getVoices()
    .filter((v) => v.lang.toLowerCase().startsWith('th'))
    .sort((a, b) => voiceQualityScore(b) - voiceQualityScore(a));
}

export function hasThaiVoiceAvailable(): boolean {
  return getThaiVoices().length > 0;
}

let activePreferredVoiceName: string | undefined;

export function setPreferredThaiVoice(name?: string): void {
  activePreferredVoiceName = name;
}

export function getBestThaiVoice(preferredName?: string): SpeechSynthesisVoice | null {
  const voices = getThaiVoices();
  if (voices.length === 0) return null;
  const targetName = preferredName ?? activePreferredVoiceName;
  if (targetName) {
    const exact = voices.find((v) => v.name === targetName);
    if (exact) return exact;
  }
  return voices[0];
}

export function speakThai(
  text: string,
  rate: 0.7 | 1 = 1,
  preferredVoiceName?: string
): SpeakResult {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    return { supported: false, usedThaiVoice: false };
  }

  try {
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'th-TH';
    utterance.rate = rate;

    const chosen = getBestThaiVoice(preferredVoiceName);
    if (chosen) {
      utterance.voice = chosen;
    }

    window.speechSynthesis.speak(utterance);
    return {
      supported: true,
      usedThaiVoice: Boolean(chosen),
      voiceName: chosen?.name,
    };
  } catch {
    return { supported: false, usedThaiVoice: false };
  }
}
