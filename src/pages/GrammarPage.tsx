import React, { useMemo, useState } from 'react';
import { CheckCircle2, Lightbulb, Play, Sparkles } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { GRAMMAR_CHAPTERS } from '../data/curriculumData';
import { playSfx, speakJapanese } from '../utils/audio';

export const GrammarPage: React.FC = () => {
  const { progress, toggleGrammarCompleted, settings } = useApp();
  const [chapterId, setChapterId] = useState(GRAMMAR_CHAPTERS[0].id);
  const [drillAnswers, setDrillAnswers] = useState<Record<string, string>>({});

  const chapter = useMemo(
    () => GRAMMAR_CHAPTERS.find((c) => c.id === chapterId) ?? GRAMMAR_CHAPTERS[0],
    [chapterId]
  );

  const isCompleted = progress.curriculum.grammarCompleted.includes(chapter.id);

  const speak = (jp: string) => {
    speakJapanese(jp, {
      gender: settings.voiceGender,
      rate: settings.voiceRate,
      force: true,
    });
  };

  return (
    <div className="max-w-4xl mx-auto space-y-5">
      <div>
        <h1 className="text-xl sm:text-2xl font-bold text-[var(--text-primary)]">Pola Kalimat Dasar N5</h1>
        <p className="text-xs sm:text-sm text-[var(--text-secondary)] mt-0.5">
          Inti tata bahasa Minna no Nihongo Bab 1–10 lengkap dengan contoh audio dan latihan partikel.
        </p>
      </div>

      {/* Chapter selector */}
      <div className="flex gap-2 overflow-x-auto pb-1 no-scrollbar">
        {GRAMMAR_CHAPTERS.map((c) => {
          const done = progress.curriculum.grammarCompleted.includes(c.id);
          const active = c.id === chapterId;
          return (
            <button
              key={c.id}
              type="button"
              onClick={() => setChapterId(c.id)}
              className={`shrink-0 flex items-center gap-1.5 px-3.5 py-2 rounded-xl border text-xs font-bold transition cursor-pointer ${
                active
                  ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--text-primary)]'
                  : 'border-[var(--border-subtle)] bg-[var(--bg-card)] text-[var(--text-secondary)] hover:bg-[var(--bg-hover)]'
              }`}
            >
              {done && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />}
              Bab {c.chapterNum}
            </button>
          );
        })}
      </div>

      {/* Active Chapter Header */}
      <div className="nd-card rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-4 sm:p-5 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-xl font-bold text-[var(--text-primary)]">{chapter.title}</h2>
            <p className="text-sm text-[var(--text-secondary)] mt-1">{chapter.summary}</p>
          </div>

          <button
            type="button"
            onClick={() => toggleGrammarCompleted(chapter.id)}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold border transition shrink-0 cursor-pointer ${
              isCompleted
                ? 'bg-emerald-500/18 border-emerald-600/45 dark:border-emerald-500/45 text-emerald-800 dark:text-emerald-400'
                : 'bg-[var(--bg-elevated)] border-[var(--border-strong)] text-[var(--text-primary)] hover:bg-[var(--bg-hover)]'
            }`}
          >
            <CheckCircle2 className="w-4 h-4" />
            {isCompleted ? 'Bab Selesai Dipelajari' : 'Tandai Bab Selesai'}
          </button>
        </div>

        {/* Grammar Patterns */}
        <div className="space-y-4">
          {chapter.patterns.map((p) => (
            <div
              key={p.id}
              className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)]/50 p-4 space-y-3"
            >
              <div lang="ja" className="inline-block max-w-full px-3 py-1.5 rounded-lg bg-[var(--accent-soft)] border border-[var(--accent)]/30 font-jp text-sm sm:text-base font-bold text-[var(--accent)] [overflow-wrap:anywhere]">
                {p.formula}
              </div>

              <div>
                <h3 className="text-base font-bold text-[var(--text-primary)]">{p.title}</h3>
                <p className="text-sm text-[var(--text-secondary)] mt-1 leading-relaxed">{p.explanation}</p>
              </div>

              {p.studyTip && (
                <div className="flex items-start gap-2 p-3 rounded-xl bg-amber-500/12 dark:bg-amber-500/10 border border-amber-500/35 dark:border-amber-500/25 text-xs text-amber-900 dark:text-amber-300">
                  <Lightbulb className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>
                    <strong>Tips Penting:</strong> {p.studyTip}
                  </span>
                </div>
              )}

              <div className="space-y-2 pt-1">
                {p.examples.map((ex, idx) => (
                  <div
                    key={idx}
                    className="flex items-center justify-between gap-3 p-3 rounded-xl bg-[var(--bg-card)] border border-[var(--border-subtle)]"
                  >
                    <div className="min-w-0">
                      <div lang="ja" className="font-jp text-base font-semibold text-[var(--text-primary)] [overflow-wrap:anywhere]">{ex.jp}</div>
                      {settings.showRomajiInCurriculum && (
                        <div className="text-xs text-[var(--accent)] mt-0.5">{ex.romaji}</div>
                      )}
                      <div className="text-xs text-[var(--text-secondary)] mt-0.5">{ex.id}</div>
                    </div>
                    <button
                      type="button"
                      onClick={() => speak(ex.jp)}
                      aria-label="Putar contoh kalimat"
                      className="p-2 rounded-full bg-[var(--bg-elevated)] text-[var(--accent)] hover:bg-[var(--bg-hover)] shrink-0 cursor-pointer"
                    >
                      <Play className="w-4 h-4 fill-current" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>

        {/* Mini Interactive Particle Drill */}
        <div className="pt-2 space-y-3">
          <div className="flex items-center gap-2 text-sm font-bold text-[var(--text-primary)]">
            <Sparkles className="w-4 h-4 text-[var(--accent)]" />
            Latihan Cepat Partikel Bab {chapter.chapterNum}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {chapter.drills.map((d) => {
              const picked = drillAnswers[d.id];
              const isCorrect = picked === d.answer;
              return (
                <div
                  key={d.id}
                  className="p-4 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)]/55 space-y-3"
                >
                  <div>
                    <div lang="ja" className="font-jp text-base font-bold text-[var(--text-primary)]">
                      {d.promptBefore}
                      <span className="inline-block mx-1 px-2.5 py-0.5 rounded-md border border-dashed border-[var(--accent)] text-[var(--accent)]">
                        {picked ?? '？'}
                      </span>
                      {d.promptAfter}
                    </div>
                    {settings.showRomajiInCurriculum && (
                      <div className="text-xs text-[var(--text-muted)] mt-0.5">{d.romajiHint}</div>
                    )}
                    <div className="text-xs text-[var(--text-secondary)] mt-1">Arti: {d.meaning}</div>
                  </div>

                  <div className="grid grid-cols-4 gap-1.5">
                    {d.options.map((opt) => {
                      const active = picked === opt;
                      const style = !picked
                        ? 'bg-[var(--bg-card)] border-[var(--border-subtle)] hover:border-[var(--accent)] text-[var(--text-primary)]'
                        : opt === d.answer
                        ? 'bg-emerald-500/18 border-emerald-600 dark:border-emerald-500 text-emerald-800 dark:text-emerald-400'
                        : active
                        ? 'bg-rose-500/18 border-rose-600 dark:border-rose-500 text-rose-800 dark:text-rose-400'
                        : 'bg-[var(--bg-card)] border-[var(--border-subtle)] opacity-50 text-[var(--text-muted)]';
                      return (
                        <button
                          key={opt}
                          type="button"
                          onClick={() => {
                            setDrillAnswers((prev) => ({ ...prev, [d.id]: opt }));
                            playSfx(opt === d.answer ? 'correct' : 'wrong', settings.sfxEnabled);
                          }}
                          className={`py-2 rounded-lg border font-jp text-sm font-bold transition cursor-pointer ${style}`}
                        >
                          {opt}
                        </button>
                      );
                    })}
                  </div>

                  {picked && (
                    <div
                      className={`text-xs p-2.5 rounded-lg ${
                        isCorrect
                          ? 'bg-emerald-500/12 text-emerald-800 dark:text-emerald-400'
                          : 'bg-rose-500/12 text-rose-700 dark:text-rose-400'
                      }`}
                    >
                      <strong>{isCorrect ? 'Tepat.' : `Jawaban benar: ${d.answer}.`}</strong> {d.explain}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
