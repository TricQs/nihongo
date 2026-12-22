import React, { memo, useState } from 'react';
import { Printer, Volume2, VolumeX } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { KANA_BY_ID, KANA_TABLE_ROWS, KanaTableRow, SPECIAL_KANA_INFO } from '../data/kanaData';
import { MasteryStatus } from '../types';
import { getMasteryStatus } from '../utils/storage';

interface KanaTileProps {
  charId: string | null;
  stacked?: boolean;
  status: MasteryStatus;
  onSelect: (kana: string) => void;
}

const KanaTile = memo<KanaTileProps>(({ charId, stacked, status, onSelect }) => {
  if (!charId) {
    return <div className="h-[60px] sm:h-[66px]" aria-hidden="true" />;
  }
  const item = KANA_BY_ID[charId];
  if (!item) return <div className="h-[60px] sm:h-[66px]" />;

  const barColor =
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
      className="group relative flex flex-col items-center justify-center rounded-xl border border-transparent hover:border-[var(--accent)]/45 hover:bg-[var(--accent-soft)]/55 min-h-[60px] sm:min-h-[66px] px-1 py-1.5 transition-all active:scale-95 cursor-pointer"
      title={`${item.kana} (${item.romaji}) — klik untuk animasi tulis & pelafalan`}
    >
      {stacked && chars.length === 2 ? (
        <span className="font-jp flex flex-col items-center leading-[1.04] text-[15px] sm:text-[17px] font-semibold text-[var(--text-primary)] group-hover:text-[var(--accent)] transition-colors">
          <span>{chars[0]}</span>
          <span className="text-[13px] sm:text-[15px]">{chars[1]}</span>
        </span>
      ) : (
        <span
          className={`font-jp font-semibold text-[var(--text-primary)] group-hover:text-[var(--accent)] transition-colors leading-tight ${
            chars.length > 1 ? 'text-[17px] sm:text-[19px]' : 'text-[21px] sm:text-[23px]'
          }`}
        >
          {item.kana}
        </span>
      )}
      <span className="text-[11px] font-medium text-[var(--text-muted)] group-hover:text-[var(--text-secondary)] mt-0.5 leading-none">
        {item.romaji}
      </span>

      {barColor && (
        <span
          className={`no-print absolute bottom-1 w-4 h-[3px] rounded-full ${barColor}`}
          aria-hidden="true"
        />
      )}
    </button>
  );
});

const BASIC_ROWS = KANA_TABLE_ROWS.slice(0, 10);
const DAKUTEN_ROWS = KANA_TABLE_ROWS.slice(10, 15);
const YOON_ROWS = KANA_TABLE_ROWS.slice(15, 26);
const EXTENDED_ROWS = KANA_TABLE_ROWS.slice(26);

const VOWEL_HEADERS = ['a', 'i', 'u', 'e', 'o'];
const YOON_HEADERS = ['ya', 'yu', 'yo', '', ''];

