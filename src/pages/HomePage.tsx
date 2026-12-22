import React, { useMemo, useState } from 'react';
import {
  AlignLeft,
  BookText,
  Check,
  Compass,
  Flame,
  Grid3X3,
  Headphones,
  Keyboard,
  Link2,
  ListChecks,
  PenTool,
  Play,
  Plus,
  Shuffle,
  Sparkles,
  Target,
  Trash2,
} from 'lucide-react';
import { CustomGroupModal } from '../components/CustomGroupModal';
import { useApp } from '../context/AppContext';
import {
  ALL_KANA_ITEMS,
  HIRAGANA_ITEMS,
  KANA_GROUPS,
  KATAKANA_ITEMS,
  QUIZ_STAGES,
} from '../data/kanaData';
import { KanaGroupDef, QuizStageId } from '../types';
import {
  computeStreaks,
  countMastered,
  getDateKey,
  resolveSelectedCharacters,
} from '../utils/storage';

const STAGE_ICONS: Record<QuizStageId, React.ReactNode> = {
  1: <ListChecks className="w-4 h-4" />,
  2: <Shuffle className="w-4 h-4" />,
  3: <Link2 className="w-4 h-4" />,
  4: <Keyboard className="w-4 h-4" />,
  5: <BookText className="w-4 h-4" />,
  6: <AlignLeft className="w-4 h-4" />,
  7: <Headphones className="w-4 h-4" />,
  8: <Compass className="w-4 h-4" />,
  9: <PenTool className="w-4 h-4" />,
};

