import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowRight, Search, Volume2, X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { CONJUGATION_RULES } from '../data/conjugationData';
import { ALL_VOCAB_ITEMS, GRAMMAR_CHAPTERS } from '../data/curriculumData';
import { ALL_KANA_ITEMS } from '../data/kanaData';
import { KANJI_N5_LIST } from '../data/kanjiData';
import { AppRoute } from '../types';
import { speakJapanese } from '../utils/audio';

interface SearchResult {
  id: string;
  group: 'Kana' | 'Kanji' | 'Kosakata' | 'Pola Kalimat' | 'Konjugasi';
  primary: string;
  secondary: string;
  jpAudio?: string;
  action: () => void;
}

interface GlobalSearchModalProps {
  open: boolean;
  onClose: () => void;
}

export const GlobalSearchModal: React.FC<GlobalSearchModalProps> = ({ open, onClose }) => {
  const { navigate, openKanaModal, settings } = useApp();
  const [query, setQuery] = useState('');
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (!open) return;
    setQuery('');
    const t = window.setTimeout(() => inputRef.current?.focus(), 30);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      window.clearTimeout(t);
      window.removeEventListener('keydown', onKey);
    };
  }, [onClose, open]);

  const results = useMemo<SearchResult[]>(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    const list: SearchResult[] = [];

    const go = (route: AppRoute) => () => {
      onClose();
      navigate(route);
    };

    // 1. Kana (max 6)
    let kanaCount = 0;
    for (const k of ALL_KANA_ITEMS) {
      if (kanaCount >= 6) break;
      if (k.kana.includes(q) || k.romaji.toLowerCase().includes(q)) {
        kanaCount++;
        list.push({
          id: `kana-${k.id}`,
          group: 'Kana',
          primary: `${k.kana} (${k.romaji})`,
          secondary: k.script === 'hiragana' ? 'Hiragana · Lihat animasi goresan' : 'Katakana · Lihat animasi goresan',
          jpAudio: k.kana,
          action: () => {
            onClose();
            openKanaModal(k.id);
          },
        });
      }
    }

    // 2. Kanji (max 6)
    let kanjiCount = 0;
    for (const kj of KANJI_N5_LIST) {
      if (kanjiCount >= 6) break;
      if (
        kj.kanji.includes(q) ||
        kj.meaning.toLowerCase().includes(q) ||
        kj.kunyomi.toLowerCase().includes(q) ||
        kj.onyomi.toLowerCase().includes(q)
      ) {
        kanjiCount++;
        list.push({
          id: `kanji-${kj.kanji}`,
          group: 'Kanji',
          primary: `${kj.kanji} — ${kj.meaning}`,
          secondary: `Kun: ${kj.kunyomi} · On: ${kj.onyomi}`,
          jpAudio: kj.examples[0]?.word,
          action: go('kanji'),
        });
      }
    }

    // 3. Vocab (max 8)
    let vocabCount = 0;
    for (const v of ALL_VOCAB_ITEMS) {
      if (vocabCount >= 8) break;
      if (
        v.kana.includes(q) ||
        v.romaji.toLowerCase().includes(q) ||
        v.meaning.toLowerCase().includes(q)
      ) {
        vocabCount++;
        list.push({
          id: `vocab-${v.id}`,
          group: 'Kosakata',
          primary: `${v.kana} (${v.romaji})`,
          secondary: `${v.meaning} · ${v.pos}`,
          jpAudio: v.kana,
          action: go('vocab'),
        });
      }
    }

    // 4. Grammar Patterns (max 5)
    let gramCount = 0;
    for (const ch of GRAMMAR_CHAPTERS) {
      for (const p of ch.patterns) {
        if (gramCount >= 5) break;
        if (
          p.title.toLowerCase().includes(q) ||
          p.formula.toLowerCase().includes(q) ||
          p.explanation.toLowerCase().includes(q)
        ) {
          gramCount++;
          list.push({
            id: `gram-${p.id}`,
            group: 'Pola Kalimat',
            primary: p.formula,
            secondary: `Bab ${ch.chapterNum} · ${p.title}`,
            action: go('grammar'),
          });
        }
      }
    }

    // 5. Conjugation Rules (max 4)
    for (const r of CONJUGATION_RULES) {
      if (
        r.title.toLowerCase().includes(q) ||
        r.summary.toLowerCase().includes(q) ||
        r.steps.some((s) => s.exampleJp.includes(q) || s.exampleRomaji.toLowerCase().includes(q))
      ) {
        list.push({
          id: `conj-${r.id}`,
          group: 'Konjugasi',
          primary: r.title,
          secondary: r.badge,
          action: go('conjugation'),
        });
      }
    }

    return list.slice(0, 20);
  }, [navigate, onClose, openKanaModal, query]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center p-3 sm:p-6 pt-[10vh] bg-black/70"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Pencarian cepat global"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-xl max-h-[78dvh] flex flex-col rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-card)] shadow-2xl overflow-hidden animate-pop-in"
      >
        {/* Search Input Row */}
        <div className="flex items-center gap-2.5 px-4 py-3 border-b border-[var(--border-subtle)]">
          <Search className="w-4 h-4 text-[var(--accent)] shrink-0" />
          <input
            ref={inputRef}
            type="text"
            maxLength={80}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Cari Kana, Kanji, kosakata, pola kalimat, atau konjugasi..."
            className="flex-1 min-w-0 bg-transparent text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              aria-label="Hapus pencarian"
              className="p-1 rounded-lg text-[var(--text-muted)] hover:text-[var(--text-primary)] cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          )}
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup pencarian"
            className="px-2 py-0.5 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[10px] font-semibold text-[var(--text-muted)] cursor-pointer"
          >
            ESC
          </button>
        </div>

        {/* Results */}
        <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain p-3 space-y-1.5">
          {!query.trim() ? (
            <div className="py-8 px-4 text-center space-y-2 text-xs text-[var(--text-muted)]">
              <p>Ketik kata Indonesia, romaji, Hiragana, Katakana, atau Kanji.</p>
              <div className="flex flex-wrap justify-center gap-1.5 pt-1">
                {['あ', '日', 'makan', 'partikel', 'bentuk て', 'koohii'].map((sample) => (
                  <button
                    key={sample}
                    type="button"
                    onClick={() => setQuery(sample)}
                    className="px-2.5 py-1 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[var(--text-secondary)] hover:border-[var(--accent)] hover:text-[var(--text-primary)] transition-colors cursor-pointer"
                  >
                    {sample}
                  </button>
                ))}
              </div>
            </div>
          ) : results.length === 0 ? (
            <div className="py-8 text-center text-xs text-[var(--text-muted)]">
              Tidak ditemukan hasil untuk “{query}”.
            </div>
          ) : (
            results.map((item) => (
              <div
                key={item.id}
                className="flex items-center justify-between gap-2 p-2.5 rounded-xl border border-transparent hover:border-[var(--border-subtle)] hover:bg-[var(--bg-elevated)]/70 transition-colors"
              >
                <button
                  type="button"
                  onClick={item.action}
                  className="flex-1 min-w-0 text-left flex items-center gap-2.5 cursor-pointer"
                >
                  <span className="text-[10px] font-semibold px-2 py-0.5 rounded-md bg-[var(--accent-soft)] text-[var(--accent)] whitespace-nowrap shrink-0">
                    {item.group}
                  </span>
                  <div className="min-w-0">
                    <div className="font-jp text-sm font-bold text-[var(--text-primary)] truncate">
                      {item.primary}
                    </div>
                    <div className="text-xs text-[var(--text-muted)] truncate">{item.secondary}</div>
                  </div>
                </button>

                <div className="flex items-center gap-1 shrink-0">
                  {item.jpAudio && (
                    <button
                      type="button"
                      onClick={() =>
                        speakJapanese(item.jpAudio!, {
                          gender: settings.voiceGender,
                          rate: settings.voiceRate,
                          force: true,
                        })
                      }
                      aria-label="Putar audio"
                      className="p-1.5 rounded-lg text-[var(--accent)] hover:bg-[var(--bg-hover)] cursor-pointer"
                    >
                      <Volume2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={item.action}
                    aria-label="Buka materi"
                    className="p-1.5 rounded-lg text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-hover)] cursor-pointer"
                  >
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};
