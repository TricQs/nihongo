import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { BookOpen, CheckCircle2, Play, RotateCcw, Sparkles, Volume2 } from 'lucide-react';
import { CompletionCrestIcon, KonjugasiIcon } from '../components/icons/NihongoIcons';
import { useApp } from '../context/AppContext';
import {
  CONJUGATION_DRILLS,
  CONJUGATION_RULES,
  ConjugationCategory,
  ConjugationDrill,
} from '../data/conjugationData';
import { playSfx, speakJapanese } from '../utils/audio';

function shuffle<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

const CATEGORY_TABS: { id: 'all' | ConjugationCategory; label: string }[] = [
  { id: 'all', label: 'Semua' },
  { id: 'masu', label: 'Bentuk ます' },
  { id: 'te', label: 'Bentuk て' },
  { id: 'nai', label: 'Bentuk ない' },
  { id: 'adj-i', label: 'Sifat い' },
  { id: 'adj-na', label: 'Sifat な' },
];

export const ConjugationPage: React.FC = () => {
  const { progress, settings, markConjugationSolved, setInSubQuiz } = useApp();
  const [mode, setMode] = useState<'guide' | 'quiz'>('guide');
  const [filter, setFilter] = useState<'all' | ConjugationCategory>('all');

  useEffect(() => {
    setInSubQuiz(mode === 'quiz');
    return () => setInSubQuiz(false);
  }, [mode, setInSubQuiz]);

  // Quiz state
  const [quizOrder, setQuizOrder] = useState<ConjugationDrill[]>([]);
  const [quizIdx, setQuizIdx] = useState(0);
  const [quizScore, setQuizScore] = useState(0);
  const [pickedJp, setPickedJp] = useState<string | null>(null);

  const solvedSet = useMemo(
    () => new Set(progress.curriculum.conjugationSolved ?? []),
    [progress.curriculum.conjugationSolved]
  );

  const visibleRules = useMemo(
    () => (filter === 'all' ? CONJUGATION_RULES : CONJUGATION_RULES.filter((r) => r.id === filter)),
    [filter]
  );

  const speak = useCallback(
    (text: string) => {
      speakJapanese(text, {
        gender: settings.voiceGender,
        rate: settings.voiceRate,
        force: true,
      });
    },
    [settings.voiceGender, settings.voiceRate]
  );

  const startQuiz = useCallback(
    (cat: 'all' | ConjugationCategory = filter) => {
      const pool = cat === 'all' ? CONJUGATION_DRILLS : CONJUGATION_DRILLS.filter((d) => d.category === cat);
      const list = shuffle(pool).map((d) => ({ ...d, options: shuffle(d.options) }));
      setQuizOrder(list);
      setQuizIdx(0);
      setQuizScore(0);
      setPickedJp(null);
      setMode('quiz');
    },
    [filter]
  );

  const currentDrill = quizOrder[quizIdx] ?? null;

  const handleAnswer = useCallback(
    (optJp: string) => {
      if (!currentDrill || pickedJp) return;
      setPickedJp(optJp);
      const isRight = optJp === currentDrill.answerJp;
      if (isRight) {
        setQuizScore((s) => s + 1);
        markConjugationSolved(currentDrill.id);
        playSfx('correct', settings.sfxEnabled);
        if (settings.soundEnabled) speak(currentDrill.answerJp);
      } else {
        playSfx('wrong', settings.sfxEnabled);
      }
    },
    [currentDrill, markConjugationSolved, pickedJp, settings.sfxEnabled, settings.soundEnabled, speak]
  );

  const goNext = useCallback(() => {
    setPickedJp(null);
    setQuizIdx((i) => i + 1);
  }, []);

  // Keyboard shortcuts: 1-4 answer, Enter/Space next, R replay audio
  useEffect(() => {
    if (mode !== 'quiz' || !currentDrill) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (!pickedJp) {
        const n = Number(e.key);
        if (n >= 1 && n <= currentDrill.options.length) {
          e.preventDefault();
          handleAnswer(currentDrill.options[n - 1].jp);
        }
      } else if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        goNext();
      }
      if (e.key.toLowerCase() === 'r') {
        e.preventDefault();
        speak(pickedJp ? currentDrill.answerJp : currentDrill.baseJp);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [currentDrill, goNext, handleAnswer, mode, pickedJp, speak]);

  const masteryPct = Math.round((solvedSet.size / CONJUGATION_DRILLS.length) * 100);

  return (
    <div className="max-w-4xl mx-auto space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="min-w-0">
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-[var(--text-primary)] flex items-center gap-2.5">
            <KonjugasiIcon size={22} className="text-[var(--accent)] shrink-0" />
            <span>Latihan Konjugasi N5</span>
          </h1>
          <p className="text-xs sm:text-sm text-[var(--text-secondary)] mt-1">
            Pahami pola perubahan kata kerja (ます, て, ない) dan kata sifat い/な lengkap contoh audio &amp; kuis refleks.
          </p>
        </div>

        <div className="grid grid-cols-2 sm:inline-flex p-1 rounded-xl bg-[var(--bg-card)] border border-[var(--border-subtle)] w-full sm:w-auto shrink-0">
          <button
            type="button"
            onClick={() => setMode('guide')}
            className={`inline-flex items-center justify-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
              mode === 'guide' ? 'bg-[var(--accent)] text-white' : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            }`}
          >
            <BookOpen className="w-3.5 h-3.5" />
            Panduan Pola
          </button>
          <button
            type="button"
            onClick={() => startQuiz(filter)}
            className={`inline-flex items-center justify-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
              mode === 'quiz' ? 'bg-[var(--accent)] text-white' : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5" />
            Kuis Refleks
          </button>
        </div>
      </div>

      {/* Mastery progress */}
      <div className="nd-card rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-4 sm:p-5 space-y-2">
        <div className="flex items-center justify-between gap-2 text-xs">
          <span className="font-semibold text-[var(--text-secondary)]">Progres latihan konjugasi</span>
          <span className="font-bold tabular-nums text-[var(--text-primary)]">
            {solvedSet.size} / {CONJUGATION_DRILLS.length} pola dikuasai ({masteryPct}%)
          </span>
        </div>
        <div className="h-2 rounded-full bg-[var(--bg-elevated)] overflow-hidden">
          <div
            className="h-full rounded-full bg-emerald-500 transition-[width] duration-400"
            style={{ width: `${masteryPct}%` }}
          />
        </div>
      </div>

      {/* Category Filter Pills */}
      <div className="flex gap-2 overflow-x-auto pb-1 no-scrollbar">
        {CATEGORY_TABS.map((t) => {
          const active = filter === t.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => {
                setFilter(t.id);
                if (mode === 'quiz') startQuiz(t.id);
              }}
              className={`shrink-0 px-3.5 py-2 rounded-xl border text-xs font-semibold transition-colors cursor-pointer ${
                active
                  ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--text-primary)]'
                  : 'border-[var(--border-subtle)] bg-[var(--bg-card)] text-[var(--text-secondary)] hover:bg-[var(--bg-hover)]'
              }`}
            >
              {t.label}
            </button>
          );
        })}
      </div>

      {/* GUIDE VIEW */}
      {mode === 'guide' && (
        <div className="space-y-4">
          {visibleRules.map((rule) => (
            <section
              key={rule.id}
              className="nd-card rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-4 sm:p-5 space-y-3.5"
            >
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div className="min-w-0 space-y-1">
                  <span className="inline-block text-[11px] font-semibold px-2 py-0.5 rounded-md bg-[var(--accent-soft)] text-[var(--accent)]">
                    {rule.badge}
                  </span>
                  <h2 className="text-base sm:text-lg font-bold text-[var(--text-primary)]">{rule.title}</h2>
                  <p className="text-xs sm:text-sm text-[var(--text-secondary)] leading-relaxed">{rule.summary}</p>
                </div>
                <button
                  type="button"
                  onClick={() => startQuiz(rule.id)}
                  className="tactile-tile inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-[var(--bg-elevated)] border border-[var(--border-strong)] text-[var(--text-primary)] hover:border-[var(--accent)] shrink-0 cursor-pointer"
                >
                  <Sparkles className="w-3.5 h-3.5 text-[var(--accent)]" />
                  Latih Pola Ini
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                {rule.steps.map((st) => (
                  <div
                    key={st.label}
                    className="p-3.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)]/50 flex items-start justify-between gap-2.5 min-w-0"
                  >
                    <div className="min-w-0 space-y-1">
                      <div className="text-xs font-bold text-[var(--text-primary)]">{st.label}</div>
                      <div className="text-xs text-[var(--text-secondary)]">{st.rule}</div>
                      <div lang="ja" className="font-jp text-sm font-bold text-[var(--accent)] pt-0.5 [overflow-wrap:anywhere]">
                        {st.exampleJp}
                      </div>
                      {settings.showRomajiInCurriculum && (
                        <div className="text-[11px] text-[var(--text-muted)]">{st.exampleRomaji}</div>
                      )}
                      <div className="text-xs text-[var(--text-secondary)]">“{st.meaning}”</div>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        const cleanSpeak = st.exampleJp.includes('→')
                          ? st.exampleJp.split('→').pop()!.split('·')[0].trim()
                          : st.exampleJp;
                        speak(cleanSpeak);
                      }}
                      aria-label={`Putar audio ${st.exampleJp}`}
                      className="p-2 rounded-lg bg-[var(--bg-elevated)] text-[var(--accent)] hover:bg-[var(--bg-hover)] shrink-0 cursor-pointer"
                    >
                      <Play className="w-3.5 h-3.5 fill-current" />
                    </button>
                  </div>
                ))}
              </div>
            </section>
          ))}
        </div>
      )}

      {/* QUIZ VIEW */}
      {mode === 'quiz' && (
        <div className="nd-card rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-4 sm:p-5 space-y-5">
          {currentDrill ? (
            <>
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--text-muted)] tabular-nums">
                <span>
                  Soal {quizIdx + 1} / {quizOrder.length} · <strong className="text-[var(--text-secondary)]">{currentDrill.groupTag}</strong>
                </span>
                <span>
                  Skor: <strong className="text-emerald-700 dark:text-emerald-400">{quizScore}</strong>
                </span>
              </div>

              <div className="flex flex-col items-center text-center py-6 px-4 rounded-2xl bg-[var(--bg-canvas)]/55 border border-[var(--border-subtle)] space-y-2">
                <span className="text-xs font-semibold px-2.5 py-0.5 rounded-md bg-[var(--accent-soft)] text-[var(--accent)]">
                  {currentDrill.targetForm}
                </span>
                <div className="flex items-center gap-2.5">
                  <span lang="ja" className="font-jp text-3xl sm:text-4xl font-bold text-[var(--text-primary)]">
                    {currentDrill.baseJp}
                  </span>
                  <button
                    type="button"
                    onClick={() => speak(currentDrill.baseJp)}
                    aria-label="Dengar bentuk dasar"
                    className="p-2 rounded-lg bg-[var(--bg-elevated)] text-[var(--accent)] hover:bg-[var(--bg-hover)] cursor-pointer"
                  >
                    <Volume2 className="w-4 h-4" />
                  </button>
                </div>
                <div className="text-xs text-[var(--text-secondary)]">
                  {settings.showRomajiInCurriculum ? `${currentDrill.baseRomaji} · ` : ''}“{currentDrill.baseMeaning}”
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {currentDrill.options.map((opt, idx) => {
                  const isCorrectOpt = opt.jp === currentDrill.answerJp;
                  const isPicked = pickedJp === opt.jp;
                  const style = !pickedJp
                    ? 'border-[var(--border-subtle)] bg-[var(--bg-elevated)]/70 hover:border-[var(--accent)] hover:bg-[var(--bg-hover)] text-[var(--text-primary)]'
                    : isCorrectOpt
                    ? 'border-emerald-600/60 dark:border-emerald-500/60 bg-emerald-500/15 text-emerald-900 dark:text-emerald-200'
                    : isPicked
                    ? 'border-rose-500/60 bg-rose-500/15 text-rose-800 dark:text-rose-300'
                    : 'border-[var(--border-subtle)] bg-[var(--bg-canvas)]/40 opacity-50 text-[var(--text-muted)]';

                  return (
                    <button
                      key={opt.jp}
                      type="button"
                      disabled={Boolean(pickedJp)}
                      onClick={() => handleAnswer(opt.jp)}
                      className={`tactile-tile relative p-4 rounded-xl border text-center transition-colors cursor-pointer disabled:cursor-default ${style}`}
                    >
                      <span className="nd-keycap absolute top-2.5 left-2.5">{idx + 1}</span>
                      <div lang="ja" className="font-jp text-lg sm:text-xl font-bold">
                        {opt.jp}
                      </div>
                      {settings.showRomajiInCurriculum && (
                        <div className="text-xs opacity-80 mt-0.5">{opt.romaji}</div>
                      )}
                    </button>
                  );
                })}
              </div>

              {pickedJp && (
                <div className="p-4 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-elevated)]/70 flex flex-col sm:flex-row sm:items-center justify-between gap-3 animate-pop-in">
                  <div className="space-y-0.5 text-xs min-w-0">
                    <div
                      className={`font-bold flex items-center gap-1.5 ${
                        pickedJp === currentDrill.answerJp
                          ? 'text-emerald-700 dark:text-emerald-400'
                          : 'text-rose-700 dark:text-rose-400'
                      }`}
                    >
                      {pickedJp === currentDrill.answerJp && <CheckCircle2 className="w-4 h-4 shrink-0" />}
                      {pickedJp === currentDrill.answerJp
                        ? `Tepat · ${currentDrill.answerJp}`
                        : `Jawaban benar: ${currentDrill.answerJp} (${currentDrill.answerRomaji})`}
                    </div>
                    <p className="text-[var(--text-secondary)] leading-relaxed">{currentDrill.explain}</p>
                  </div>
                  <button
                    type="button"
                    onClick={goNext}
                    className="px-4 py-2 rounded-xl text-xs font-bold bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-white shrink-0 cursor-pointer"
                  >
                    Soal Berikutnya
                  </button>
                </div>
              )}

              <p className="text-center text-[11px] text-[var(--text-muted)]">
                Shortcut: tombol <kbd className="nd-keycap">1</kbd>–<kbd className="nd-keycap">4</kbd> jawab ·{' '}
                <kbd className="nd-keycap">R</kbd> audio · <kbd className="nd-keycap">Enter</kbd> lanjut
              </p>
            </>
          ) : (
            <div className="p-8 text-center space-y-3">
              <div className="flex justify-center text-[var(--accent)]">
                <CompletionCrestIcon size={44} />
              </div>
              <h2 className="text-lg font-bold text-[var(--text-primary)]">Kuis Konjugasi Selesai</h2>
              <p className="text-sm tabular-nums text-[var(--text-secondary)]">
                Kamu menjawab benar <strong className="text-emerald-700 dark:text-emerald-400">{quizScore}</strong> dari {quizOrder.length} soal.
              </p>
              <button
                type="button"
                onClick={() => startQuiz(filter)}
                className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl text-sm font-bold bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-white cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
                Ulangi Kuis
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
