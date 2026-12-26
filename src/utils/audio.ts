// Native Japanese Neural Voice Engine (Distinct Female & Male) + WebAudio Micro-SFX

let cachedVoices: SpeechSynthesisVoice[] = [];
let audioCtx: AudioContext | null = null;
let activePlayToken = 0;
let activeHtmlAudio: HTMLAudioElement | null = null;
const ttsAudioUrlCache = new Map<string, string>();
let defaultFemaleVoiceName = '';
let defaultMaleVoiceName = '';

export function setDefaultPreferredVoices(femaleName: string, maleName: string): void {
  defaultFemaleVoiceName = femaleName;
  defaultMaleVoiceName = maleName;
}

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

const FEMALE_NAME_HINTS = [
  'nanami',
  'shiori',
  'mayu',
  'aoi',
  'kyoko',
  'o-ren',
  'google 日本語',
  'google japanese',
  'sayaka',
  'ayumi',
  'haruka',
  'female',
  'woman',
];

const MALE_NAME_HINTS = [
  'keita',
  'daichi',
  'naoki',
  'otoya',
  'hattori',
  'ichiro',
  'takumi',
  'kenji',
  'male',
  'man',
];

function scoreVoiceQuality(v: SpeechSynthesisVoice): number {
  const name = v.name.toLowerCase();
  let score = 0;

  // Tier 1: Cloud Neural / Natural voices (Edge Nanami & Keita, Siri Enhanced, etc.)
  if (name.includes('natural') || name.includes('neural') || name.includes('online')) score += 100;
  // Tier 2: Google native Japanese voice (Chrome / Android)
  if (name.includes('google')) score += 85;
  // Tier 3: Apple native Japanese voices (macOS / iOS)
  if (name.includes('kyoko') || name.includes('otoya') || name.includes('o-ren') || name.includes('hattori')) {
    score += 75;
  }
  // Tier 4: Modern Microsoft voices over older Haruka
  if (name.includes('nanami') || name.includes('keita') || name.includes('daichi') || name.includes('shiori')) {
    score += 30;
  }
  if (name.includes('sayaka') || name.includes('ayumi') || name.includes('ichiro')) score += 20;
  if (name.includes('haruka')) score += 10;

  // Slight bonus for exact ja-JP locale
  if (v.lang.toLowerCase() === 'ja-jp') score += 5;

  return score;
}

function isLikelyMaleVoice(v: SpeechSynthesisVoice): boolean {
  const name = v.name.toLowerCase();
  return MALE_NAME_HINTS.some((h) => name.includes(h));
}

function isLikelyFemaleVoice(v: SpeechSynthesisVoice): boolean {
  const name = v.name.toLowerCase();
  return FEMALE_NAME_HINTS.some((h) => name.includes(h)) && !isLikelyMaleVoice(v);
}

export interface VoiceSelectionResult {
  voice: SpeechSynthesisVoice | null;
  isDistinctGenderMatch: boolean;
}

export function pickBestJapaneseVoice(
  gender: 'female' | 'male',
  preferredVoiceName?: string
): VoiceSelectionResult {
  const jaVoices = getJapaneseVoices();
  if (jaVoices.length === 0) return { voice: null, isDistinctGenderMatch: false };

  const effectivePreferred =
    preferredVoiceName || (gender === 'male' ? defaultMaleVoiceName : defaultFemaleVoiceName);

  if (effectivePreferred) {
    const exact = jaVoices.find((v) => v.name === effectivePreferred);
    if (exact) return { voice: exact, isDistinctGenderMatch: true };
  }

  const sorted = [...jaVoices].sort((a, b) => scoreVoiceQuality(b) - scoreVoiceQuality(a));

  if (gender === 'male') {
    const maleMatch = sorted.find(isLikelyMaleVoice);
    if (maleMatch) return { voice: maleMatch, isDistinctGenderMatch: true };
    // Chrome's cloud "Google 日本語" ignores utterance.pitch completely!
    // Prefer a local OS Japanese voice (which honors pitch=0.72) if one is available.
    const localPitchable = sorted.find((v) => v.localService);
    return { voice: localPitchable ?? sorted[0], isDistinctGenderMatch: false };
  }

  const femaleMatch = sorted.find(isLikelyFemaleVoice);
  if (femaleMatch) return { voice: femaleMatch, isDistinctGenderMatch: true };

  // Fallback to non-male or top voice
  const nonMale = sorted.find((v) => !isLikelyMaleVoice(v));
  return { voice: nonMale ?? sorted[0], isDistinctGenderMatch: Boolean(nonMale) };
}