export const KanaTablePage: React.FC = () => {
  const { openKanaModal, settings, updateSettings, progress } = useApp();
  const [viewMode, setViewMode] = useState<'both' | 'hiragana' | 'katakana'>('both');

  const renderSectionMatrix = (
    id: string,
    title: string,
    badge: string,
    rows: KanaTableRow[],
    colHeaders?: string[],
    katakanaOnly = false
  ) => {
    if (katakanaOnly && viewMode === 'hiragana') return null;

    const showHira = !katakanaOnly && (viewMode === 'both' || viewMode === 'hiragana');
    const showKata = katakanaOnly || viewMode === 'both' || viewMode === 'katakana';
    const twoCols = showHira && showKata;

    return (
      <section
        id={id}
        className="kana-table-card surface-card rounded-3xl p-4 sm:p-6 space-y-3.5 scroll-mt-24"
      >
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <h2 className="text-base sm:text-lg font-bold text-[var(--text-primary)]">{title}</h2>
            <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-[var(--accent-soft)] text-[var(--accent)]">
              {badge}
            </span>
          </div>
        </div>

        {/* Script + Vowel Header Bar */}
        <div className={`grid gap-3 ${twoCols ? 'grid-cols-2' : 'grid-cols-1'}`}>
          {showHira && (
            <div className="space-y-1">
              <div className="text-center text-[11px] font-bold tracking-[0.16em] uppercase text-[var(--accent)]">
                Hiragana · ひらがな
              </div>
              {colHeaders && (
                <div className="grid grid-cols-5 text-center text-[11px] font-semibold text-[var(--text-muted)]">
                  {colHeaders.map((h, i) => (
                    <span key={i}>{h}</span>
                  ))}
                </div>
              )}
            </div>
          )}

          {showKata && (
            <div className="space-y-1">
              <div className="text-center text-[11px] font-bold tracking-[0.16em] uppercase text-[var(--accent)]">
                Katakana · カタカナ
              </div>
              {colHeaders && (
                <div className="grid grid-cols-5 text-center text-[11px] font-semibold text-[var(--text-muted)]">
                  {colHeaders.map((h, i) => (
                    <span key={i}>{h}</span>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Matrix Rows */}
        <div className="space-y-2">
          {rows.map((row, rIdx) => (
            <div key={rIdx} className={`grid gap-3 ${twoCols ? 'grid-cols-2' : 'grid-cols-1'}`}>
              {showHira && (
                <div className="grid grid-cols-5 gap-0.5 sm:gap-1 p-1 rounded-2xl bg-[var(--bg-elevated)]/55 border border-[var(--border-subtle)]">
                  {row.hiragana.map((ch, cIdx) => (
                    <KanaTile
                      key={`h-${rIdx}-${cIdx}`}
                      charId={ch}
                      status={ch ? getMasteryStatus(progress.kanaStats[ch]) : 'unseen'}
                      onSelect={openKanaModal}
                    />
                  ))}
                </div>
              )}

              {showKata && (
                <div className="grid grid-cols-5 gap-0.5 sm:gap-1 p-1 rounded-2xl bg-[var(--bg-elevated)]/55 border border-[var(--border-subtle)]">
                  {row.katakana.map((ch, cIdx) => (
                    <KanaTile
                      key={`k-${rIdx}-${cIdx}`}
                      charId={ch}
                      stacked={row.stackedKatakana}
                      status={ch ? getMasteryStatus(progress.kanaStats[ch]) : 'unseen'}
                      onSelect={openKanaModal}
                    />
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      </section>
    );
  };

  return (
    <div className="print-full max-w-5xl mx-auto space-y-6">
      {/* Clean Minimalist Header */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-widest text-[var(--accent)]">
            Referensi 231 Karakter
          </span>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[var(--text-primary)] mt-1">
            Tabel Hiragana &amp; Katakana
          </h1>
          <p className="text-sm text-[var(--text-secondary)] mt-1">
            Ketuk karakter mana saja untuk melihat animasi goresan asli, berlatih tulis, dan mendengar pelafalannya.
          </p>
        </div>

        {/* Controls Cluster */}
        <div className="no-print flex flex-wrap items-center gap-2">
          {/* Script Mode Switch (Works on Desktop + Mobile) */}
          <div className="inline-flex p-1 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-card)]">
            {([
              ['both', 'Berdampingan'],
              ['hiragana', 'Hiragana'],
              ['katakana', 'Katakana'],
            ] as const).map(([mode, label]) => (
              <button
                key={mode}
                type="button"
                onClick={() => setViewMode(mode)}
                className={`px-3 py-1.5 rounded-full text-xs font-semibold transition cursor-pointer ${
                  viewMode === mode
                    ? 'bg-[var(--accent)] text-white'
                    : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => updateSettings({ soundEnabled: !settings.soundEnabled })}
            aria-pressed={!settings.soundEnabled}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-semibold border transition cursor-pointer ${
              settings.soundEnabled
                ? 'border-[var(--border-subtle)] bg-[var(--bg-card)] text-[var(--text-primary)] hover:border-[var(--accent)]/50'
                : 'border-rose-500/40 bg-rose-500/15 text-rose-400'
            }`}
          >
            {settings.soundEnabled ? (
              <>
                <Volume2 className="w-3.5 h-3.5 text-[var(--accent)]" />
                Suara Otomatis
              </>
            ) : (
              <>
                <VolumeX className="w-3.5 h-3.5" />
                Suara Nonaktif
              </>
            )}
          </button>

          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-semibold border border-[var(--border-subtle)] bg-[var(--bg-card)] text-[var(--text-primary)] hover:border-[var(--accent)]/50 transition cursor-pointer"
          >
            <Printer className="w-3.5 h-3.5 text-[var(--accent)]" />
            Cetak / PDF
          </button>
        </div>
      </div>

      {/* Section Quick-Jump & Mastery Legend Strip */}
      <div className="no-print flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-1.5">
          {[
            ['#sec-dasar', 'Dasar (46)'],
            ['#sec-dakuten', 'Dakuten (25)'],
            ['#sec-yoon', 'Yōon (33)'],
            ['#sec-ekstensi', 'Serapan Asing (23)'],
            ['#sec-khusus', 'Khusus'],
          ].map(([href, label]) => (
            <a
              key={href}
              href={href}
              onClick={(e) => {
                e.preventDefault();
                document.querySelector(href)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
              }}
              className="px-3 py-1 rounded-full text-xs font-medium border border-[var(--border-subtle)] bg-[var(--bg-card)] text-[var(--text-secondary)] hover:text-[var(--accent)] hover:border-[var(--accent)]/40 transition"
            >
              {label}
            </a>
          ))}
        </div>

        <div className="flex items-center gap-3.5 text-[11px] text-[var(--text-muted)]">
          <span className="inline-flex items-center gap-1.5">
            <span className="w-3 h-[3px] rounded-full bg-emerald-400" /> Dikuasai
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-3 h-[3px] rounded-full bg-sky-400" /> Dipelajari
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-3 h-[3px] rounded-full bg-amber-400" /> Memudar
          </span>
        </div>
      </div>

      {/* 4 Clean Section Matrices */}
      {renderSectionMatrix('sec-dasar', 'Huruf Dasar (Gojūon)', '46 karakter / aksara', BASIC_ROWS, VOWEL_HEADERS)}
      {renderSectionMatrix('sec-dakuten', 'Dakuten & Handakuten', '25 bunyi bersuara', DAKUTEN_ROWS, VOWEL_HEADERS)}
      {renderSectionMatrix('sec-yoon', 'Kombinasi Bunyi (Yōon)', '33 bunyi gabungan', YOON_ROWS, YOON_HEADERS)}
      {renderSectionMatrix('sec-ekstensi', 'Katakana Serapan Asing', '23 kombinasi modern', EXTENDED_ROWS, undefined, true)}

      {/* Special Characters 3-Card Bento Grid */}
      <section id="sec-khusus" className="kana-table-card surface-card rounded-3xl p-4 sm:p-6 space-y-4 scroll-mt-24">
        <div className="flex items-center gap-2.5">
          <h2 className="text-base sm:text-lg font-bold text-[var(--text-primary)]">Aturan Karakter Khusus</h2>
          <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-[var(--bg-elevated)] text-[var(--text-secondary)]">
            Vokal Panjang &amp; Konsonan Ganda
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {SPECIAL_KANA_INFO.map((sp) => (
            <button
              key={sp.kana}
              type="button"
              onClick={() => openKanaModal(sp.kana)}
              className="flex flex-col gap-2.5 p-4 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)]/50 hover:border-[var(--accent)]/50 hover:bg-[var(--accent-soft)]/35 text-left transition cursor-pointer"
            >
              <div className="flex items-center gap-3">
                <span className="w-11 h-11 rounded-xl bg-[var(--bg-card)] border border-[var(--border-strong)] flex items-center justify-center font-jp text-2xl font-bold text-[var(--accent)]">
                  {sp.kana}
                </span>
                <span className="text-xs font-bold uppercase tracking-wider text-[var(--text-secondary)]">
                  {sp.romaji}
                </span>
              </div>
              <p className="text-xs text-[var(--text-secondary)] leading-relaxed">{sp.description}</p>
            </button>
          ))}
        </div>
      </section>
    </div>
  );
};
