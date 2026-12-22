import React, { memo, useState } from 'react';
import { Printer, Volume2, VolumeX } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { KANA_BY_ID, KANA_TABLE_ROWS, SPECIAL_KANA_INFO } from '../data/kanaData';
import { MasteryStatus } from '../types';
import { getMasteryStatus } from '../utils/storage';

interface KanaBoxProps {
  charId: string | null;
  stacked?: boolean;
  compact?: boolean;
  status: MasteryStatus;
  onSelect: (kana: string) => void;
}

const KanaBox = memo<KanaBoxProps>(({ charId, stacked, compact, status, onSelect }) => {
  if (!charId) {
    return <div className={compact ? 'min-h-[48px] sm:min-h-[64px]' : 'min-h-[60px] sm:min-h-[66px]'} aria-hidden="true" />;
  }
  const item = KANA_BY_ID[charId];
  if (!item) return <div className={compact ? 'min-h-[48px] sm:min-h-[64px]' : 'min-h-[60px] sm:min-h-[66px]'} />;

  const statusDot =
    status === 'mastered'
      ? 'bg-emerald-500 dark:bg-emerald-400'
      : status === 'learning'
      ? 'bg-sky-500 dark:bg-sky-400'
      : status === 'fading'
      ? 'bg-amber-500 dark:bg-amber-400'
      : null;

  const chars = Array.from(item.kana);

  return (
    <button
      type="button"
      onClick={() => onSelect(item.id)}
      title={`${item.kana} (${item.romaji}) — klik untuk animasi tulis & suara`}
      className={`tactile-tile group relative flex flex-col items-center justify-center rounded-xl border border-[var(--accent-border)]/45 hover:border-[var(--accent)] bg-[var(--bg-card)] hover:bg-[var(--accent-soft)]/45 cursor-pointer ${
        compact
          ? 'min-h-[48px] sm:min-h-[64px] px-0.5 sm:px-1 py-1 sm:py-1.5'
          : 'min-h-[60px] sm:min-h-[66px] px-1 py-1.5'
      }`}
    >
      {statusDot && (
        <span
          className={`no-print absolute top-1 right-1 sm:top-1.5 sm:right-1.5 w-1.5 h-1.5 rounded-full ${statusDot}`}
          aria-hidden="true"
        />
      )}

      {stacked && chars.length === 2 ? (
        <span
          lang="ja"
          className={`font-jp flex flex-col items-center leading-[1.02] font-semibold text-[var(--text-primary)] group-hover:text-[var(--accent)] transition-colors ${
            compact ? 'text-[12px] sm:text-[17px]' : 'text-[16px] sm:text-[17px]'
          }`}
        >
          <span>{chars[0]}</span>
          <span className={compact ? 'text-[10px] sm:text-[15px]' : 'text-[14px] sm:text-[15px]'}>{chars[1]}</span>
        </span>
      ) : (
        <span
          lang="ja"
          className={`font-jp font-semibold text-[var(--text-primary)] group-hover:text-[var(--accent)] transition-colors leading-tight ${
            compact
              ? chars.length > 1
                ? 'text-[13px] sm:text-[20px]'
                : 'text-[16px] sm:text-[23px]'
              : chars.length > 1
              ? 'text-[19px] sm:text-[20px]'
              : 'text-[22px] sm:text-[23px]'
          }`}
        >
          {item.kana}
        </span>
      )}

      <span
        className={`font-medium text-[var(--text-muted)] group-hover:text-[var(--text-secondary)] mt-0.5 leading-none ${
          compact ? 'text-[9px] sm:text-xs' : 'text-[11px] sm:text-xs'
        }`}
      >
        {item.romaji}
      </span>
    </button>
  );
});

const VOWELS = ['a', 'i', 'u', 'e', 'o'];

