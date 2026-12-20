export interface SpeakResult {
  supported: boolean;
  usedThaiVoice: boolean;
}

export function hasThaiVoiceAvailable(): boolean {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return false;
  const voices = window.speechSynthesis.getVoices();
  return voices.some((v) => v.lang.toLowerCase().startsWith('th'));
}

export function speakThai(text: string, rate: 0.7 | 1 = 1): SpeakResult {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    return { supported: false, usedThaiVoice: false };
  }

  try {
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'th-TH';
    utterance.rate = rate;

    const voices = window.speechSynthesis.getVoices();
    const thaiVoice = voices.find((v) => v.lang.toLowerCase().startsWith('th'));
    if (thaiVoice) {
      utterance.voice = thaiVoice;
    }

    window.speechSynthesis.speak(utterance);
    return { supported: true, usedThaiVoice: Boolean(thaiVoice) };
  } catch {
    return { supported: false, usedThaiVoice: false };
  }
}
