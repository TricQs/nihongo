import React, { memo, useState } from 'react';
import { Printer, Volume2, VolumeX } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { KANA_BY_ID, KANA_TABLE_ROWS, SPECIAL_KANA_INFO } from '../data/kanaData';
import { getMasteryStatus } from '../utils/storage';
import { MasteryStatus } from '../types';

interface KanaCellProps {
  charId: string | null;
  stacked?: boolean;
  status: MasteryStatus;
  onSelect: (kana: string) => void;
}

const KanaCell = memo<KanaCellProps>(({ charId, stacked, status, onSelect }) => {
  if (!charId) {
    return <div className="h-[56px] sm:h-[60px]" aria-hidden="true" />;
  }
  const item = KANA_BY_ID[charId];
  if (!item) return <div className="h-[56px] sm:h-[60px]" />;

  const statusDot =
    status === 'mastered'
      ? 'bg-emerald-400'
      : status === 'learning'
      ? 'bg-sky-400'
      : status === 'fading'
      ? 'bg-amber-400'
      : null;

  const chars = Array.from(item.kana);

  return (
    <button
      type="button"
      onClick={() => onSelect(item.id)}
      className="group relative flex flex-col items-center justify-center rounded-xl py-1.5 px-1 min-h-[56px] sm:min-h-[60px] hover:bg-[var(--bg-hover)] active:scale-95 transition cursor-pointer"
      title={`${item.kana} (${item.romaji}) — klik untuk animasi goresan & audio`}
    >
      {statusDot && (
        <span
          className={`no-print absolute top-1.5 right-1.5 w-1.5 h-1.5 rounded-full ${statusDot}`}
          aria-hidden="true"
        />
      )}
      {stacked && chars.length === 2 ? (
        <span className="font-jp flex flex-col items-center leading-[1.02] text-[15px] sm:text-[17px] font-semibold text-[var(--text-primary)] group-hover:text-[var(--accent)] transition-colors">
          <span>{chars[0]}</span>
          <span className="text-[13px] sm:text-[15px]">{chars[1]}</span>
        </span>
      ) : (
        <span
          className={`font-jp font-semibold text-[var(--text-primary)] group-hover:text-[var(--accent)] transition-colors leading-tight ${
            chars.length > 1 ? 'text-[17px] sm:text-[19px]' : 'text-[20px] sm:text-[22px]'
          }`}
        >
          {item.kana}
        </span>
      )}
      <span className="text-[11px] sm:text-xs text-[var(--text-muted)] group-hover:text-[var(--text-secondary)] mt-0.5 leading-none">
        {item.romaji}
      </span>
    </button>
  );
});