export function getVoiceCapabilities(): {
  totalJaVoices: number;
  hasDedicatedFemale: boolean;
  hasDedicatedMale: boolean;
  isCloudSingleVoiceOnly: boolean;
  bestFemaleName: string | null;
  bestMaleName: string | null;
} {
  const ja = getJapaneseVoices();
  const female = pickBestJapaneseVoice('female');
  const male = pickBestJapaneseVoice('male');
  const isCloudSingleVoiceOnly =
    !male.isDistinctGenderMatch &&
    (ja.length === 0 || ja.every((v) => !v.localService));
  return {
    totalJaVoices: ja.length,
    hasDedicatedFemale: female.isDistinctGenderMatch && female.voice !== null,
    hasDedicatedMale: male.isDistinctGenderMatch && male.voice !== null,
    isCloudSingleVoiceOnly,
    bestFemaleName: female.voice?.name ?? null,
    bestMaleName: male.voice?.name ?? null,
  };
}

// Pure kana syllable mapping so single characters never get misread as grammatical particles
const SINGLE_KANA_TTS_MAP: Record<string, string> = {
  'は': 'ハ',
  'へ': 'ヘ',
  'を': 'オ',
  'ん': 'ン',
  'ぢ': 'ジ',
  'づ': 'ズ',
  'っ': 'ツ',
  'ッ': 'ツ',
  'ー': 'アー',
};

function prepareJapaneseForTts(text: string, isSingleKana: boolean): string {
  const trimmed = text.trim();
  if (isSingleKana && SINGLE_KANA_TTS_MAP[trimmed]) {
    return SINGLE_KANA_TTS_MAP[trimmed];
  }
  // Remove artificial learner spaces inside Japanese sentences so pitch accent & rhythm flow naturally!
  return trimmed.replace(/[ \u3000]+/g, '');
}

export interface SpeakOptions {
  gender?: 'female' | 'male';
  preferredVoiceName?: string;
  rate?: number;
  force?: boolean;
  soundEnabled?: boolean;
  isSingleKana?: boolean;
}

export function stopSpeaking(): void {
  activePlayToken++;
  if (activeHtmlAudio) {
    try {
      activeHtmlAudio.pause();
      activeHtmlAudio.currentTime = 0;
    } catch {
      // ignore
    }
    activeHtmlAudio = null;
  }
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    window.speechSynthesis.cancel();
  }
}

/**
 * Lightweight cached audio player via same-origin Cloudflare Pages Function (/api/tts)
 * for deployed browsers lacking a dedicated native male/Japanese voice (e.g. Chrome Windows).
 * Disabled on localhost/offline so local static previews stay 100% console-error-free.
 */
async function tryPlayCachedJapaneseAudio(
  speakText: string,
  gender: 'female' | 'male',
  rate: number,
  token: number
): Promise<boolean> {
  if (typeof window === 'undefined' || typeof Audio === 'undefined') return false;
  if (typeof navigator !== 'undefined' && navigator.onLine === false) return false;
  const host = window.location.hostname;
  if (host === 'localhost' || host === '127.0.0.1' || window.location.protocol === 'file:') {
    return false;
  }
  if (speakText.length > 120) return false;

  try {
    let audioUrl = ttsAudioUrlCache.get(speakText);
    if (!audioUrl) {
      const endpoint = `/api/tts?q=${encodeURIComponent(speakText)}`;
      const res = await fetch(endpoint);
      if (!res.ok) return false;
      const blob = await res.blob();
      if (blob.size < 200) return false;
      audioUrl = URL.createObjectURL(blob);
      // Cap cache size to 80 clips to stay ultra-light on memory
      if (ttsAudioUrlCache.size >= 80) {
        const oldestKey = ttsAudioUrlCache.keys().next().value;
        if (oldestKey) {
          const oldUrl = ttsAudioUrlCache.get(oldestKey);
          if (oldUrl) URL.revokeObjectURL(oldUrl);
          ttsAudioUrlCache.delete(oldestKey);
        }
      }
      ttsAudioUrlCache.set(speakText, audioUrl);
    }

    if (token !== activePlayToken) return true;

    return await new Promise<boolean>((resolve) => {
      const audio = new Audio(audioUrl);
      activeHtmlAudio = audio;
      const clampedRate = Math.min(1.3, Math.max(0.65, rate));
      if (gender === 'male') {
        // Lower vocal formant subtly without sounding robotic
        const mediaEl = audio as HTMLAudioElement & {
          preservesPitch?: boolean;
          webkitPreservesPitch?: boolean;
        };
        mediaEl.preservesPitch = false;
        mediaEl.webkitPreservesPitch = false;
        audio.playbackRate = Math.max(0.76, Math.min(0.95, clampedRate * 0.87));
      } else {
        audio.playbackRate = clampedRate;
      }

      let doneFlag = false;
      const finish = (ok: boolean) => {
        if (doneFlag) return;
        doneFlag = true;
        if (activeHtmlAudio === audio) activeHtmlAudio = null;
        resolve(ok);
      };

      audio.onended = () => finish(true);
      audio.onerror = () => finish(false);
      audio.play().catch(() => finish(false));
    });
  } catch {
    return false;
  }
}

