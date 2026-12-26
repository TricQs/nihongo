import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { CheckCircle2, Clock, Play, RotateCcw, Volume2, XCircle } from 'lucide-react';
import { CompletionCrestIcon, SimulasiN5Icon } from '../components/icons/NihongoIcons';
import { useApp } from '../context/AppContext';
import { CONJUGATION_DRILLS } from '../data/conjugationData';
import { ALL_VOCAB_ITEMS, GRAMMAR_CHAPTERS } from '../data/curriculumData';
import { KANJI_N5_LIST } from '../data/kanjiData';
import { playSfx, speakJapanese } from '../utils/audio';

type TestSection = 'vocab' | 'grammar' | 'listening';

interface MockQuestion {
  id: string;
  section: TestSection;
  prompt: string;
  promptJp?: string;
  audioJp?: string;
  options: string[];
  answerIndex: number;
  explain: string;
}

const SECTION_META: Record<TestSection, { label: string; passMin: number }> = {
  vocab: { label: 'Huruf & Kosakata', passMin: 40 },
  grammar: { label: 'Tata Bahasa & Membaca', passMin: 40 },
  listening: { label: 'Mendengarkan (Chōkai)', passMin: 40 },
};

function shuffle<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function generateMockTest(lengthMode: 'quick' | 'full'): MockQuestion[] {
  const counts = lengthMode === 'quick' ? { vocab: 4, grammar: 4, listening: 4 } : { vocab: 8, grammar: 8, listening: 6 };
  const questions: MockQuestion[] = [];

  // 1. Section 1: Huruf, Kanji & Kosakata
  const kanjiPool = shuffle(KANJI_N5_LIST).slice(0, Math.ceil(counts.vocab / 2));
  for (const k of kanjiPool) {
    const distractors = shuffle(KANJI_N5_LIST.filter((x) => x.kanji !== k.kanji))
      .slice(0, 3)
      .map((x) => `${x.meaning} (${x.kunyomi})`);
    const correctText = `${k.meaning} (${k.kunyomi})`;
    const opts = shuffle([correctText, ...distractors]);
    questions.push({
      id: `mt-k-${k.kanji}`,
      section: 'vocab',
      prompt: 'Apa arti dan bacaan dari Kanji berikut?',
      promptJp: k.kanji,
      options: opts,
      answerIndex: opts.indexOf(correctText),
      explain: `Kanji ${k.kanji} berarti "${k.meaning}" (Kunyomi: ${k.kunyomi}, Onyomi: ${k.onyomi}).`,
    });
  }

  const vocabPool = shuffle(ALL_VOCAB_ITEMS).slice(0, Math.floor(counts.vocab / 2));
  for (const v of vocabPool) {
    const distractors = shuffle(ALL_VOCAB_ITEMS.filter((x) => x.id !== v.id && x.meaning !== v.meaning))
      .slice(0, 3)
      .map((x) => x.meaning);
    const opts = shuffle([v.meaning, ...distractors]);
    questions.push({
      id: `mt-v-${v.id}`,
      section: 'vocab',
      prompt: 'Pilih arti bahasa Indonesia yang paling tepat:',
      promptJp: v.kana,
      options: opts,
      answerIndex: opts.indexOf(v.meaning),
      explain: `${v.kana} (${v.romaji}) artinya "${v.meaning}".`,
    });
  }

  // 2. Section 2: Tata Bahasa (Partikel + Konjugasi)
  const allDrills = GRAMMAR_CHAPTERS.flatMap((c) => c.drills);
  const pickedGrammar = shuffle(allDrills).slice(0, Math.ceil(counts.grammar / 2));
  for (const d of pickedGrammar) {
    const opts = shuffle([...d.options]);
    questions.push({
      id: `mt-g-${d.id}`,
      section: 'grammar',
      prompt: `Lengkapi partikel yang tepat ("${d.meaning}"):`,
      promptJp: `${d.promptBefore}（ ＿＿ ）${d.promptAfter}`,
      options: opts,
      answerIndex: opts.indexOf(d.answer),
      explain: `Jawaban benar: ${d.answer}. ${d.explain}`,
    });
  }

  const pickedConj = shuffle(CONJUGATION_DRILLS).slice(0, Math.floor(counts.grammar / 2));
  for (const c of pickedConj) {
    const opts = shuffle(c.options.map((o) => o.jp));
    questions.push({
      id: `mt-c-${c.id}`,
      section: 'grammar',
      prompt: `Ubah ke ${c.targetForm} ("${c.baseMeaning}"):`,
      promptJp: c.baseJp,
      options: opts,
      answerIndex: opts.indexOf(c.answerJp),
      explain: c.explain,
    });
  }

  // 3. Section 3: Mendengarkan (Chōkai)
  const audioVocab = shuffle(ALL_VOCAB_ITEMS.filter((v) => !vocabPool.some((u) => u.id === v.id))).slice(
    0,
    counts.listening
  );
  for (const a of audioVocab) {
    const distractors = shuffle(ALL_VOCAB_ITEMS.filter((x) => x.id !== a.id && x.meaning !== a.meaning))
      .slice(0, 3)
      .map((x) => x.meaning);
    const opts = shuffle([a.meaning, ...distractors]);
    questions.push({
      id: `mt-l-${a.id}`,
      section: 'listening',
      prompt: 'Dengarkan audio Jepang, lalu pilih arti yang tepat:',
      audioJp: a.kana,
      options: opts,
      answerIndex: opts.indexOf(a.meaning),
      explain: `Audio mengucapkan ${a.kana} (${a.romaji}) yang berarti "${a.meaning}".`,
    });
  }

  return questions;
}

