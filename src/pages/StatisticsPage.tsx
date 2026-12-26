import React, { useMemo, useState } from 'react';
import { Award, Flame, Play, ShieldCheck, Target, TrendingUp } from 'lucide-react';
import { BadgeEmblem } from '../components/icons/NihongoIcons';
import { useApp } from '../context/AppContext';
import { BADGE_CATEGORY_LABELS, BADGES } from '../data/badgesData';
import { CONJUGATION_DRILLS } from '../data/conjugationData';
import { ALL_VOCAB_ITEMS, GRAMMAR_CHAPTERS, KAIWA_SCENARIOS, SENTENCE_BUILDERS } from '../data/curriculumData';
import { ALL_KANA_ITEMS, HIRAGANA_ITEMS, KANA_BY_ID, KATAKANA_ITEMS } from '../data/kanaData';
import { KANJI_N5_LIST } from '../data/kanjiData';
import { BadgeDef } from '../types';
import {
  computeStreaksWithFreeze,
  countMastered,
  getBadgeProgress,
  getDateKey,
  getKanaProgressPercent,
  getMasteryStatus,
} from '../utils/storage';

const MONTHS_ID = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];

export const StatisticsPage: React.FC = () => {
  const { progress, settings, startQuiz, openKanaModal } = useApp();
  const [chartTab, setChartTab] = useState<'graph' | 'bars'>('graph');
  const [koleksiTab, setKoleksiTab] = useState<'hiragana' | 'katakana'>('hiragana');
  const [expandedBadgeId, setExpandedBadgeId] = useState<string | null>(null);
  const [activeGraphPointIdx, setActiveGraphPointIdx] = useState<number | null>(null);

  const openStreak = useMemo(() => computeStreaksWithFreeze(progress.dailyActivity, 'opened'), [progress.dailyActivity]);
  const targetStreak = useMemo(() => computeStreaksWithFreeze(progress.dailyActivity, 'targetMet'), [progress.dailyActivity]);

  const n5Overview = useMemo(() => {
    const vocabDone = Object.values(progress.curriculum.vocabStatus).filter((v) => v === 'mastered').length;
    const grammarDone = progress.curriculum.grammarCompleted.length;
    const conjDone = (progress.curriculum.conjugationSolved ?? []).length;
    const kanjiDone = (progress.curriculum.kanjiMastered ?? []).length;
    const kaiwaDone = progress.curriculum.kaiwaCompleted.length + progress.curriculum.sentenceSolved.length;
    const kaiwaTotal = KAIWA_SCENARIOS.length + SENTENCE_BUILDERS.length;
    return [
      { label: 'Kosakata N5', done: vocabDone, total: ALL_VOCAB_ITEMS.length, pct: Math.round((vocabDone / ALL_VOCAB_ITEMS.length) * 100) },
      { label: 'Pola Kalimat', done: grammarDone, total: GRAMMAR_CHAPTERS.length, pct: Math.round((grammarDone / GRAMMAR_CHAPTERS.length) * 100) },
      { label: 'Konjugasi N5', done: conjDone, total: CONJUGATION_DRILLS.length, pct: Math.round((conjDone / CONJUGATION_DRILLS.length) * 100) },
      { label: '50 Kanji Dasar', done: kanjiDone, total: KANJI_N5_LIST.length, pct: Math.round((kanjiDone / KANJI_N5_LIST.length) * 100) },
      { label: 'Kalimat & Kaiwa', done: kaiwaDone, total: kaiwaTotal, pct: Math.round((kaiwaDone / kaiwaTotal) * 100) },
      {
        label: 'Simulasi JLPT N5',
        done: progress.curriculum.mockTestBestPct,
        total: 100,
        pct: progress.curriculum.mockTestBestPct,
        suffix: '%',
      },
    ];
  }, [progress.curriculum]);

  const heatmap = useMemo(() => {
    const today = new Date();
    const totalCols = 52;
    const totalDays = totalCols * 7;
    const start = new Date(today);
    start.setDate(today.getDate() - (totalDays - 1));

    const cols: { dateKey: string; state: 'none' | 'opened' | 'target'; correct: number }[][] = [];
    const monthLabels: { col: number; label: string }[] = [];
    let lastMonth = -1;

    for (let c = 0; c < totalCols; c++) {
      const col: { dateKey: string; state: 'none' | 'opened' | 'target'; correct: number }[] = [];
      for (let r = 0; r < 7; r++) {
        const d = new Date(start);
        d.setDate(start.getDate() + c * 7 + r);
        const key = getDateKey(d);
        if (r === 0 && d.getMonth() !== lastMonth) {
          const prevLabel = monthLabels[monthLabels.length - 1];
          if (!prevLabel || c - prevLabel.col >= 3) {
            monthLabels.push({ col: c, label: MONTHS_ID[d.getMonth()] });
          } else if (prevLabel.col === 0) {
            // Replace 1-week stub at col 0 with the full incoming month so labels never overlap
            monthLabels[monthLabels.length - 1] = { col: c, label: MONTHS_ID[d.getMonth()] };
          }
          lastMonth = d.getMonth();
        }
        const act = progress.dailyActivity[key];
        const state = act?.targetMet ? 'target' : act?.opened ? 'opened' : 'none';
        col.push({ dateKey: key, state, correct: act?.correct ?? 0 });
      }
      cols.push(col);
    }

    return { cols, monthLabels };
  }, [progress.dailyActivity]);

  const totalMastered = useMemo(() => countMastered(progress.kanaStats), [progress.kanaStats]);
  const overallPct = Math.round((totalMastered / ALL_KANA_ITEMS.length) * 100);

  const masteredThisWeek = useMemo(() => {
    const weekAgo = Date.now() - 7 * 24 * 60 * 60 * 1000;
    return Object.values(progress.kanaStats).filter(
      (st) => st.masteredAt && st.masteredAt >= weekAgo && getMasteryStatus(st) === 'mastered'
    ).length;
  }, [progress.kanaStats]);

  const koleksiList = koleksiTab === 'hiragana' ? HIRAGANA_ITEMS : KATAKANA_ITEMS;
  const koleksiMastered = useMemo(
    () => countMastered(progress.kanaStats, koleksiList.map((i) => i.id)),
    [koleksiList, progress.kanaStats]
  );

  const mostMistaken = useMemo(() => {
    return Object.entries(progress.kanaStats)
      .map(([id, stat]) => {
        const recentWrongs = stat.history.filter((ok) => !ok).length;
        return { id, item: KANA_BY_ID[id], stat, recentWrongs };
      })
      .filter((entry) => entry.item && entry.recentWrongs > 0)
      .sort((a, b) => b.recentWrongs - a.recentWrongs || b.stat.totalWrong - a.stat.totalWrong)
      .slice(0, 10);
  }, [progress.kanaStats]);

  const breakdownBars = useMemo(() => {
    const groups = [
      { label: 'Hiragana Dasar', items: HIRAGANA_ITEMS.filter((i) => i.category === 'basic') },
      { label: 'Hiragana Dakuten', items: HIRAGANA_ITEMS.filter((i) => i.category === 'dakuten') },
      { label: 'Hiragana Yōon', items: HIRAGANA_ITEMS.filter((i) => i.category === 'yoon') },
      { label: 'Katakana Dasar', items: KATAKANA_ITEMS.filter((i) => i.category === 'basic') },
      { label: 'Katakana Dakuten', items: KATAKANA_ITEMS.filter((i) => i.category === 'dakuten') },
      { label: 'Katakana Yōon & Ekstensi', items: KATAKANA_ITEMS.filter((i) => i.category === 'yoon' || i.category === 'extended') },
    ];
    return groups.map((g) => {
      const m = countMastered(progress.kanaStats, g.items.map((i) => i.id));
      return {
        label: g.label,
        mastered: m,
        total: g.items.length,
        pct: Math.round((m / g.items.length) * 100),
      };
    });
  }, [progress.kanaStats]);

  const badgeCategories: BadgeDef['category'][] = [
    'open_streak',
    'target_streak',
    'kana',
    'stage',
    'practice',
    'curriculum',
  ];

  return (
    <div className="max-w-4xl mx-auto space-y-5">
      {/* 1. Aktivitas */}
      <section className="nd-card rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-4 sm:p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h1 className="text-xl sm:text-2xl font-bold text-[var(--text-primary)]">Aktivitas</h1>
          <span
            title="Otomatis melindungi streak jika bolong 1 hari dalam seminggu"
            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[11px] font-semibold text-[var(--text-secondary)]"
          >
            <ShieldCheck className="w-3.5 h-3.5 text-[var(--accent)] shrink-0" />
            <span>
              Pelindung Streak: {openStreak.freezesUsedThisWeek === 0 ? '1/1 siap minggu ini' : 'Terpakai minggu ini'}
            </span>
          </span>
        </div>

        <div className="flex flex-col lg:flex-row gap-5">
          <div className="grid grid-cols-2 lg:grid-cols-1 gap-3.5 shrink-0 lg:w-44">
            <div className="flex-1">
              <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-700 dark:text-amber-400">
                <Flame className="w-3.5 h-3.5" />
                Login harian
              </div>
              <div className="text-sm font-bold tabular-nums text-[var(--text-primary)] mt-0.5">
                Total {openStreak.total.toLocaleString('id-ID')}
              </div>
              <div className="text-xs tabular-nums text-[var(--text-muted)]">
                Beruntun {openStreak.current.toLocaleString('id-ID')} · terbaik {openStreak.best.toLocaleString('id-ID')}
              </div>
            </div>

            <div className="flex-1">
              <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                <Target className="w-3.5 h-3.5" />
                Target tercapai
              </div>
              <div className="text-sm font-bold tabular-nums text-[var(--text-primary)] mt-0.5">
                Total {targetStreak.total.toLocaleString('id-ID')}
              </div>
              <div className="text-xs tabular-nums text-[var(--text-muted)]">
                Beruntun {targetStreak.current.toLocaleString('id-ID')} · terbaik {targetStreak.best.toLocaleString('id-ID')}
              </div>
            </div>
          </div>

          <div className="flex-1 min-w-0 space-y-2.5">
            <div className="overflow-x-auto pb-1">
              <div className="min-w-[520px] lg:min-w-0">
                <div className="relative h-4 mb-1 ml-7 text-[10px] text-[var(--text-muted)]">
                  {heatmap.monthLabels.map((m, i) => (
                    <span key={`${m.label}-${i}`} className="absolute top-0" style={{ left: `${(m.col / 52) * 100}%` }}>
                      {m.label}
                    </span>
                  ))}
                </div>
                <div className="flex gap-1.5">
                  <div className="flex flex-col justify-between text-[10px] text-[var(--text-muted)] py-0.5 w-6 shrink-0">
                    <span>Sen</span>
                    <span>Rab</span>
                    <span>Jum</span>
                  </div>
                  <div className="grid grid-flow-col auto-cols-fr gap-[2px] flex-1">
                    {heatmap.cols.map((col, cIdx) => (
                      <div key={cIdx} className="grid grid-rows-7 gap-[2px]">
                        {col.map((cell) => (
                          <div
                            key={cell.dateKey}
                            title={`${cell.dateKey}: ${cell.correct} jawaban benar`}
                            className={`aspect-square rounded-[2px] transition-colors ${
                              cell.state === 'target'
                                ? 'bg-emerald-500'
                                : cell.state === 'opened'
                                ? 'bg-amber-500'
                                : 'bg-[var(--bg-elevated)]'
                            }`}
                          />
                        ))}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
            <div className="flex flex-wrap items-center justify-end gap-x-4 gap-y-1 text-[11px] text-[var(--text-muted)]">
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-[2px] bg-[var(--bg-elevated)] border border-[var(--border-subtle)]" />
                Tidak dibuka
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-[2px] bg-amber-500" />
                Dibuka
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-[2px] bg-emerald-500" />
                Target
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Kemajuan */}
      <section className="nd-card rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-4 sm:p-5 space-y-4">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-[var(--accent)]" />
            <h2 className="text-lg font-bold text-[var(--text-primary)]">Kemajuan</h2>
          </div>

          <div className="inline-flex p-0.5 rounded-full bg-[var(--bg-elevated)] border border-[var(--border-subtle)]">
            <button
              type="button"
              onClick={() => setChartTab('graph')}
              className={`px-3.5 py-1 rounded-full text-xs font-semibold transition cursor-pointer ${
                chartTab === 'graph'
                  ? 'bg-[var(--text-primary)] text-[var(--bg-canvas)]'
                  : 'text-[var(--text-secondary)]'
              }`}
            >
              Grafik
            </button>
            <button
              type="button"
              onClick={() => setChartTab('bars')}
              className={`px-3.5 py-1 rounded-full text-xs font-semibold transition cursor-pointer ${
                chartTab === 'bars'
                  ? 'bg-[var(--text-primary)] text-[var(--bg-canvas)]'
                  : 'text-[var(--text-secondary)]'
              }`}
            >
              Batang
            </button>
          </div>
        </div>

        <div className="space-y-1.5">
          <div className="flex items-center justify-between gap-2 text-xs tabular-nums text-[var(--text-secondary)]">
            <span>
              <strong className="text-[var(--text-primary)]">{totalMastered}</strong> dari {ALL_KANA_ITEMS.length} karakter sudah kamu kuasai
            </span>
            <span className="font-bold text-[var(--text-primary)] shrink-0">{overallPct}%</span>
          </div>
          <div className="h-2 rounded-full bg-[var(--bg-elevated)] overflow-hidden">
            <div
              className="h-full rounded-full bg-emerald-500 transition-[width] duration-500"
              style={{ width: `${overallPct}%` }}
            />
          </div>
        </div>

        {chartTab === 'graph' ? (
          <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)]/50 p-4 min-h-[168px] flex flex-col items-center justify-center gap-2">
            {progress.progressHistory.length < 2 ? (
              <div className="text-center text-xs text-[var(--text-muted)]">
                Data tren harian muncul otomatis setelah kamu berlatih di beberapa hari.
                <div className="mt-1 tabular-nums text-[var(--text-secondary)]">
                  Total benar: <strong>{progress.totalCorrectAllTime.toLocaleString('id-ID')}</strong> · Combo terbaik: <strong>{progress.bestCombo.toLocaleString('id-ID')}x</strong>
                </div>
              </div>
            ) : (
              <>
                {(() => {
                  const pts = progress.progressHistory;
                  const maxVal = Math.max(10, ...pts.map((p) => p.masteredCount));
                  const coords = pts.map((p, idx) => ({
                    ...p,
                    x: 18 + (idx / Math.max(1, pts.length - 1)) * 564,
                    y: 120 - (p.masteredCount / maxVal) * 98,
                  }));
                  const poly = coords.map((c) => `${c.x.toFixed(1)},${c.y.toFixed(1)}`).join(' ');
                  const activePt = activeGraphPointIdx !== null ? coords[activeGraphPointIdx] : coords[coords.length - 1];
                  return (
                    <>
                      <div className="w-full flex items-center justify-between text-[11px] tabular-nums text-[var(--text-secondary)]">
                        <span>{activePt.date}</span>
                        <span className="font-bold text-[var(--accent)]">
                          {activePt.masteredCount} karakter dikuasai
                        </span>
                      </div>
                      <svg viewBox="0 0 600 140" className="w-full h-36 overflow-visible">
                        <polyline
                          points={poly}
                          fill="none"
                          stroke="var(--accent)"
                          strokeWidth="3"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                        {coords.map((c, idx) => {
                          const isActive = (activeGraphPointIdx ?? coords.length - 1) === idx;
                          return (
                            <g
                              key={`${c.date}-${idx}`}
                              className="cursor-pointer"
                              onMouseEnter={() => setActiveGraphPointIdx(idx)}
                              onClick={() => setActiveGraphPointIdx(idx)}
                            >
                              <circle cx={c.x} cy={c.y} r="12" fill="transparent" />
                              <circle
                                cx={c.x}
                                cy={c.y}
                                r={isActive ? '5.5' : '3.5'}
                                fill="var(--bg-card)"
                                stroke="var(--accent)"
                                strokeWidth={isActive ? '3' : '2'}
                              />
                            </g>
                          );
                        })}
                      </svg>
                    </>
                  );
                })()}
              </>
            )}
          </div>
        ) : (
          <div className="space-y-3 pt-1">
            {breakdownBars.map((b) => (
              <div key={b.label} className="space-y-1">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-[var(--text-secondary)] font-medium">{b.label}</span>
                  <span className="text-[var(--text-primary)] font-semibold">
                    {b.mastered}/{b.total} ({b.pct}%)
                  </span>
                </div>
                <div className="h-2 rounded-full bg-[var(--bg-elevated)] overflow-hidden">
                  <div
                    className="h-full rounded-full transition-[width] duration-500"
                    style={{ width: `${b.pct}%`, backgroundColor: 'var(--accent)' }}
                  />
                </div>
              </div>
            ))}
          </div>
        )}

        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs tabular-nums text-[var(--text-muted)]">
          <span>
            <strong className="text-[var(--text-primary)]">{masteredThisWeek.toLocaleString('id-ID')}</strong> dikuasai minggu ini
          </span>
          <span aria-hidden="true">·</span>
          <span>
            <strong className="text-[var(--text-primary)]">{progress.totalStagesCompleted.toLocaleString('id-ID')}</strong> tahap selesai
          </span>
          <span aria-hidden="true">·</span>
          <span>
            <strong className="text-[var(--text-primary)]">{progress.totalCorrectAllTime.toLocaleString('id-ID')}</strong> total benar
          </span>
          <span aria-hidden="true">·</span>
          <span>
            Combo terbaik <strong className="text-[var(--text-primary)]">{progress.bestCombo.toLocaleString('id-ID')}x</strong>
          </span>
        </div>
      </section>

      {/* 2B. Ringkasan Progres Kurikulum N5 Terpadu */}
      <section className="nd-card rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-4 sm:p-5 space-y-4">
        <h2 className="text-lg font-bold text-[var(--text-primary)]">Ringkasan Progres N5</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {n5Overview.map((item) => (
            <div
              key={item.label}
              className="p-3.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)]/45 space-y-2"
            >
              <div className="flex items-center justify-between gap-2 text-xs">
                <span className="font-semibold text-[var(--text-primary)]">{item.label}</span>
                <span className="font-bold tabular-nums text-[var(--accent)]">
                  {item.suffix ? `${item.done}${item.suffix}` : `${item.done}/${item.total}`}
                </span>
              </div>
              <div className="h-1.5 rounded-full bg-[var(--bg-elevated)] overflow-hidden">
                <div
                  className="h-full rounded-full transition-[width] duration-400"
                  style={{ width: `${item.pct}%`, backgroundColor: 'var(--accent)' }}
                />
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 3. Koleksi */}
      <section className="nd-card rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-4 sm:p-5 space-y-4">
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-lg font-bold text-[var(--text-primary)]">Koleksi</h2>
          <div className="inline-flex p-0.5 rounded-full bg-[var(--bg-elevated)] border border-[var(--border-subtle)]">
            <button
              type="button"
              onClick={() => setKoleksiTab('hiragana')}
              className={`px-3.5 py-1 rounded-full text-xs font-semibold transition cursor-pointer ${
                koleksiTab === 'hiragana'
                  ? 'bg-[var(--text-primary)] text-[var(--bg-canvas)]'
                  : 'text-[var(--text-secondary)]'
              }`}
            >
              Hiragana
            </button>
            <button
              type="button"
              onClick={() => setKoleksiTab('katakana')}
              className={`px-3.5 py-1 rounded-full text-xs font-semibold transition cursor-pointer ${
                koleksiTab === 'katakana'
                  ? 'bg-[var(--text-primary)] text-[var(--bg-canvas)]'
                  : 'text-[var(--text-secondary)]'
              }`}
            >
              Katakana
            </button>
          </div>
        </div>

        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-xs text-[var(--text-secondary)]">
            <span>
              <strong className="text-[var(--text-primary)]">{koleksiMastered}</strong> dari {koleksiList.length} {koleksiTab} sudah kamu kuasai
            </span>
            <span>{Math.round((koleksiMastered / koleksiList.length) * 100)}%</span>
          </div>
          <div className="h-1.5 rounded-full bg-[var(--bg-elevated)] overflow-hidden">
            <div
              className="h-full rounded-full bg-emerald-500 transition-[width] duration-500"
              style={{ width: `${Math.round((koleksiMastered / koleksiList.length) * 100)}%` }}
            />
          </div>
        </div>

        <div className="grid grid-cols-5 sm:grid-cols-10 gap-1.5">
          {koleksiList.map((item) => {
            const stat = progress.kanaStats[item.id];
            const status = getMasteryStatus(stat);
            const pct = getKanaProgressPercent(stat);
            const tileClass =
              status === 'mastered'
                ? 'bg-emerald-500/16 dark:bg-emerald-500/20 border-emerald-600/40 dark:border-emerald-500/45 text-emerald-800 dark:text-emerald-300'
                : status === 'learning'
                ? 'bg-sky-500/16 dark:bg-sky-500/20 border-sky-600/40 dark:border-sky-500/45 text-sky-800 dark:text-sky-300'
                : status === 'fading'
                ? 'bg-amber-500/18 dark:bg-amber-500/20 border-amber-600/40 dark:border-amber-500/45 text-amber-800 dark:text-amber-300'
                : 'bg-[var(--bg-canvas)]/55 border-[var(--border-subtle)] text-[var(--text-muted)]';

            return (
              <button
                key={item.id}
                type="button"
                lang="ja"
                onClick={() => openKanaModal(item.id)}
                title={`${item.kana} (${item.romaji}): ${status}, kemajuan ${pct}%`}
                className={`tactile-tile py-2 rounded-lg border font-jp text-sm font-semibold cursor-pointer ${tileClass}`}
              >
                {item.kana}
              </button>
            );
          })}
        </div>

        <div className="space-y-2 pt-1">
          <div className="flex flex-wrap items-center gap-4 text-xs text-[var(--text-secondary)]">
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-sm bg-emerald-500/40 border border-emerald-500" /> Dikuasai
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-sm bg-sky-500/40 border border-sky-500" /> Dipelajari
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-sm bg-amber-500/40 border border-amber-500" /> Memudar
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-sm bg-[var(--bg-elevated)] border border-[var(--border-strong)]" /> Belum dilihat
            </span>
          </div>
          <p className="text-xs text-[var(--text-muted)] leading-relaxed">
            Kamu menguasai sebuah kana setelah minimal 9 dari 10 jawaban terakhirmu benar, termasuk jawaban terbaru. Kana mulai memudar jika belum dijawab selama 2 minggu.
          </p>
        </div>
      </section>

      {/* 4. Karakter yang paling sering salah */}
      <section className="nd-card rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-4 sm:p-5 space-y-4">
        <div>
          <h2 className="text-lg font-bold text-[var(--text-primary)]">Karakter yang paling sering salah</h2>
          <p className="text-xs text-[var(--text-muted)] mt-0.5">
            10 jawaban terakhir untuk setiap karakter, yang terbaru di sebelah kiri.
          </p>
        </div>

        {mostMistaken.length === 0 ? (
          <div className="p-5 rounded-xl bg-[var(--bg-canvas)]/50 border border-[var(--border-subtle)] text-center text-sm text-[var(--text-muted)]">
            Belum ada karakter dengan kesalahan. Terus berlatih untuk melihat analisis titik lemahmu.
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {mostMistaken.map(({ id, item, stat, recentWrongs }) => (
                <div
                  key={id}
                  className="flex items-center gap-2.5 sm:gap-3 p-2.5 rounded-xl bg-[var(--bg-canvas)]/45 border border-[var(--border-subtle)] min-w-0"
                >
                  <button
                    type="button"
                    onClick={() => openKanaModal(id)}
                    className="min-w-[40px] sm:w-11 text-center shrink-0 hover:text-[var(--accent)] transition-colors cursor-pointer"
                  >
                    <div lang="ja" className="font-jp text-base sm:text-xl font-bold text-[var(--text-primary)] leading-tight">
                      {item.kana}
                    </div>
                    <div className="text-[10px] sm:text-[11px] text-[var(--text-muted)] truncate">{item.romaji}</div>
                  </button>

                  <div className="flex-1 min-w-0 flex flex-col min-[420px]:flex-row min-[420px]:items-center gap-1.5 min-[420px]:gap-2.5">
                    <div className="grid grid-cols-10 gap-[3px] sm:gap-1 flex-1 min-w-0 max-w-[200px]">
                      {Array.from({ length: 10 }).map((_, idx) => {
                        const entry = stat.history[idx];
                        return (
                          <span
                            key={idx}
                            className={`aspect-square w-full max-w-[16px] rounded-[3px] sm:rounded-[4px] flex items-center justify-center text-[8px] sm:text-[10px] font-bold leading-none ${
                              entry === true
                                ? 'bg-emerald-500 text-white'
                                : entry === false
                                ? 'bg-rose-500 text-white'
                                : 'bg-[var(--bg-elevated)] text-transparent'
                            }`}
                          >
                            {entry === true ? '✓' : entry === false ? '×' : '·'}
                          </span>
                        );
                      })}
                    </div>

                    <span className="text-[11px] sm:text-xs font-semibold tabular-nums whitespace-nowrap text-rose-700 dark:text-rose-400 shrink-0">
                      {recentWrongs} salah
                    </span>
                  </div>
                </div>
              ))}
            </div>

            <button
              type="button"
              onClick={() =>
                startQuiz({
                  chars: mostMistaken.map((m) => m.id),
                  stages: settings.enabledStages.length ? settings.enabledStages : [1, 2, 4],
                  startStage: settings.enabledStages[0] ?? 1,
                  label: 'Latihan Karakter Sulit',
                  focusMistakes: true,
                })
              }
              className="tactile-tile inline-flex items-center gap-2 px-5 py-2.5 rounded-xl font-semibold text-sm text-white cursor-pointer"
              style={{ backgroundColor: 'var(--accent)' }}
            >
              <Play className="w-4 h-4 fill-current" />
              Berlatih dengan karakter ini
            </button>
          </>
        )}
      </section>

      {/* 5. Lencana */}
      <section className="nd-card rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-4 sm:p-5 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <div className="flex items-center gap-2">
              <Award className="w-5 h-5 text-amber-600 dark:text-amber-400" />
              <h2 className="text-lg font-bold text-[var(--text-primary)]">Lencana</h2>
            </div>
            <p className="text-xs text-[var(--text-muted)] mt-0.5">
              Ketuk lencana yang belum terbuka untuk melihat sisa progresnya.
            </p>
          </div>
          <span className="text-xs font-semibold tabular-nums text-[var(--text-secondary)]">
            {Object.keys(progress.unlockedBadges).length} / {BADGES.length} terbuka
          </span>
        </div>

        <div className="space-y-5">
          {badgeCategories.map((cat) => {
            const list = BADGES.filter((b) => b.category === cat);
            return (
              <div key={cat} className="space-y-2.5">
                <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--text-muted)]">
                  {BADGE_CATEGORY_LABELS[cat]}
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5 items-start">
                  {list.map((b) => {
                    const unlocked = !!progress.unlockedBadges[b.id];
                    if (unlocked) {
                      return (
                        <div
                          key={b.id}
                          className="flex items-center gap-3 p-3 rounded-xl border transition-colors bg-amber-500/12 dark:bg-amber-500/10 border-amber-500/40 dark:border-amber-500/35"
                        >
                          <div className="w-10 h-10 rounded-xl border flex items-center justify-center shrink-0 bg-amber-500/18 border-amber-500/35 text-amber-700 dark:text-amber-300">
                            <BadgeEmblem badgeId={b.id} size={20} />
                          </div>
                          <div className="min-w-0">
                            <div className="text-sm font-bold text-[var(--text-primary)] truncate" title={b.name}>
                              {b.name}
                            </div>
                            <div className="text-[11px] text-[var(--text-muted)] leading-snug">{b.description}</div>
                          </div>
                        </div>
                      );
                    }

                    const isExpanded = expandedBadgeId === b.id;
                    const bp = getBadgeProgress(b.id, progress);

                    return (
                      <button
                        key={b.id}
                        type="button"
                        aria-expanded={isExpanded}
                        onClick={() => setExpandedBadgeId((cur) => (cur === b.id ? null : b.id))}
                        className={`w-full text-left p-3 rounded-xl border transition-[border-color,background-color,opacity] duration-200 cursor-pointer ${
                          isExpanded
                            ? 'bg-[var(--bg-elevated)]/75 border-[var(--accent-border)] opacity-100'
                            : 'bg-[var(--bg-canvas)]/55 border-[var(--border-subtle)] opacity-75 dark:opacity-55 hover:opacity-100 hover:border-[var(--border-strong)]'
                        }`}
                      >
                        <div className="flex items-center gap-3">
                          <div
                            className={`w-10 h-10 rounded-xl border flex items-center justify-center shrink-0 transition-colors ${
                              isExpanded
                                ? 'bg-[var(--accent-soft)] border-[var(--accent-border)]/70 text-[var(--accent)]'
                                : 'bg-[var(--bg-elevated)] border-[var(--border-subtle)] text-[var(--text-muted)]'
                            }`}
                          >
                            <BadgeEmblem badgeId={b.id} size={20} />
                          </div>
                          <div className="min-w-0 flex-1">
                            <div className="text-sm font-bold text-[var(--text-primary)] truncate" title={b.name}>
                              {b.name}
                            </div>
                            <div className="text-[11px] text-[var(--text-muted)] leading-snug">{b.description}</div>
                          </div>
                        </div>

                        <div className="accordion-content" data-open={isExpanded}>
                          <div className="accordion-inner">
                            <div className="mt-3 pt-2.5 border-t border-[var(--border-subtle)] space-y-1.5">
                              <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-0.5 text-[11px] tabular-nums">
                                <span className="font-bold text-[var(--text-primary)]">
                                  {bp.current.toLocaleString('id-ID')} / {bp.target.toLocaleString('id-ID')}
                                </span>
                                <span className="text-[var(--accent)] font-semibold">
                                  {bp.remaining.toLocaleString('id-ID')} {bp.unit} akan selesai
                                </span>
                              </div>
                              <div className="h-1.5 rounded-full bg-[var(--bg-canvas)] overflow-hidden">
                                <div
                                  className="h-full rounded-full transition-[width] duration-300 ease-out"
                                  style={{ width: `${bp.pct}%`, backgroundColor: 'var(--accent)' }}
                                />
                              </div>
                            </div>
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};