export function speakJapanese(text: string, opts: SpeakOptions = {}): void {
  void speakJapaneseAsync(text, opts);
}

/**
 * Promise-based Japanese speech synthesis for reliable turn-by-turn roleplay & dialogue sequencing.
 * Uses native ja-JP neural voices when available, with cached audio fallback for single-voice browsers.
 */
export async function speakJapaneseAsync(text: string, opts: SpeakOptions = {}): Promise<void> {
  const {
    gender = 'female',
    preferredVoiceName,
    rate = 1.0,
    force = false,
    soundEnabled = true,
    isSingleKana = false,
  } = opts;

  if (!force && !soundEnabled) return;
  if (typeof window === 'undefined') return;
  if (!text.trim()) return;

  const token = ++activePlayToken;
  if (activeHtmlAudio) {
    try {
      activeHtmlAudio.pause();
    } catch {
      // ignore
    }
    activeHtmlAudio = null;
  }

  const speakText = prepareJapaneseForTts(text, isSingleKana);
  const picked = pickBestJapaneseVoice(gender, preferredVoiceName);

  // If browser lacks any Japanese voice OR lacks a dedicated/pitchable male voice, try cached audio first
  const needsCachedFallback =
    !picked.voice || (gender === 'male' && !picked.isDistinctGenderMatch && !picked.voice.localService);

  if (needsCachedFallback) {
    const played = await tryPlayCachedJapaneseAudio(speakText, gender, rate, token);
    if (played || token !== activePlayToken) return;
  }

  if (!('speechSynthesis' in window)) return;

  return new Promise<void>((resolve) => {
    try {
      window.speechSynthesis.cancel();

      const utterance = new SpeechSynthesisUtterance(speakText);
      utterance.lang = 'ja-JP';

      if (picked.voice) {
        utterance.voice = picked.voice;
      }

      const clampedRate = Math.min(1.35, Math.max(0.55, rate));
      if (picked.isDistinctGenderMatch) {
        // Real dedicated male or female Japanese voice -> keep natural native pitch!
        utterance.rate = clampedRate;
        utterance.pitch = 1.0;
      } else if (gender === 'male') {
        // Fallback when no dedicated male JP voice is installed
        utterance.rate = Math.max(0.65, clampedRate * 0.92);
        utterance.pitch = 0.68;
      } else {
        utterance.rate = clampedRate;
        utterance.pitch = 1.06;
      }

      let settled = false;
      const done = () => {
        if (settled) return;
        settled = true;
        resolve();
      };

      utterance.onend = done;
      utterance.onerror = done;

      // Safety fallback timeout in case browser speechSynthesis drops onend event
      const maxWaitMs = Math.max(3500, speakText.length * 420 + 2500);
      const fallbackTimer = window.setTimeout(done, maxWaitMs);

      utterance.onend = () => {
        window.clearTimeout(fallbackTimer);
        done();
      };
      utterance.onerror = () => {
        window.clearTimeout(fallbackTimer);
        done();
      };

      // Tiny micro-delay after cancel() prevents Chrome from occasionally swallowing speech
      window.setTimeout(() => {
        if (token !== activePlayToken) {
          window.clearTimeout(fallbackTimer);
          done();
          return;
        }
        window.speechSynthesis.speak(utterance);
      }, 25);
    } catch {
      resolve();
    }
  });
}

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (!audioCtx) {
    const Ctx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Ctx) return null;
    audioCtx = new Ctx();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

export function playSfx(
  kind: 'correct' | 'wrong' | 'combo' | 'badge' | 'stroke',
  enabled: boolean
): void {
  if (!enabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime;

  const playTone = (
    freq: number,
    start: number,
    duration: number,
    type: OscillatorType,
    gainPeak: number
  ) => {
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
    playTone(587.33, now, 0.11, 'sine', 0.09);
    playTone(880, now + 0.07, 0.16, 'sine', 0.1);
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
