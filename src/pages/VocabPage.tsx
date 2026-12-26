import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  CheckCircle2,
  Clock,
  Eye,
  EyeOff,
  Layers,
  List,
  Play,
  RotateCw,
  Sparkles,
  Volume2,
} from 'lucide-react';
import { CompletionCrestIcon } from '../components/icons/NihongoIcons';
import { useApp } from '../context/AppContext';
import { ALL_VOCAB_ITEMS, VOCAB_CHAPTERS, VocabItem } from '../data/curriculumData';
import { playSfx, speakJapanese } from '../utils/audio';
import { getDueSrsIds } from '../utils/storage';

type VocabTab = 'list' | 'flashcard' | 'quiz';

function shuffle<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export const VocabPage: React.FC = () => {
  const { progress, setVocabStatus, reviewVocabSrs, settings, updateSettings, setInSubQuiz } = useApp();
  const [chapterId, setChapterId] = useState(VOCAB_CHAPTERS[0].id);
  const [tab, setTab] = useState<VocabTab>('list');
  const [srsReviewMode, setSrsReviewMode] = useState(false);

  useEffect(() => {
    setInSubQuiz(tab === 'quiz');
    return () => setInSubQuiz(false);
  }, [setInSubQuiz, tab]);

  // Flashcard state
  const [cardIdx, setCardIdx] = useState(0);
  const [flipped, setFlipped] = useState(false);

  // Vocab Quiz state
  const [quizMode, setQuizMode] = useState<'jp-to-id' | 'id-to-jp' | 'audio'>('jp-to-id');
  const [quizIdx, setQuizIdx] = useState(0);
  const [quizOrder, setQuizOrder] = useState<VocabItem[]>([]);
  const [quizFeedback, setQuizFeedback] = useState<{ ok: boolean; text: string } | null>(null);
  const [quizScore, setQuizScore] = useState(0);

  const dueVocabItems = useMemo(() => {
    const dueIds = getDueSrsIds(progress.curriculum.vocabSrs);
    return dueIds
      .map((id) => ALL_VOCAB_ITEMS.find((w) => w.id === id))
      .filter((w): w is VocabItem => Boolean(w));
  }, [progress.curriculum.vocabSrs]);

  const chapter = useMemo(
    () => VOCAB_CHAPTERS.find((c) => c.id === chapterId) ?? VOCAB_CHAPTERS[0],
    [chapterId]
  );

  const masteredInChapter = chapter.words.filter(
    (w) => progress.curriculum.vocabStatus[w.id] === 'mastered'
  ).length;

  const speakWord = useCallback(
    (text: string) => {
      speakJapanese(text, {
        gender: settings.voiceGender,
        rate: settings.voiceRate,
        force: true,
      });
    },
    [settings.voiceGender, settings.voiceRate]
  );

  const selectChapter = (id: string) => {
    setChapterId(id);
    setSrsReviewMode(false);
    setCardIdx(0);
    setFlipped(false);
    setQuizOrder([]);
    setQuizIdx(0);
    setQuizFeedback(null);
    setQuizScore(0);
  };

  const startVocabQuiz = (mode: 'jp-to-id' | 'id-to-jp' | 'audio', customPool?: VocabItem[]) => {
    setQuizMode(mode);
    const pool = customPool && customPool.length > 0 ? customPool : chapter.words;
    setSrsReviewMode(Boolean(customPool));
    const shuffled = shuffle(pool);
    setQuizOrder(shuffled);
    setQuizIdx(0);
    setQuizScore(0);
    setQuizFeedback(null);
    setTab('quiz');
    if (mode === 'audio' && shuffled[0]) {
      speakWord(shuffled[0].kana);
    }
  };

  const currentQuizWord = quizOrder[quizIdx] ?? null;
  const quizOptions = useMemo(() => {
    if (!currentQuizWord) return [];
    const pool = srsReviewMode ? ALL_VOCAB_ITEMS : chapter.words;
    const others = shuffle(pool.filter((w) => w.id !== currentQuizWord.id)).slice(0, 3);
    return shuffle([currentQuizWord, ...others]);
  }, [chapter.words, currentQuizWord, srsReviewMode]);

  const handleQuizAnswer = useCallback(
    (chosen: VocabItem) => {
      if (!currentQuizWord || quizFeedback) return;
      const isRight = chosen.id === currentQuizWord.id;
      if (isRight) {
        setQuizScore((s) => s + 1);
        reviewVocabSrs(currentQuizWord.id, true);
        playSfx('correct', settings.sfxEnabled);
        setQuizFeedback({ ok: true, text: `✓ Benar · ${currentQuizWord.kana} = ${currentQuizWord.meaning}` });
      } else {
        reviewVocabSrs(currentQuizWord.id, false);
        playSfx('wrong', settings.sfxEnabled);
        setQuizFeedback({ ok: false, text: `× Jawaban tepat: ${currentQuizWord.kana} (${currentQuizWord.meaning})` });
      }

      window.setTimeout(() => {
        const next = quizIdx + 1;
        setQuizFeedback(null);
        setQuizIdx(next);
        if (quizMode === 'audio' && quizOrder[next]) {
          speakWord(quizOrder[next].kana);
        }
      }, 950);
    },
    [currentQuizWord, quizFeedback, quizIdx, quizMode, quizOrder, reviewVocabSrs, settings.sfxEnabled, speakWord]
  );

  const activeCard = chapter.words[cardIdx] ?? chapter.words[0];

  // Full keyboard shortcuts for 3D Flashcard (Space flip, Left/Right rate, R audio) & Vocab Quiz (1-4 answer, R audio)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (tab === 'flashcard' && activeCard) {
        if (e.key === ' ') {
          e.preventDefault();
          setFlipped((f) => {
            if (!f && settings.soundEnabled) speakWord(activeCard.kana);
            return !f;
          });
        } else if (e.key === 'ArrowLeft') {
          e.preventDefault();
          reviewVocabSrs(activeCard.id, false);
          setFlipped(false);
          setCardIdx((i) => (i + 1) % chapter.words.length);
        } else if (e.key === 'ArrowRight') {
          e.preventDefault();
          reviewVocabSrs(activeCard.id, true);
          playSfx('correct', settings.sfxEnabled);
          setFlipped(false);
          setCardIdx((i) => (i + 1) % chapter.words.length);
        } else if (e.key.toLowerCase() === 'r') {
          e.preventDefault();
          speakWord(activeCard.kana);
        }
      } else if (tab === 'quiz' && currentQuizWord) {
        const n = Number(e.key);
        if (n >= 1 && n <= quizOptions.length && !quizFeedback) {
          e.preventDefault();
          handleQuizAnswer(quizOptions[n - 1]);
        } else if (e.key.toLowerCase() === 'r') {
          e.preventDefault();
          speakWord(currentQuizWord.kana);
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    activeCard,
    chapter.words.length,
    currentQuizWord,
    handleQuizAnswer,
    quizFeedback,
    quizOptions,
    reviewVocabSrs,
    settings.sfxEnabled,
    settings.soundEnabled,
    speakWord,
    tab,
  ]);

  return (
    <div className="max-w-4xl mx-auto space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-[var(--text-primary)]">Kosakata Dasar N5 per Bab</h1>
          <p className="text-xs sm:text-sm text-[var(--text-secondary)] mt-0.5">
            Hafalkan kosakata per bab ala Minna no Nihongo sebelum lanjut ke pola kalimat.
          </p>
        </div>

        <button
          type="button"
          onClick={() => updateSettings({ showRomajiInCurriculum: !settings.showRomajiInCurriculum })}
          className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold border border-[var(--border-strong)] bg-[var(--bg-card)] text-[var(--text-primary)] hover:bg-[var(--bg-hover)] self-start cursor-pointer"
        >
          {settings.showRomajiInCurriculum ? <Eye className="w-4 h-4 text-[var(--accent)]" /> : <EyeOff className="w-4 h-4 text-[var(--text-muted)]" />}
          Romaji: {settings.showRomajiInCurriculum ? 'Tampil' : 'Sembunyi (Latih Kana)'}
        </button>
      </div>

      {/* SRS Due Review Banner */}
      {dueVocabItems.length > 0 && (
        <div className="rounded-2xl border border-amber-500/35 bg-amber-500/10 p-3.5 sm:p-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 text-xs min-w-0">
            <Clock className="w-4 h-4 text-amber-700 dark:text-amber-400 shrink-0" />
            <span className="text-[var(--text-primary)]">
              <strong className="tabular-nums">{dueVocabItems.length}</strong> kosakata jatuh tempo review SRS hari ini.
            </span>
          </div>
          <button
            type="button"
            onClick={() => startVocabQuiz('jp-to-id', dueVocabItems)}
            className="px-3.5 py-1.5 rounded-xl text-xs font-bold bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-white shrink-0 cursor-pointer"
          >
            Review Jatuh Tempo ({dueVocabItems.length})
          </button>
        </div>
      )}

      {/* Chapter selector horizontal pills */}
      <div className="flex gap-2 overflow-x-auto pb-1 no-scrollbar">
        {VOCAB_CHAPTERS.map((c) => {
          const done = c.words.filter((w) => progress.curriculum.vocabStatus[w.id] === 'mastered').length;
          const active = c.id === chapterId;
          return (
            <button
              key={c.id}
              type="button"
              onClick={() => selectChapter(c.id)}
              className={`shrink-0 px-3.5 py-2 rounded-xl border text-left transition cursor-pointer ${
                active
                  ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--text-primary)]'
                  : 'border-[var(--border-subtle)] bg-[var(--bg-card)] text-[var(--text-secondary)] hover:bg-[var(--bg-hover)]'
              }`}
            >
              <div className="text-xs font-bold">Bab {c.chapterNum}</div>
              <div className="text-[11px] text-[var(--text-muted)]">
                {done}/{c.words.length} hafal
              </div>
            </button>
          );
        })}
      </div>

      {/* Chapter Card + Mode Tabs */}
      <div className="nd-card rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-4 sm:p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-[var(--text-primary)]">{chapter.title}</h2>
            <p className="text-xs text-[var(--text-secondary)] mt-0.5">{chapter.subtitle}</p>
          </div>

          <div className="grid grid-cols-3 sm:inline-flex p-1 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-subtle)] w-full sm:w-auto">
            <button
              type="button"
              onClick={() => setTab('list')}
              className={`inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer ${
                tab === 'list' ? 'bg-[var(--accent)] text-white' : 'text-[var(--text-secondary)]'
              }`}
            >
              <List className="w-3.5 h-3.5" /> Daftar
            </button>
            <button
              type="button"
              onClick={() => {
                setTab('flashcard');
                setFlipped(false);
              }}
              className={`inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer ${
                tab === 'flashcard' ? 'bg-[var(--accent)] text-white' : 'text-[var(--text-secondary)]'
              }`}
            >
              <Layers className="w-3.5 h-3.5" /> Flashcard
            </button>
            <button
              type="button"
              onClick={() => startVocabQuiz('jp-to-id')}
              className={`inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer ${
                tab === 'quiz' ? 'bg-[var(--accent)] text-white' : 'text-[var(--text-secondary)]'
              }`}
            >
              <Sparkles className="w-3.5 h-3.5" /> Kuis Bab
            </button>
          </div>
        </div>

        {/* Chapter mastery bar */}
        <div className="space-y-1">
          <div className="flex justify-between text-xs text-[var(--text-muted)]">
            <span>Progres hafalan bab ini</span>
            <span>
              {masteredInChapter}/{chapter.words.length} kata
            </span>
          </div>
          <div className="h-1.5 rounded-full bg-[var(--bg-elevated)] overflow-hidden">
            <div
              className="h-full rounded-full bg-emerald-500 transition-[width] duration-400"
              style={{ width: `${Math.round((masteredInChapter / chapter.words.length) * 100)}%` }}
            />
          </div>
        </div>

        {/* TAB 1: LIST */}
        {tab === 'list' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5 pt-1">
            {chapter.words.map((w) => {
              const st = progress.curriculum.vocabStatus[w.id] ?? 'new';
              return (
                <div
                  key={w.id}
                  className={`p-3.5 rounded-xl border transition ${
                    st === 'mastered'
                      ? 'border-emerald-500/35 bg-emerald-500/8'
                      : 'border-[var(--border-subtle)] bg-[var(--bg-canvas)]/45'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span lang="ja" className="font-jp text-lg font-bold text-[var(--text-primary)]">{w.kana}</span>
                        <span className="text-[10px] px-1.5 py-0.5 rounded bg-[var(--bg-elevated)] text-[var(--text-muted)]">
                          {w.pos}
                        </span>
                      </div>
                      {settings.showRomajiInCurriculum && (
                        <div className="text-xs text-[var(--accent)] font-medium">{w.romaji}</div>
                      )}
                      <div className="text-sm text-[var(--text-secondary)] mt-0.5">{w.meaning}</div>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => speakWord(w.kana)}
                        aria-label={`Putar audio ${w.kana}`}
                        className="p-2 rounded-lg bg-[var(--bg-elevated)] text-[var(--accent)] hover:bg-[var(--bg-hover)] cursor-pointer"
                      >
                        <Volume2 className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setVocabStatus(w.id, st === 'mastered' ? 'learning' : 'mastered')}
                        title={st === 'mastered' ? 'Batalkan status hafal' : 'Tandai sudah hafal'}
                        className={`p-2 rounded-lg border transition cursor-pointer ${
                          st === 'mastered'
                            ? 'bg-emerald-500/18 border-emerald-600/45 dark:border-emerald-500/45 text-emerald-800 dark:text-emerald-400'
                            : 'bg-[var(--bg-elevated)] border-[var(--border-subtle)] text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                        }`}
                      >
                        <CheckCircle2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  {w.example && (
                    <div className="mt-2.5 pt-2 border-t border-[var(--border-subtle)] flex items-center justify-between gap-2 text-xs">
                      <div className="min-w-0">
                        <div className="font-jp text-[var(--text-primary)]">{w.example.jp}</div>
                        <div className="text-[var(--text-muted)]">{w.example.id}</div>
                      </div>
                      <button
                        type="button"
                        onClick={() => speakWord(w.example!.jp)}
                        className="p-1.5 rounded-lg text-[var(--text-muted)] hover:text-[var(--accent)] shrink-0 cursor-pointer"
                        title="Dengar contoh kalimat"
                      >
                        <Play className="w-3.5 h-3.5 fill-current" />
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}

        {/* TAB 2: 3D FLASHCARD */}
        {tab === 'flashcard' && activeCard && (
          <div className="flex flex-col items-center py-4 space-y-5">
            <div className="text-xs font-semibold text-[var(--text-muted)]">
              Kartu {cardIdx + 1} dari {chapter.words.length} · Klik kartu untuk membalik
            </div>

            <div
              className="w-full max-w-md h-64 perspective-1000 cursor-pointer"
              onClick={() => {
                setFlipped((f) => !f);
                if (!flipped && settings.soundEnabled) speakWord(activeCard.kana);
              }}
            >
              <div
                className={`relative w-full h-full transition-transform duration-500 transform-style-3d ${
                  flipped ? 'rotate-y-180' : ''
                }`}
              >
                {/* Front */}
                <div className="nd-card absolute inset-0 backface-hidden rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-elevated)] flex flex-col items-center justify-between p-6 text-center">
                  <div className="w-full flex items-center justify-between">
                    <span className="text-[11px] uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-[var(--bg-card)] text-[var(--text-muted)]">
                      {activeCard.pos}
                    </span>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        speakWord(activeCard.kana);
                      }}
                      className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[var(--accent-soft)] text-[var(--accent)] text-xs font-semibold cursor-pointer hover:brightness-110"
                    >
                      <Volume2 className="w-3.5 h-3.5" /> Audio
                    </button>
                  </div>
                  <div lang="ja" className="font-jp text-4xl sm:text-5xl font-bold text-[var(--text-primary)] my-auto">
                    {activeCard.kana}
                  </div>
                  <span className="text-[11px] text-[var(--text-muted)] inline-flex items-center gap-1">
                    <RotateCw className="w-3 h-3" /> Ketuk kartu untuk lihat arti
                  </span>
                </div>

                {/* Back */}
                <div className="nd-card absolute inset-0 backface-hidden rotate-y-180 rounded-2xl border border-[var(--accent-border)] bg-[var(--bg-card)] flex flex-col items-center justify-center p-6 text-center">
                  <div lang="ja" className="font-jp text-2xl font-bold text-[var(--text-secondary)]">
                    {activeCard.kana}
                  </div>
                  <div className="text-sm font-semibold text-[var(--accent)] mt-1">
                    {activeCard.romaji}
                  </div>
                  <div className="text-2xl font-bold text-[var(--text-primary)] mt-3">
                    {activeCard.meaning}
                  </div>
                  {activeCard.example && (
                    <div className="mt-4 p-2.5 rounded-xl bg-[var(--bg-elevated)] text-xs text-[var(--text-secondary)] w-full">
                      <div className="font-jp text-[var(--text-primary)]">{activeCard.example.jp}</div>
                      <div className="mt-0.5 text-[var(--text-muted)]">{activeCard.example.id}</div>
                    </div>
                  )}
                </div>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => {
                  reviewVocabSrs(activeCard.id, false);
                  setFlipped(false);
                  setCardIdx((i) => (i + 1) % chapter.words.length);
                }}
                className="px-5 py-2.5 rounded-xl text-sm font-semibold border border-amber-600/40 dark:border-amber-500/40 bg-amber-500/14 text-amber-800 dark:text-amber-400 hover:bg-amber-500/20 cursor-pointer"
              >
                Ulangi Nanti
              </button>
              <button
                type="button"
                onClick={() => {
                  reviewVocabSrs(activeCard.id, true);
                  playSfx('correct', settings.sfxEnabled);
                  setFlipped(false);
                  setCardIdx((i) => (i + 1) % chapter.words.length);
                }}
                className="px-5 py-2.5 rounded-xl text-sm font-semibold bg-emerald-600 hover:bg-emerald-500 text-white cursor-pointer"
              >
                ✓ Sudah Hafal
              </button>
            </div>
            <p className="text-[11px] text-[var(--text-muted)] text-center">
              Shortcut: <kbd className="nd-keycap">Spasi</kbd> balik · <kbd className="nd-keycap">←</kbd> ulangi ·{' '}
              <kbd className="nd-keycap">→</kbd> hafal · <kbd className="nd-keycap">R</kbd> audio
            </p>
          </div>
        )}

        {/* TAB 3: VOCAB QUIZ */}
        {tab === 'quiz' && (
          <div className="space-y-5 py-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="inline-flex gap-1.5">
                {([
                  ['jp-to-id', 'Kana → Arti'],
                  ['id-to-jp', 'Arti → Kana'],
                  ['audio', 'Dengar Audio'],
                ] as const).map(([m, label]) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => startVocabQuiz(m)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition cursor-pointer ${
                      quizMode === m
                        ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]'
                        : 'border-[var(--border-subtle)] text-[var(--text-secondary)]'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
              <span className="text-xs font-semibold text-[var(--text-secondary)]">
                Skor: <strong className="text-emerald-700 dark:text-emerald-400">{quizScore}</strong> / {quizOrder.length}
              </span>
            </div>

            {currentQuizWord ? (
              <div className="space-y-5">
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

                <div className="flex flex-col items-center justify-center py-6 rounded-2xl bg-[var(--bg-canvas)]/60 border border-[var(--border-subtle)]">
                  <span className="text-xs text-[var(--text-muted)] mb-2">
                    Soal {quizIdx + 1} / {quizOrder.length}
                  </span>
                  {quizMode === 'audio' ? (
                    <button
                      type="button"
                      onClick={() => speakWord(currentQuizWord.kana)}
                      className="w-20 h-20 rounded-full bg-[var(--accent-soft)] border-2 border-[var(--accent)] text-[var(--accent)] flex items-center justify-center hover:scale-105 transition cursor-pointer"
                    >
                      <Volume2 className="w-9 h-9" />
                    </button>
                  ) : quizMode === 'jp-to-id' ? (
                    <div className="text-center">
                      <div className="font-jp text-4xl font-bold text-[var(--text-primary)]">
                        {currentQuizWord.kana}
                      </div>
                      {settings.showRomajiInCurriculum && (
                        <div className="text-sm text-[var(--text-muted)] mt-1">{currentQuizWord.romaji}</div>
                      )}
                    </div>
                  ) : (
                    <div className="text-2xl sm:text-3xl font-bold text-[var(--text-primary)] text-center px-4">
                      {currentQuizWord.meaning}
                    </div>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {quizOptions.map((opt, idx) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => handleQuizAnswer(opt)}
                      className="relative p-4 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)]/70 hover:border-[var(--accent)] hover:bg-[var(--bg-hover)] text-center transition-colors cursor-pointer"
                    >
                      <span className="nd-keycap absolute top-2.5 left-2.5">{idx + 1}</span>
                      {quizMode === 'id-to-jp' ? (
                        <div>
                          <div lang="ja" className="font-jp text-xl font-bold text-[var(--text-primary)]">{opt.kana}</div>
                          {settings.showRomajiInCurriculum && (
                            <div className="text-xs text-[var(--text-muted)]">{opt.romaji}</div>
                          )}
                        </div>
                      ) : (
                        <div className="text-base font-semibold text-[var(--text-primary)]">{opt.meaning}</div>
                      )}
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              <div className="p-8 rounded-2xl bg-[var(--bg-elevated)]/60 border border-[var(--border-subtle)] text-center space-y-3">
                <div className="flex justify-center text-[var(--accent)]">
                  <CompletionCrestIcon size={44} />
                </div>
                <h3 className="text-lg font-bold text-[var(--text-primary)]">Kuis Bab {chapter.chapterNum} Selesai</h3>
                <p className="text-sm tabular-nums text-[var(--text-secondary)]">
                  Kamu menjawab benar <strong className="text-emerald-700 dark:text-emerald-400">{quizScore}</strong> dari {quizOrder.length} kosakata.
                </p>
                <button
                  type="button"
                  onClick={() => startVocabQuiz(quizMode)}
                  className="px-5 py-2.5 rounded-xl text-sm font-semibold bg-[var(--accent)] text-white cursor-pointer"
                >
                  Ulangi Kuis Bab Ini
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
