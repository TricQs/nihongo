// Native Japanese Neural Voice Engine (Distinct Female & Male) + WebAudio Micro-SFX

let cachedVoices: SpeechSynthesisVoice[] = [];
let audioCtx: AudioContext | null = null;
let activePlayToken = 0;
let activeHtmlAudio: HTMLAudioElement | null = null;
let cancelActiveAudio: (() => void) | null = null;
let lastAudioActiveAt = 0;
let keepAliveOsc: OscillatorNode | null = null;
let keepAliveTimer: number | null = null;

interface CachedTtsClip {
  raw: ArrayBuffer;
  buffer?: AudioBuffer;
  blobUrl?: string;
}

const ttsClipCache = new Map<string, CachedTtsClip>();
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

// Pure kana syllable mapping so single characters never get misread as weak grammatical particles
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

function hiraganaToKatakana(str: string): string {
  let out = '';
  for (const ch of str) {
    const code = ch.charCodeAt(0);
    if (code >= 0x3041 && code <= 0x3096) {
      out += String.fromCharCode(code + 0x60);
    } else {
      out += ch;
    }
  }
  return out;
}

function prepareJapaneseForTts(text: string, isSingleKana: boolean): string {
  const trimmed = text.trim();
  const units = Array.from(trimmed);
  const treatAsSingleKana =
    isSingleKana ||
    (units.length === 1 && /[\u3041-\u3096\u30A1-\u30FAー]/.test(trimmed)) ||
    (units.length === 2 && /^[\u3041-\u3096][ゃゅょぁぃぅぇぉ]$/.test(trimmed));

  if (treatAsSingleKana) {
    if (SINGLE_KANA_TTS_MAP[trimmed]) {
      return SINGLE_KANA_TTS_MAP[trimmed];
    }
    // Converting standalone Hiragana syllables (e.g. で/と/が/に/の) to Katakana guarantees
    // crisp full-stress standalone pronunciation instead of weak unstressed particle reading.
    return hiraganaToKatakana(trimmed);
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
  if (cancelActiveAudio) {
    const cancel = cancelActiveAudio;
    cancelActiveAudio = null;
    cancel();
  }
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

function canUseCachedTtsProxy(speakText: string): boolean {
  if (typeof window === 'undefined' || typeof Audio === 'undefined') return false;
  if (typeof navigator !== 'undefined' && navigator.onLine === false) return false;
  const host = window.location.hostname;
  if (host === 'localhost' || host === '127.0.0.1' || window.location.protocol === 'file:') {
    return false;
  }
  return speakText.length > 0 && speakText.length <= 120;
}

/**
 * Wakes up idle Windows WASAPI / Realtek / Bluetooth A2DP audio output with an inaudible
 * (-62 dB) carrier pulse BEFORE speech sample 0 begins, preventing clipped opening consonants
 * (e.g. "de" sounding like "-e"). Also holds output warm briefly for rapid back-to-back clicks.
 */
async function ensureAudioHardwareAwake(): Promise<{ ctx: AudioContext | null; leadInSec: number }> {
  const ctx = getAudioContext();
  if (!ctx) return { ctx: null, leadInSec: 0 };

  if (ctx.state === 'suspended') {
    await Promise.race([
      ctx.resume().catch(() => undefined),
      new Promise<void>((r) => window.setTimeout(r, 140)),
    ]);
  }
  if (ctx.state !== 'running') return { ctx: null, leadInSec: 0 };

  const wasIdle = Date.now() - lastAudioActiveAt > 1200;
  const leadInSec = wasIdle ? 0.19 : 0.045;

  // Keep an inaudible ultra-quiet carrier running during lead-in & for 3s afterward so DAC/BT stays unmuted
  if (keepAliveTimer !== null) {
    window.clearTimeout(keepAliveTimer);
    keepAliveTimer = null;
  }
  if (!keepAliveOsc) {
    try {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(180, ctx.currentTime);
      gain.gain.setValueAtTime(0.0008, ctx.currentTime); // ~ -62 dB: completely inaudible, keeps DAC/BT awake
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      keepAliveOsc = osc;
    } catch {
      keepAliveOsc = null;
    }
  }

  lastAudioActiveAt = Date.now();
  return { ctx, leadInSec };
}

function scheduleKeepAliveRelease(extraMs = 3000): void {
  lastAudioActiveAt = Date.now();
  if (keepAliveTimer !== null) window.clearTimeout(keepAliveTimer);
  keepAliveTimer = window.setTimeout(() => {
    keepAliveTimer = null;
    if (keepAliveOsc) {
      try {
        keepAliveOsc.stop();
        keepAliveOsc.disconnect();
      } catch {
        // ignore
      }
      keepAliveOsc = null;
    }
  }, extraMs);
}

async function fetchTtsClip(speakText: string): Promise<CachedTtsClip | null> {
  const existing = ttsClipCache.get(speakText);
  if (existing) return existing;

  const endpoint = `/api/tts?q=${encodeURIComponent(speakText)}`;
  const res = await fetch(endpoint);
  if (!res.ok) return null;
  const contentType = res.headers.get('content-type') ?? '';
  if (!contentType.includes('audio')) return null;
  const raw = await res.arrayBuffer();
  if (raw.byteLength < 200) return null;

  const clip: CachedTtsClip = { raw };
  // Cap cache size to 80 clips to stay ultra-light on memory
  if (ttsClipCache.size >= 80) {
    const oldestKey = ttsClipCache.keys().next().value;
    if (oldestKey) {
      const oldClip = ttsClipCache.get(oldestKey);
      if (oldClip?.blobUrl) URL.revokeObjectURL(oldClip.blobUrl);
      ttsClipCache.delete(oldestKey);
    }
  }
  ttsClipCache.set(speakText, clip);
  return clip;
}

/**
 * Lightweight cached audio player via same-origin Cloudflare Pages Function (/api/tts).
 * Decodes MP3 via Web Audio API with automatic hardware wake-up pre-roll so short kana plosives
 * (de, te, ka, ta, pa) never lose their initial consonant on Bluetooth/Windows audio drivers.
 */
async function tryPlayCachedJapaneseAudio(
  speakText: string,
  gender: 'female' | 'male',
  rate: number,
  token: number
): Promise<boolean> {
  if (!canUseCachedTtsProxy(speakText)) return false;

  try {
    // Wake hardware in parallel with fetching/looking up the cached clip
    const [wake, clip] = await Promise.all([
      ensureAudioHardwareAwake(),
      fetchTtsClip(speakText),
    ]);
    if (!clip) return false;
    if (token !== activePlayToken) return true;

    const clampedRate = Math.min(1.3, Math.max(0.65, rate));
    const usePitchPreservingHtmlAudio = gender === 'female' && Math.abs(clampedRate - 1.0) >= 0.06;

    // Path 1 (Default): Sample-accurate Web Audio API AudioBufferSourceNode with pre-roll wake-up
    if (wake.ctx && !usePitchPreservingHtmlAudio) {
      try {
        if (!clip.buffer) {
          clip.buffer = await wake.ctx.decodeAudioData(clip.raw.slice(0));
        }
        if (token !== activePlayToken) return true;

        const ctx = wake.ctx;
        const decoded = clip.buffer;
        const playbackRate =
          gender === 'male'
            ? Math.max(0.76, Math.min(0.94, clampedRate * 0.87))
            : 1.0;

        return await new Promise<boolean>((resolve) => {
          const source = ctx.createBufferSource();
          const gain = ctx.createGain();
          source.buffer = decoded;
          source.playbackRate.value = playbackRate;

          const startAt = ctx.currentTime + wake.leadInSec;
          // Soft 4ms anti-pop envelope at exact clip start
          gain.gain.setValueAtTime(0.0001, startAt);
          gain.gain.linearRampToValueAtTime(1.0, startAt + 0.004);

          source.connect(gain);
          gain.connect(ctx.destination);

          let doneFlag = false;
          const expectedMs = Math.ceil((decoded.duration / playbackRate + wake.leadInSec) * 1000);
          const safetyTimer = window.setTimeout(() => finish(true), expectedMs + 1500);

          const finish = (ok: boolean) => {
            if (doneFlag) return;
            doneFlag = true;
            window.clearTimeout(safetyTimer);
            if (cancelActiveAudio === abort) cancelActiveAudio = null;
            scheduleKeepAliveRelease(3000);
            resolve(ok);
          };

          const abort = () => {
            try {
              source.stop();
              source.disconnect();
              gain.disconnect();
            } catch {
              // ignore
            }
            finish(true);
          };

          cancelActiveAudio = abort;
          source.onended = () => finish(true);
          source.start(startAt);
        });
      } catch {
        // Fall through cleanly to HTMLAudioElement if decodeAudioData fails
      }
    }

    // Path 2: Pitch-preserving slow/fast female speed (e.g. Stage 7 0.65x) or AudioContext fallback
    if (wake.leadInSec > 0) {
      await new Promise<void>((r) => window.setTimeout(r, Math.round(wake.leadInSec * 1000)));
      if (token !== activePlayToken) return true;
    }

    if (!clip.blobUrl) {
      clip.blobUrl = URL.createObjectURL(new Blob([clip.raw], { type: 'audio/mpeg' }));
    }

    return await new Promise<boolean>((resolve) => {
      const audio = new Audio(clip.blobUrl);
      activeHtmlAudio = audio;
      if (gender === 'male') {
        const mediaEl = audio as HTMLAudioElement & {
          preservesPitch?: boolean;
          webkitPreservesPitch?: boolean;
        };
        mediaEl.preservesPitch = false;
        mediaEl.webkitPreservesPitch = false;
        audio.playbackRate = Math.max(0.6, Math.min(0.95, clampedRate * 0.87));
      } else {
        audio.playbackRate = clampedRate;
      }

      let doneFlag = false;
      const safetyMs = Math.max(4000, speakText.length * 450 + 2500);
      const safetyTimer = window.setTimeout(() => finish(true), safetyMs);

      const finish = (ok: boolean) => {
        if (doneFlag) return;
        doneFlag = true;
        window.clearTimeout(safetyTimer);
        if (activeHtmlAudio === audio) activeHtmlAudio = null;
        if (cancelActiveAudio === abort) cancelActiveAudio = null;
        scheduleKeepAliveRelease(3000);
        resolve(ok);
      };

      const abort = () => {
        try {
          audio.pause();
          audio.currentTime = 0;
        } catch {
          // ignore
        }
        finish(true);
      };

      cancelActiveAudio = abort;
      audio.onended = () => finish(true);
      audio.onerror = () => finish(false);
      audio.play().catch(() => finish(false));
    });
  } catch {
    return false;
  }
}

async function speakWithSpeechSynthesis(
  speakText: string,
  gender: 'female' | 'male',
  rate: number,
  picked: VoiceSelectionResult,
  token: number,
  allowFallbackOnSilence: boolean
): Promise<boolean> {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    return false;
  }

  // Wake audio output briefly before OS speechSynthesis speaks to prevent clipped opening syllables
  const wake = await ensureAudioHardwareAwake();
  if (token !== activePlayToken) return true;
  const preDelayMs = Math.max(25, Math.round(wake.leadInSec * 700));

  return new Promise<boolean>((resolve) => {
    try {
      window.speechSynthesis.cancel();
      // Chrome Windows occasionally gets wedged in a paused SpeechSynthesis state
      if (typeof window.speechSynthesis.resume === 'function') {
        window.speechSynthesis.resume();
      }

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
      let started = false;
      let startWatchdog: number | null = null;
      const maxWaitMs = Math.max(3500, speakText.length * 420 + 2500);

      const done = (ok: boolean) => {
        if (settled) return;
        settled = true;
        window.clearTimeout(fallbackTimer);
        if (startWatchdog !== null) window.clearTimeout(startWatchdog);
        if (cancelActiveAudio === abort) cancelActiveAudio = null;
        scheduleKeepAliveRelease(3000);
        resolve(ok);
      };

      const abort = () => {
        window.speechSynthesis.cancel();
        done(true);
      };

      cancelActiveAudio = abort;

      const fallbackTimer = window.setTimeout(() => done(started), maxWaitMs);

      utterance.onstart = () => {
        started = true;
        if (startWatchdog !== null) {
          window.clearTimeout(startWatchdog);
          startWatchdog = null;
        }
      };

      utterance.onend = () => {
        done(started || !allowFallbackOnSilence);
      };

      utterance.onerror = () => {
        done(false);
      };

      window.setTimeout(() => {
        if (token !== activePlayToken) {
          done(true);
          return;
        }
        if (typeof window.speechSynthesis.resume === 'function') {
          window.speechSynthesis.resume();
        }
        window.speechSynthesis.speak(utterance);

        if (allowFallbackOnSilence) {
          startWatchdog = window.setTimeout(() => {
            if (!started && !settled) {
              window.speechSynthesis.cancel();
              done(false);
            }
          }, 750);
        }
      }, preDelayMs);
    } catch {
      resolve(false);
    }
  });
}

export function speakJapanese(text: string, opts: SpeakOptions = {}): void {
  void speakJapaneseAsync(text, opts);
}

/**
 * Promise-based Japanese speech synthesis for reliable Stage 7 listening & turn-by-turn roleplay.
 * Prefers edge-cached native Japanese MP3 (/api/tts) on deployed origins for universal reliability,
 * while honoring explicit OS voices and dedicated native neural male voices with silence watchdog.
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
  if (cancelActiveAudio) {
    const prevCancel = cancelActiveAudio;
    cancelActiveAudio = null;
    prevCancel();
  }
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
  const proxyAvailable = canUseCachedTtsProxy(speakText);

  const hasExplicitVoice = Boolean(
    preferredVoiceName || (gender === 'male' ? defaultMaleVoiceName : defaultFemaleVoiceName)
  );
  const hasDedicatedNativeMale = gender === 'male' && picked.isDistinctGenderMatch && picked.voice !== null;

  // Prefer edge-cached /api/tts MP3 on deployed origins unless user explicitly chose a custom OS voice
  // or a dedicated native neural male voice (Keita/Otoya) is available.
  const preferProxyFirst = proxyAvailable && !hasExplicitVoice && !hasDedicatedNativeMale;

  if (preferProxyFirst) {
    const played = await tryPlayCachedJapaneseAudio(speakText, gender, rate, token);
    if (played || token !== activePlayToken) return;
    await speakWithSpeechSynthesis(speakText, gender, rate, picked, token, false);
    return;
  }

  const spoke = await speakWithSpeechSynthesis(speakText, gender, rate, picked, token, proxyAvailable);
  if (spoke || token !== activePlayToken) return;

  if (proxyAvailable) {
    await tryPlayCachedJapaneseAudio(speakText, gender, rate, token);
  }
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
  lastAudioActiveAt = Date.now();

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
