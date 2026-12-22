import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  ArrowLeftRight,
  Check,
  Clock,
  Copy,
  Loader2,
  Trash2,
  Volume2,
  X,
} from 'lucide-react';
import { TerjemahanIcon } from '../components/icons/NihongoIcons';
import { useApp } from '../context/AppContext';
import { speakJapanese } from '../utils/audio';
import { convertRomajiToKana } from '../utils/romajiToKana';
import { TranslateDirection, translateText, TranslationResult } from '../utils/translate';

interface TranslateHistoryItem {
  id: string;
  direction: TranslateDirection;
  source: string;
  translated: string;
  romaji: string;
  hiraganaReading: string;
  createdAt: number;
}

const HISTORY_KEY = 'nihongo_desu_translate_history_v1';

const QUICK_PHRASES: { dir: TranslateDirection; text: string; tag: string }[] = [
  { dir: 'id-ja', text: 'Selamat pagi, saya sedang belajar bahasa Jepang dari nol setiap hari.', tag: 'Belajar' },
  { dir: 'id-ja', text: 'Permisi, tolong ucapkan sekali lagi sedikit lebih pelan.', tag: 'Kelas' },
  { dir: 'id-ja', text: 'Saya berasal dari Indonesia dan ingin bekerja di Jepang.', tag: 'Wawancara' },
  { dir: 'id-ja', text: 'Maaf, di mana letak stasiun terdekat dari sini?', tag: 'Harian' },
  { dir: 'ja-id', text: 'おはようございます。きょうもよろしくおねがいします。', tag: 'JP → ID' },
  { dir: 'ja-id', text: 'すみません、これはいくらですか。', tag: 'JP → ID' },
];

function loadHistory(): TranslateHistoryItem[] {
  try {
    const raw = localStorage.getItem(HISTORY_KEY);
    if (!raw) return [];
    return JSON.parse(raw) as TranslateHistoryItem[];
  } catch {
    return [];
  }
}