export const KanaTablePage: React.FC = () => {
  const { openKanaModal, settings, updateSettings, progress } = useApp();
  // On smartphones (<640px), default to spacious 5-column Hiragana so tiles are large & thumb-friendly;
  // on tablets/desktop (>=640px), default to side-by-side Berdampingan!
  const [scriptView, setScriptView] = useState<'both' | 'hiragana' | 'katakana'>(() =>
    typeof window !== 'undefined' && window.innerWidth < 640 ? 'hiragana' : 'both'
  );

  const showHira = scriptView === 'both' || scriptView === 'hiragana';
  const showKata = scriptView === 'both' || scriptView === 'katakana';
  const twoCols = showHira && showKata;

  return (
    <div className="print-full max-w-5xl mx-auto space-y-5">
      <div className="nd-card kana-table-card rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-4 sm:p-5">
        {/* Header & Actions — stacks cleanly on mobile & 768px tablet with open sidebar */}
        <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-3.5 mb-4 sm:mb-5">
          <div className="min-w-0">
            <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-[var(--text-primary)]">
              Tabel Kana (Hiragana &amp; Katakana)
            </h1>
            <p className="text-xs sm:text-sm text-[var(--text-secondary)] mt-1 leading-relaxed">
              &ldquo;Kana&rdquo; adalah sebutan resmi untuk gabungan huruf Hiragana &amp; Katakana. Disusun sejajar mengikuti kolom vokal (a · i · u · e · o) — ketuk huruf mana saja untuk melihat animasi goresan, jembatan keledai, dan suaranya.
            </p>
          </div>

          <div className="no-print grid grid-cols-2 lg:flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => updateSettings({ soundEnabled: !settings.soundEnabled })}
              aria-pressed={!settings.soundEnabled}
              className={`inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold border transition active:scale-95 cursor-pointer ${
                settings.soundEnabled
                  ? 'border-[var(--border-strong)] bg-[var(--bg-elevated)] text-[var(--text-primary)] hover:bg-[var(--bg-hover)]'
                  : 'border-rose-500/40 bg-rose-500/15 text-rose-700 dark:text-rose-400 hover:bg-rose-500/20'
              }`}
            >
              {settings.soundEnabled ? (
                <>
                  <Volume2 className="w-4 h-4 text-[var(--accent)] shrink-0" />
                  <span className="truncate">Suara: Aktif</span>
                </>
              ) : (
                <>
                  <VolumeX className="w-4 h-4 shrink-0" />
                  <span className="truncate">Suara: Mati</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold border border-[var(--border-strong)] bg-[var(--bg-elevated)] text-[var(--text-primary)] hover:bg-[var(--bg-hover)] active:scale-95 transition cursor-pointer"
            >
              <Printer className="w-4 h-4 text-[var(--accent)] shrink-0" />
              <span>Cetak / PDF</span>
            </button>
          </div>
        </div>

        {/* Script View Switcher — zero horizontal overflow on 360px phones AND 768px tablets */}
        <div className="no-print flex flex-col lg:flex-row lg:items-center justify-between gap-2.5 mb-4">
          <div className="grid grid-cols-3 lg:inline-flex p-1 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-subtle)] w-full lg:w-auto">
            {([
              ['hiragana', 'Hiragana', 'Hiragana'],
              ['katakana', 'Katakana', 'Katakana'],
              ['both', 'Keduanya', 'Berdampingan'],
            ] as const).map(([mode, shortLabel, fullLabel]) => (
              <button
                key={mode}
                type="button"
                onClick={() => setScriptView(mode)}
                className={`px-2 sm:px-3.5 py-2 lg:py-1.5 rounded-lg text-[11px] sm:text-xs font-semibold text-center whitespace-nowrap transition cursor-pointer ${
                  scriptView === mode
                    ? 'bg-[var(--accent)] text-white shadow-xs'
                    : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                <span className="min-[420px]:hidden">{shortLabel}</span>
                <span className="hidden min-[420px]:inline">{fullLabel}</span>
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center justify-center lg:justify-end gap-x-3.5 gap-y-1 text-[11px] sm:text-xs text-[var(--text-muted)]">
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-emerald-400" /> Dikuasai
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-sky-400" /> Dipelajari
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-amber-400" /> Memudar
            </span>
          </div>
        </div>

        {/* Vowel-Aligned Kana Matrix */}
        <div
          translate="no"
          className="notranslate rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)]/60 p-2 sm:p-4 space-y-2 sm:space-y-2.5"
        >
          {/* Script + Vowel Column Headers */}
          <div
            className={`grid pb-2 border-b border-[var(--border-subtle)] ${
              twoCols ? 'grid-cols-2 gap-2 sm:gap-5' : 'grid-cols-1'
            }`}
          >
            {showHira && (
              <div className="space-y-1">
                <div className="text-center text-[11px] font-bold tracking-[0.16em] uppercase text-[var(--accent)]">
                  HIRAGANA
                </div>
                <div
                  className={`grid grid-cols-5 text-center text-[11px] font-bold text-[var(--text-muted)] ${
                    twoCols ? 'gap-1 sm:gap-2' : 'gap-2'
                  }`}
                >
                  {VOWELS.map((v) => (
                    <span key={v}>{v}</span>
                  ))}
                </div>
              </div>
            )}

            {showKata && (
              <div className="space-y-1">
                <div className="text-center text-[11px] font-bold tracking-[0.16em] uppercase text-[var(--accent)]">
                  KATAKANA
                </div>
                <div
                  className={`grid grid-cols-5 text-center text-[11px] font-bold text-[var(--text-muted)] ${
                    twoCols ? 'gap-1 sm:gap-2' : 'gap-2'
                  }`}
                >
                  {VOWELS.map((v) => (
                    <span key={v}>{v}</span>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Table Rows */}
          {KANA_TABLE_ROWS.map((row, rowIdx) => {
            const hasHira = row.hiragana.some(Boolean);
            if (scriptView === 'hiragana' && !hasHira) return null;

            const sectionLabel =
              rowIdx === 10
                ? 'Dakuten & Handakuten'
                : rowIdx === 15
                ? 'Kombinasi Bunyi (Yōon — sejajar a · u · o)'
                : rowIdx === 26
                ? 'Katakana Bunyi Serapan Asing'
                : null;

            const colClass =
              row.cols === 3
                ? twoCols
                  ? 'grid-cols-3 gap-1 sm:gap-3'
                  : 'grid-cols-3 gap-2.5 sm:gap-3'
                : twoCols
                ? 'grid-cols-5 gap-1 sm:gap-2'
                : 'grid-cols-5 gap-2';

            return (
              <React.Fragment key={rowIdx}>
                {sectionLabel && (
                  <div className="pt-4 pb-1 flex items-center gap-2.5">
                    <span className="text-[10px] sm:text-[11px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
                      {sectionLabel}
                    </span>
                    <span className="h-px flex-1 bg-[var(--border-subtle)]" />
                  </div>
                )}

                <div className={`grid ${twoCols ? 'grid-cols-2 gap-2 sm:gap-5' : 'grid-cols-1'}`}>
                  {showHira && (
                    <div className={`grid ${colClass}`}>
                      {row.hiragana.map((ch, cIdx) => (
                        <KanaBox
                          key={`h-${rowIdx}-${cIdx}`}
                          charId={ch}
                          compact={twoCols}
                          status={ch ? getMasteryStatus(progress.kanaStats[ch]) : 'unseen'}
                          onSelect={openKanaModal}
                        />
                      ))}
                    </div>
                  )}

                  {showKata && (
                    <div className={`grid ${colClass}`}>
                      {row.katakana.map((ch, cIdx) => (
                        <KanaBox
                          key={`k-${rowIdx}-${cIdx}`}
                          charId={ch}
                          compact={twoCols}
                          stacked={row.stackedKatakana}
                          status={ch ? getMasteryStatus(progress.kanaStats[ch]) : 'unseen'}
                          onSelect={openKanaModal}
                        />
                      ))}
                    </div>
                  )}
                </div>
              </React.Fragment>
            );
          })}
        </div>
      </div>

      {/* Special Characters */}
      <div className="nd-card kana-table-card rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-4 sm:p-5">
        <h2 className="text-base sm:text-lg font-bold text-[var(--text-primary)] mb-3.5">Karakter khusus</h2>
        <div className="space-y-2.5">
          {SPECIAL_KANA_INFO.map((sp) => (
            <button
              key={sp.kana}
              type="button"
              onClick={() => openKanaModal(sp.kana)}
              className="tactile-tile w-full flex items-center gap-3.5 sm:gap-4 p-3 rounded-xl border border-transparent hover:border-[var(--border-strong)] hover:bg-[var(--bg-elevated)]/65 text-left cursor-pointer"
            >
              <div className="w-11 h-11 rounded-xl border border-[var(--accent-border)] bg-[var(--bg-elevated)] flex items-center justify-center font-jp text-2xl font-bold text-[var(--accent)] shrink-0">
                {sp.kana}
              </div>
              <p className="text-xs sm:text-sm text-[var(--text-secondary)] leading-relaxed">{sp.description}</p>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
