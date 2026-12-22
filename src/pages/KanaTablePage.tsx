import React, { memo, useState } from 'react';
import { Printer, Volume2, VolumeX } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { KANA_BY_ID, KANA_TABLE_ROWS, SPECIAL_KANA_INFO } from '../data/kanaData';
import { MasteryStatus } from '../types';
import { getMasteryStatus } from '../utils/storage';

interface KanaBoxProps {
  charId: string | null;
  stacked?: boolean;
  status: MasteryStatus;
  onSelect: (kana: string) => void;
}

const KanaBox = memo<KanaBoxProps>(({ charId, stacked, status, onSelect }) => {
  if (!charId) {
    return <div className="min-h-[58px] sm:min-h-[64px]" aria-hidden="true" />;
  }
  const item = KANA_BY_ID[charId];
  if (!item) return <div className="min-h-[58px] sm:min-h-[64px]" />;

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
      title={`${item.kana} (${item.romaji}) — klik untuk animasi tulis & suara`}
      className="tactile-tile group relative flex flex-col items-center justify-center rounded-xl border border-[var(--accent-border)]/45 hover:border-[var(--accent)] bg-[var(--bg-card)] hover:bg-[var(--accent-soft)]/45 min-h-[58px] sm:min-h-[64px] px-1 py-1.5 cursor-pointer"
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
            chars.length > 1 ? 'text-[17px] sm:text-[20px]' : 'text-[21px] sm:text-[23px]'
          }`}
        >
          {item.kana}
        </span>
      )}

      <span className="text-[11px] sm:text-xs font-medium text-[var(--text-muted)] group-hover:text-[var(--text-secondary)] mt-0.5 leading-none">
        {item.romaji}
      </span>
    </button>
  );
});

const VOWELS = ['a', 'i', 'u', 'e', 'o'];

export const KanaTablePage: React.FC = () => {
  const { openKanaModal, settings, updateSettings, progress } = useApp();
  const [scriptView, setScriptView] = useState<'both' | 'hiragana' | 'katakana'>('both');

  const showHira = scriptView === 'both' || scriptView === 'hiragana';
  const showKata = scriptView === 'both' || scriptView === 'katakana';
  const twoCols = showHira && showKata;

  return (
    <div className="print-full max-w-5xl mx-auto space-y-5 pb-12">
      <div className="kana-table-card rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-4 sm:p-6">
        {/* Header & Actions */}
        <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4 mb-5">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-[var(--text-primary)]">Tabel kana</h1>
            <p className="text-sm text-[var(--text-secondary)] mt-1">
              Huruf disusun sejajar berdasarkan kolom vokal (a · i · u · e · o). Tekan karakter untuk melihat animasi goresan dan mendengar pelafalannya.
            </p>
          </div>

          <div className="no-print flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => updateSettings({ soundEnabled: !settings.soundEnabled })}
              aria-pressed={!settings.soundEnabled}
              className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold border transition active:scale-95 cursor-pointer ${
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
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold border border-[var(--border-strong)] bg-[var(--bg-elevated)] text-[var(--text-primary)] hover:bg-[var(--bg-hover)] active:scale-95 transition cursor-pointer"
            >
              <Printer className="w-4 h-4 text-[var(--accent)]" />
              Cetak / PDF
            </button>
          </div>
        </div>

        {/* Script View Switcher */}
        <div className="no-print flex items-center justify-between gap-3 mb-4">
          <div className="inline-flex p-1 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-subtle)]">
            {([
              ['both', 'Berdampingan'],
              ['hiragana', 'Hiragana'],
              ['katakana', 'Katakana'],
            ] as const).map(([mode, label]) => (
              <button
                key={mode}
                type="button"
                onClick={() => setScriptView(mode)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer ${
                  scriptView === mode
                    ? 'bg-[var(--accent)] text-white'
                    : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          <div className="hidden sm:flex items-center gap-3.5 text-xs text-[var(--text-muted)]">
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

        {/* Side-by-Side Vowel-Aligned Table */}
        <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)]/60 p-2.5 sm:p-4 space-y-2.5">
          {/* Script + Vowel Column Headers */}
          <div className={`grid gap-3 sm:gap-5 pb-2 border-b border-[var(--border-subtle)] ${twoCols ? 'grid-cols-2' : 'grid-cols-1'}`}>
            {showHira && (
              <div className="space-y-1.5">
                <div className="text-center text-[11px] font-bold tracking-[0.16em] uppercase text-[var(--accent)]">
                  HIRAGANA
                </div>
                <div className="grid grid-cols-5 gap-1.5 sm:gap-2 text-center text-[11px] font-bold text-[var(--text-muted)]">
                  {VOWELS.map((v) => (
                    <span key={v}>{v}</span>
                  ))}
                </div>
              </div>
            )}

            {showKata && (
              <div className="space-y-1.5">
                <div className="text-center text-[11px] font-bold tracking-[0.16em] uppercase text-[var(--accent)]">
                  KATAKANA
                </div>
                <div className="grid grid-cols-5 gap-1.5 sm:gap-2 text-center text-[11px] font-bold text-[var(--text-muted)]">
                  {VOWELS.map((v) => (
                    <span key={v}>{v}</span>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Table Rows with Section Dividers */}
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

            const colClass = row.cols === 3 ? 'grid-cols-3 gap-2 sm:gap-3' : 'grid-cols-5 gap-1.5 sm:gap-2';

            return (
              <React.Fragment key={rowIdx}>
                {sectionLabel && (
                  <div className="pt-4 pb-1 flex items-center gap-3">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
                      {sectionLabel}
                    </span>
                    <span className="h-px flex-1 bg-[var(--border-subtle)]" />
                  </div>
                )}

                <div className={`grid gap-3 sm:gap-5 ${twoCols ? 'grid-cols-2' : 'grid-cols-1'}`}>
                  {showHira && (
                    <div className={`grid ${colClass}`}>
                      {row.hiragana.map((ch, cIdx) => (
                        <KanaBox
                          key={`h-${rowIdx}-${cIdx}`}
                          charId={ch}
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
      <div className="kana-table-card rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-4 sm:p-6">
        <h2 className="text-lg font-bold text-[var(--text-primary)] mb-4">Karakter khusus</h2>
        <div className="space-y-2.5">
          {SPECIAL_KANA_INFO.map((sp) => (
            <button
              key={sp.kana}
              type="button"
              onClick={() => openKanaModal(sp.kana)}
              className="tactile-tile w-full flex items-center gap-4 p-3 rounded-xl border border-transparent hover:border-[var(--border-strong)] hover:bg-[var(--bg-elevated)]/65 text-left cursor-pointer"
            >
              <div className="w-11 h-11 rounded-xl border border-[var(--accent-border)] bg-[var(--bg-elevated)] flex items-center justify-center font-jp text-2xl font-bold text-[var(--accent)] shrink-0">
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