function formatClock(totalSeconds: number): string {
  const m = Math.floor(totalSeconds / 60);
  const s = totalSeconds % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export const MockTestPage: React.FC = () => {
  const { progress, settings, recordMockTestResult, setInSubQuiz } = useApp();
  const [phase, setPhase] = useState<'intro' | 'running' | 'result'>('intro');

  useEffect(() => {
    setInSubQuiz(phase === 'running');
    return () => setInSubQuiz(false);
  }, [phase, setInSubQuiz]);
  const [lengthMode, setLengthMode] = useState<'quick' | 'full'>('quick');
  const [questions, setQuestions] = useState<MockQuestion[]>([]);
  const [idx, setIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [secondsLeft, setSecondsLeft] = useState(0);

  const speak = useCallback(
    (text: string, rate = settings.voiceRate) => {
      speakJapanese(text, {
        gender: settings.voiceGender,
        rate,
        force: true,
      });
    },
    [settings.voiceGender, settings.voiceRate]
  );

  const finishTest = useCallback(
    (qs: MockQuestion[], ans: Record<string, number>) => {
      const correct = qs.filter((q) => ans[q.id] === q.answerIndex).length;
      const pct = qs.length > 0 ? Math.round((correct / qs.length) * 100) : 0;
      recordMockTestResult(pct);
      setPhase('result');
    },
    [recordMockTestResult]
  );

  const startTest = (mode: 'quick' | 'full') => {
    const qs = generateMockTest(mode);
    setLengthMode(mode);
    setQuestions(qs);
    setAnswers({});
    setIdx(0);
    setSecondsLeft(mode === 'quick' ? 8 * 60 : 15 * 60);
    setPhase('running');
  };

  // Countdown timer
  useEffect(() => {
    if (phase !== 'running') return;
    const timer = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          finishTest(questions, answers);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [answers, finishTest, phase, questions]);

  const currentQ = questions[idx] ?? null;

  // Auto-play audio on listening questions when entering them
  useEffect(() => {
    if (phase === 'running' && currentQ?.audioJp && settings.soundEnabled) {
      speak(currentQ.audioJp);
    }
  }, [currentQ, phase, settings.soundEnabled, speak]);

  const results = useMemo(() => {
    if (phase !== 'result') return null;
    const bySection = (['vocab', 'grammar', 'listening'] as TestSection[]).map((sec) => {
      const list = questions.filter((q) => q.section === sec);
      const right = list.filter((q) => answers[q.id] === q.answerIndex).length;
      const pct = list.length ? Math.round((right / list.length) * 100) : 0;
      return { sec, total: list.length, right, pct, passed: pct >= SECTION_META[sec].passMin };
    });
    const totalRight = questions.filter((q) => answers[q.id] === q.answerIndex).length;
    const totalPct = questions.length ? Math.round((totalRight / questions.length) * 100) : 0;
    const passed = totalPct >= 60 && bySection.every((s) => s.passed);
    const wrongItems = questions.filter((q) => answers[q.id] !== q.answerIndex);
    return { bySection, totalRight, totalPct, passed, wrongItems };
  }, [answers, phase, questions]);

  return (
    <div className="max-w-4xl mx-auto space-y-5">
      <div>
        <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-[var(--text-primary)] flex items-center gap-2.5">
          <SimulasiN5Icon size={22} className="text-[var(--accent)] shrink-0" />
          <span>Simulasi Ujian JLPT N5</span>
        </h1>
        <p className="text-xs sm:text-sm text-[var(--text-secondary)] mt-1">
          Uji kesiapan menyeluruh dalam 3 sesi standar JLPT N5: Huruf &amp; Kosakata, Tata Bahasa, serta Mendengarkan.
        </p>
      </div>

      {/* INTRO */}
      {phase === 'intro' && (
        <div className="space-y-4">
          <div className="nd-card rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-4 sm:p-5 space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
              <div className="p-3.5 rounded-xl bg-[var(--bg-elevated)]/65 border border-[var(--border-subtle)] space-y-1">
                <div className="font-bold text-[var(--text-primary)]">Sesi 1 · Huruf &amp; Kosakata</div>
                <p className="text-[var(--text-secondary)]">50 Kanji N5 dan kosakata dasar Bab 0–10.</p>
              </div>
              <div className="p-3.5 rounded-xl bg-[var(--bg-elevated)]/65 border border-[var(--border-subtle)] space-y-1">
                <div className="font-bold text-[var(--text-primary)]">Sesi 2 · Tata Bahasa</div>
                <p className="text-[var(--text-secondary)]">Partikel inti N5 dan konjugasi kata kerja/sifat.</p>
              </div>
              <div className="p-3.5 rounded-xl bg-[var(--bg-elevated)]/65 border border-[var(--border-subtle)] space-y-1">
                <div className="font-bold text-[var(--text-primary)]">Sesi 3 · Mendengarkan</div>
                <p className="text-[var(--text-secondary)]">Pemahaman audio bahasa Jepang (Chōkai).</p>
              </div>
            </div>

            {progress.curriculum.mockTestAttempts > 0 && (
              <div className="px-3.5 py-2.5 rounded-xl bg-[var(--accent-soft)] border border-[var(--accent-border)] text-xs tabular-nums flex flex-wrap items-center justify-between gap-2">
                <span className="text-[var(--text-secondary)]">
                  Total percobaan: <strong className="text-[var(--text-primary)]">{progress.curriculum.mockTestAttempts}×</strong>
                </span>
                <span className="font-bold text-[var(--accent)]">
                  Skor tertinggi: {progress.curriculum.mockTestBestPct}%
                </span>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
              <button
                type="button"
                onClick={() => startTest('quick')}
                className="tactile-tile p-4 rounded-xl border border-[var(--accent-border)] bg-[var(--accent-soft)]/55 text-left space-y-1 cursor-pointer"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-bold text-[var(--text-primary)]">Simulasi Cepat (12 Soal)</span>
                  <span className="text-xs font-semibold tabular-nums text-[var(--accent)]">8 menit</span>
                </div>
                <p className="text-xs text-[var(--text-secondary)]">
                  4 soal per bagian — cocok untuk cek kemampuan harian.
                </p>
              </button>

              <button
                type="button"
                onClick={() => startTest('full')}
                className="tactile-tile p-4 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-elevated)]/65 hover:border-[var(--accent)] text-left space-y-1 cursor-pointer"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-bold text-[var(--text-primary)]">Simulasi Penuh (22 Soal)</span>
                  <span className="text-xs font-semibold tabular-nums text-[var(--text-secondary)]">15 menit</span>
                </div>
                <p className="text-xs text-[var(--text-secondary)]">
                  8 Huruf/Kosakata · 8 Tata Bahasa · 6 Mendengarkan.
                </p>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* RUNNING */}
      {phase === 'running' && currentQ && (
        <div className="nd-card rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-4 sm:p-5 space-y-5">
          {/* Status bar */}
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs tabular-nums">
            <div className="flex items-center gap-2">
              <span className="px-2.5 py-1 rounded-lg bg-[var(--accent-soft)] text-[var(--accent)] font-semibold">
                {SECTION_META[currentQ.section].label}
              </span>
              <span className="font-semibold text-[var(--text-secondary)]">
                Soal {idx + 1} / {questions.length}
              </span>
            </div>
            <div
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg font-bold ${
                secondsLeft <= 60
                  ? 'bg-rose-500/15 text-rose-700 dark:text-rose-400'
                  : 'bg-[var(--bg-elevated)] text-[var(--text-primary)]'
              }`}
            >
              <Clock className="w-3.5 h-3.5" />
              {formatClock(secondsLeft)}
            </div>
          </div>

          <div className="h-1.5 rounded-full bg-[var(--bg-elevated)] overflow-hidden">
            <div
              className="h-full rounded-full transition-[width] duration-300"
              style={{ width: `${Math.round(((idx + 1) / questions.length) * 100)}%`, backgroundColor: 'var(--accent)' }}
            />
          </div>

          {/* Question Box */}
          <div className="p-5 rounded-2xl bg-[var(--bg-canvas)]/55 border border-[var(--border-subtle)] text-center space-y-3">
            <p className="text-xs sm:text-sm text-[var(--text-secondary)]">{currentQ.prompt}</p>
            {currentQ.promptJp && (
              <div lang="ja" className="font-jp text-3xl sm:text-4xl font-bold text-[var(--text-primary)] leading-relaxed">
                {currentQ.promptJp}
              </div>
            )}
            {currentQ.audioJp && (
              <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => speak(currentQ.audioJp!)}
                  className="tactile-tile inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold bg-[var(--accent)] text-white cursor-pointer"
                >
                  <Volume2 className="w-4 h-4" />
                  Putar Audio Soal
                </button>
                <button
                  type="button"
                  onClick={() => speak(currentQ.audioJp!, 0.72)}
                  className="inline-flex items-center gap-1.5 px-3 py-2.5 rounded-xl text-xs font-semibold border border-[var(--border-strong)] bg-[var(--bg-elevated)] text-[var(--text-primary)] cursor-pointer"
                >
                  <Play className="w-3.5 h-3.5 fill-current text-[var(--accent)]" />
                  0.72× Pelan
                </button>
              </div>
            )}
          </div>

          {/* Options */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {currentQ.options.map((opt, oIdx) => {
              const selected = answers[currentQ.id] === oIdx;
              return (
                <button
                  key={`${currentQ.id}-${oIdx}`}
                  type="button"
                  onClick={() => {
                    setAnswers((prev) => ({ ...prev, [currentQ.id]: oIdx }));
                    playSfx('correct', settings.sfxEnabled);
                  }}
                  className={`tactile-tile relative p-4 rounded-xl border text-left transition-colors cursor-pointer ${
                    selected
                      ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--text-primary)] font-bold'
                      : 'border-[var(--border-subtle)] bg-[var(--bg-elevated)]/65 hover:border-[var(--accent)]/60 text-[var(--text-primary)]'
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <span className="nd-keycap shrink-0">{oIdx + 1}</span>
                    <span className="font-jp text-sm sm:text-base [overflow-wrap:anywhere]">{opt}</span>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Navigation Footer */}
          <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[var(--border-subtle)]">
            <button
              type="button"
              disabled={idx === 0}
              onClick={() => setIdx((i) => Math.max(0, i - 1))}
              className="px-4 py-2 rounded-xl text-xs font-semibold border border-[var(--border-strong)] bg-[var(--bg-elevated)] text-[var(--text-primary)] disabled:opacity-40 cursor-pointer"
            >
              Sebelumnya
            </button>

            <span className="text-xs tabular-nums text-[var(--text-muted)]">
              Terjawab: {Object.keys(answers).length} / {questions.length}
            </span>

            {idx < questions.length - 1 ? (
              <button
                type="button"
                onClick={() => setIdx((i) => i + 1)}
                className="px-4 py-2 rounded-xl text-xs font-bold bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-white cursor-pointer"
              >
                Berikutnya
              </button>
            ) : (
              <button
                type="button"
                onClick={() => finishTest(questions, answers)}
                className="px-4 py-2 rounded-xl text-xs font-bold bg-emerald-600 hover:bg-emerald-500 text-white cursor-pointer"
              >
                Selesaikan &amp; Lihat Nilai
              </button>
            )}
          </div>
        </div>
      )}

      {/* RESULT & MISTAKE REVIEW */}
      {phase === 'result' && results && (
        <div className="space-y-4">
          <div className="nd-card rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-5 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className={results.passed ? 'text-emerald-600 dark:text-emerald-400' : 'text-amber-600 dark:text-amber-400'}>
                  <CompletionCrestIcon size={42} />
                </div>
                <div>
                  <div className="text-xs font-semibold text-[var(--text-muted)]">
                    Hasil Simulasi JLPT N5 ({lengthMode === 'quick' ? 'Cepat' : 'Penuh'})
                  </div>
                  <h2 className="text-xl font-bold text-[var(--text-primary)]">
                    {results.passed ? 'Lulus Simulasi N5' : 'Perlu Latihan Lagi'}
                  </h2>
                  <p className="text-xs text-[var(--text-secondary)]">
                    Syarat lulus: skor total ≥ 60% dan setiap sesi minimal 40%.
                  </p>
                </div>
              </div>

              <div className="px-5 py-3 rounded-2xl border border-[var(--accent-border)] bg-[var(--accent-soft)] text-center shrink-0">
                <div className="text-2xl font-bold tabular-nums text-[var(--accent)]">{results.totalPct}%</div>
                <div className="text-xs tabular-nums text-[var(--text-secondary)]">
                  {results.totalRight} / {questions.length} benar
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              {results.bySection.map((s) => (
                <div
                  key={s.sec}
                  className="p-3.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)]/60 space-y-1.5"
                >
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-[var(--text-primary)]">{SECTION_META[s.sec].label}</span>
                    <span className={`font-bold tabular-nums ${s.passed ? 'text-emerald-700 dark:text-emerald-400' : 'text-rose-700 dark:text-rose-400'}`}>
                      {s.pct}%
                    </span>
                  </div>
                  <div className="h-1.5 rounded-full bg-[var(--bg-canvas)] overflow-hidden">
                    <div
                      className={`h-full rounded-full ${s.passed ? 'bg-emerald-500' : 'bg-rose-500'}`}
                      style={{ width: `${s.pct}%` }}
                    />
                  </div>
                  <div className="text-[11px] tabular-nums text-[var(--text-muted)]">
                    {s.right} / {s.total} benar
                  </div>
                </div>
              ))}
            </div>

            <div className="flex flex-wrap gap-2 pt-1">
              <button
                type="button"
                onClick={() => startTest(lengthMode)}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-white cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Ulangi Simulasi
              </button>
              <button
                type="button"
                onClick={() => setPhase('intro')}
                className="px-4 py-2 rounded-xl text-xs font-semibold border border-[var(--border-strong)] bg-[var(--bg-elevated)] text-[var(--text-primary)] cursor-pointer"
              >
                Pilih Mode Lain
              </button>
            </div>
          </div>

          {/* Detailed Mistake Explanations */}
          <div className="nd-card rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-4 sm:p-5 space-y-3">
            <h3 className="text-base font-bold text-[var(--text-primary)]">
              Pembahasan Jawaban Salah ({results.wrongItems.length})
            </h3>
            {results.wrongItems.length === 0 ? (
              <div className="p-4 rounded-xl bg-emerald-500/12 border border-emerald-500/35 text-xs text-emerald-800 dark:text-emerald-300 flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                Sempurna — semua soal dijawab benar tanpa kesalahan.
              </div>
            ) : (
              <div className="space-y-2.5">
                {results.wrongItems.map((q) => {
                  const picked = answers[q.id];
                  return (
                    <div
                      key={q.id}
                      className="p-3.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)]/50 space-y-1.5 text-xs"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <span className="text-[10px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                            {SECTION_META[q.section].label}
                          </span>
                          <div className="font-semibold text-[var(--text-primary)] mt-0.5">
                            {q.promptJp ? <span lang="ja" className="font-jp mr-1.5">{q.promptJp}</span> : null}
                            {q.audioJp ? <span lang="ja" className="font-jp mr-1.5">{q.audioJp}</span> : null}
                          </div>
                        </div>
                        {(q.audioJp || q.promptJp) && (
                          <button
                            type="button"
                            onClick={() => speak(q.audioJp ?? q.promptJp!)}
                            className="p-1.5 rounded-lg text-[var(--accent)] hover:bg-[var(--bg-hover)] shrink-0 cursor-pointer"
                            aria-label="Putar audio"
                          >
                            <Volume2 className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                      <div className="flex flex-wrap gap-x-4 gap-y-1">
                        <span className="inline-flex items-center gap-1 text-rose-700 dark:text-rose-400">
                          <XCircle className="w-3.5 h-3.5 shrink-0" />
                          Jawabanmu: {typeof picked === 'number' ? q.options[picked] : 'Tidak dijawab'}
                        </span>
                        <span className="inline-flex items-center gap-1 text-emerald-700 dark:text-emerald-400 font-semibold">
                          <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                          Benar: {q.options[q.answerIndex]}
                        </span>
                      </div>
                      <p className="text-[var(--text-secondary)] leading-relaxed">{q.explain}</p>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
