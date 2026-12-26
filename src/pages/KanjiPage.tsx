import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  CheckCircle2,
  Clock,
  Lightbulb,
  PenTool,
  Play,
  RotateCcw,
  Sparkles,
  Volume2,
  X,
} from 'lucide-react';
import { CompletionCrestIcon } from '../components/icons/NihongoIcons';
import { StrokeAnimator } from '../components/StrokeAnimator';
import { StrokeCanvas } from '../components/StrokeCanvas';
import { useApp } from '../context/AppContext';
import { KANJI_CATEGORY_LABELS, KANJI_N5_LIST, KanjiEntry } from '../data/kanjiData';
import { playSfx, speakJapanese } from '../utils/audio';
import { getDueSrsIds } from '../utils/storage';

function shuffle<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export const KanjiPage: React.FC = () => {
  const { progress, toggleKanjiMastered, reviewKanjiSrs, settings, setInSubQuiz } = useApp();
  const [category, setCategory] = useState<'all' | KanjiEntry['category']>('all');
  const [selectedKanji, setSelectedKanji] = useState<KanjiEntry | null>(null);
  const [playKey, setPlayKey] = useState(0);
  const [traceMode, setTraceMode] = useState(false);

  // Quiz mode
  const [quizActive, setQuizActive] = useState(false);

  useEffect(() => {
    setInSubQuiz(quizActive);
    return () => setInSubQuiz(false);
  }, [quizActive, setInSubQuiz]);
  const [quizList, setQuizList] = useState<KanjiEntry[]>([]);
  const [quizIdx, setQuizIdx] = useState(0);
  const [quizScore, setQuizScore] = useState(0);
  const [quizFeedback, setQuizFeedback] = useState<{ ok: boolean; text: string } | null>(null);

  const masteredSet = useMemo(
    () => new Set(progress.curriculum.kanjiMastered ?? []),
    [progress.curriculum.kanjiMastered]
  );

  const dueKanjiEntries = useMemo(() => {
    const dueIds = getDueSrsIds(progress.curriculum.kanjiSrs);
    return dueIds
      .map((k) => KANJI_N5_LIST.find((entry) => entry.kanji === k))
      .filter((entry): entry is KanjiEntry => Boolean(entry));
  }, [progress.curriculum.kanjiSrs]);

  const visibleKanji = useMemo(() => {
    if (category === 'all') return KANJI_N5_LIST;
    return KANJI_N5_LIST.filter((k) => k.category === category);
  }, [category]);

  const startQuiz = (customPool?: KanjiEntry[]) => {
    const pool = customPool && customPool.length > 0 ? customPool : visibleKanji.length >= 4 ? visibleKanji : KANJI_N5_LIST;
    setQuizList(shuffle(pool).slice(0, 12));
    setQuizIdx(0);
    setQuizScore(0);
    setQuizFeedback(null);
    setQuizActive(true);
  };

  const currentQuiz = quizList[quizIdx] ?? null;
  const quizOptions = useMemo(() => {
    if (!currentQuiz) return [];
    const others = shuffle(KANJI_N5_LIST.filter((k) => k.kanji !== currentQuiz.kanji)).slice(0, 3);
    return shuffle([currentQuiz, ...others]);
  }, [currentQuiz]);

  const speak = useCallback(
    (text: string) => {
      speakJapanese(text, { gender: settings.voiceGender, rate: settings.voiceRate, force: true });
    },
    [settings.voiceGender, settings.voiceRate]
  );

  const answerQuiz = useCallback(
    (opt: KanjiEntry) => {
      if (!currentQuiz || quizFeedback) return;
      const right = opt.kanji === currentQuiz.kanji;
      if (right) {
        setQuizScore((s) => s + 1);
        reviewKanjiSrs(currentQuiz.kanji, true);
        playSfx('correct', settings.sfxEnabled);
        setQuizFeedback({ ok: true, text: `✓ Benar · ${currentQuiz.kanji} = ${currentQuiz.meaning} (${currentQuiz.kunyomi})` });
      } else {
        reviewKanjiSrs(currentQuiz.kanji, false);
        playSfx('wrong', settings.sfxEnabled);
        setQuizFeedback({ ok: false, text: `× Jawaban benar: ${currentQuiz.kanji} = ${currentQuiz.meaning}` });
      }
      window.setTimeout(() => {
        setQuizFeedback(null);
        setQuizIdx((i) => i + 1);
      }, 1050);
    },
    [currentQuiz, quizFeedback, reviewKanjiSrs, settings.sfxEnabled]
  );

  // Keyboard shortcuts for Kanji Quiz: 1-4 answer, R audio
  useEffect(() => {
    if (!quizActive || !currentQuiz) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      const n = Number(e.key);
      if (n >= 1 && n <= quizOptions.length && !quizFeedback) {
        e.preventDefault();
        answerQuiz(quizOptions[n - 1]);
      } else if (e.key.toLowerCase() === 'r' && currentQuiz.examples[0]) {
        e.preventDefault();
        speak(currentQuiz.examples[0].word);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [answerQuiz, currentQuiz, quizActive, quizFeedback, quizOptions, speak]);

  return (
    <div translate="no" className="notranslate max-w-4xl mx-auto space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-[var(--text-primary)]">
            50 Kanji Dasar (Level N5)
          </h1>
          <p className="text-xs sm:text-sm text-[var(--text-secondary)] mt-1">
            Kanji paling sering muncul di rambu, jadwal, dan bacaan Jepang sehari-hari — lengkap jembatan keledai &amp; animasi urutan goresan.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          {dueKanjiEntries.length > 0 && !quizActive && (
            <button
              type="button"
              onClick={() => startQuiz(dueKanjiEntries)}
              className="tactile-tile inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 rounded-xl text-xs font-bold border border-amber-500/45 bg-amber-500/14 text-amber-800 dark:text-amber-300 cursor-pointer"
            >
              <Clock className="w-3.5 h-3.5" />
              Review SRS ({dueKanjiEntries.length})
            </button>
          )}
          <button
            type="button"
            onClick={() => (quizActive ? setQuizActive(false) : startQuiz())}
            className="tactile-tile inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold text-white cursor-pointer"
            style={{ backgroundColor: 'var(--accent)' }}
          >
            <Sparkles className="w-4 h-4" />
            {quizActive ? 'Kembali ke Daftar Kanji' : 'Mulai Kuis Kanji'}
          </button>
        </div>
      </div>

      {/* Mastery Summary Bar */}
      <div className="nd-card rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-4 sm:p-5 space-y-2">
        <div className="flex items-center justify-between text-xs">
          <span className="font-semibold text-[var(--text-secondary)]">Progres Kanji Dasar</span>
          <span className="font-bold tabular-nums text-[var(--text-primary)]">
            {masteredSet.size} / {KANJI_N5_LIST.length} hafal ({Math.round((masteredSet.size / KANJI_N5_LIST.length) * 100)}%)
          </span>
        </div>
        <div className="h-2 rounded-full bg-[var(--bg-elevated)] overflow-hidden">
          <div
            className="h-full rounded-full bg-emerald-500 transition-[width] duration-500"
            style={{ width: `${Math.round((masteredSet.size / KANJI_N5_LIST.length) * 100)}%` }}
          />
        </div>
      </div>

      {/* Category Filter Pills */}
      <div className="flex gap-2 overflow-x-auto pb-1 no-scrollbar">
        <button
          type="button"
          onClick={() => setCategory('all')}
          className={`shrink-0 px-3.5 py-2 rounded-xl border text-xs font-bold transition cursor-pointer ${
            category === 'all'
              ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--text-primary)]'
              : 'border-[var(--border-subtle)] bg-[var(--bg-card)] text-[var(--text-secondary)] hover:bg-[var(--bg-hover)]'
          }`}
        >
          Semua (50)
        </button>
        {(Object.keys(KANJI_CATEGORY_LABELS) as KanjiEntry['category'][]).map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setCategory(cat)}
            className={`shrink-0 px-3.5 py-2 rounded-xl border text-xs font-bold transition cursor-pointer ${
              category === cat
                ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--text-primary)]'
                : 'border-[var(--border-subtle)] bg-[var(--bg-card)] text-[var(--text-secondary)] hover:bg-[var(--bg-hover)]'
            }`}
          >
            {KANJI_CATEGORY_LABELS[cat]}
          </button>
        ))}
      </div>

      {/* QUIZ MODE OR KANJI GRID */}
      {quizActive ? (
        <div className="nd-card rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-4 sm:p-5 space-y-5">
          {currentQuiz ? (
            <>
              <div className="flex items-center justify-between text-xs text-[var(--text-muted)]">
                <span>Soal {quizIdx + 1} / {quizList.length}</span>
                <span>Skor: <strong className="text-emerald-700 dark:text-emerald-400">{quizScore}</strong></span>
              </div>

              {quizFeedback && (
                <div
                  className={`px-4 py-2.5 rounded-xl text-center text-sm font-semibold border ${
                    quizFeedback.ok
                      ? 'bg-emerald-500/15 border-emerald-500/35 text-emerald-800 dark:text-emerald-400'
                      : 'bg-rose-500/15 border-rose-500/35 text-rose-700 dark:text-rose-400'
                  }`}
                >
                  {quizFeedback.text}
                </div>
              )}

              <div translate="no" className="flex flex-col items-center py-6 rounded-2xl bg-[var(--bg-canvas)]/55 border border-[var(--border-subtle)]">
                <div lang="ja" className="font-jp text-7xl font-bold text-[var(--text-primary)]">{currentQuiz.kanji}</div>
                <div className="text-xs text-[var(--text-muted)] mt-2">
                  Kunyomi: {currentQuiz.kunyomi} · Onyomi: {currentQuiz.onyomi}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {quizOptions.map((opt, idx) => (
                  <button
                    key={opt.kanji}
                    type="button"
                    onClick={() => answerQuiz(opt)}
                    className="tactile-tile relative p-4 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)]/70 hover:border-[var(--accent)] text-base font-bold text-[var(--text-primary)] cursor-pointer"
                  >
                    <span className="nd-keycap absolute top-2.5 left-2.5">{idx + 1}</span>
                    {opt.meaning}
                  </button>
                ))}
              </div>
              <p className="text-center text-[11px] text-[var(--text-muted)]">
                Shortcut: tombol <kbd className="nd-keycap">1</kbd>–<kbd className="nd-keycap">4</kbd> jawab ·{' '}
                <kbd className="nd-keycap">R</kbd> dengar contoh kata
              </p>
            </>
          ) : (
            <div className="p-8 text-center space-y-3">
              <div className="flex justify-center text-[var(--accent)]">
                <CompletionCrestIcon size={44} />
              </div>
              <h2 className="text-lg font-bold text-[var(--text-primary)]">Kuis Kanji Selesai</h2>
              <p className="text-sm tabular-nums text-[var(--text-secondary)]">
                Benar <strong className="text-emerald-700 dark:text-emerald-400">{quizScore}</strong> dari {quizList.length} Kanji.
              </p>
              <button
                type="button"
                onClick={() => startQuiz()}
                className="px-5 py-2.5 rounded-xl text-sm font-bold text-white cursor-pointer"
                style={{ backgroundColor: 'var(--accent)' }}
              >
                Main Lagi
              </button>
            </div>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-3 sm:grid-cols-5 md:grid-cols-6 gap-2.5">
          {visibleKanji.map((item) => {
            const done = masteredSet.has(item.kanji);
            return (
              <button
                key={item.kanji}
                type="button"
                translate="no"
                onClick={() => {
                  setSelectedKanji(item);
                  setTraceMode(false);
                  setPlayKey((k) => k + 1);
                  if (settings.soundEnabled && item.examples[0]) {
                    speak(item.examples[0].word);
                  }
                }}
                className={`tactile-tile relative flex flex-col items-center justify-center p-3.5 rounded-2xl border cursor-pointer ${
                  done
                    ? 'border-emerald-500/45 bg-emerald-500/10'
                    : 'border-[var(--border-subtle)] bg-[var(--bg-card)] hover:border-[var(--accent)]'
                }`}
              >
                {done && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 absolute top-2 right-2" />}
                <span lang="ja" className="font-jp text-3xl sm:text-4xl font-bold text-[var(--text-primary)] leading-tight">
                  {item.kanji}
                </span>
                <span className="text-xs font-semibold text-[var(--text-secondary)] mt-1 text-center truncate w-full">
                  {item.meaning}
                </span>
              </button>
            );
          })}
        </div>
      )}

      {/* Kanji Detail Modal with Animated KanjiVG Strokes, Mnemonic & Examples */}
      {selectedKanji && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70"
          onClick={() => setSelectedKanji(null)}
          role="dialog"
          aria-modal="true"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg max-h-[92dvh] overflow-y-auto overscroll-contain rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-card)] p-5 space-y-4 animate-modal-spring"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-2.5 min-w-0">
                <h2 className="text-xl sm:text-2xl font-bold text-[var(--text-primary)] truncate">
                  <span lang="ja" className="font-jp mr-2">{selectedKanji.kanji}</span>
                  {selectedKanji.meaning}
                </h2>
                <span className="text-[11px] font-semibold px-2 py-0.5 rounded-md bg-[var(--accent-soft)] text-[var(--accent)] whitespace-nowrap shrink-0">
                  N5
                </span>
              </div>
              <button
                type="button"
                onClick={() => setSelectedKanji(null)}
                aria-label="Tutup"
                className="p-1.5 rounded-lg text-[var(--text-secondary)] hover:bg-[var(--bg-hover)] shrink-0 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Animated Stroke Box or Trace Pad */}
            <div className="flex flex-col items-center gap-3">
              {traceMode ? (
                <StrokeCanvas
                  kana={selectedKanji.kanji}
                  mode="guided"
                  size={210}
                  sfxEnabled={settings.sfxEnabled}
                />
              ) : (
                <StrokeAnimator kana={selectedKanji.kanji} playKey={playKey} size={210} />
              )}

              <div className="flex flex-wrap items-center justify-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setTraceMode(false);
                    setPlayKey((k) => k + 1);
                  }}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border border-[var(--border-strong)] bg-[var(--bg-elevated)] text-[var(--text-primary)] cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5 text-[var(--accent)]" />
                  Ulangi Goresan
                </button>
                <button
                  type="button"
                  onClick={() => setTraceMode((t) => !t)}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border cursor-pointer ${
                    traceMode
                      ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]'
                      : 'border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[var(--text-secondary)]'
                  }`}
                >
                  <PenTool className="w-3.5 h-3.5" />
                  {traceMode ? 'Lihat Animasi' : 'Coba Tulis'}
                </button>
                <button
                  type="button"
                  onClick={() => toggleKanjiMastered(selectedKanji.kanji)}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border cursor-pointer ${
                    masteredSet.has(selectedKanji.kanji)
                      ? 'bg-emerald-500/18 border-emerald-600/45 dark:border-emerald-500/45 text-emerald-800 dark:text-emerald-400'
                      : 'border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[var(--text-secondary)]'
                  }`}
                >
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  {masteredSet.has(selectedKanji.kanji) ? 'Hafal' : 'Tandai Hafal'}
                </button>
              </div>
            </div>

            {/* Readings */}
            <div className="grid grid-cols-2 gap-2.5 text-xs">
              <div className="p-3 rounded-xl bg-[var(--bg-elevated)]/65 border border-[var(--border-subtle)]">
                <div className="text-[10px] font-bold uppercase text-[var(--text-muted)]">Kunyomi (Bacaan Asli)</div>
                <div className="font-jp text-sm font-bold text-[var(--text-primary)] mt-0.5">{selectedKanji.kunyomi}</div>
              </div>
              <div className="p-3 rounded-xl bg-[var(--bg-elevated)]/65 border border-[var(--border-subtle)]">
                <div className="text-[10px] font-bold uppercase text-[var(--text-muted)]">Onyomi (Bacaan Gabungan)</div>
                <div className="font-jp text-sm font-bold text-[var(--text-primary)] mt-0.5">{selectedKanji.onyomi}</div>
              </div>
            </div>

            {/* Mnemonic */}
            <div className="p-3 rounded-xl bg-[var(--accent-soft)]/55 border border-[var(--accent-border)]/60 flex items-start gap-2 text-xs text-[var(--text-primary)] leading-relaxed">
              <Lightbulb className="w-4 h-4 text-[var(--accent)] shrink-0 mt-0.5" />
              <div>
                <strong className="text-[var(--accent)]">Cara ingat: </strong>
                {selectedKanji.mnemonic}
              </div>
            </div>

            {/* Examples */}
            <div className="space-y-2">
              <div className="text-xs font-bold uppercase tracking-wider text-[var(--text-muted)]">
                Contoh Kata Nyata
              </div>
              {selectedKanji.examples.map((ex, i) => (
                <div
                  key={i}
                  className="flex items-center justify-between gap-3 p-3 rounded-xl bg-[var(--bg-canvas)]/55 border border-[var(--border-subtle)]"
                >
                  <div>
                    <div className="font-jp text-base font-bold text-[var(--text-primary)]">
                      {ex.word} <span className="text-xs font-normal text-[var(--text-secondary)]">({ex.reading})</span>
                    </div>
                    <div className="text-xs text-[var(--accent)]">{ex.romaji} · <span className="text-[var(--text-secondary)]">{ex.meaning}</span></div>
                  </div>
                  <button
                    type="button"
                    onClick={() => speak(ex.word)}
                    className="p-2 rounded-full bg-[var(--bg-elevated)] text-[var(--accent)] hover:bg-[var(--bg-hover)] cursor-pointer"
                    aria-label="Putar audio"
                  >
                    {i === 0 ? <Volume2 className="w-4 h-4" /> : <Play className="w-4 h-4 fill-current" />}
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
