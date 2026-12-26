import React, { useMemo, useState } from 'react';
import {
  Check,
  ChevronRight,
  Flame,
  Play,
  Plus,
  Sparkles,
  Target,
  Trash2,
  X,
} from 'lucide-react';
import { CustomGroupModal } from '../components/CustomGroupModal';
import { JalurBelajarIcon } from '../components/icons/NihongoIcons';
import { useApp } from '../context/AppContext';
import {
  HIRAGANA_ITEMS,
  KANA_GROUPS,
  KATAKANA_ITEMS,
  QUIZ_STAGES,
} from '../data/kanaData';
import { KanaGroupDef, QuizStageId } from '../types';
import {
  computeStreaksWithFreeze,
  countMastered,
  getAutoStudySummary,
  getCurrentWeekDateKeys,
  getDateKey,
  resolveSelectedCharacters,
} from '../utils/storage';

export const HomePage: React.FC = () => {
  const {
    settings,
    updateSettings,
    progress,
    startQuiz,
    navigate,
    addCustomGroup,
    deleteCustomGroup,
    dismissWelcome,
  } = useApp();

  const [openSection, setOpenSection] = useState<Record<string, boolean>>({
    hiragana: true,
    'h-basic': true,
    'h-advanced': false,
    katakana: true,
    'k-basic': false,
    'k-advanced': false,
    'k-similar': false,
    stages: false,
  });
  const [customModalOpen, setCustomModalOpen] = useState(false);

  const toggleOpen = (key: string) => {
    setOpenSection((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const todayKey = getDateKey();
  const todayCorrect = progress.dailyActivity[todayKey]?.correct ?? 0;
  const targetPct = Math.min(100, Math.round((todayCorrect / settings.dailyTarget) * 100));

  const openStreak = useMemo(() => computeStreaksWithFreeze(progress.dailyActivity, 'opened'), [progress.dailyActivity]);
  const targetStreak = useMemo(() => computeStreaksWithFreeze(progress.dailyActivity, 'targetMet'), [progress.dailyActivity]);
  const currentWeek = useMemo(() => getCurrentWeekDateKeys(), []);
  const autoSummary = useMemo(() => getAutoStudySummary(progress.kanaStats), [progress.kanaStats]);

  const hiraganaMasteredPct = useMemo(() => {
    const m = countMastered(progress.kanaStats, HIRAGANA_ITEMS.map((i) => i.id));
    return Math.round((m / HIRAGANA_ITEMS.length) * 100);
  }, [progress.kanaStats]);

  const katakanaMasteredPct = useMemo(() => {
    const m = countMastered(progress.kanaStats, KATAKANA_ITEMS.map((i) => i.id));
    return Math.round((m / KATAKANA_ITEMS.length) * 100);
  }, [progress.kanaStats]);

  const selectedChars = useMemo(
    () => resolveSelectedCharacters(settings, progress),
    [settings, progress]
  );

  const toggleGroup = (groupId: string) => {
    const has = settings.selectedGroupIds.includes(groupId);
    updateSettings({
      selectionMode: 'manual',
      selectedGroupIds: has
        ? settings.selectedGroupIds.filter((id) => id !== groupId)
        : [...settings.selectedGroupIds, groupId],
    });
  };

  const setScriptGroups = (script: 'hiragana' | 'katakana', selectAll: boolean) => {
    const scriptIds = KANA_GROUPS.filter((g) => g.script === script && g.section !== 'similar').map((g) => g.id);
    const otherIds = settings.selectedGroupIds.filter((id) => !scriptIds.includes(id));
    updateSettings({
      selectionMode: 'manual',
      selectedGroupIds: selectAll ? [...otherIds, ...scriptIds] : otherIds,
    });
  };

  const setSectionGroups = (groups: KanaGroupDef[], selectAll: boolean) => {
    const ids = groups.map((g) => g.id);
    const other = settings.selectedGroupIds.filter((id) => !ids.includes(id));
    updateSettings({
      selectionMode: 'manual',
      selectedGroupIds: selectAll ? [...other, ...ids] : other,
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
      label: settings.selectionMode === 'auto' ? 'Mode Otomatis' : 'Latihan Kana',
    });
  };

  const hBasic = KANA_GROUPS.filter((g) => g.script === 'hiragana' && g.section === 'basic');
  const hAdv = KANA_GROUPS.filter((g) => g.script === 'hiragana' && g.section === 'advanced');
  const kBasic = KANA_GROUPS.filter((g) => g.script === 'katakana' && g.section === 'basic');
  const kAdv = KANA_GROUPS.filter((g) => g.script === 'katakana' && g.section === 'advanced');
  const kSim = KANA_GROUPS.filter((g) => g.script === 'katakana' && g.section === 'similar');

  const renderGroupList = (groups: KanaGroupDef[]) => (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 pt-2">
      {groups.map((g) => {
        const checked = settings.selectedGroupIds.includes(g.id);
        const mastered = countMastered(progress.kanaStats, g.chars);
        return (
          <button
            key={g.id}
            type="button"
            onClick={() => toggleGroup(g.id)}
            className={`tactile-tile flex items-center justify-between px-3 py-2 rounded-xl border text-left cursor-pointer ${
              checked
                ? 'border-[var(--accent)] bg-[var(--accent-soft)]'
                : 'border-[var(--border-subtle)] bg-[var(--bg-canvas)]/45 hover:bg-[var(--bg-hover)]/70'
            }`}
          >
            <div className="min-w-0">
              <div lang="ja" className="font-jp text-sm font-semibold text-[var(--text-primary)] tracking-wider truncate">
                {g.label}
              </div>
              <div className="text-[11px] tabular-nums text-[var(--text-muted)]">
                {g.romajiPreview} · {mastered}/{g.chars.length} dikuasai
              </div>
            </div>
            <div
              className={`w-5 h-5 rounded-md flex items-center justify-center shrink-0 ml-2 border transition-[transform,background-color,border-color] ${
                checked
                  ? 'bg-[var(--accent)] border-[var(--accent)] text-white scale-105'
                  : 'border-[var(--border-strong)] bg-transparent'
              }`}
            >
              {checked && <Check className="w-3.5 h-3.5 stroke-[3]" />}
            </div>
          </button>
        );
      })}
    </div>
  );

  const renderSubSection = (
    key: string,
    title: string,
    subtitle: string,
    groups: KanaGroupDef[]
  ) => {
    const isOpen = !!openSection[key];
    const selectedCount = groups.filter((g) => settings.selectedGroupIds.includes(g.id)).length;
    return (
      <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)]/65 overflow-hidden">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between px-3.5 py-3 gap-2.5">
          <button
            type="button"
            onClick={() => toggleOpen(key)}
            className="flex items-center gap-2.5 sm:gap-3 flex-1 min-w-0 text-left cursor-pointer"
          >
            <span className="w-7 h-7 rounded-lg bg-[var(--bg-canvas)]/70 border border-[var(--border-subtle)] flex items-center justify-center text-[var(--accent)] shrink-0">
              <ChevronRight
                className={`w-4 h-4 transition-transform duration-200 ${isOpen ? 'rotate-90' : ''}`}
              />
            </span>
            <div className="min-w-0">
              <div className="text-sm font-semibold text-[var(--text-primary)] leading-snug">{title}</div>
              <div className="text-xs text-[var(--text-muted)] leading-snug mt-0.5">{subtitle}</div>
            </div>
          </button>

          <div className="flex items-center justify-between sm:justify-end gap-2 text-xs shrink-0 pl-9 sm:pl-0">
            <span className="text-[11px] font-medium tabular-nums text-[var(--text-muted)]">
              {selectedCount}/{groups.length} aktif
            </span>
            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={() => setSectionGroups(groups, true)}
                className="px-2 py-0.5 rounded-md bg-[var(--bg-canvas)]/60 border border-[var(--border-subtle)] text-[var(--text-secondary)] hover:text-[var(--accent)] font-medium whitespace-nowrap transition-colors cursor-pointer"
              >
                Semua
              </button>
              <button
                type="button"
                onClick={() => setSectionGroups(groups, false)}
                className="px-2 py-0.5 rounded-md bg-[var(--bg-canvas)]/60 border border-[var(--border-subtle)] text-[var(--text-secondary)] hover:text-[var(--accent)] font-medium whitespace-nowrap transition-colors cursor-pointer"
              >
                Tidak ada
              </button>
            </div>
          </div>
        </div>

        <div className="accordion-content" data-open={isOpen}>
          <div className="accordion-inner">
            <div className="px-3.5 pb-3.5 pt-1 border-t border-[var(--border-subtle)]/70">{renderGroupList(groups)}</div>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="max-w-3xl mx-auto space-y-5">
      {/* Compact Welcome Banner */}
      {!progress.welcomeDismissed && (
        <div className="nd-card relative rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-4 sm:p-5 overflow-hidden">
          <button
            type="button"
            onClick={dismissWelcome}
            aria-label="Tutup sambutan"
            className="absolute top-3.5 right-3.5 p-1 rounded-lg text-[var(--text-muted)] hover:bg-[var(--bg-hover)] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
          <div className="pr-8">
            <h1 className="text-xl font-bold tracking-[-0.015em] text-[var(--text-primary)]">
              Belajar Bahasa Jepang dari Nol Sampai Jago
            </h1>
            <p className="text-sm text-[var(--text-secondary)] mt-1.5 leading-relaxed">
              Mulai dari hafalan Hiragana &amp; Katakana lengkap jembatan keledai dan animasi goresan, lalu lanjut ke Kosakata, Pola Kalimat N5, 50 Kanji Dasar, Percakapan, dan Terjemahan.
            </p>
            <div className="mt-3.5 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => navigate('roadmap')}
                className="tactile-tile inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-semibold bg-[var(--accent-soft)] border border-[var(--accent-border)] text-[var(--accent)] cursor-pointer"
              >
                <JalurBelajarIcon size={15} className="shrink-0" />
                <span>Buka Jalur Belajar</span>
              </button>
              <button
                type="button"
                onClick={() => navigate('kana-table')}
                className="tactile-tile inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-semibold bg-[var(--bg-elevated)] border border-[var(--border-strong)] text-[var(--text-primary)] hover:bg-[var(--bg-hover)] cursor-pointer"
              >
                Buka Tabel Kana
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Login Harian (Senin -> Minggu) & Target Harian */}
      <div className="nd-card rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-4 sm:p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Flame className="w-5 h-5 text-[var(--accent)]" />
            <h2 className="text-base font-bold text-[var(--text-primary)]">Login Harian</h2>
          </div>
          <div className="text-xs font-semibold tabular-nums text-[var(--text-secondary)]">
            Target hari ini:{' '}
            <span className="text-[var(--text-primary)]">
              {todayCorrect.toLocaleString('id-ID')} / {settings.dailyTarget.toLocaleString('id-ID')}
            </span>{' '}
            jawaban benar
          </div>
        </div>

        <div className="h-2 rounded-full bg-[var(--bg-elevated)] overflow-hidden">
          <div
            className="h-full rounded-full transition-[width] duration-500 ease-out"
            style={{
              width: `${targetPct}%`,
              backgroundColor: 'var(--accent)',
            }}
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
          <div className="p-3.5 rounded-xl bg-[var(--bg-elevated)]/70 border border-[var(--border-subtle)]">
            <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-1 text-xs mb-2.5">
              <span className="font-semibold text-[var(--text-primary)]">Login harian (Sen–Min)</span>
              <span className="text-[var(--text-muted)] tabular-nums">
                Beruntun <strong className="text-amber-700 dark:text-amber-400">{openStreak.current}</strong> · terbaik {openStreak.best}
              </span>
            </div>
            <div className="grid grid-cols-7 gap-1.5">
              {currentWeek.map((day) => {
                const active = !!progress.dailyActivity[day.key]?.opened;
                return (
                  <div key={day.key} className="flex flex-col items-center gap-1">
                    <span className={`text-[10px] font-medium ${day.isToday ? 'text-[var(--accent)] font-bold' : 'text-[var(--text-muted)]'}`}>
                      {day.label}
                    </span>
                    <div
                      className={`w-full max-w-[30px] aspect-square rounded-lg flex items-center justify-center text-xs font-bold border transition-transform ${
                        active
                          ? 'bg-amber-500/18 border-amber-500/50 text-amber-800 dark:text-amber-400'
                          : day.isFuture
                          ? 'bg-[var(--bg-canvas)]/25 border-[var(--border-subtle)]/60 text-[var(--text-muted)]/40'
                          : 'bg-[var(--bg-canvas)]/50 border-[var(--border-subtle)] text-[var(--text-muted)]'
                      } ${day.isToday ? 'ring-1 ring-amber-400/70 scale-105' : ''}`}
                    >
                      {active ? '✓' : '·'}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="p-3.5 rounded-xl bg-[var(--bg-elevated)]/70 border border-[var(--border-subtle)]">
            <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-1 text-xs mb-2.5">
              <span className="inline-flex items-center gap-1 font-semibold text-[var(--text-primary)]">
                <Target className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                Target tercapai
              </span>
              <span className="text-[var(--text-muted)] tabular-nums">
                Beruntun <strong className="text-emerald-700 dark:text-emerald-400">{targetStreak.current}</strong> · terbaik {targetStreak.best}
              </span>
            </div>
            <div className="grid grid-cols-7 gap-1.5">
              {currentWeek.map((day) => {
                const active = !!progress.dailyActivity[day.key]?.targetMet;
                return (
                  <div key={day.key} className="flex flex-col items-center gap-1">
                    <span className={`text-[10px] font-medium ${day.isToday ? 'text-[var(--accent)] font-bold' : 'text-[var(--text-muted)]'}`}>
                      {day.label}
                    </span>
                    <div
                      className={`w-full max-w-[30px] aspect-square rounded-lg flex items-center justify-center text-xs font-bold border transition-transform ${
                        active
                          ? 'bg-emerald-500/18 border-emerald-500/50 text-emerald-800 dark:text-emerald-400'
                          : day.isFuture
                          ? 'bg-[var(--bg-canvas)]/25 border-[var(--border-subtle)]/60 text-[var(--text-muted)]/40'
                          : 'bg-[var(--bg-canvas)]/50 border-[var(--border-subtle)] text-[var(--text-muted)]'
                      } ${day.isToday ? 'ring-1 ring-emerald-400/70 scale-105' : ''}`}
                    >
                      {active ? '✓' : '·'}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Pilih Karakter */}
      <div className="nd-card rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-4 sm:p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="min-w-0">
            <h2 className="text-base font-bold text-[var(--text-primary)]">Pilih karakter</h2>
            <p className="text-xs text-[var(--text-muted)] mt-0.5">
              {settings.selectionMode === 'auto'
                ? `Mode otomatis memilih ${selectedChars.length} huruf adaptif sesuai progresmu.`
                : `${selectedChars.length} karakter dipilih untuk latihan.`}
            </p>
          </div>

          <div className="grid grid-cols-2 sm:inline-flex p-1 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-subtle)] w-full sm:w-auto shrink-0">
            <button
              type="button"
              onClick={() => updateSettings({ selectionMode: 'auto' })}
              className={`inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer ${
                settings.selectionMode === 'auto'
                  ? 'bg-[var(--accent)] text-white'
                  : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              <Sparkles className="w-3.5 h-3.5" />
              Otomatis
            </button>
            <button
              type="button"
              onClick={() => updateSettings({ selectionMode: 'manual' })}
              className={`inline-flex items-center justify-center px-3 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer ${
                settings.selectionMode === 'manual'
                  ? 'bg-[var(--accent)] text-white'
                  : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              Manual
            </button>
          </div>
        </div>

        {settings.selectionMode === 'auto' ? (
          <div className="p-4 rounded-xl border border-[var(--accent-border)] bg-[var(--accent-soft)]/50 space-y-3 animate-pop-in">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="min-w-0">
                <span className="inline-flex items-center px-2 py-0.5 rounded-md text-[11px] font-semibold bg-[var(--bg-card)] border border-[var(--accent-border)]/60 text-[var(--accent)]">
                  {autoSummary.phaseTitle}
                </span>
                <div className="text-sm font-bold text-[var(--text-primary)] mt-1.5">
                  Fokus baris aktif: <span lang="ja" className="font-jp">{autoSummary.activeGroupLabel}</span>
                </div>
              </div>
              <div className="flex items-center gap-2 text-[11px] font-semibold tabular-nums shrink-0">
                <span className="px-2 py-0.5 rounded-full bg-[var(--bg-card)] text-[var(--text-secondary)] whitespace-nowrap">
                  {autoSummary.newCount} huruf baru
                </span>
                {autoSummary.dueReviewCount > 0 && (
                  <span className="px-2 py-0.5 rounded-full bg-amber-500/18 text-amber-800 dark:text-amber-400 whitespace-nowrap">
                    +{autoSummary.dueReviewCount} review SRS
                  </span>
                )}
              </div>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {selectedChars.map((ch) => (
                <span
                  key={ch}
                  lang="ja"
                  className="font-jp px-3 py-1 rounded-lg bg-[var(--bg-card)] border border-[var(--border-subtle)] text-base font-semibold text-[var(--text-primary)]"
                >
                  {ch}
                </span>
              ))}
            </div>
            <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
              Sistem SRS otomatis memulai dari 5 huruf saja agar mudah dihafal. Begitu baris aktif mulai dikuasai, baris berikutnya otomatis terbuka sambil menyelipkan pengulangan huruf lama sebelum terlupa.
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {/* Hiragana Accordion */}
            <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)]/45 overflow-hidden">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 px-3.5 sm:px-4 py-3 bg-[var(--bg-elevated)]/40">
                <button
                  type="button"
                  onClick={() => toggleOpen('hiragana')}
                  className="flex items-center gap-3 flex-1 min-w-0 text-left cursor-pointer"
                >
                  <span className="w-8 h-8 rounded-lg bg-[var(--bg-card)] border border-[var(--border-subtle)] flex items-center justify-center text-[var(--accent)] shrink-0">
                    <ChevronRight
                      className={`w-4 h-4 transition-transform duration-200 ${openSection.hiragana ? 'rotate-90' : ''}`}
                    />
                  </span>
                  <div className="min-w-0">
                    <div className="text-sm font-bold text-[var(--text-primary)] leading-snug">Hiragana</div>
                    <div className="text-xs text-[var(--text-muted)] font-jp">
                      ひらがな · {hiraganaMasteredPct}% dikuasai
                    </div>
                  </div>
                </button>
                <div className="flex items-center justify-end gap-1.5 text-xs shrink-0 pl-11 sm:pl-0">
                  <button
                    type="button"
                    onClick={() => setScriptGroups('hiragana', true)}
                    className="px-2.5 py-1 rounded-lg bg-[var(--bg-card)] border border-[var(--border-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition cursor-pointer"
                  >
                    Semua
                  </button>
                  <button
                    type="button"
                    onClick={() => setScriptGroups('hiragana', false)}
                    className="px-2.5 py-1 rounded-lg bg-[var(--bg-card)] border border-[var(--border-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition cursor-pointer"
                  >
                    Nonaktifkan
                  </button>
                </div>
              </div>

              <div className="accordion-content" data-open={!!openSection.hiragana}>
                <div className="accordion-inner">
                  <div className="p-3 space-y-2.5 border-t border-[var(--border-subtle)]">
                    {renderSubSection('h-basic', 'Set Dasar', '46 karakter inti untuk hiragana.', hBasic)}
                    {renderSubSection('h-advanced', 'Set Lanjutan', 'Termasuk bunyi bersuara (dakuten) dan gabungan (yōon).', hAdv)}
                  </div>
                </div>
              </div>
            </div>

            {/* Katakana Accordion */}
            <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)]/45 overflow-hidden">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 px-3.5 sm:px-4 py-3 bg-[var(--bg-elevated)]/40">
                <button
                  type="button"
                  onClick={() => toggleOpen('katakana')}
                  className="flex items-center gap-3 flex-1 min-w-0 text-left cursor-pointer"
                >
                  <span className="w-8 h-8 rounded-lg bg-[var(--bg-card)] border border-[var(--border-subtle)] flex items-center justify-center text-sky-600 dark:text-sky-400 shrink-0">
                    <ChevronRight
                      className={`w-4 h-4 transition-transform duration-200 ${openSection.katakana ? 'rotate-90' : ''}`}
                    />
                  </span>
                  <div className="min-w-0">
                    <div className="text-sm font-bold text-[var(--text-primary)] leading-snug">Katakana</div>
                    <div className="text-xs text-[var(--text-muted)] font-jp">
                      カタカナ · {katakanaMasteredPct}% dikuasai
                    </div>
                  </div>
                </button>
                <div className="flex items-center justify-end gap-1.5 text-xs shrink-0 pl-11 sm:pl-0">
                  <button
                    type="button"
                    onClick={() => setScriptGroups('katakana', true)}
                    className="px-2.5 py-1 rounded-lg bg-[var(--bg-card)] border border-[var(--border-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition cursor-pointer"
                  >
                    Semua
                  </button>
                  <button
                    type="button"
                    onClick={() => setScriptGroups('katakana', false)}
                    className="px-2.5 py-1 rounded-lg bg-[var(--bg-card)] border border-[var(--border-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition cursor-pointer"
                  >
                    Nonaktifkan
                  </button>
                </div>
              </div>

              <div className="accordion-content" data-open={!!openSection.katakana}>
                <div className="accordion-inner">
                  <div className="p-3 space-y-2.5 border-t border-[var(--border-subtle)]">
                    {renderSubSection('k-basic', 'Set Dasar', '46 karakter inti untuk katakana.', kBasic)}
                    {renderSubSection('k-advanced', 'Set Lanjutan', 'Termasuk bunyi bersuara, gabungan yōon, dan serapan asing.', kAdv)}
                    {renderSubSection('k-similar', 'Mirip', 'Karakter yang tampak serupa dan mudah tertukar (シ ツ ソ ン).', kSim)}
                  </div>
                </div>
              </div>
            </div>

            {/* Grup Kustom — lengkap penjelasan singkat & cara pakai */}
            <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)]/45 p-3.5 space-y-3">
              <div className="space-y-1">
                <div className="text-xs font-bold text-[var(--text-primary)]">Grup Kustom</div>
                <p className="text-xs text-[var(--text-muted)] leading-relaxed">
                  Buat kumpulan huruf pilihanmu sendiri — cocok untuk mengulang huruf yang masih sering tertukar (misalnya{' '}
                  <span className="font-jp text-[var(--text-secondary)]">シ ツ ソ ン</span>). Caranya: klik{' '}
                  <strong className="text-[var(--text-secondary)]">Tambah Grup Kustom</strong>, beri nama, ketuk minimal 3 huruf, lalu centang grupnya sebelum mulai latihan.
                </p>
              </div>

              {progress.customGroups.length > 0 && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {progress.customGroups.map((cg) => {
                    const checked = settings.selectedCustomGroupIds.includes(cg.id);
                    return (
                      <div
                        key={cg.id}
                        className={`flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl border transition-colors min-w-0 ${
                          checked
                            ? 'border-[var(--accent)] bg-[var(--accent-soft)]'
                            : 'border-[var(--border-subtle)] bg-[var(--bg-elevated)]/60'
                        }`}
                      >
                        <button
                          type="button"
                          onClick={() => toggleCustomGroup(cg.id)}
                          className="flex-1 text-left min-w-0 cursor-pointer"
                        >
                          <div className="text-sm font-semibold text-[var(--text-primary)] truncate" title={cg.name}>
                            {cg.name}
                          </div>
                          <div className="flex items-center gap-1.5 min-w-0">
                            <span lang="ja" className="font-jp text-xs text-[var(--text-muted)] truncate">
                              {cg.chars.slice(0, 8).join(' ')}
                            </span>
                            {cg.chars.length > 8 && (
                              <span className="text-[11px] font-semibold tabular-nums text-[var(--accent)] whitespace-nowrap shrink-0">
                                +{cg.chars.length - 8}
                              </span>
                            )}
                          </div>
                        </button>
                        <button
                          type="button"
                          onClick={() => deleteCustomGroup(cg.id)}
                          aria-label={`Hapus grup ${cg.name}`}
                          className="p-1.5 rounded-lg text-[var(--text-muted)] hover:text-rose-600 dark:hover:text-rose-400 hover:bg-[var(--bg-hover)] shrink-0 cursor-pointer"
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
                className="tactile-tile w-full py-2.5 px-4 rounded-xl border border-dashed border-[var(--border-strong)] bg-[var(--bg-card)]/60 hover:bg-[var(--bg-hover)]/60 text-xs sm:text-sm font-semibold text-[var(--text-primary)] inline-flex items-center justify-center gap-2 cursor-pointer"
              >
                <Plus className="w-4 h-4 text-[var(--accent)]" />
                Tambah Grup Kustom
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Pilih Tahap — exact symmetrical vertical padding when collapsed & clean responsive action row */}
      <div className="nd-card rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] overflow-hidden">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 sm:p-5">
          <button
            type="button"
            onClick={() => toggleOpen('stages')}
            className="flex items-center gap-3 flex-1 min-w-0 text-left cursor-pointer"
          >
            <span className="w-8 h-8 rounded-lg bg-[var(--bg-elevated)] border border-[var(--border-subtle)] flex items-center justify-center text-[var(--accent)] shrink-0">
              <ChevronRight
                className={`w-4 h-4 transition-transform duration-200 ${openSection.stages ? 'rotate-90' : ''}`}
              />
            </span>
            <div className="min-w-0">
              <h2 className="text-base font-bold text-[var(--text-primary)] leading-snug">Pilih tahap</h2>
              <p className="text-xs text-[var(--text-muted)] leading-snug mt-0.5">
                Pilih 1 atau lebih tahap — pilihan ganda, ketik, audio, hingga menggambar goresan.
              </p>
            </div>
          </button>

          <div className="flex sm:flex-col items-center sm:items-end justify-between gap-1.5 pt-2.5 sm:pt-0 border-t sm:border-t-0 border-[var(--border-subtle)] shrink-0">
            <span className="text-xs font-bold tabular-nums text-[var(--text-primary)]">
              {settings.enabledStages.length} dipilih
            </span>
            <div className="flex items-center gap-1.5 text-xs shrink-0">
              <button
                type="button"
                onClick={() => updateSettings({ enabledStages: [1, 2, 3, 4, 5, 6, 7, 8, 9] })}
                className="px-2 py-0.5 rounded-md bg-[var(--bg-elevated)] border border-[var(--border-subtle)] text-[var(--text-secondary)] hover:text-[var(--accent)] font-medium whitespace-nowrap transition-colors cursor-pointer"
              >
                Semua
              </button>
              <button
                type="button"
                onClick={() => updateSettings({ enabledStages: [] })}
                className="px-2 py-0.5 rounded-md bg-[var(--bg-elevated)] border border-[var(--border-subtle)] text-[var(--text-secondary)] hover:text-[var(--accent)] font-medium whitespace-nowrap transition-colors cursor-pointer"
              >
                Tidak ada
              </button>
            </div>
          </div>
        </div>

        <div className="accordion-content" data-open={!!openSection.stages}>
          <div className="accordion-inner">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 px-4 sm:px-5 pb-4 sm:pb-5 pt-4 border-t border-[var(--border-subtle)]">
              {QUIZ_STAGES.map((st) => {
                const active = settings.enabledStages.includes(st.id);
                return (
                  <button
                    key={st.id}
                    type="button"
                    onClick={() => toggleStage(st.id)}
                    className={`tactile-tile flex flex-col gap-1.5 p-3.5 rounded-xl border text-left cursor-pointer ${
                      active
                        ? 'border-[var(--accent)] bg-[var(--accent-soft)]/70'
                        : 'border-[var(--border-subtle)] bg-[var(--bg-canvas)]/45 hover:bg-[var(--bg-hover)]/55'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`text-[10px] font-bold uppercase tracking-wider tabular-nums px-2 py-0.5 rounded-md ${
                          active
                            ? 'bg-[var(--accent)] text-white'
                            : 'bg-[var(--bg-elevated)] text-[var(--text-muted)]'
                        }`}
                      >
                        Tahap 0{st.id}
                      </span>
                      <span
                        className={`w-4 h-4 rounded-full border flex items-center justify-center transition-colors ${
                          active
                            ? 'border-[var(--accent)] bg-[var(--accent)] text-white'
                            : 'border-[var(--border-strong)] bg-transparent'
                        }`}
                      >
                        {active && <Check className="w-2.5 h-2.5 stroke-[3]" />}
                      </span>
                    </div>
                    <div className="text-sm font-bold text-[var(--text-primary)] leading-snug">
                      {st.name}
                    </div>
                    <div className="text-xs text-[var(--text-muted)] leading-snug">
                      {st.description}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Sticky Mulai CTA — crisp solid surface without colored glow halo */}
      <div className="sticky bottom-[76px] md:bottom-6 z-20">
        <button
          type="button"
          disabled={!canStart}
          onClick={handleStart}
          className="tactile-tile w-full py-3 min-[360px]:py-3.5 px-3 min-[360px]:px-4 sm:px-5 rounded-2xl font-bold text-[13px] min-[360px]:text-sm sm:text-base text-white bg-[var(--accent)] hover:bg-[var(--accent-hover)] border border-white/10 shadow-sm flex items-center justify-between gap-2 disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer"
        >
          <span className="inline-flex items-center gap-2 min-[360px]:gap-2.5 min-w-0">
            <span className="w-6 h-6 min-[360px]:w-7 min-[360px]:h-7 rounded-lg bg-white/18 flex items-center justify-center shrink-0">
              <Play className="w-3.5 h-3.5 min-[360px]:w-4 min-[360px]:h-4 fill-current" />
            </span>
            <span className="whitespace-nowrap">Mulai Latihan</span>
          </span>
          <span className="text-[11px] min-[360px]:text-xs font-semibold tabular-nums px-2 min-[360px]:px-2.5 py-1 rounded-lg bg-black/20 whitespace-nowrap shrink-0">
            {canStart ? `${selectedChars.length} huruf · Tahap ${settings.enabledStages[0]}` : 'Pilih karakter & tahap'}
          </span>
        </button>
      </div>

      <CustomGroupModal
        open={customModalOpen}
        onClose={() => setCustomModalOpen(false)}
        onCreate={addCustomGroup}
      />
    </div>
  );
};
