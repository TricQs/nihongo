import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  BookMarked,
  CheckCircle2,
  Eye,
  EyeOff,
  MessageCircle,
  Mic,
  MicOff,
  Play,
  Puzzle,
  RotateCcw,
  Save,
  Square,
  Trash2,
  Users,
  Volume2,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import {
  KAIWA_SCENARIOS,
  KaiwaLine,
  NIKKI_PROMPTS,
  NIKKI_QUICK_PHRASES,
  SENTENCE_BUILDERS,
} from '../data/curriculumData';
import { getVoiceCapabilities, playSfx, speakJapanese, speakJapaneseAsync, stopSpeaking } from '../utils/audio';
import { convertRomajiToKana } from '../utils/romajiToKana';
import { getDateKey } from '../utils/storage';

type PracticeTab = 'builder' | 'kaiwa' | 'nikki';

function deterministicShuffle(arr: string[], seed: number): string[] {
  const copy = [...arr];
  let s = seed + 17;
  for (let i = copy.length - 1; i > 0; i--) {
    s = (s * 9301 + 49297) % 233280;
    const j = s % (i + 1);
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function computeJapaneseSimilarity(spoken: string, target: string): number {
  const clean = (s: string) => s.replace(/[\s。、？！.,!?・「」]/g, '').trim();
  const a = Array.from(clean(spoken));
  const b = Array.from(clean(target));
  if (a.length === 0 || b.length === 0) return 0;
  const counts = new Map<string, number>();
  for (const ch of b) counts.set(ch, (counts.get(ch) ?? 0) + 1);
  let matched = 0;
  for (const ch of a) {
    const c = counts.get(ch) ?? 0;
    if (c > 0) {
      matched++;
      counts.set(ch, c - 1);
    }
  }
  return Math.min(100, Math.round((matched / Math.max(a.length, b.length)) * 100));
}

interface SpeechRecognitionLike {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  onresult: ((e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
  onerror: (() => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

type SpeechRecognitionCtor = new () => SpeechRecognitionLike;

function getSpeechRecognitionCtor(): SpeechRecognitionCtor | null {
  if (typeof window === 'undefined') return null;
  const w = window as unknown as {
    SpeechRecognition?: SpeechRecognitionCtor;
    webkitSpeechRecognition?: SpeechRecognitionCtor;
  };
  return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null;
}

export const PracticePage: React.FC = () => {
  const {
    progress,
    settings,
    markSentenceSolved,
    toggleKaiwaCompleted,
    saveNikkiEntry,
    deleteNikkiEntry,
  } = useApp();

  const [tab, setTab] = useState<PracticeTab>('builder');

  // --- Sentence Builder state ---
  const [sbIdx, setSbIdx] = useState(0);
  const [pickedIndices, setPickedIndices] = useState<number[]>([]);
  const [sbStatus, setSbStatus] = useState<'idle' | 'correct' | 'wrong'>('idle');

  const currentSb = SENTENCE_BUILDERS[sbIdx] ?? SENTENCE_BUILDERS[0];
  const shuffledTokens = useMemo(
    () => deterministicShuffle(currentSb.tokens, sbIdx * 31 + currentSb.tokens.length),
    [currentSb, sbIdx]
  );

  const builtSentence = pickedIndices.map((i) => shuffledTokens[i]).join('');
  const targetSentence = currentSb.tokens.join('');

  const selectSb = (idx: number) => {
    setSbIdx(idx);
    setPickedIndices([]);
    setSbStatus('idle');
  };

  const checkSentence = () => {
    if (builtSentence === targetSentence) {
      setSbStatus('correct');
      markSentenceSolved(currentSb.id);
      playSfx('correct', settings.sfxEnabled);
      speakJapanese(targetSentence, {
        gender: settings.voiceGender,
        rate: settings.voiceRate,
        force: true,
      });
    } else {
      setSbStatus('wrong');
      playSfx('wrong', settings.sfxEnabled);
    }
  };

  // --- Kaiwa state (2 distinct voices + interactive turn-by-turn Roleplay) ---
  const [kaiwaId, setKaiwaId] = useState(KAIWA_SCENARIOS[0].id);
  const [swapVoices, setSwapVoices] = useState(false); // default: A (Sensei/Lawan) = Female, B (Kamu) = Male
  const [roleplayMode, setRoleplayMode] = useState(false);
  const [roleplayStep, setRoleplayStep] = useState(0);
  const [revealedLines, setRevealedLines] = useState<Record<number, boolean>>({});
  const [playingDialog, setPlayingDialog] = useState(false);
  const [speakingLineIdx, setSpeakingLineIdx] = useState<number | null>(null);
  const dialogRunRef = useRef(0);
  const voiceCaps = getVoiceCapabilities();

  // Optional Roleplay Microphone Pronunciation Check (Web Speech Recognition ja-JP)
  const speechRecognitionSupported = useMemo(() => Boolean(getSpeechRecognitionCtor()), []);
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);
  const [micListeningIdx, setMicListeningIdx] = useState<number | null>(null);
  const [micResult, setMicResult] = useState<Record<number, { transcript: string; score: number }>>({});

  const startMicCheck = useCallback(
    (line: KaiwaLine, idx: number) => {
      const Ctor = getSpeechRecognitionCtor();
      if (!Ctor) return;
      if (micListeningIdx === idx) {
        recognitionRef.current?.stop();
        setMicListeningIdx(null);
        return;
      }
      stopSpeaking();
      recognitionRef.current?.stop();
      const rec = new Ctor();
      rec.lang = 'ja-JP';
      rec.interimResults = false;
      rec.maxAlternatives = 1;
      rec.onresult = (e) => {
        const transcript = e.results?.[0]?.[0]?.transcript ?? '';
        const score = computeJapaneseSimilarity(transcript, line.jp);
        setMicResult((prev) => ({ ...prev, [idx]: { transcript, score } }));
        playSfx(score >= 55 ? 'correct' : 'wrong', settings.sfxEnabled);
      };
      rec.onerror = () => setMicListeningIdx(null);
      rec.onend = () => setMicListeningIdx(null);
      recognitionRef.current = rec;
      setMicListeningIdx(idx);
      try {
        rec.start();
      } catch {
        setMicListeningIdx(null);
      }
    },
    [micListeningIdx, settings.sfxEnabled]
  );

  const activeKaiwa = useMemo(
    () => KAIWA_SCENARIOS.find((k) => k.id === kaiwaId) ?? KAIWA_SCENARIOS[0],
    [kaiwaId]
  );

  // Clean up speech when unmounting or switching tabs
  useEffect(() => {
    return () => {
      dialogRunRef.current++;
      stopSpeaking();
      recognitionRef.current?.stop();
    };
  }, []);

  const getSpeakerGender = useCallback(
    (speaker: 'A' | 'B'): 'female' | 'male' => {
      const isUser = speaker === 'B';
      if (swapVoices) return isUser ? 'female' : 'male';
      return isUser ? 'male' : 'female';
    },
    [swapVoices]
  );

  const speakKaiwaLine = useCallback(
    async (line: KaiwaLine, idx: number, runId?: number) => {
      const gender = getSpeakerGender(line.speaker);
      const preferredVoiceName = gender === 'male' ? settings.maleVoiceName : settings.femaleVoiceName;
      setSpeakingLineIdx(idx);
      await speakJapaneseAsync(line.ttsJp, {
        gender,
        preferredVoiceName,
        rate: settings.voiceRate,
        force: true,
      });
      if (runId === undefined || dialogRunRef.current === runId) {
        setSpeakingLineIdx((cur) => (cur === idx ? null : cur));
      }
    },
    [getSpeakerGender, settings.femaleVoiceName, settings.maleVoiceName, settings.voiceRate]
  );

  const stopKaiwaAudio = useCallback(() => {
    dialogRunRef.current++;
    stopSpeaking();
    setPlayingDialog(false);
    setSpeakingLineIdx(null);
  }, []);

  // Normal mode: play entire dialog sequentially with distinct Female (A) & Male (B) voices
  const playFullDialog = async () => {
    stopKaiwaAudio();
    const runId = ++dialogRunRef.current;
    setPlayingDialog(true);

    for (let i = 0; i < activeKaiwa.lines.length; i++) {
      if (dialogRunRef.current !== runId) return;
      await speakKaiwaLine(activeKaiwa.lines[i], i, runId);
      if (dialogRunRef.current !== runId) return;
      if (i < activeKaiwa.lines.length - 1) {
        await new Promise((r) => window.setTimeout(r, 420));
      }
    }

    if (dialogRunRef.current === runId) {
      setPlayingDialog(false);
      setSpeakingLineIdx(null);
    }
  };

  // Interactive Roleplay turn driver:
  // Auto-speaks Lawan Bicara (speaker A, Female) and PAUSES at Kamu's turn (speaker B) WITHOUT reading Kamu!
  const runRoleplayFromStep = useCallback(
    async (startIdx: number, lines: KaiwaLine[]) => {
      stopKaiwaAudio();
      const runId = ++dialogRunRef.current;
      let cursor = startIdx;

      while (cursor < lines.length) {
        if (dialogRunRef.current !== runId) return;
        setRoleplayStep(cursor);
        const line = lines[cursor];

        if (line.speaker === 'B') {
          // Stop on Kamu's turn — wait for user to speak aloud & click reveal!
          return;
        }

        // Lawan bicara (Sensei / Penguji / Kasir) speaks automatically in Female voice
        await speakKaiwaLine(line, cursor, runId);
        if (dialogRunRef.current !== runId) return;

        cursor += 1;
        if (cursor < lines.length) {
          await new Promise((r) => window.setTimeout(r, 300));
        }
      }

      if (dialogRunRef.current === runId) {
        setRoleplayStep(lines.length - 1);
      }
    },
    [speakKaiwaLine, stopKaiwaAudio]
  );

  const startRoleplay = useCallback(
    (scenarioLines = activeKaiwa.lines) => {
      setRoleplayMode(true);
      setRevealedLines({});
      setRoleplayStep(0);
      void runRoleplayFromStep(0, scenarioLines);
    },
    [activeKaiwa.lines, runRoleplayFromStep]
  );

  const handleRevealUserLine = (line: KaiwaLine, idx: number) => {
    setRevealedLines((prev) => ({ ...prev, [idx]: true }));
    // ONLY NOW play Kamu's answer in Male voice after user clicks to check!
    void speakKaiwaLine(line, idx);
  };

  // --- Nikki (Daily Journal) state with automatic draft persistence ---
  const NIKKI_DRAFT_KEY = 'nihongo_desu_nikki_draft_v1';
  const loadNikkiDraft = (): { title: string; jp: string; translation: string } => {
    try {
      const raw = localStorage.getItem(NIKKI_DRAFT_KEY);
      if (!raw) return { title: '', jp: '', translation: '' };
      const parsed = JSON.parse(raw) as { title?: string; jp?: string; translation?: string };
      return {
        title: parsed.title ?? '',
        jp: parsed.jp ?? '',
        translation: parsed.translation ?? '',
      };
    } catch {
      return { title: '', jp: '', translation: '' };
    }
  };
  const initialDraft = useMemo(() => loadNikkiDraft(), []);
  const [nikkiTitle, setNikkiTitle] = useState(initialDraft.title);
  const [nikkiJp, setNikkiJp] = useState(initialDraft.jp);
  const [nikkiTranslation, setNikkiTranslation] = useState(initialDraft.translation);
  const [imeMode, setImeMode] = useState<'hiragana' | 'katakana' | 'off'>('hiragana');
  const [nikkiSavedMsg, setNikkiSavedMsg] = useState(false);

  useEffect(() => {
    try {
      if (!nikkiTitle && !nikkiJp && !nikkiTranslation) {
        localStorage.removeItem(NIKKI_DRAFT_KEY);
      } else {
        localStorage.setItem(
          NIKKI_DRAFT_KEY,
          JSON.stringify({ title: nikkiTitle, jp: nikkiJp, translation: nikkiTranslation })
        );
      }
    } catch {
      // ignore storage quota errors
    }
  }, [nikkiTitle, nikkiJp, nikkiTranslation]);

  const handleNikkiJpChange = (val: string) => {
    if (imeMode === 'off') {
      setNikkiJp(val);
    } else {
      setNikkiJp(convertRomajiToKana(val, imeMode));
    }
  };

  const handleSaveNikki = (e: React.FormEvent) => {
    e.preventDefault();
    if (!nikkiJp.trim()) return;
    saveNikkiEntry({
      date: getDateKey(),
      title: nikkiTitle.trim() || `Nikki ${getDateKey()}`,
      japanese: nikkiJp.trim(),
      translation: nikkiTranslation.trim(),
    });
    setNikkiTitle('');
    setNikkiJp('');
    setNikkiTranslation('');
    try {
      localStorage.removeItem(NIKKI_DRAFT_KEY);
    } catch {
      // ignore
    }
    setNikkiSavedMsg(true);
    playSfx('correct', settings.sfxEnabled);
    window.setTimeout(() => setNikkiSavedMsg(false), 3000);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-[var(--text-primary)]">
            Susun Kalimat, Percakapan &amp; Nikki
          </h1>
          <p className="text-xs sm:text-sm text-[var(--text-secondary)] mt-0.5">
            Ubah hafalan kosakata &amp; pola N5 menjadi kemampuan aktif merangkai kalimat dan berbicara.
          </p>
        </div>

        <div className="grid grid-cols-3 sm:inline-flex p-1 rounded-xl bg-[var(--bg-card)] border border-[var(--border-subtle)] w-full sm:w-auto shrink-0">
          <button
            type="button"
            onClick={() => {
              stopKaiwaAudio();
              setTab('builder');
            }}
            aria-pressed={tab === 'builder'}
            className={`inline-flex items-center justify-center gap-1 sm:gap-1.5 px-2 sm:px-3.5 py-2 rounded-lg text-[11px] sm:text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${
              tab === 'builder'
                ? 'bg-[var(--accent)] text-white'
                : 'bg-transparent text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            }`}
          >
            <Puzzle className="w-3.5 h-3.5 shrink-0" /> <span>Susun</span><span className="hidden sm:inline"> Kalimat</span>
          </button>
          <button
            type="button"
            onClick={() => {
              stopKaiwaAudio();
              setTab('kaiwa');
            }}
            aria-pressed={tab === 'kaiwa'}
            className={`inline-flex items-center justify-center gap-1 sm:gap-1.5 px-2 sm:px-3.5 py-2 rounded-lg text-[11px] sm:text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${
              tab === 'kaiwa'
                ? 'bg-[var(--accent)] text-white'
                : 'bg-transparent text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            }`}
          >
            <MessageCircle className="w-3.5 h-3.5 shrink-0" /> Percakapan
          </button>
          <button
            type="button"
            onClick={() => {
              stopKaiwaAudio();
              setTab('nikki');
            }}
            aria-pressed={tab === 'nikki'}
            className={`inline-flex items-center justify-center gap-1 sm:gap-1.5 px-2 sm:px-3.5 py-2 rounded-lg text-[11px] sm:text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${
              tab === 'nikki'
                ? 'bg-[var(--accent)] text-white'
                : 'bg-transparent text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            }`}
          >
            <BookMarked className="w-3.5 h-3.5 shrink-0" /> <span>Nikki</span><span className="hidden sm:inline"> (Harian)</span>
          </button>
        </div>
      </div>

      {/* TAB 1: SENTENCE BUILDER */}
      {tab === 'builder' && (
        <div className="nd-card rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-4 sm:p-5 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <span className="text-xs font-bold text-[var(--accent)]">
                SOAL {sbIdx + 1} / {SENTENCE_BUILDERS.length} · BAB {currentSb.chapter}
              </span>
              <h2 className="text-xl font-bold text-[var(--text-primary)] mt-1">
                “{currentSb.meaning}”
              </h2>
            </div>

            <span className="text-xs font-semibold px-3 py-1 rounded-full bg-emerald-500/15 text-emerald-800 dark:text-emerald-400">
              {progress.curriculum.sentenceSolved.length}/{SENTENCE_BUILDERS.length} selesai
            </span>
          </div>

          {/* Answer Drop Area */}
          <div
            className={`min-h-[76px] p-3.5 rounded-2xl border-2 border-dashed flex flex-wrap items-center gap-2 transition ${
              sbStatus === 'correct'
                ? 'border-emerald-500 bg-emerald-500/10'
                : sbStatus === 'wrong'
                ? 'border-rose-500 bg-rose-500/10 animate-shake'
                : 'border-[var(--border-strong)] bg-[var(--bg-canvas)]/50'
            }`}
          >
            {pickedIndices.length === 0 ? (
              <span className="text-sm text-[var(--text-muted)]">
                Ketuk potongan kata di bawah ini sesuai urutan kalimat Jepang yang benar...
              </span>
            ) : (
              pickedIndices.map((tokenIdx, pos) => (
                <button
                  key={`${tokenIdx}-${pos}`}
                  type="button"
                  onClick={() => {
                    setPickedIndices((prev) => prev.filter((_, p) => p !== pos));
                    setSbStatus('idle');
                  }}
                  className="px-3.5 py-2 rounded-xl font-jp text-base font-bold bg-[var(--accent)] text-white shadow-sm hover:brightness-110 transition cursor-pointer"
                >
                  {shuffledTokens[tokenIdx]}
                </button>
              ))
            )}
          </div>

          {/* Shuffled Word Bank */}
          <div className="flex flex-wrap gap-2">
            {shuffledTokens.map((tok, idx) => {
              const used = pickedIndices.includes(idx);
              return (
                <button
                  key={`${tok}-${idx}`}
                  type="button"
                  disabled={used}
                  onClick={() => {
                    setPickedIndices((prev) => [...prev, idx]);
                    setSbStatus('idle');
                  }}
                  className={`px-4 py-2.5 rounded-xl border font-jp text-base font-semibold transition cursor-pointer ${
                    used
                      ? 'border-[var(--border-subtle)] bg-[var(--bg-elevated)]/40 text-transparent cursor-default'
                      : 'border-[var(--border-strong)] bg-[var(--bg-elevated)] text-[var(--text-primary)] hover:border-[var(--accent)] hover:bg-[var(--bg-hover)]'
                  }`}
                >
                  {tok}
                </button>
              );
            })}
          </div>

          {/* Feedback */}
          {sbStatus === 'correct' && (
            <div className="p-4 rounded-xl bg-emerald-500/15 border border-emerald-500/35 space-y-1 animate-pop-in">
              <div className="flex items-center justify-between gap-2">
                <span className="font-jp text-lg font-bold text-emerald-800 dark:text-emerald-300">{targetSentence}</span>
                <button
                  type="button"
                  onClick={() =>
                    speakJapanese(targetSentence, {
                      gender: settings.voiceGender,
                      rate: settings.voiceRate,
                      force: true,
                    })
                  }
                  className="p-1.5 rounded-lg bg-emerald-500/20 text-emerald-800 dark:text-emerald-300 cursor-pointer"
                >
                  <Volume2 className="w-4 h-4" />
                </button>
              </div>
              <div className="text-xs text-emerald-900/90 dark:text-emerald-200/90">{currentSb.romaji}</div>
              <div className="text-xs text-[var(--text-secondary)] pt-0.5">{currentSb.note}</div>
            </div>
          )}

          {sbStatus === 'wrong' && (
            <div className="p-3 rounded-xl bg-rose-500/15 border border-rose-500/35 text-xs text-rose-800 dark:text-rose-300">
              Urutan belum tepat. Ingat: dalam bahasa Jepang, predikat/kata kerja (です / ます) selalu berada di paling akhir!
            </div>
          )}

          {/* Action buttons — balanced mobile 2-col pairs & clean desktop split */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 pt-2">
            <div className="grid grid-cols-2 sm:flex gap-2">
              <button
                type="button"
                onClick={() => {
                  setPickedIndices([]);
                  setSbStatus('idle');
                }}
                className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold border border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" /> Reset
              </button>
              <button
                type="button"
                disabled={pickedIndices.length !== shuffledTokens.length}
                onClick={checkSentence}
                className="px-4 sm:px-5 py-2 rounded-xl text-xs sm:text-sm font-bold bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-white disabled:opacity-40 cursor-pointer"
              >
                Periksa Jawaban
              </button>
            </div>

            <div className="grid grid-cols-2 sm:flex items-center gap-2">
              <button
                type="button"
                onClick={() => selectSb((sbIdx - 1 + SENTENCE_BUILDERS.length) % SENTENCE_BUILDERS.length)}
                className="px-3 py-2 rounded-xl text-xs font-semibold border border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
              >
                Sebelumnya
              </button>
              <button
                type="button"
                onClick={() => selectSb((sbIdx + 1) % SENTENCE_BUILDERS.length)}
                className="px-3.5 py-2 rounded-xl text-xs font-semibold border border-[var(--border-strong)] bg-[var(--bg-elevated)] text-[var(--text-primary)] cursor-pointer"
              >
                Soal Berikutnya →
              </button>
            </div>
          </div>

          {/* Quick problem number pills */}
          <div className="flex flex-wrap gap-1.5 pt-2 border-t border-[var(--border-subtle)]">
            {SENTENCE_BUILDERS.map((item, idx) => {
              const solved = progress.curriculum.sentenceSolved.includes(item.id);
              const active = idx === sbIdx;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => selectSb(idx)}
                  className={`w-8 h-8 rounded-lg text-xs font-bold border transition cursor-pointer ${
                    active
                      ? 'border-[var(--accent)] bg-[var(--accent)] text-white'
                      : solved
                      ? 'border-emerald-600/40 dark:border-emerald-500/40 bg-emerald-500/15 text-emerald-800 dark:text-emerald-400'
                      : 'border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[var(--text-muted)]'
                  }`}
                >
                  {idx + 1}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* TAB 2: KAIWA (INTERACTIVE 2-VOICE CONVERSATION & ROLEPLAY) */}
      {tab === 'kaiwa' && (
        <div className="space-y-4">
          <div className="flex gap-2 overflow-x-auto pb-1 no-scrollbar">
            {KAIWA_SCENARIOS.map((k) => {
              const done = progress.curriculum.kaiwaCompleted.includes(k.id);
              const active = k.id === kaiwaId;
              return (
                <button
                  key={k.id}
                  type="button"
                  onClick={() => {
                    stopKaiwaAudio();
                    setKaiwaId(k.id);
                    setRevealedLines({});
                    setRoleplayStep(0);
                    if (roleplayMode) {
                      void runRoleplayFromStep(0, k.lines);
                    }
                  }}
                  className={`shrink-0 px-3.5 py-2 rounded-xl border text-left transition cursor-pointer ${
                    active
                      ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--text-primary)]'
                      : 'border-[var(--border-subtle)] bg-[var(--bg-card)] text-[var(--text-secondary)] hover:bg-[var(--bg-hover)]'
                  }`}
                >
                  <div className="flex items-center gap-1.5 text-xs font-bold">
                    {done && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />}
                    {k.title}
                  </div>
                  <div className="text-[11px] text-[var(--text-muted)]">{k.level}</div>
                </button>
              );
            })}
          </div>

          <div className="nd-card rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-4 sm:p-5 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
              <div>
                <h2 className="text-lg font-bold text-[var(--text-primary)]">{activeKaiwa.title}</h2>
                <p className="text-xs text-[var(--text-secondary)] mt-0.5">{activeKaiwa.context}</p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {roleplayMode ? (
                  <button
                    type="button"
                    onClick={() => startRoleplay(activeKaiwa.lines)}
                    className="tactile-tile inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold bg-[var(--accent)] text-white cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    Ulangi Roleplay
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={playingDialog ? stopKaiwaAudio : () => void playFullDialog()}
                    className="tactile-tile inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold bg-[var(--accent)] text-white cursor-pointer"
                  >
                    {playingDialog ? <Square className="w-3.5 h-3.5 fill-current" /> : <Play className="w-3.5 h-3.5 fill-current" />}
                    {playingDialog ? 'Hentikan Audio' : 'Putar Seluruh Dialog'}
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => {
                    if (roleplayMode) {
                      stopKaiwaAudio();
                      setRoleplayMode(false);
                      setRevealedLines({});
                    } else {
                      startRoleplay(activeKaiwa.lines);
                    }
                  }}
                  className={`tactile-tile inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold border transition cursor-pointer ${
                    roleplayMode
                      ? 'border-amber-600 dark:border-amber-500 bg-amber-500/15 text-amber-800 dark:text-amber-400'
                      : 'border-[var(--border-strong)] bg-[var(--bg-elevated)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  {roleplayMode ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                  {roleplayMode ? 'Keluar Roleplay' : 'Latihan Peran (Roleplay)'}
                </button>

                <button
                  type="button"
                  onClick={() => setSwapVoices((s) => !s)}
                  title="Tukar suara Wanita & Pria antara lawan bicara dan kamu"
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold border border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
                >
                  <Users className="w-3.5 h-3.5 text-[var(--accent)]" />
                  {swapVoices ? 'Lawan: Pria · Kamu: Wanita' : 'Lawan: Wanita · Kamu: Pria'}
                </button>
              </div>
            </div>

            {voiceCaps.isCloudSingleVoiceOnly && (
              <div className="p-3 rounded-xl bg-sky-500/12 dark:bg-sky-500/10 border border-sky-500/30 dark:border-sky-500/25 text-[11px] sm:text-xs text-sky-900 dark:text-sky-300 leading-relaxed">
                <strong>Catatan Suara Pria di Chrome:</strong> Browser ini saat ini hanya menyediakan 1 suara cloud Jepang (Wanita) karena paket suara Jepang Windows belum terpasang. Untuk suara <strong>Pria (Keita) &amp; Wanita (Nanami) asli Jepang terpisah</strong>, buka website ini di <strong>Microsoft Edge</strong> atau tambah bahasa <em>Japanese (Text-to-speech)</em> di Pengaturan Windows.
              </div>
            )}

            {roleplayMode && (
              <div className="p-3.5 rounded-xl bg-amber-500/12 dark:bg-amber-500/10 border border-amber-500/35 dark:border-amber-500/30 text-xs text-amber-950 dark:text-amber-200 leading-relaxed">
                <strong>Mode Roleplay Aktif:</strong> Lawan bicara akan berbicara otomatis ({swapVoices ? 'suara Pria' : 'suara Wanita'}), lalu berhenti di giliran <strong>Kamu</strong>. Ucapkan jawabanmu dulu, kemudian klik kartu <strong>Kamu</strong> untuk membuka teks &amp; memutar contoh suara ({swapVoices ? 'Wanita' : 'Pria'}).
              </div>
            )}

            <div className="space-y-3 pt-1">
              {activeKaiwa.lines.map((line, idx) => {
                const isUser = line.speaker === 'B';
                const gender = getSpeakerGender(line.speaker);
                const isFutureInRoleplay = roleplayMode && idx > roleplayStep;
                const isHiddenUserTurn = roleplayMode && isUser && !revealedLines[idx];
                const isSpeaking = speakingLineIdx === idx;
                const isCurrentWaitingUser = roleplayMode && isUser && idx === roleplayStep;
                const hasNextLine = idx < activeKaiwa.lines.length - 1;

                if (isFutureInRoleplay) {
                  return (
                    <div key={idx} className={`flex ${isUser ? 'justify-end' : 'justify-start'}`}>
                      <div className="px-4 py-2.5 rounded-2xl border border-dashed border-[var(--border-strong)] text-xs text-[var(--text-muted)] opacity-80 dark:opacity-55">
                        {isUser ? 'Giliran Kamu berikutnya...' : 'Respon lawan bicara berikutnya...'}
                      </div>
                    </div>
                  );
                }

                return (
                  <div
                    key={idx}
                    className={`flex flex-col ${isUser ? 'items-end' : 'items-start'} gap-2 animate-pop-in`}
                  >
                    <div
                      onClick={() => isHiddenUserTurn && handleRevealUserLine(line, idx)}
                      className={`max-w-[92%] sm:max-w-[80%] rounded-2xl p-4 border space-y-1.5 transition-[border-color,background-color,box-shadow] ${
                        isUser
                          ? 'bg-[var(--accent-soft)] border-[var(--accent)]/40'
                          : 'bg-[var(--bg-elevated)] border-[var(--border-subtle)]'
                      } ${isSpeaking ? 'ring-2 ring-[var(--accent)]' : ''} ${
                        isHiddenUserTurn ? 'cursor-pointer hover:border-[var(--accent)]' : ''
                      }`}
                    >
                      <div className="flex items-center justify-between gap-3">
                        <div className="flex flex-wrap items-center gap-1.5 min-w-0">
                          <span className="text-[11px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
                            {line.speakerName.replace(/\s*\((Wanita|Pria)\)/, '')}
                          </span>
                          <span
                            className={`text-[10px] font-semibold px-1.5 py-0.5 rounded whitespace-nowrap shrink-0 ${
                              gender === 'female'
                                ? 'bg-pink-500/15 text-pink-700 dark:text-pink-400'
                                : 'bg-sky-500/15 text-sky-700 dark:text-sky-400'
                            }`}
                          >
                            {gender === 'female' ? 'Suara Wanita' : 'Suara Pria'}
                          </span>
                          {isSpeaking && (
                            <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded bg-[var(--accent-soft)] text-[var(--accent)] whitespace-nowrap shrink-0">
                              Berbicara
                            </span>
                          )}
                        </div>

                        {/* Hide replay speaker button while Kamu's answer is hidden in Roleplay so it never spoils audio */}
                        {!isHiddenUserTurn && (
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              void speakKaiwaLine(line, idx);
                            }}
                            className={`p-1.5 rounded-lg text-[var(--accent)] hover:bg-[var(--bg-hover)] active:scale-90 transition cursor-pointer ${
                              isSpeaking ? 'animate-audio-pulse' : ''
                            }`}
                            aria-label="Putar baris ini"
                          >
                            <Volume2 className="w-4 h-4" />
                          </button>
                        )}
                      </div>

                      {isHiddenUserTurn ? (
                        <div className="space-y-2.5 pt-0.5">
                          <div className="text-sm sm:text-base font-semibold text-[var(--text-primary)]">
                            “{line.id}”
                          </div>
                          <div className="flex flex-wrap items-center gap-2">
                            <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[var(--accent)] text-white text-xs font-bold">
                              <Eye className="w-3.5 h-3.5" />
                              Lihat Jawaban &amp; Putar Suara ({gender === 'male' ? 'Pria' : 'Wanita'})
                            </div>
                            {speechRecognitionSupported ? (
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  startMicCheck(line, idx);
                                }}
                                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border transition-colors cursor-pointer ${
                                  micListeningIdx === idx
                                    ? 'border-rose-500 bg-rose-500/15 text-rose-700 dark:text-rose-300'
                                    : 'border-[var(--border-strong)] bg-[var(--bg-card)] text-[var(--text-primary)] hover:border-[var(--accent)]'
                                }`}
                              >
                                {micListeningIdx === idx ? <MicOff className="w-3.5 h-3.5" /> : <Mic className="w-3.5 h-3.5 text-[var(--accent)]" />}
                                {micListeningIdx === idx ? 'Mendengarkan...' : 'Uji Ucap (Mic)'}
                              </button>
                            ) : (
                              <span className="text-[11px] text-[var(--text-muted)]">
                                Mic tidak didukung browser ini
                              </span>
                            )}
                          </div>
                          {micResult[idx] && (
                            <div
                              onClick={(e) => e.stopPropagation()}
                              className={`p-2.5 rounded-xl border text-xs space-y-0.5 ${
                                micResult[idx].score >= 55
                                  ? 'bg-emerald-500/12 border-emerald-500/35 text-emerald-800 dark:text-emerald-300'
                                  : 'bg-amber-500/12 border-amber-500/35 text-amber-900 dark:text-amber-300'
                              }`}
                            >
                              <div className="font-bold tabular-nums">
                                Kemiripan ucapan: {micResult[idx].score}% {micResult[idx].score >= 55 ? '· Bagus' : '· Coba ulangi lebih jelas'}
                              </div>
                              <div lang="ja" className="font-jp opacity-90">
                                Terdengar: {micResult[idx].transcript || '—'}
                              </div>
                            </div>
                          )}
                        </div>
                      ) : (
                        <>
                          <div lang="ja" className="font-jp text-base font-bold text-[var(--text-primary)] leading-relaxed [overflow-wrap:anywhere]">
                            {line.jp}
                          </div>
                          {settings.showRomajiInCurriculum && (
                            <div className="text-xs text-[var(--accent)] font-medium [overflow-wrap:anywhere]">{line.romaji}</div>
                          )}
                          <div className="text-xs text-[var(--text-secondary)] [overflow-wrap:anywhere]">{line.id}</div>
                        </>
                      )}
                    </div>

                    {/* Next Turn Button in Roleplay right after Kamu reveals & hears their own line */}
                    {isCurrentWaitingUser && revealedLines[idx] && hasNextLine && (
                      <button
                        type="button"
                        onClick={() => void runRoleplayFromStep(idx + 1, activeKaiwa.lines)}
                        className="tactile-tile inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold text-white shadow-md cursor-pointer animate-pop-in"
                        style={{ backgroundColor: 'var(--accent)' }}
                      >
                        Lanjut ke Respon Lawan Bicara
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                );
              })}
            </div>

            <div className="pt-2 flex justify-end">
              <button
                type="button"
                onClick={() => toggleKaiwaCompleted(activeKaiwa.id)}
                className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold border transition cursor-pointer ${
                  progress.curriculum.kaiwaCompleted.includes(activeKaiwa.id)
                    ? 'bg-emerald-500/18 border-emerald-600/45 dark:border-emerald-500/45 text-emerald-800 dark:text-emerald-400'
                    : 'bg-[var(--bg-elevated)] border-[var(--border-strong)] text-[var(--text-primary)]'
                }`}
              >
                <CheckCircle2 className="w-4 h-4" />
                {progress.curriculum.kaiwaCompleted.includes(activeKaiwa.id)
                  ? 'Sudah Dilatih'
                  : 'Tandai Dialog Sudah Dilatih'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: NIKKI (JAPANESE DAILY JOURNAL WITH LIVE ROMAJI->KANA IME) */}
      {tab === 'nikki' && (
        <div className="space-y-5">
          {/* Daily Prompts */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {NIKKI_PROMPTS.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => {
                  setNikkiTitle(p.title);
                  setNikkiJp(p.starterJp);
                  setNikkiTranslation(p.starterMeaning);
                }}
                className="p-3.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)] hover:border-[var(--accent)] text-left transition cursor-pointer"
              >
                <div className="text-xs font-bold text-[var(--accent)]">Gunakan Template Tema</div>
                <div className="text-sm font-bold text-[var(--text-primary)] mt-0.5">{p.title}</div>
                <div className="text-xs text-[var(--text-muted)] mt-1">{p.guide}</div>
              </button>
            ))}
          </div>

          {/* Nikki Editor */}
          <form
            onSubmit={handleSaveNikki}
            className="nd-card rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-4 sm:p-5 space-y-4"
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h2 className="text-base sm:text-lg font-bold text-[var(--text-primary)]">Tulis Catatan Harian (日記 · Nikki)</h2>
                <p className="text-xs text-[var(--text-secondary)] mt-0.5">
                  Ketik huruf romaji biasa — otomatis berubah menjadi Hiragana atau Katakana.
                </p>
              </div>

              <div className="grid grid-cols-3 sm:inline-flex p-1 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-subtle)] text-[11px] sm:text-xs w-full sm:w-auto shrink-0">
                {(['hiragana', 'katakana', 'off'] as const).map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => setImeMode(m)}
                    className={`px-2 sm:px-3 py-1.5 rounded-lg font-semibold text-center whitespace-nowrap transition cursor-pointer ${
                      imeMode === m ? 'bg-[var(--accent)] text-white' : 'text-[var(--text-secondary)]'
                    }`}
                  >
                    {m === 'hiragana' ? 'あ Hiragana' : m === 'katakana' ? 'ア Katakana' : 'Keyboard'}
                  </button>
                ))}
              </div>
            </div>

            {nikkiSavedMsg && (
              <div className="px-3.5 py-2 rounded-xl bg-emerald-500/15 border border-emerald-500/35 text-xs font-semibold text-emerald-800 dark:text-emerald-400">
                ✓ Catatan harian (Nikki) tersimpan.
              </div>
            )}

            <input
              type="text"
              maxLength={100}
              value={nikkiTitle}
              onChange={(e) => setNikkiTitle(e.target.value)}
              placeholder="Judul catatan hari ini (misal: Belajar Bab 4 di rumah)"
              className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-input)] text-base sm:text-sm text-[var(--text-primary)] focus:outline-none focus:border-[var(--accent)]"
            />

            <div className="space-y-2">
              <textarea
                rows={4}
                maxLength={1500}
                value={nikkiJp}
                onChange={(e) => handleNikkiJpChange(e.target.value)}
                placeholder="Coba ketik: kyou nihongo wo benkyoushimashita. totemo tanoshikatta desu."
                className="w-full px-3.5 py-3 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-input)] font-jp text-base text-[var(--text-primary)] focus:outline-none focus:border-[var(--accent)] leading-relaxed"
              />

              {/* Quick insert Japanese phrases */}
              <div className="flex flex-wrap gap-1.5">
                {NIKKI_QUICK_PHRASES.map((ph) => (
                  <button
                    key={ph.jp}
                    type="button"
                    onClick={() => setNikkiJp((prev) => `${prev}${ph.jp}`)}
                    className="px-2.5 py-1 rounded-lg bg-[var(--bg-elevated)] border border-[var(--border-subtle)] hover:border-[var(--accent)] text-xs transition cursor-pointer"
                  >
                    <span className="font-jp font-semibold text-[var(--text-primary)]">{ph.jp}</span>{' '}
                    <span className="text-[var(--text-muted)]">({ph.label})</span>
                  </button>
                ))}
              </div>
            </div>

            <input
              type="text"
              maxLength={500}
              value={nikkiTranslation}
              onChange={(e) => setNikkiTranslation(e.target.value)}
              placeholder="Arti bahasa Indonesia (opsional, untuk review nanti)"
              className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-input)] text-base sm:text-sm text-[var(--text-primary)] focus:outline-none focus:border-[var(--accent)]"
            />

            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  disabled={!nikkiJp.trim()}
                  onClick={() =>
                    speakJapanese(nikkiJp, {
                      gender: settings.voiceGender,
                      rate: settings.voiceRate,
                      force: true,
                    })
                  }
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold border border-[var(--border-strong)] bg-[var(--bg-elevated)] text-[var(--text-primary)] disabled:opacity-40 cursor-pointer"
                >
                  <Volume2 className="w-4 h-4 text-[var(--accent)]" />
                  Dengarkan Tulisanmu
                </button>
                {(nikkiTitle || nikkiJp || nikkiTranslation) && (
                  <span className="text-[11px] text-[var(--text-muted)]">
                    Draf tersimpan otomatis
                  </span>
                )}
              </div>

              <button
                type="submit"
                disabled={!nikkiJp.trim()}
                className="inline-flex items-center gap-1.5 px-5 py-2 rounded-xl text-sm font-bold bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-white disabled:opacity-40 cursor-pointer"
              >
                <Save className="w-4 h-4" />
                Simpan Nikki
              </button>
            </div>
          </form>

          {/* Saved Nikki Archive */}
          <div className="nd-card rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-4 sm:p-5 space-y-3">
            <h3 className="text-base font-bold tabular-nums text-[var(--text-primary)]">
              Arsip Nikki ({progress.curriculum.nikkiEntries.length.toLocaleString('id-ID')})
            </h3>
            {progress.curriculum.nikkiEntries.length === 0 ? (
              <p className="text-xs text-[var(--text-muted)]">
                Belum ada catatan harian tersimpan. Mulai tulis 2–3 kalimat pertamamu hari ini.
              </p>
            ) : (
              <div className="space-y-3">
                {progress.curriculum.nikkiEntries.map((entry) => (
                  <div
                    key={entry.id}
                    className="p-4 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)]/50 space-y-1.5 min-w-0"
                  >
                    <div className="flex items-start justify-between gap-2 min-w-0">
                      <div className="min-w-0 flex-1 flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
                        <span className="text-sm font-bold text-[var(--text-primary)] [overflow-wrap:anywhere]">
                          {entry.title}
                        </span>
                        <span className="text-xs tabular-nums text-[var(--text-muted)] whitespace-nowrap shrink-0">
                          {entry.date}
                        </span>
                      </div>
                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          onClick={() =>
                            speakJapanese(entry.japanese, {
                              gender: settings.voiceGender,
                              rate: settings.voiceRate,
                              force: true,
                            })
                          }
                          className="p-1.5 rounded-lg text-[var(--accent)] hover:bg-[var(--bg-hover)] cursor-pointer"
                          title="Bacakan catatan"
                          aria-label="Bacakan catatan"
                        >
                          <Volume2 className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => deleteNikkiEntry(entry.id)}
                          className="p-1.5 rounded-lg text-[var(--text-muted)] hover:text-rose-600 dark:hover:text-rose-400 hover:bg-[var(--bg-hover)] cursor-pointer"
                          title="Hapus catatan"
                          aria-label="Hapus catatan"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                    <p lang="ja" className="font-jp text-base text-[var(--text-primary)] leading-relaxed whitespace-pre-wrap [overflow-wrap:anywhere]">
                      {entry.japanese}
                    </p>
                    {entry.translation && (
                      <p className="text-xs text-[var(--text-secondary)] [overflow-wrap:anywhere]">{entry.translation}</p>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