export const HomePage: React.FC = () => {
  const {
    settings,
    updateSettings,
    progress,
    startQuiz,
    navigate,
    addCustomGroup,
    deleteCustomGroup,
  } = useApp();

  const [pickerTab, setPickerTab] = useState<'hiragana' | 'katakana' | 'custom'>('hiragana');
  const [subCategory, setSubCategory] = useState<'basic' | 'advanced' | 'similar'>('basic');
  const [customModalOpen, setCustomModalOpen] = useState(false);

  const todayKey = getDateKey();
  const todayCorrect = progress.dailyActivity[todayKey]?.correct ?? 0;
  const targetPct = Math.min(100, Math.round((todayCorrect / settings.dailyTarget) * 100));

  const openStreak = useMemo(() => computeStreaks(progress.dailyActivity, 'opened'), [progress.dailyActivity]);
  const targetStreak = useMemo(() => computeStreaks(progress.dailyActivity, 'targetMet'), [progress.dailyActivity]);

  const totalMastered = useMemo(() => countMastered(progress.kanaStats), [progress.kanaStats]);
  const hiraganaMastered = useMemo(
    () => countMastered(progress.kanaStats, HIRAGANA_ITEMS.map((i) => i.id)),
    [progress.kanaStats]
  );
  const katakanaMastered = useMemo(
    () => countMastered(progress.kanaStats, KATAKANA_ITEMS.map((i) => i.id)),
    [progress.kanaStats]
  );

  const selectedChars = useMemo(
    () => resolveSelectedCharacters(settings, progress),
    [settings, progress]
  );

  const visibleGroups: KanaGroupDef[] = useMemo(() => {
    if (pickerTab === 'custom') return [];
    const safeCat = pickerTab === 'hiragana' && subCategory === 'similar' ? 'basic' : subCategory;
    return KANA_GROUPS.filter((g) => g.script === pickerTab && g.section === safeCat);
  }, [pickerTab, subCategory]);

  const toggleGroup = (groupId: string) => {
    const has = settings.selectedGroupIds.includes(groupId);
    updateSettings({
      selectionMode: 'manual',
      selectedGroupIds: has
        ? settings.selectedGroupIds.filter((id) => id !== groupId)
        : [...settings.selectedGroupIds, groupId],
    });
  };

  const setVisibleSelection = (selectAll: boolean) => {
    const ids = visibleGroups.map((g) => g.id);
    const others = settings.selectedGroupIds.filter((id) => !ids.includes(id));
    updateSettings({
      selectionMode: 'manual',
      selectedGroupIds: selectAll ? [...others, ...ids] : others,
    });
  };

  const toggleCustomGroup = (id: string) => {
    const has = settings.selectedCustomGroupIds.includes(id);
    updateSettings({
      selectionMode: 'manual',
      selectedCustomGroupIds: has
        ? settings.selectedCustomGroupIds.filter((c) => c !== id)
        : [...settings.selectedCustomGroupIds, id],
    });
  };

  const toggleStage = (stageId: QuizStageId) => {
    const has = settings.enabledStages.includes(stageId);
    const next = has
      ? settings.enabledStages.filter((s) => s !== stageId)
      : [...settings.enabledStages, stageId].sort((a, b) => a - b);
    updateSettings({ enabledStages: next });
  };

  const canStart = selectedChars.length > 0 && settings.enabledStages.length > 0;

  const handleStart = () => {
    if (!canStart) return;
    startQuiz({
      chars: selectedChars,
      stages: settings.enabledStages,
      startStage: settings.enabledStages[0],
      label: settings.selectionMode === 'auto' ? 'Adaptif Otomatis' : 'Latihan Pilihan',
    });
  };

  // Circular SVG Ring metrics
  const ringR = 46;
  const ringCircumference = 2 * Math.PI * ringR;
  const ringDashOffset = ringCircumference * (1 - targetPct / 100);

  return (
    <div className="space-y-6">
      {/* TOP BENTO HERO: Left Launch Studio | Right Daily Progress Ring */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Hero Launch Card */}
        <div className="lg:col-span-8 surface-card rounded-3xl p-6 sm:p-7 flex flex-col justify-between gap-6 relative overflow-hidden">
          <div
            className="pointer-events-none absolute -top-24 -right-20 w-72 h-72 rounded-full opacity-15 blur-3xl"
            style={{ backgroundColor: 'var(--accent)' }}
          />

          <div className="space-y-3 relative z-10">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold bg-[var(--accent-soft)] text-[var(--accent)]">
              <Sparkles className="w-3.5 h-3.5" />
              Semua 9 Mode Latihan &amp; Materi LPK N5 — 100% Gratis
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[var(--text-primary)] leading-tight">
              Latihan Hiragana, Katakana &amp; Persiapan LPK Jepang
            </h1>
            <p className="text-sm text-[var(--text-secondary)] max-w-xl leading-relaxed">
              Pilih kelompok huruf dan mode kuis di bawah — mulai dari pilihan ganda, audio pelafalan, hingga menggambar urutan goresan asli secara interaktif.
            </p>
          </div>

          <div className="relative z-10 flex flex-wrap items-center gap-3">
            <button
              type="button"
              disabled={!canStart}
              onClick={handleStart}
              className="inline-flex items-center justify-center gap-2.5 px-6 py-3.5 rounded-2xl text-sm font-bold text-white transition-all hover:brightness-110 active:scale-[0.98] disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
              style={{
                backgroundColor: 'var(--accent)',
                boxShadow: canStart ? '0 12px 28px -10px var(--accent-glow)' : undefined,
              }}
            >
              <Play className="w-4 h-4 fill-current" />
              Mulai Latihan
              {canStart && (
                <span className="px-2 py-0.5 rounded-full bg-white/20 text-xs font-semibold">
                  {selectedChars.length} huruf
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => navigate('kana-table')}
              className="inline-flex items-center gap-2 px-4 py-3.5 rounded-2xl text-xs font-semibold border border-[var(--border-strong)] bg-[var(--bg-elevated)]/70 hover:bg-[var(--bg-hover)] text-[var(--text-primary)] transition cursor-pointer"
            >
              <Grid3X3 className="w-4 h-4 text-[var(--accent)]" />
              Tabel Kana
            </button>

            <button
              type="button"
              onClick={() => navigate('lpk-roadmap')}
              className="inline-flex items-center gap-2 px-4 py-3.5 rounded-2xl text-xs font-semibold border border-[var(--border-strong)] bg-[var(--bg-elevated)]/70 hover:bg-[var(--bg-hover)] text-[var(--text-primary)] transition cursor-pointer"
            >
              <Compass className="w-4 h-4 text-[var(--accent)]" />
              Jalur LPK N5
            </button>
          </div>
        </div>

        {/* Right Circular Daily Target & Streak Ring Card */}
        <div className="lg:col-span-4 surface-card rounded-3xl p-6 flex flex-col justify-between gap-4">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-xs font-bold uppercase tracking-wider text-[var(--text-muted)]">
                Target Hari Ini
              </div>
              <div className="text-sm font-semibold text-[var(--text-primary)] mt-0.5">
                {todayCorrect} / {settings.dailyTarget} benar
              </div>
            </div>
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-amber-500/15 text-amber-400">
              <Flame className="w-3.5 h-3.5" />
              {openStreak.current} hari
            </span>
          </div>

          {/* Animated SVG Progress Ring */}
          <div className="flex items-center justify-center py-1">
            <div className="relative w-28 h-28 flex items-center justify-center">
              <svg viewBox="0 0 112 112" className="w-full h-full -rotate-90">
                <circle
                  cx="56"
                  cy="56"
                  r={ringR}
                  fill="none"
                  stroke="var(--bg-elevated)"
                  strokeWidth="9"
                />
                <circle
                  cx="56"
                  cy="56"
                  r={ringR}
                  fill="none"
                  stroke={targetPct >= 100 ? '#10b981' : 'var(--accent)'}
                  strokeWidth="9"
                  strokeLinecap="round"
                  strokeDasharray={ringCircumference}
                  strokeDashoffset={ringDashOffset}
                  className="transition-all duration-500"
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-2xl font-extrabold text-[var(--text-primary)] leading-none">
                  {targetPct}%
                </span>
                <span className="text-[10px] font-medium text-[var(--text-muted)] mt-1">
                  {targetPct >= 100 ? 'Tercapai!' : 'harian'}
                </span>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2 pt-2 border-t border-[var(--border-subtle)] text-xs">
            <div className="p-2.5 rounded-xl bg-[var(--bg-elevated)]/65">
              <div className="text-[11px] text-[var(--text-muted)]">Dikuasai</div>
              <div className="font-bold text-[var(--text-primary)] mt-0.5">
                {totalMastered}/{ALL_KANA_ITEMS.length}
              </div>
            </div>
            <div className="p-2.5 rounded-xl bg-[var(--bg-elevated)]/65">
              <div className="text-[11px] text-[var(--text-muted)] inline-flex items-center gap-1">
                <Target className="w-3 h-3 text-emerald-400" />
                Target
              </div>
              <div className="font-bold text-[var(--text-primary)] mt-0.5">
                {targetStreak.current} hari · max {targetStreak.best}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* STUDIO CONFIGURATION: Left Character Picker | Right 9 Modes */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Character Picker Studio */}
        <section className="lg:col-span-7 surface-card rounded-3xl p-5 sm:p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-bold text-[var(--text-primary)]">Pilih Karakter</h2>
              <p className="text-xs text-[var(--text-muted)] mt-0.5">
                {settings.selectionMode === 'auto'
                  ? `Adaptif memilih ${selectedChars.length} karakter yang paling perlu dilatih.`
                  : `${selectedChars.length} karakter terpilih untuk sesi ini.`}
              </p>
            </div>

            {/* Adaptive vs Manual pill switch */}
            <button
              type="button"
              onClick={() =>
                updateSettings({
                  selectionMode: settings.selectionMode === 'auto' ? 'manual' : 'auto',
                })
              }
              className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-full text-xs font-semibold border transition cursor-pointer ${
                settings.selectionMode === 'auto'
                  ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]'
                  : 'border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              <Sparkles className="w-3.5 h-3.5" />
              Mode Adaptif: {settings.selectionMode === 'auto' ? 'Aktif' : 'Manual'}
            </button>
          </div>

          {settings.selectionMode === 'auto' ? (
            <div className="p-5 rounded-2xl border border-[var(--accent)]/30 bg-[var(--accent-soft)]/45 space-y-3">
              <div className="text-xs font-bold text-[var(--text-primary)]">
                Antrean adaptif berikutnya ({selectedChars.length} huruf):
              </div>
              <div className="flex flex-wrap gap-2">
                {selectedChars.map((ch) => (
                  <span
                    key={ch}
                    className="font-jp px-3 py-1.5 rounded-xl bg-[var(--bg-card)] border border-[var(--border-subtle)] text-base font-bold text-[var(--text-primary)]"
                  >
                    {ch}
                  </span>
                ))}
              </div>
              <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
                Otomatis memprioritaskan karakter yang mulai memudar, huruf yang sedang dipelajari, lalu membuka baris baru sedikit demi sedikit.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {/* Script Tab Bar */}
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="inline-flex p-1 rounded-full bg-[var(--bg-elevated)] border border-[var(--border-subtle)]">
                  <button
                    type="button"
                    onClick={() => {
                      setPickerTab('hiragana');
                      if (subCategory === 'similar') setSubCategory('basic');
                    }}
                    className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition cursor-pointer ${
                      pickerTab === 'hiragana'
                        ? 'bg-[var(--accent)] text-white'
                        : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                    }`}
                  >
                    Hiragana · {Math.round((hiraganaMastered / HIRAGANA_ITEMS.length) * 100)}%
                  </button>
                  <button
                    type="button"
                    onClick={() => setPickerTab('katakana')}
                    className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition cursor-pointer ${
                      pickerTab === 'katakana'
                        ? 'bg-[var(--accent)] text-white'
                        : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                    }`}
                  >
                    Katakana · {Math.round((katakanaMastered / KATAKANA_ITEMS.length) * 100)}%
                  </button>
                  <button
                    type="button"
                    onClick={() => setPickerTab('custom')}
                    className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition cursor-pointer ${
                      pickerTab === 'custom'
                        ? 'bg-[var(--accent)] text-white'
                        : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                    }`}
                  >
                    Kustom ({progress.customGroups.length})
                  </button>
                </div>

                {pickerTab !== 'custom' && (
                  <div className="flex items-center gap-2 text-xs font-semibold">
                    <button
                      type="button"
                      onClick={() => setVisibleSelection(true)}
                      className="text-[var(--accent)] hover:underline cursor-pointer"
                    >
                      Pilih semua
                    </button>
                    <span className="text-[var(--text-muted)]">·</span>
                    <button
                      type="button"
                      onClick={() => setVisibleSelection(false)}
                      className="text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
                    >
                      Kosongkan
                    </button>
                  </div>
                )}
              </div>

              {/* Sub-category filter chips */}
              {pickerTab !== 'custom' ? (
                <>
                  <div className="flex flex-wrap gap-1.5">
                    <button
                      type="button"
                      onClick={() => setSubCategory('basic')}
                      className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition cursor-pointer ${
                        subCategory === 'basic'
                          ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]'
                          : 'border-[var(--border-subtle)] bg-[var(--bg-elevated)]/50 text-[var(--text-secondary)]'
                      }`}
                    >
                      Set Dasar (46)
                    </button>
                    <button
                      type="button"
                      onClick={() => setSubCategory('advanced')}
                      className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition cursor-pointer ${
                        subCategory === 'advanced'
                          ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]'
                          : 'border-[var(--border-subtle)] bg-[var(--bg-elevated)]/50 text-[var(--text-secondary)]'
                      }`}
                    >
                      Dakuten, Yōon &amp; Lanjutan
                    </button>
                    {pickerTab === 'katakana' && (
                      <button
                        type="button"
                        onClick={() => setSubCategory('similar')}
                        className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition cursor-pointer ${
                          subCategory === 'similar'
                            ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]'
                            : 'border-[var(--border-subtle)] bg-[var(--bg-elevated)]/50 text-[var(--text-secondary)]'
                        }`}
                      >
                        Karakter Mirip (シ ツ ソ ン)
                      </button>
                    )}
                  </div>

                  {/* Clean Row Chips Grid */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 max-h-[380px] overflow-y-auto pr-1">
                    {visibleGroups.map((g) => {
                      const active = settings.selectedGroupIds.includes(g.id);
                      const mastered = countMastered(progress.kanaStats, g.chars);
                      const pct = Math.round((mastered / g.chars.length) * 100);
                      return (
                        <button
                          key={g.id}
                          type="button"
                          onClick={() => toggleGroup(g.id)}
                          className={`group relative flex flex-col gap-2 p-3.5 rounded-2xl border text-left transition-all cursor-pointer ${
                            active
                              ? 'border-[var(--accent)] bg-[var(--accent-soft)]/70'
                              : 'border-[var(--border-subtle)] bg-[var(--bg-elevated)]/45 hover:border-[var(--border-strong)] hover:bg-[var(--bg-hover)]/50'
                          }`}
                        >
                          <div className="flex items-start justify-between gap-2">
                            <div className="min-w-0">
                              <div className="font-jp text-base font-bold text-[var(--text-primary)] tracking-wider truncate">
                                {g.label}
                              </div>
                              <div className="text-[11px] text-[var(--text-muted)] mt-0.5">
                                {g.romajiPreview} · {mastered}/{g.chars.length} dikuasai
                              </div>
                            </div>
                            <span
                              className={`w-5 h-5 rounded-full flex items-center justify-center shrink-0 border transition ${
                                active
                                  ? 'bg-[var(--accent)] border-[var(--accent)] text-white'
                                  : 'border-[var(--border-strong)]'
                              }`}
                            >
                              {active && <Check className="w-3 h-3 stroke-[3]" />}
                            </span>
                          </div>
                          <div className="h-1 rounded-full bg-[var(--bg-canvas)]/70 overflow-hidden">
                            <div
                              className="h-full rounded-full bg-emerald-400 transition-all"
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </>
              ) : (
                <div className="space-y-3">
                  {progress.customGroups.length === 0 ? (
                    <div className="p-6 rounded-2xl border border-dashed border-[var(--border-strong)] text-center text-xs text-[var(--text-muted)]">
                      Belum ada grup kustom. Buat grup khusus berisi huruf-huruf yang ingin kamu fokuskan!
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      {progress.customGroups.map((cg) => {
                        const checked = settings.selectedCustomGroupIds.includes(cg.id);
                        return (
                          <div
                            key={cg.id}
                            className={`flex items-center justify-between p-3.5 rounded-2xl border transition ${
                              checked
                                ? 'border-[var(--accent)] bg-[var(--accent-soft)]'
                                : 'border-[var(--border-subtle)] bg-[var(--bg-elevated)]/50'
                            }`}
                          >
                            <button
                              type="button"
                              onClick={() => toggleCustomGroup(cg.id)}
                              className="flex-1 text-left min-w-0 cursor-pointer"
                            >
                              <div className="text-sm font-bold text-[var(--text-primary)] truncate">{cg.name}</div>
                              <div className="font-jp text-xs text-[var(--text-muted)] truncate mt-0.5">
                                {cg.chars.slice(0, 8).join(' ')}
                                {cg.chars.length > 8 ? ` +${cg.chars.length - 8}` : ''}
                              </div>
                            </button>
                            <button
                              type="button"
                              onClick={() => deleteCustomGroup(cg.id)}
                              aria-label={`Hapus ${cg.name}`}
                              className="p-1.5 rounded-lg text-[var(--text-muted)] hover:text-rose-400 cursor-pointer ml-2"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  )}

                  <button
                    type="button"
                    onClick={() => setCustomModalOpen(true)}
                    className="w-full py-3 rounded-2xl border border-dashed border-[var(--accent)]/50 bg-[var(--accent-soft)]/40 hover:bg-[var(--accent-soft)] text-xs font-bold text-[var(--accent)] inline-flex items-center justify-center gap-1.5 transition cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                    Buat Grup Kustom Baru
                  </button>
                </div>
              )}
            </div>
          )}
        </section>

        {/* Right Column: 9 Free Quiz Modes Grid */}
        <section className="lg:col-span-5 surface-card rounded-3xl p-5 sm:p-6 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="text-lg font-bold text-[var(--text-primary)]">Mode Latihan</h2>
              <p className="text-xs text-[var(--text-muted)]">
                {settings.enabledStages.length} dari 9 tahap aktif
              </p>
            </div>
            <div className="flex items-center gap-2 text-xs font-semibold">
              <button
                type="button"
                onClick={() => updateSettings({ enabledStages: [1, 2, 3, 4, 5, 6, 7, 8, 9] })}
                className="text-[var(--accent)] hover:underline cursor-pointer"
              >
                Semua
              </button>
              <span className="text-[var(--text-muted)]">·</span>
              <button
                type="button"
                onClick={() => updateSettings({ enabledStages: [1] })}
                className="text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
              >
                Reset
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-2">
            {QUIZ_STAGES.map((st) => {
              const active = settings.enabledStages.includes(st.id);
              return (
                <button
                  key={st.id}
                  type="button"
                  onClick={() => toggleStage(st.id)}
                  className={`flex items-center gap-3 p-3 rounded-2xl border text-left transition-all cursor-pointer ${
                    active
                      ? 'border-[var(--accent)]/70 bg-[var(--accent-soft)]/60'
                      : 'border-[var(--border-subtle)] bg-[var(--bg-elevated)]/40 hover:bg-[var(--bg-hover)]/50'
                  }`}
                >
                  <span
                    className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 transition ${
                      active
                        ? 'bg-[var(--accent)] text-white'
                        : 'bg-[var(--bg-card)] text-[var(--text-muted)] border border-[var(--border-subtle)]'
                    }`}
                  >
                    {STAGE_ICONS[st.id]}
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="text-xs font-bold text-[var(--text-primary)] flex items-center gap-1.5">
                      <span>{st.name}</span>
                      <span className="text-[10px] font-semibold text-[var(--text-muted)]">#{st.id}</span>
                    </div>
                    <div className="text-[11px] text-[var(--text-muted)] truncate">{st.description}</div>
                  </div>
                </button>
              );
            })}
          </div>
        </section>
      </div>

      <CustomGroupModal
        open={customModalOpen}
        onClose={() => setCustomModalOpen(false)}
        onCreate={addCustomGroup}
      />
    </div>
  );
};
