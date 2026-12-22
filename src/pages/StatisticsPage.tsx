import React, { useMemo, useState } from 'react';
import { Award, CheckCircle2, Flame, Play, Sparkles, Target, TrendingUp } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { BADGE_CATEGORY_LABELS, BADGES } from '../data/badgesData';
import { ALL_KANA_ITEMS, HIRAGANA_ITEMS, KANA_BY_ID, KATAKANA_ITEMS } from '../data/kanaData';
import { BadgeDef, MasteryStatus } from '../types';
import {
  computeStreaks,
  countMastered,
  getDateKey,
  getKanaProgressPercent,
  getMasteryStatus,
} from '../utils/storage';

const MONTHS_ID = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];

export const StatisticsPage: React.FC = () => {
  const { progress, settings, startQuiz, openKanaModal } = useApp();
  const [koleksiTab, setKoleksiTab] = useState<'hiragana' | 'katakana'>('hiragana');
  const [statusFilter, setStatusFilter] = useState<'all' | MasteryStatus>('all');

  const openStreak = useMemo(() => computeStreaks(progress.dailyActivity, 'opened'), [progress.dailyActivity]);
  const targetStreak = useMemo(() => computeStreaks(progress.dailyActivity, 'targetMet'), [progress.dailyActivity]);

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
          monthLabels.push({ col: c, label: MONTHS_ID[d.getMonth()] });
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

  const koleksiList = koleksiTab === 'hiragana' ? HIRAGANA_ITEMS : KATAKANA_ITEMS;
  const filteredKoleksi = useMemo(() => {
    if (statusFilter === 'all') return koleksiList;
    return koleksiList.filter((i) => getMasteryStatus(progress.kanaStats[i.id]) === statusFilter);
  }, [koleksiList, progress.kanaStats, statusFilter]);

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
      { label: 'Katakana Yōon & Serapan', items: KATAKANA_ITEMS.filter((i) => i.category === 'yoon' || i.category === 'extended') },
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

  const unlockedCount = Object.keys(progress.unlockedBadges).length;
  const badgeCategories: BadgeDef['category'][] = [
    'open_streak',
    'target_streak',
    'kana',
    'stage',
    'practice',
    'lpk',
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <span className="text-xs font-bold uppercase tracking-widest text-[var(--accent)]">
          Analitik Belajar
        </span>
        <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[var(--text-primary)] mt-1">
          Statistik &amp; Pencapaian
        </h1>
      </div>

      {/* 4 KPI Bento Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
        <div className="surface-card rounded-2xl p-4 sm:p-5 space-y-1.5">
          <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-400">
            <CheckCircle2 className="w-4 h-4" />
            Karakter Dikuasai
          </div>
          <div className="text-2xl sm:text-3xl font-extrabold text-[var(--text-primary)]">
            {totalMastered}
            <span className="text-sm font-semibold text-[var(--text-muted)]">/{ALL_KANA_ITEMS.length}</span>
          </div>
          <div className="text-xs text-[var(--text-muted)]">{overallPct}% total penguasaan</div>
        </div>

        <div className="surface-card rounded-2xl p-4 sm:p-5 space-y-1.5">
          <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-400">
            <Flame className="w-4 h-4" />
            Rentetan Aktif
          </div>
          <div className="text-2xl sm:text-3xl font-extrabold text-[var(--text-primary)]">
            {openStreak.current}
            <span className="text-sm font-semibold text-[var(--text-muted)]"> hari</span>
          </div>
          <div className="text-xs text-[var(--text-muted)]">
            Terbaik {openStreak.best} · Target {targetStreak.total}×
          </div>
        </div>

        <div className="surface-card rounded-2xl p-4 sm:p-5 space-y-1.5">
          <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--accent)]">
            <TrendingUp className="w-4 h-4" />
            Jawaban Benar
          </div>
          <div className="text-2xl sm:text-3xl font-extrabold text-[var(--text-primary)]">
            {progress.totalCorrectAllTime}
          </div>
          <div className="text-xs text-[var(--text-muted)]">
            Combo terbaik {progress.bestCombo}× · {progress.totalStagesCompleted} tahap
          </div>
        </div>

        <div className="surface-card rounded-2xl p-4 sm:p-5 space-y-1.5">
          <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-sky-400">
            <Award className="w-4 h-4" />
            Lencana Terbuka
          </div>
          <div className="text-2xl sm:text-3xl font-extrabold text-[var(--text-primary)]">
            {unlockedCount}
            <span className="text-sm font-semibold text-[var(--text-muted)]">/{BADGES.length}</span>
          </div>
          <div className="text-xs text-[var(--text-muted)]">Terus berlatih buka semua</div>
        </div>
      </div>

      {/* Heatmap + Breakdown Row */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <section className="lg:col-span-7 surface-card rounded-3xl p-5 sm:p-6 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-base font-bold text-[var(--text-primary)]">Kalender Aktivitas</h2>
            <div className="flex items-center gap-3 text-[11px] text-[var(--text-muted)]">
              <span className="inline-flex items-center gap-1">
                <span className="w-2.5 h-2.5 rounded-[3px] bg-[var(--bg-elevated)]" /> Kosong
              </span>
              <span className="inline-flex items-center gap-1">
                <span className="w-2.5 h-2.5 rounded-[3px] bg-[var(--accent)]/75" /> Aktif
              </span>
              <span className="inline-flex items-center gap-1">
                <span className="w-2.5 h-2.5 rounded-[3px] bg-emerald-500" /> Target
              </span>
            </div>
          </div>

          <div className="overflow-x-auto pb-1">
            <div className="min-w-[540px]">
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
                <div className="grid grid-flow-col auto-cols-fr gap-[3px] flex-1">
                  {heatmap.cols.map((col, cIdx) => (
                    <div key={cIdx} className="grid grid-rows-7 gap-[3px]">
                      {col.map((cell) => (
                        <div
                          key={cell.dateKey}
                          title={`${cell.dateKey}: ${cell.correct} jawaban benar`}
                          className={`aspect-square rounded-[3px] ${
                            cell.state === 'target'
                              ? 'bg-emerald-500'
                              : cell.state === 'opened'
                              ? 'bg-[var(--accent)]/80'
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
        </section>

        <section className="lg:col-span-5 surface-card rounded-3xl p-5 sm:p-6 space-y-4">
          <div className="flex items-center gap-2">
            <Target className="w-4 h-4 text-[var(--accent)]" />
            <h2 className="text-base font-bold text-[var(--text-primary)]">Rincian Penguasaan</h2>
          </div>

          <div className="space-y-3">
            {breakdownBars.map((b) => (
              <div key={b.label} className="space-y-1">
                <div className="flex justify-between text-xs">
                  <span className="font-medium text-[var(--text-secondary)]">{b.label}</span>
                  <span className="font-bold text-[var(--text-primary)]">
                    {b.mastered}/{b.total}
                  </span>
                </div>
                <div className="h-2 rounded-full bg-[var(--bg-elevated)] overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all duration-300"
                    style={{ width: `${b.pct}%`, backgroundColor: 'var(--accent)' }}
                  />
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* Karakter Paling Sering Salah */}
      <section className="surface-card rounded-3xl p-5 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-bold text-[var(--text-primary)]">Karakter yang paling sering salah</h2>
            <p className="text-xs text-[var(--text-muted)] mt-0.5">
              Riwayat 10 jawaban terakhir per karakter (terbaru di kiri).
            </p>
          </div>

          {mostMistaken.length > 0 && (
            <button
              type="button"
              onClick={() =>
                startQuiz({
                  chars: mostMistaken.map((m) => m.id),
                  stages: settings.enabledStages.length ? settings.enabledStages : [1, 2, 4],
                  startStage: settings.enabledStages[0] ?? 1,
                  label: 'Fokus Perbaikan',
                  focusMistakes: true,
                })
              }
              className="inline-flex items-center gap-2 px-4 py-2 rounded-full font-bold text-xs text-white transition hover:brightness-110 cursor-pointer"
              style={{ backgroundColor: 'var(--accent)' }}
            >
              <Play className="w-3.5 h-3.5 fill-current" />
              Berlatih dengan karakter ini
            </button>
          )}
        </div>

        {mostMistaken.length === 0 ? (
          <div className="p-6 rounded-2xl bg-[var(--bg-elevated)]/45 border border-dashed border-[var(--border-strong)] text-center text-xs text-[var(--text-muted)]">
            Belum ada kesalahan tercatat. Mulai kuis untuk menganalisis karakter yang perlu diperkuat.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {mostMistaken.map(({ id, item, stat, recentWrongs }) => (
              <div
                key={id}
                className="flex items-center gap-3 p-3 rounded-2xl bg-[var(--bg-elevated)]/55 border border-[var(--border-subtle)]"
              >
                <button
                  type="button"
                  onClick={() => openKanaModal(id)}
                  className="w-11 text-center shrink-0 hover:text-[var(--accent)] transition cursor-pointer"
                >
                  <div className="font-jp text-xl font-bold text-[var(--text-primary)] leading-tight">
                    {item.kana}
                  </div>
                  <div className="text-[11px] text-[var(--text-muted)]">{item.romaji}</div>
                </button>

                <div className="flex items-center gap-1 flex-1">
                  {Array.from({ length: 10 }).map((_, idx) => {
                    const entry = stat.history[idx];
                    return (
                      <span
                        key={idx}
                        className={`w-4 h-4 rounded-md flex items-center justify-center text-[10px] font-bold ${
                          entry === true
                            ? 'bg-emerald-500 text-white'
                            : entry === false
                            ? 'bg-rose-500 text-white'
                            : 'bg-[var(--bg-card)] text-transparent border border-[var(--border-subtle)]'
                        }`}
                      >
                        {entry === true ? '✓' : entry === false ? '×' : '·'}
                      </span>
                    );
                  })}
                </div>

                <span className="text-xs font-bold text-rose-400 shrink-0">{recentWrongs} salah</span>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Koleksi Kana */}
      <section className="surface-card rounded-3xl p-5 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-base font-bold text-[var(--text-primary)]">Peta Penguasaan Kana</h2>

          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex p-1 rounded-full bg-[var(--bg-elevated)] border border-[var(--border-subtle)]">
              {(['hiragana', 'katakana'] as const).map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setKoleksiTab(t)}
                  className={`px-3 py-1 rounded-full text-xs font-semibold capitalize transition cursor-pointer ${
                    koleksiTab === t ? 'bg-[var(--accent)] text-white' : 'text-[var(--text-secondary)]'
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>

            <div className="inline-flex p-1 rounded-full bg-[var(--bg-elevated)] border border-[var(--border-subtle)] text-[11px]">
              {([
                ['all', 'Semua'],
                ['mastered', 'Dikuasai'],
                ['learning', 'Dipelajari'],
                ['unseen', 'Belum'],
              ] as const).map(([st, label]) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => setStatusFilter(st)}
                  className={`px-2.5 py-1 rounded-full font-semibold transition cursor-pointer ${
                    statusFilter === st ? 'bg-[var(--bg-card)] text-[var(--text-primary)] shadow-xs' : 'text-[var(--text-muted)]'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-6 sm:grid-cols-10 md:grid-cols-12 gap-1.5">
          {filteredKoleksi.map((item) => {
            const stat = progress.kanaStats[item.id];
            const status = getMasteryStatus(stat);
            const pct = getKanaProgressPercent(stat);
            const tileClass =
              status === 'mastered'
                ? 'bg-emerald-500/18 border-emerald-500/45 text-emerald-300'
                : status === 'learning'
                ? 'bg-sky-500/18 border-sky-500/45 text-sky-300'
                : status === 'fading'
                ? 'bg-amber-500/18 border-amber-500/45 text-amber-300'
                : 'bg-[var(--bg-elevated)]/55 border-[var(--border-subtle)] text-[var(--text-muted)]';

            return (
              <button
                key={item.id}
                type="button"
                onClick={() => openKanaModal(item.id)}
                title={`${item.kana} (${item.romaji}) · ${status} (${pct}%)`}
                className={`py-2 rounded-xl border font-jp text-sm font-bold hover:scale-105 transition cursor-pointer ${tileClass}`}
              >
                {item.kana}
              </button>
            );
          })}
        </div>

        <p className="text-xs text-[var(--text-muted)] leading-relaxed">
          Aturan penguasaan: sebuah karakter dianggap <strong>Dikuasai</strong> jika minimal 9 dari 10 jawaban terakhirnya benar (termasuk jawaban terbaru), dan mulai memudar jika tidak dilatih selama 2 minggu.
        </p>
      </section>

      {/* Lencana */}
      <section className="surface-card rounded-3xl p-5 sm:p-6 space-y-5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-[var(--accent)]" />
            <h2 className="text-base font-bold text-[var(--text-primary)]">Lencana Pencapaian</h2>
          </div>
          <span className="text-xs font-semibold text-[var(--text-secondary)]">
            {unlockedCount} / {BADGES.length} terbuka
          </span>
        </div>

        <div className="space-y-5">
          {badgeCategories.map((cat) => {
            const list = BADGES.filter((b) => b.category === cat);
            return (
              <div key={cat} className="space-y-2.5">
                <h3 className="text-[11px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
                  {BADGE_CATEGORY_LABELS[cat]}
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                  {list.map((b) => {
                    const unlocked = !!progress.unlockedBadges[b.id];
                    return (
                      <div
                        key={b.id}
                        className={`flex items-center gap-3 p-3.5 rounded-2xl border transition ${
                          unlocked
                            ? 'bg-[var(--accent-soft)]/55 border-[var(--accent)]/40'
                            : 'bg-[var(--bg-elevated)]/40 border-[var(--border-subtle)] opacity-55'
                        }`}
                      >
                        <div
                          className={`w-10 h-10 rounded-xl flex items-center justify-center text-lg shrink-0 ${
                            unlocked ? 'bg-[var(--accent-soft)]' : 'bg-[var(--bg-card)] grayscale'
                          }`}
                        >
                          {b.icon}
                        </div>
                        <div className="min-w-0">
                          <div className="text-sm font-bold text-[var(--text-primary)] truncate">{b.name}</div>
                          <div className="text-[11px] text-[var(--text-muted)] leading-snug">{b.description}</div>
                        </div>
                      </div>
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