export const TranslatePage: React.FC = () => {
  const { settings } = useApp();
  const [direction, setDirection] = useState<TranslateDirection>('id-ja');
  const [sourceText, setSourceText] = useState('');
  const [imeMode, setImeMode] = useState<'off' | 'hiragana' | 'katakana'>('off');
  const [result, setResult] = useState<TranslationResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [history, setHistory] = useState<TranslateHistoryItem[]>(() => loadHistory());

  const abortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(HISTORY_KEY, JSON.stringify(history));
    } catch {
      // ignore quota
    }
  }, [history]);

  const runTranslate = useCallback(
    async (text: string, dir: TranslateDirection, saveToHistory = false) => {
      const clean = text.trim();
      if (!clean) {
        setResult(null);
        setErrorMsg(null);
        setLoading(false);
        return;
      }

      abortRef.current?.abort();
      const controller = new AbortController();
      abortRef.current = controller;

      setLoading(true);
      setErrorMsg(null);

      try {
        const res = await translateText(clean, dir, controller.signal);
        setResult(res);
        setLoading(false);

        if (saveToHistory && res.translatedText) {
          setHistory((prev) => {
            const filtered = prev.filter((item) => !(item.source === clean && item.direction === dir));
            return [
              {
                id: `tr-${Date.now()}`,
                direction: dir,
                source: clean,
                translated: res.translatedText,
                romaji: res.romaji,
                hiraganaReading: res.hiraganaReading,
                createdAt: Date.now(),
              },
              ...filtered,
            ].slice(0, 25);
          });
        }
      } catch (err) {
        if ((err as Error)?.name === 'AbortError') return;
        setLoading(false);
        setErrorMsg((err as Error)?.message || 'Gagal menerjemahkan. Coba lagi.');
      }
    },
    []
  );

  // Live auto-translate with 450ms debounce (like Google Translate)
  useEffect(() => {
    if (!sourceText.trim()) {
      setResult(null);
      setErrorMsg(null);
      setLoading(false);
      return;
    }
    const timer = window.setTimeout(() => {
      void runTranslate(sourceText, direction, false);
    }, 450);
    return () => window.clearTimeout(timer);
  }, [sourceText, direction, runTranslate]);

  const handleSwap = () => {
    const nextDir: TranslateDirection = direction === 'id-ja' ? 'ja-id' : 'id-ja';
    const nextSource = result?.translatedText ?? '';
    setDirection(nextDir);
    setImeMode('off');
    if (nextSource) {
      setSourceText(nextSource);
    } else {
      setResult(null);
    }
  };

  const handleSourceChange = (val: string) => {
    if (direction === 'ja-id' && imeMode !== 'off') {
      setSourceText(convertRomajiToKana(val, imeMode));
    } else {
      setSourceText(val);
    }
  };

  const handleCopy = async () => {
    if (!result?.translatedText) return;
    try {
      await navigator.clipboard.writeText(result.translatedText);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // ignore clipboard errors
    }
  };

  const speakJp = (text: string, gender: 'female' | 'male', rate = settings.voiceRate) => {
    speakJapanese(text, {
      gender,
      preferredVoiceName: gender === 'male' ? settings.maleVoiceName : settings.femaleVoiceName,
      rate,
      force: true,
    });
  };

  const japaneseOutput = direction === 'id-ja' ? result?.translatedText ?? '' : sourceText.trim();

  return (
    <div className="max-w-4xl mx-auto space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-[var(--text-primary)] flex items-center gap-2.5">
            <TerjemahanIcon size={22} className="text-[var(--accent)] shrink-0" />
            <span>Terjemahan Indonesia ⇄ Jepang</span>
          </h1>
          <p className="text-xs sm:text-sm text-[var(--text-secondary)] mt-1">
            Terjemahan langsung dua arah lengkap dengan tulisan Jepang, cara baca Hiragana, Romaji, dan audio aksen Jepang.
          </p>
        </div>
      </div>

      {/* Main Google-Translate-Style Dual Card */}
      <div className="nd-card rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] overflow-hidden">
        {/* Language Bar */}
        <div className="grid grid-cols-[1fr_auto_1fr] items-center px-3 sm:px-5 py-3 border-b border-[var(--border-subtle)] bg-[var(--bg-elevated)]/45">
          <div className="text-xs sm:text-sm font-bold text-[var(--text-primary)] truncate">
            {direction === 'id-ja' ? 'Bahasa Indonesia' : 'Bahasa Jepang (日本語)'}
          </div>

          <button
            type="button"
            onClick={handleSwap}
            title="Tukar bahasa"
            aria-label="Tukar bahasa"
            className="tactile-tile mx-2 w-9 h-9 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-card)] text-[var(--accent)] flex items-center justify-center hover:bg-[var(--bg-hover)] cursor-pointer"
          >
            <ArrowLeftRight className="w-4 h-4" />
          </button>

          <div className="text-xs sm:text-sm font-bold text-[var(--accent)] text-right truncate">
            {direction === 'id-ja' ? 'Bahasa Jepang (日本語)' : 'Bahasa Indonesia'}
          </div>
        </div>

        {/* Two Panes */}
        <div className="grid grid-cols-1 lg:grid-cols-2 divide-y lg:divide-y-0 lg:divide-x divide-[var(--border-subtle)]">
          {/* Source Pane */}
          <div className="p-4 sm:p-5 flex flex-col gap-3">
            {direction === 'ja-id' && (
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-[11px] text-[var(--text-muted)]">Mode ketik cepat:</span>
                <div className="inline-flex p-0.5 rounded-lg bg-[var(--bg-elevated)] border border-[var(--border-subtle)] text-[11px]">
                  {([
                    ['off', 'Asli / Paste'],
                    ['hiragana', 'あ Hiragana'],
                    ['katakana', 'ア Katakana'],
                  ] as const).map(([m, label]) => (
                    <button
                      key={m}
                      type="button"
                      onClick={() => setImeMode(m)}
                      className={`px-2.5 py-1 rounded-md font-semibold transition cursor-pointer ${
                        imeMode === m ? 'bg-[var(--accent)] text-white' : 'text-[var(--text-secondary)]'
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div className="relative">
              <textarea
                rows={5}
                maxLength={2000}
                lang={direction === 'ja-id' ? 'ja' : 'id'}
                value={sourceText}
                onChange={(e) => handleSourceChange(e.target.value)}
                placeholder={
                  direction === 'id-ja'
                    ? 'Ketik kalimat bahasa Indonesia di sini...'
                    : imeMode === 'off'
                    ? 'Tempel atau ketik teks Jepang (Kanji / Hiragana / Katakana)...'
                    : 'Ketik romaji biasa, otomatis jadi Kana...'
                }
                className={`w-full pr-8 bg-transparent text-base sm:text-lg text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none resize-none leading-relaxed [overflow-wrap:anywhere] ${
                  direction === 'ja-id' ? 'font-jp' : ''
                }`}
              />
              {sourceText && (
                <button
                  type="button"
                  onClick={() => {
                    setSourceText('');
                    setResult(null);
                    setErrorMsg(null);
                  }}
                  aria-label="Hapus teks"
                  className="absolute top-0 right-0 p-1.5 rounded-lg text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-hover)] cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            <div className="mt-auto pt-2 border-t border-[var(--border-subtle)] flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-1.5">
                {direction === 'ja-id' && sourceText.trim() && (
                  <button
                    type="button"
                    onClick={() => speakJp(sourceText, 'female')}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-[var(--bg-elevated)] text-[var(--accent)] hover:bg-[var(--bg-hover)] cursor-pointer"
                  >
                    <Volume2 className="w-3.5 h-3.5" /> Dengar
                  </button>
                )}
                <span className="text-[11px] tabular-nums text-[var(--text-muted)]">
                  {sourceText.length.toLocaleString('id-ID')} / 2.000
                </span>
              </div>

              <button
                type="button"
                disabled={!sourceText.trim() || loading}
                onClick={() => void runTranslate(sourceText, direction, true)}
                className="tactile-tile inline-flex items-center gap-1.5 px-4 py-1.5 rounded-xl text-xs font-bold text-white disabled:opacity-40 cursor-pointer"
                style={{ backgroundColor: 'var(--accent)' }}
              >
                {loading && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                Terjemahkan &amp; Simpan
              </button>
            </div>
          </div>

          {/* Target Result Pane */}
          <div className="p-4 sm:p-5 bg-[var(--bg-canvas)]/35 flex flex-col gap-3 min-h-[210px]">
            {loading && !result ? (
              <div className="flex-1 flex items-center justify-center gap-2 text-sm text-[var(--text-muted)]">
                <Loader2 className="w-4 h-4 animate-spin text-[var(--accent)]" />
                Menerjemahkan...
              </div>
            ) : errorMsg ? (
              <div className="p-3.5 rounded-xl bg-rose-500/15 border border-rose-500/35 text-xs text-rose-700 dark:text-rose-400">
                {errorMsg}
              </div>
            ) : result?.translatedText ? (
              <div className="space-y-3 animate-pop-in flex-1 flex flex-col min-w-0">
                <div
                  lang={direction === 'id-ja' ? 'ja' : 'id'}
                  className={`text-lg sm:text-xl font-bold text-[var(--text-primary)] leading-relaxed [overflow-wrap:anywhere] ${
                    direction === 'id-ja' ? 'font-jp' : ''
                  }`}
                >
                  {result.translatedText}
                </div>

                {/* Beginner-friendly Hiragana & Romaji Breakdown */}
                {(result.hiraganaReading || result.romaji) && (
                  <div className="space-y-1.5 p-3 rounded-xl bg-[var(--bg-card)] border border-[var(--border-subtle)] min-w-0">
                    {direction === 'id-ja' && result.hiraganaReading && (
                      <div>
                        <div className="text-[10px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
                          Bacaan Hiragana
                        </div>
                        <div lang="ja" className="font-jp text-sm font-semibold text-[var(--text-primary)] mt-0.5 [overflow-wrap:anywhere]">
                          {result.hiraganaReading}
                        </div>
                      </div>
                    )}
                    {result.romaji && (
                      <div className={result.hiraganaReading ? 'pt-1.5 border-t border-[var(--border-subtle)]' : ''}>
                        <div className="text-[10px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
                          Romaji
                        </div>
                        <div className="text-xs sm:text-sm font-medium text-[var(--accent)] mt-0.5 [overflow-wrap:anywhere]">
                          {result.romaji}
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {/* Result Action Row (Dual-voice Female & Male + Slow + Copy) */}
                <div className="mt-auto pt-2 border-t border-[var(--border-subtle)] flex flex-wrap items-center gap-1.5">
                  {japaneseOutput && (
                    <>
                      <button
                        type="button"
                        onClick={() => speakJp(japaneseOutput, 'female')}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-[var(--accent-soft)] border border-[var(--accent-border)] text-[var(--accent)] hover:brightness-110 active:scale-95 transition cursor-pointer"
                      >
                        <Volume2 className="w-3.5 h-3.5" /> Wanita
                      </button>
                      <button
                        type="button"
                        onClick={() => speakJp(japaneseOutput, 'male')}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-[var(--bg-elevated)] border border-[var(--border-strong)] text-[var(--text-primary)] hover:bg-[var(--bg-hover)] active:scale-95 transition cursor-pointer"
                      >
                        <Volume2 className="w-3.5 h-3.5 text-sky-600 dark:text-sky-400" /> Pria
                      </button>
                      <button
                        type="button"
                        onClick={() => speakJp(japaneseOutput, settings.voiceGender, 0.7)}
                        className="px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-[var(--bg-elevated)] border border-[var(--border-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
                      >
                        0.7× Pelan
                      </button>
                    </>
                  )}

                  <button
                    type="button"
                    onClick={() => void handleCopy()}
                    className="ml-auto inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-[var(--bg-elevated)] border border-[var(--border-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
                  >
                    {copied ? <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                    {copied ? 'Disalin' : 'Salin'}
                  </button>
                </div>
              </div>
            ) : (
              <div className="flex-1 flex items-center justify-center text-sm text-[var(--text-muted)] text-center px-4">
                Hasil terjemahan, bacaan Hiragana, Romaji, dan audio Jepang akan muncul otomatis di sini.
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Quick Daily Phrases */}
      <div className="nd-card rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-4 sm:p-5 space-y-3">
        <div className="text-xs font-bold uppercase tracking-wider text-[var(--text-muted)]">
          Coba Frasa Cepat Sehari-hari
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          {QUICK_PHRASES.map((qp, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => {
                setDirection(qp.dir);
                setImeMode('off');
                setSourceText(qp.text);
              }}
              className="tactile-tile p-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)]/50 hover:border-[var(--accent)]/50 text-left cursor-pointer"
            >
              <span className="text-[10px] font-bold uppercase px-1.5 py-0.5 rounded bg-[var(--accent-soft)] text-[var(--accent)]">
                {qp.tag}
              </span>
              <p className={`text-xs sm:text-sm text-[var(--text-primary)] mt-1.5 leading-snug ${qp.dir === 'ja-id' ? 'font-jp' : ''}`}>
                {qp.text}
              </p>
            </button>
          ))}
        </div>
      </div>

      {/* Translation History */}
      {history.length > 0 && (
        <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-4 sm:p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-[var(--text-primary)] inline-flex items-center gap-2">
              <Clock className="w-4 h-4 text-[var(--accent)]" />
              Riwayat Terjemahan ({history.length})
            </h2>
            <button
              type="button"
              onClick={() => setHistory([])}
              className="text-xs text-[var(--text-muted)] hover:text-rose-600 dark:hover:text-rose-400 whitespace-nowrap shrink-0 cursor-pointer"
            >
              Hapus semua
            </button>
          </div>

          <div className="space-y-2">
            {history.map((item) => {
              const jpText = item.direction === 'id-ja' ? item.translated : item.source;
              return (
                <div
                  key={item.id}
                  className="flex items-start justify-between gap-3 p-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)]/45"
                >
                  <button
                    type="button"
                    onClick={() => {
                      setDirection(item.direction);
                      setSourceText(item.source);
                    }}
                    className="flex-1 text-left min-w-0 cursor-pointer"
                  >
                    <div className="text-xs text-[var(--text-muted)] truncate" title={item.source}>
                      {item.source}
                    </div>
                    <div
                      lang={item.direction === 'id-ja' ? 'ja' : 'id'}
                      className={`text-sm font-bold text-[var(--text-primary)] mt-0.5 line-clamp-2 [overflow-wrap:anywhere] ${
                        item.direction === 'id-ja' ? 'font-jp' : ''
                      }`}
                    >
                      {item.translated}
                    </div>
                    {item.romaji && (
                      <div className="text-xs text-[var(--accent)] mt-0.5 line-clamp-2 [overflow-wrap:anywhere]">
                        {item.romaji}
                      </div>
                    )}
                  </button>

                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => speakJp(jpText, 'female')}
                      className="p-1.5 rounded-lg text-[var(--accent)] hover:bg-[var(--bg-hover)] cursor-pointer"
                      title="Putar audio Jepang"
                    >
                      <Volume2 className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setHistory((prev) => prev.filter((h) => h.id !== item.id))}
                      className="p-1.5 rounded-lg text-[var(--text-muted)] hover:text-rose-600 dark:hover:text-rose-400 hover:bg-[var(--bg-hover)] cursor-pointer"
                      title="Hapus"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
