// Hybrid Japanese Speech Synthesis + Lightweight WebAudio Micro-SFX Engine

let cachedVoices: SpeechSynthesisVoice[] = [];
let audioCtx: AudioContext | null = null;

function loadVoices(): SpeechSynthesisVoice[] {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return [];
  const voices = window.speechSynthesis.getVoices();
  if (voices.length > 0) {
    cachedVoices = voices;
  }
  return cachedVoices;
}

if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
  loadVoices();
  window.speechSynthesis.onvoiceschanged = () => {
    loadVoices();
  };
}

export function getJapaneseVoices(): SpeechSynthesisVoice[] {
  const all = loadVoices();
  return all.filter((v) => v.lang.toLowerCase().startsWith('ja'));
}

function pickBestJapaneseVoice(gender: 'female' | 'male'): SpeechSynthesisVoice | null {
  const jaVoices = getJapaneseVoices();
  if (jaVoices.length === 0) return null;

  const maleHints = ['ichiro', 'keita', 'otoya', 'daichi', 'naoki', 'male', 'man', 'takumi'];
  const femaleHints = ['haruka', 'ayumi', 'nanami', 'kyoko', 'sayaka', 'shiori', 'mayu', 'female', 'woman', 'google'];

  const hints = gender === 'male' ? maleHints : femaleHints;

  for (const hint of hints) {
    const found = jaVoices.find((v) => v.name.toLowerCase().includes(hint));
    if (found) return found;
  }

  return jaVoices[0];
}

// Single kana reading tweaks so Japanese TTS pronounces the pure syllable instead of grammatical particles
const SINGLE_KANA_TTS_MAP: Record<string, string> = {
  'は': 'はっ',
  'へ': 'へっ',
  'を': 'お',
  'ハ': 'はっ',
  'ヘ': 'へっ',
  'ヲ': 'お',
  'っ': 'つ',
  'ッ': 'つ',
  'ー': 'あー',
};

export interface SpeakOptions {
  gender?: 'female' | 'male';
  rate?: number;
  force?: boolean;
  soundEnabled?: boolean;
  isSingleKana?: boolean;
}

export function stopSpeaking(): void {
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    window.speechSynthesis.cancel();
  }
}

export function speakJapanese(text: string, opts: SpeakOptions = {}): void {
  const {
    gender = 'female',
    rate = 1.0,
    force = false,
    soundEnabled = true,
    isSingleKana = false,
  } = opts;

  if (!force && !soundEnabled) return;
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
  if (!text.trim()) return;

  try {
    window.speechSynthesis.cancel();

    const speakText = isSingleKana && SINGLE_KANA_TTS_MAP[text] ? SINGLE_KANA_TTS_MAP[text] : text;
    const utterance = new SpeechSynthesisUtterance(speakText);
    utterance.lang = 'ja-JP';
    utterance.rate = Math.min(1.4, Math.max(0.55, rate));
    utterance.pitch = gender === 'male' ? 0.92 : 1.04;

    const voice = pickBestJapaneseVoice(gender);
    if (voice) {
      utterance.voice = voice;
    }

    window.speechSynthesis.speak(utterance);
  } catch {
    // Gracefully ignore speech errors in headless/restricted environments
  }
}

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (!audioCtx) {
    const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Ctx) return null;
    audioCtx = new Ctx();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

export function playSfx(kind: 'correct' | 'wrong' | 'combo' | 'badge' | 'stroke', enabled: boolean): void {
  if (!enabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime;

  const playTone = (freq: number, start: number, duration: number, type: OscillatorType, gainPeak: number) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, start);
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(gainPeak, start + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(start);
    osc.stop(start + duration + 0.02);
  };

  if (kind === 'correct') {
    playTone(587.33, now, 0.11, 'sine', 0.09); // D5
    playTone(880, now + 0.07, 0.16, 'sine', 0.1); // A5
  } else if (kind === 'combo') {
    playTone(659.25, now, 0.09, 'triangle', 0.09);
    playTone(880, now + 0.06, 0.1, 'triangle', 0.1);
    playTone(1174.66, now + 0.12, 0.18, 'triangle', 0.11);
  } else if (kind === 'wrong') {
    playTone(230, now, 0.12, 'sawtooth', 0.05);
    playTone(180, now + 0.08, 0.16, 'sawtooth', 0.05);
  } else if (kind === 'stroke') {
    playTone(740, now, 0.07, 'sine', 0.06);
  } else if (kind === 'badge') {
    playTone(523.25, now, 0.12, 'triangle', 0.09);
    playTone(659.25, now + 0.09, 0.12, 'triangle', 0.1);
    playTone(783.99, now + 0.18, 0.14, 'triangle', 0.11);
    playTone(1046.5, now + 0.28, 0.28, 'triangle', 0.12);
  }
}