export const KanaTablePage: React.FC = () => {
  const { openKanaModal, settings, updateSettings, progress } = useApp();
  const [mobileView, setMobileView] = useState<'both' | 'hiragana' | 'katakana'>('both');

  return (
    <div className="print-full max-w-4xl mx-auto space-y-5 pb-12">
      {/* Main Kana Table Card matching kana.pro */}
      <div className="kana-table-card rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-4 sm:p-6">
        <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4 mb-5">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-[var(--text-primary)]">Tabel kana</h1>
            <p className="text-sm text-[var(--text-secondary)] mt-1">
              Pilih karakter dari tabel kana untuk mendengar pelafalannya dan melihat animasi urutan goresan.
            </p>
          </div>

          <div className="no-print flex flex-wrap items-center gap-2 shrink-0">
            {/* Global Mute / Unmute auto-sound toggle */}
            <button
              type="button"
              onClick={() => updateSettings({ soundEnabled: !settings.soundEnabled })}
              aria-pressed={!settings.soundEnabled}
              className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold border transition cursor-pointer ${
                settings.soundEnabled
                  ? 'border-[var(--border-strong)] bg-[var(--bg-elevated)] text-[var(--text-primary)] hover:bg-[var(--bg-hover)]'
                  : 'border-rose-500/40 bg-rose-500/15 text-rose-400 hover:bg-rose-500/20'
              }`}
            >
              {settings.soundEnabled ? (
                <>
                  <Volume2 className="w-4 h-4 text-[var(--accent)]" />
                  Suara Otomatis: Aktif
                </>
              ) : (
                <>
                  <VolumeX className="w-4 h-4" />
                  Suara Dinonaktifkan
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold border border-[var(--border-strong)] bg-[var(--bg-elevated)] text-[var(--text-primary)] hover:bg-[var(--bg-hover)] transition cursor-pointer"
            >
              <Printer className="w-4 h-4 text-[var(--accent)]" />
              Cetak / PDF
            </button>
          </div>
        </div>

        {/* Mobile script filter (on desktop side-by-side is always clear; on narrow screens user can focus one or both) */}
        <div className="no-print flex sm:hidden items-center gap-1 p-1 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-subtle)] mb-4">
          {(['both', 'hiragana', 'katakana'] as const).map((mode) => (
            <button
              key={mode}
              type="button"
              onClick={() => setMobileView(mode)}
              className={`flex-1 py-1.5 text-xs font-semibold rounded-lg transition cursor-pointer ${
                mobileView === mode
                  ? 'bg-[var(--accent)] text-white'
                  : 'text-[var(--text-secondary)]'
              }`}
            >
              {mode === 'both' ? 'Semua' : mode === 'hiragana' ? 'Hiragana' : 'Katakana'}
            </button>
          ))}
        </div>

        {/* Side-by-side Table Header matching kana.pro */}
        <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)]/55 p-2 sm:p-3 space-y-2">
          <div
            className={`grid ${
              mobileView === 'both' ? 'grid-cols-2' : 'grid-cols-1 sm:grid-cols-2'
            } pb-1.5 border-b border-[var(--border-subtle)]`}
          >
            {(mobileView === 'both' || mobileView === 'hiragana') && (
              <div className="text-center text-[11px] font-bold tracking-[0.14em] uppercase text-[var(--text-muted)] py-1 sm:border-r sm:border-[var(--border-subtle)]">
                HIRAGANA
              </div>
            )}
            {(mobileView === 'both' || mobileView === 'katakana') && (
              <div className="text-center text-[11px] font-bold tracking-[0.14em] uppercase text-[var(--text-muted)] py-1">
                KATAKANA
              </div>
            )}
          </div>

          {/* All Kana Rows */}
          {KANA_TABLE_ROWS.map((row, rowIdx) => {
            const hasHiragana = row.hiragana.some(Boolean);
            if (mobileView === 'hiragana' && !hasHiragana) return null;

            return (
              <div
                key={rowIdx}
                className={`grid ${
                  mobileView === 'both' ? 'grid-cols-2' : 'grid-cols-1 sm:grid-cols-2'
                } rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)]/90 overflow-hidden`}
              >
                {/* Hiragana half (5 cols) */}
                {(mobileView === 'both' || mobileView === 'hiragana') && (
                  <div
                    className={`grid grid-cols-5 px-1 sm:px-2 py-1 ${
                      mobileView === 'both' ? 'border-r border-[var(--border-subtle)]' : 'sm:border-r sm:border-[var(--border-subtle)]'
                    }`}
                  >
                    {row.hiragana.map((ch, cIdx) => (
                      <KanaCell
                        key={`h-${rowIdx}-${cIdx}`}
                        charId={ch}
                        status={ch ? getMasteryStatus(progress.kanaStats[ch]) : 'unseen'}
                        onSelect={openKanaModal}
                      />
                    ))}
                  </div>
                )}

                {/* Katakana half (5 cols) */}
                {(mobileView === 'both' || mobileView === 'katakana') && (
                  <div className="grid grid-cols-5 px-1 sm:px-2 py-1">
                    {row.katakana.map((ch, cIdx) => (
                      <KanaCell
                        key={`k-${rowIdx}-${cIdx}`}
                        charId={ch}
                        stacked={row.stackedKatakana}
                        status={ch ? getMasteryStatus(progress.kanaStats[ch]) : 'unseen'}
                        onSelect={openKanaModal}
                      />
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Subtle Mastery Legend */}
        <div className="no-print mt-4 flex flex-wrap items-center gap-4 text-xs text-[var(--text-muted)]">
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-emerald-400" /> Dikuasai
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-sky-400" /> Dipelajari
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-amber-400" /> Memudar
          </span>
          <span className="ml-auto text-[11px]">231 karakter lengkap · Klik huruf untuk animasi tulis</span>
        </div>
      </div>

      {/* Special Characters Card matching kana.pro bottom card */}
      <div className="kana-table-card rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-4 sm:p-6">
        <h2 className="text-lg font-bold text-[var(--text-primary)] mb-4">Karakter khusus</h2>
        <div className="space-y-3">
          {SPECIAL_KANA_INFO.map((sp) => (
            <button
              key={sp.kana}
              type="button"
              onClick={() => openKanaModal(sp.kana)}
              className="w-full flex items-center gap-4 p-2.5 rounded-xl hover:bg-[var(--bg-hover)]/60 text-left transition cursor-pointer"
            >
              <div className="w-11 h-11 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-elevated)] flex items-center justify-center font-jp text-2xl font-bold text-[var(--text-primary)] shrink-0">
                {sp.kana}
              </div>
              <p className="text-sm text-[var(--text-secondary)] leading-relaxed">{sp.description}</p>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
