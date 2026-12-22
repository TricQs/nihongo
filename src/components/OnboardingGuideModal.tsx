import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Compass,
  Pause,
  Play,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { getKanaRenderStrokes } from '../utils/strokeMath';

interface OnboardingSlide {
  id: string;
  tag: string;
  title: string;
  body: string;
  highlights: { label: string; value: string }[];
}

const SLIDES: OnboardingSlide[] = [
  {
    id: 'why-japanese',
    tag: '01 · Motivasi',
    title: 'Alasan Belajar Bahasa Jepang',
    body: 'Bahasa Jepang semakin populer di Indonesia karena berbagai alasan — mulai dari menyukai bahasa dan budayanya, pop culture seperti anime dan manga, sekadar menambah soft skill baru, melanjutkan sekolah atau studi, hingga ingin bekerja di Jepang bergaji yen.',
    highlights: [
      { label: 'Budaya & Pop Culture', value: 'Anime, manga, tradisi & kuliner' },
      { label: 'Studi & Karier', value: 'Soft skill, beasiswa & kerja bergaji yen' },
    ],
  },
  {
    id: 'four-scripts',
    tag: '02 · Sistem Tulisan',
    title: 'Keunikan & Empat Jenis Huruf Jepang',
    body: 'Keunikan bahasa Jepang yang paling mencolok terlihat dari sistem tulisannya yang memadukan empat jenis huruf sekaligus: Hiragana, Katakana, Kanji, dan Romaji. Masing-masing punya peran berbeda dalam satu kalimat — mari bahas satu per satu.',
    highlights: [
      { label: 'Hiragana & Katakana', value: 'Huruf bunyi (Kana) — fondasi utama' },
      { label: 'Kanji & Romaji', value: 'Simbol makna & jembatan baca pemula' },
    ],
  },
  {
    id: 'hiragana',
    tag: '03 · Huruf 1 dari 4',
    title: 'Hiragana (ひらがな) — Fondasi Utama',
    body: 'Ciri khas Hiragana adalah garisnya yang bulat dan melengkung lembut. Dipakai untuk kosakata asli Jepang, partikel tata bahasa (は・を・に), dan akhiran kata kerja. Kuasai 46 huruf dasarnya terlebih dahulu sebelum melangkah ke materi lain.',
    highlights: [
      { label: 'Karakter Bentuk', value: 'Melengkung halus (あ い う え お)' },
      { label: 'Peran Utama', value: 'Kosakata asli Jepang & tata bahasa' },
    ],
  },
  {
    id: 'katakana',
    tag: '04 · Huruf 2 dari 4',
    title: 'Katakana (カタカナ) — Kata Serapan',
    body: 'Berbeda dari Hiragana, Katakana bergaris lurus, tegas, dan bersudut. Dipakai untuk kata serapan bahasa asing (seperti コーヒー kopi, カメラ kamera, アニメ anime), nama negara seperti インドネシア, hingga efek suara di komik.',
    highlights: [
      { label: 'Karakter Bentuk', value: 'Lurus & bersudut (ア イ ウ エ オ)' },
      { label: 'Peran Utama', value: 'Kata serapan asing & nama luar Jepang' },
    ],
  },
  {
    id: 'kanji-romaji',
    tag: '05 · Huruf 3 & 4',
    title: 'Kanji (漢字) & Romaji (ローマ字)',
    body: 'Kanji berasal dari bentuk benda nyata sehingga satu huruf langsung membawa makna (山 gunung, 日 matahari, 木 pohon, 川 sungai). Sementara Romaji adalah ejaan alfabet latin yang berguna sebagai jembatan sementara di awal — setelah lancar Kana, biasakan membaca tanpa Romaji.',
    highlights: [
      { label: 'Kanji (漢字)', value: '1 huruf = 1 makna, kalimat jadi ringkas' },
      { label: 'Romaji (A–Z)', value: 'Penuntun baca awal, lepas setelah hafal Kana' },
    ],
  },
  {
    id: 'roadmap',
    tag: '06 · Mulai dari Nol',
    title: 'Alur Belajar Santai tapi Konsisten',
    body: 'Tidak perlu bingung mulai dari mana. Buka Jalur Belajar, latih 5 huruf dulu lewat Mode Otomatis (SRS), hafalkan Kosakata per Bab, pahami Pola Kalimat N5, praktik Percakapan 2 suara & Nikki, lalu kenali 50 Kanji Dasar.',
    highlights: [
      { label: 'Ritme Ideal', value: '10–15 menit rutin setiap hari' },
      { label: 'Tonton Ulang', value: 'Tersedia kapan saja di menu Pengaturan' },
    ],
  },
];

function easeOutQuart(t: number): number {
  const c = Math.max(0, Math.min(1, t));
  return 1 - Math.pow(1 - c, 4);
}

/**
 * Authentic KanjiVG SVG Stroke-by-Stroke Calligraphic Renderer.
 * Runs at native display refresh rate (60–144Hz) via requestAnimationFrame
 * with zero layout thrashing and crisp vector fidelity on every DPI.
 */
interface StrokeFilmProps {
  char: string;
  playing: boolean;
  angular?: boolean;
  onLoopDone?: () => void;
  sizeClass?: string;
}

const StrokeFilm: React.FC<StrokeFilmProps> = ({
  char,
  playing,
  angular = false,
  onLoopDone,
  sizeClass = 'w-28 h-28 sm:w-32 sm:h-32',
}) => {
  const strokes = useMemo(() => getKanaRenderStrokes(char), [char]);
  const pathRefs = useRef<(SVGPathElement | null)[]>([]);
  const nibRef = useRef<SVGCircleElement | null>(null);
  const doneCallbackRef = useRef(onLoopDone);
  doneCallbackRef.current = onLoopDone;

  useEffect(() => {
    const count = strokes.length;
    if (count === 0) return;

    // Reset all strokes to hidden immediately on character change
    for (let i = 0; i < count; i++) {
      const el = pathRefs.current[i];
      if (el) {
        el.style.strokeDashoffset = '100';
        el.style.opacity = '0';
      }
    }
    if (nibRef.current) nibRef.current.style.opacity = '0';

    const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (reducedMotion) {
      for (let i = 0; i < count; i++) {
        const el = pathRefs.current[i];
        if (el) {
          el.style.strokeDashoffset = '0';
          el.style.opacity = '1';
        }
      }
      const timer = playing ? window.setTimeout(() => doneCallbackRef.current?.(), 2200) : 0;
      return () => {
        if (timer) window.clearTimeout(timer);
      };
    }

    const strokeSec = angular ? 0.38 : 0.48;
    const gapSec = angular ? 0.08 : 0.11;
    const holdSec = 1.05; // Deliberate Japanese "Ma" (pause) after completion
    const totalDrawSec = count * (strokeSec + gapSec);
    const totalCycleSec = totalDrawSec + holdSec;

    let elapsed = 0;
    let lastTs = performance.now();
    let rafId = 0;
    let signaled = false;

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - lastTs) / 1000);
      lastTs = now;
      if (playing && !document.hidden) {
        elapsed += dt;
      }

      let activeNibSet = false;

      for (let i = 0; i < count; i++) {
        const el = pathRefs.current[i];
        if (!el) continue;
        const start = i * (strokeSec + gapSec);
        const local = (elapsed - start) / strokeSec;

        if (local <= 0) {
          el.style.strokeDashoffset = '100';
          el.style.opacity = '0';
        } else if (local >= 1) {
          el.style.strokeDashoffset = '0';
          el.style.opacity = '1';
        } else {
          const eased = easeOutQuart(local);
          el.style.strokeDashoffset = String(100 * (1 - eased));
          el.style.opacity = '1';

          if (nibRef.current && !activeNibSet) {
            try {
              const totalLen = el.getTotalLength();
              const pt = el.getPointAtLength(totalLen * eased);
              nibRef.current.setAttribute('cx', pt.x.toFixed(2));
              nibRef.current.setAttribute('cy', pt.y.toFixed(2));
              nibRef.current.style.opacity = '1';
              activeNibSet = true;
            } catch {
              // ignore unmounted svg
            }
          }
        }
      }

      if (nibRef.current && !activeNibSet) {
        nibRef.current.style.opacity = '0';
      }

      if (elapsed >= totalCycleSec && !signaled) {
        signaled = true;
        if (doneCallbackRef.current) {
          doneCallbackRef.current();
          return;
        }
        elapsed = 0;
        signaled = false;
      }

      if (playing) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    rafId = window.requestAnimationFrame(tick);
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [char, strokes, playing, angular]);

  return (
    <div
      translate="no"
      className={`notranslate relative shrink-0 ${sizeClass} ${
        angular ? 'rounded-xl' : 'rounded-2xl'
      } border border-[var(--border-strong)] bg-[var(--bg-card)] flex items-center justify-center overflow-hidden`}
    >
      {/* Subtle architectural corner marks for Katakana */}
      {angular && (
        <>
          <span className="pointer-events-none absolute top-1.5 left-1.5 w-2.5 h-2.5 border-t-2 border-l-2 border-[var(--accent)]/60" />
          <span className="pointer-events-none absolute top-1.5 right-1.5 w-2.5 h-2.5 border-t-2 border-r-2 border-[var(--accent)]/60" />
          <span className="pointer-events-none absolute bottom-1.5 left-1.5 w-2.5 h-2.5 border-b-2 border-l-2 border-[var(--accent)]/60" />
          <span className="pointer-events-none absolute bottom-1.5 right-1.5 w-2.5 h-2.5 border-b-2 border-r-2 border-[var(--accent)]/60" />
        </>
      )}

      {/* Authentic Genko Yoshi dashed crosshair guides */}
      <svg viewBox="0 0 109 109" className="w-full h-full p-2.5" aria-hidden="true">
        <line
          x1="54.5"
          y1="6"
          x2="54.5"
          y2="103"
          stroke="var(--border-subtle)"
          strokeWidth="1"
          strokeDasharray="3 3"
        />
        <line
          x1="6"
          y1="54.5"
          x2="103"
          y2="54.5"
          stroke="var(--border-subtle)"
          strokeWidth="1"
          strokeDasharray="3 3"
        />

        {/* Quiet ghost under-strokes */}
        {strokes.map((st, i) => (
          <path
            key={`ghost-${char}-${i}`}
            d={st.d}
            transform={st.transform}
            fill="none"
            stroke="var(--text-muted)"
            strokeOpacity="0.16"
            strokeWidth={6.5 * st.strokeScale}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        ))}

        {/* Live animated ink strokes */}
        {strokes.map((st, i) => (
          <path
            key={`ink-${char}-${i}`}
            ref={(el) => {
              pathRefs.current[i] = el;
            }}
            d={st.d}
            transform={st.transform}
            pathLength={100}
            fill="none"
            stroke="var(--text-primary)"
            strokeWidth={6.8 * st.strokeScale}
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeDasharray="100"
            strokeDashoffset="100"
          />
        ))}

        {/* Crisp accent brush nib indicator */}
        <circle
          ref={nibRef}
          cx="54.5"
          cy="54.5"
          r="3.8"
          fill="var(--accent)"
          style={{ opacity: 0 }}
        />
      </svg>
    </div>
  );
};

/* ============================================================================
   SCENE 0: Alasan Belajar Bahasa Jepang — Minimalist Japanese Poster Motion
   ============================================================================ */
const REASONS = [
  { num: '01', cat: 'BUDAYA', title: 'Bahasa & Budaya', sub: 'Tradisi, kuliner & etika khas Jepang', jp: '文化' },
  { num: '02', cat: 'POP CULTURE', title: 'Anime & Manga', sub: 'Menikmati karya asli tanpa terjemahan', jp: 'アニメ' },
  { num: '03', cat: 'SOFT SKILL', title: 'Keahlian Baru', sub: 'Nilai tambah unik di dunia modern', jp: 'スキル' },
  { num: '04', cat: 'STUDI', title: 'Sekolah & Beasiswa', sub: 'Melanjutkan pendidikan di Jepang', jp: '留学' },
  { num: '05', cat: 'KARIER', title: 'Bekerja Bergaji Yen', sub: 'Peluang karier profesional di Jepang (¥)', jp: '仕事' },
];

const SceneReasons: React.FC<{ playing: boolean }> = ({ playing }) => {
  const [idx, setIdx] = useState(0);

  useEffect(() => {
    if (!playing) return;
    const id = window.setInterval(() => {
      setIdx((i) => (i + 1) % REASONS.length);
    }, 2500);
    return () => window.clearInterval(id);
  }, [playing]);

  const item = REASONS[idx];

  return (
    <div
      className={`w-full max-w-md mx-auto flex items-center gap-5 sm:gap-8 ${
        playing ? '' : 'nd-paused'
      }`}
    >
      {/* Left Anchor: Minimalist Hinomaru Circle + Vertical Japanese Typographic Mark */}
      <div className="relative flex items-center gap-2.5 shrink-0">
        <div className="relative w-16 h-16 sm:w-20 sm:h-20 flex items-center justify-center">
          <span
            aria-hidden="true"
            className="nd-ripple-1 absolute inset-0 rounded-full border border-[var(--accent)]/45"
          />
          <span
            aria-hidden="true"
            className="nd-ripple-2 absolute inset-0 rounded-full border border-[var(--accent)]/35"
          />
          <div
            className="relative w-12 h-12 sm:w-14 sm:h-14 rounded-full flex items-center justify-center font-jp text-xs sm:text-sm font-bold text-white shadow-sm"
            style={{ backgroundColor: 'var(--accent)' }}
          >
            <span key={item.jp} className="nd-editorial-reveal">
              {item.jp}
            </span>
          </div>
        </div>

        <span
          translate="no"
          aria-hidden="true"
          className="hidden min-[380px]:block font-jp text-[11px] font-semibold tracking-[0.28em] text-[var(--text-muted)] select-none"
          style={{ writingMode: 'vertical-rl' }}
        >
          日本語
        </span>
      </div>

      {/* Right Stage: Masked Editorial Kinetic Typography (zero overlap!) */}
      <div className="flex-1 min-w-0 space-y-2.5">
        <div key={item.num} className="nd-editorial-reveal space-y-1">
          <div className="text-[10px] font-bold uppercase tracking-[0.18em] text-[var(--accent)] tabular-nums">
            {item.num} · {item.cat}
          </div>
          <div className="text-lg sm:text-xl font-extrabold tracking-tight text-[var(--text-primary)] leading-tight">
            {item.title}
          </div>
          <div className="text-xs text-[var(--text-secondary)] leading-snug">
            {item.sub}
          </div>
        </div>

        {/* Interactive 5-beat minimalist rail */}
        <div className="flex items-center gap-1.5 pt-1">
          {REASONS.map((r, i) => (
            <button
              key={r.num}
              type="button"
              onClick={() => setIdx(i)}
              aria-label={r.title}
              className={`h-1 rounded-full transition-all duration-300 cursor-pointer ${
                i === idx ? 'w-7 bg-[var(--accent)]' : 'w-2.5 bg-[var(--border-strong)] hover:bg-[var(--text-muted)]'
              }`}
            />
          ))}
        </div>
      </div>
    </div>
  );
};

/* ============================================================================
   SCENE 1: 4 Jenis Huruf Jepang — Crisp Flexbox Sentence Deconstruction
   ============================================================================ */
const SCRIPT_STEPS = [
  { id: 'hiragana', num: '01', label: 'Hiragana', note: 'Partikel & kata asli (melengkung)' },
  { id: 'katakana', num: '02', label: 'Katakana', note: 'Kata serapan asing (tegas)' },
  { id: 'kanji', num: '03', label: 'Kanji', note: 'Satu huruf membawa makna' },
  { id: 'romaji', num: '04', label: 'Romaji', note: 'Ejaan huruf latin untuk pemula' },
] as const;

const SENTENCE_TOKENS: { text: string; script: 'kanji' | 'hiragana' | 'katakana'; badge: string }[] = [
  { text: '私', script: 'kanji', badge: 'Kanji' },
  { text: 'は', script: 'hiragana', badge: 'Hiragana' },
  { text: 'アニメ', script: 'katakana', badge: 'Katakana' },
  { text: 'がすき', script: 'hiragana', badge: 'Hiragana' },
];

const SceneFourScripts: React.FC<{ playing: boolean }> = ({ playing }) => {
  const [stepIdx, setStepIdx] = useState(0);

  useEffect(() => {
    if (!playing) return;
    const id = window.setInterval(() => {
      setStepIdx((i) => (i + 1) % SCRIPT_STEPS.length);
    }, 2100);
    return () => window.clearInterval(id);
  }, [playing]);

  const active = SCRIPT_STEPS[stepIdx];

  return (
    <div className="w-full max-w-lg mx-auto flex flex-col items-center gap-4">
      {/* Real Sentence Row — responsive flexbox, generous mobile spacing, zero pixel hardcoding */}
      <div translate="no" className="notranslate flex flex-wrap items-end justify-center gap-x-3.5 sm:gap-x-5 gap-y-2">
        {SENTENCE_TOKENS.map((tok, i) => {
          const isFocus = active.id === tok.script;
          const isRomajiMode = active.id === 'romaji';
          return (
            <div
              key={i}
              className={`flex flex-col items-center transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                isFocus
                  ? 'opacity-100 -translate-y-1'
                  : isRomajiMode
                  ? 'opacity-45 translate-y-0'
                  : 'opacity-28 translate-y-0'
              }`}
            >
              <span
                className={`text-[9px] font-bold uppercase tracking-wider mb-1 transition-colors ${
                  isFocus ? 'text-[var(--accent)]' : 'text-[var(--text-muted)]'
                }`}
              >
                {tok.badge}
              </span>
              <span className="font-jp text-2xl sm:text-3xl font-bold text-[var(--text-primary)] leading-none">
                {tok.text}
              </span>
              <span
                className={`mt-1.5 h-[2px] rounded-full transition-all duration-300 ${
                  isFocus ? 'w-full bg-[var(--accent)]' : 'w-0 bg-transparent'
                }`}
              />
            </div>
          );
        })}
      </div>

      {/* Aligned Romaji Subtitle Pill */}
      <div
        className={`px-3.5 py-1.5 rounded-xl border text-center transition-all duration-300 ${
          active.id === 'romaji'
            ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--text-primary)] scale-[1.03]'
            : 'border-[var(--border-subtle)] bg-[var(--bg-card)]/70 text-[var(--text-muted)]'
        }`}
      >
        <span className="text-xs sm:text-sm font-semibold">Watashi wa anime ga suki</span>
        <span className="mx-2 opacity-40">·</span>
        <span className="text-[11px] sm:text-xs">“Saya suka anime”</span>
      </div>

      {/* 4 Clean Interactive Script Tabs */}
      <div className="w-full grid grid-cols-4 gap-1.5 pt-0.5">
        {SCRIPT_STEPS.map((st, i) => {
          const on = i === stepIdx;
          return (
            <button
              key={st.id}
              type="button"
              onClick={() => setStepIdx(i)}
              className={`px-1.5 py-1.5 rounded-lg border text-center transition-all duration-200 cursor-pointer ${
                on
                  ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--text-primary)]'
                  : 'border-[var(--border-subtle)] bg-[var(--bg-card)]/50 text-[var(--text-muted)] hover:text-[var(--text-secondary)]'
              }`}
            >
              <div className="text-[10px] sm:text-[11px] font-bold truncate">{st.label}</div>
            </button>
          );
        })}
      </div>
    </div>
  );
};

/* ============================================================================
   SCENE 2: Hiragana — Real KanjiVG Calligraphy Film (あ い う え お)
   ============================================================================ */
const HIRA_DEMO = [
  { char: 'あ', romaji: 'a', word: 'あめ', reading: 'ame', meaning: 'hujan' },
  { char: 'い', romaji: 'i', word: 'いぬ', reading: 'inu', meaning: 'anjing' },
  { char: 'う', romaji: 'u', word: 'うみ', reading: 'umi', meaning: 'laut' },
  { char: 'え', romaji: 'e', word: 'えき', reading: 'eki', meaning: 'stasiun' },
  { char: 'お', romaji: 'o', word: 'おちゃ', reading: 'ocha', meaning: 'teh' },
];

const SceneHiragana: React.FC<{ playing: boolean }> = ({ playing }) => {
  const [idx, setIdx] = useState(0);
  const item = HIRA_DEMO[idx];

  return (
    <div className="w-full max-w-md mx-auto flex items-center justify-center gap-5 sm:gap-7">
      <StrokeFilm
        char={item.char}
        playing={playing}
        onLoopDone={() => setIdx((i) => (i + 1) % HIRA_DEMO.length)}
      />

      <div className="flex-1 min-w-0 space-y-2.5">
        <div key={item.char} className="nd-editorial-reveal space-y-1">
          <div className="text-[10px] font-bold uppercase tracking-[0.16em] text-[var(--accent)]">
            Hiragana · Garis Melengkung
          </div>
          <div className="flex items-baseline gap-2.5">
            <span className="text-2xl sm:text-3xl font-extrabold text-[var(--text-primary)] leading-none">
              {item.romaji}
            </span>
            <span className="text-xs text-[var(--text-muted)]">vokal dasar</span>
          </div>
          <div className="text-xs text-[var(--text-secondary)] pt-0.5">
            Contoh:{' '}
            <span translate="no" className="font-jp font-bold text-[var(--text-primary)]">
              {item.word}
            </span>{' '}
            ({item.reading}) = {item.meaning}
          </div>
        </div>

        <div translate="no" className="notranslate flex items-center gap-1.5 pt-0.5">
          {HIRA_DEMO.map((d, i) => (
            <button
              key={d.char}
              type="button"
              onClick={() => setIdx(i)}
              className={`w-7 h-7 rounded-lg font-jp text-xs font-bold border transition cursor-pointer ${
                i === idx
                  ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]'
                  : 'border-[var(--border-subtle)] bg-[var(--bg-card)] text-[var(--text-muted)] hover:text-[var(--text-primary)]'
              }`}
            >
              {d.char}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};

/* ============================================================================
   SCENE 3: Katakana — Geometric KanjiVG Film + Everyday Loanwords
   ============================================================================ */
const KATA_DEMO = [
  { char: 'ア', word: 'アニメ', reading: 'anime', meaning: 'Anime' },
  { char: 'カ', word: 'カメラ', reading: 'kamera', meaning: 'Kamera' },
  { char: 'コ', word: 'コーヒー', reading: 'kōhī', meaning: 'Kopi' },
  { char: 'サ', word: 'サッカー', reading: 'sakkā', meaning: 'Sepak bola' },
  { char: 'イ', word: 'インドネシア', reading: 'Indoneshia', meaning: 'Indonesia' },
];

const SceneKatakana: React.FC<{ playing: boolean }> = ({ playing }) => {
  const [idx, setIdx] = useState(0);
  const item = KATA_DEMO[idx];

  return (
    <div className="w-full max-w-md mx-auto flex items-center justify-center gap-5 sm:gap-7">
      <StrokeFilm
        char={item.char}
        playing={playing}
        angular
        onLoopDone={() => setIdx((i) => (i + 1) % KATA_DEMO.length)}
      />

      <div className="flex-1 min-w-0 space-y-2.5">
        <div key={item.char} className="nd-editorial-reveal space-y-1">
          <div className="text-[10px] font-bold uppercase tracking-[0.16em] text-[var(--accent)]">
            Katakana · Garis Tegas
          </div>
          <div translate="no" className="notranslate font-jp text-xl sm:text-2xl font-bold text-[var(--text-primary)] leading-tight truncate">
            {item.word}
          </div>
          <div className="text-xs text-[var(--text-secondary)]">
            {item.reading} <span className="mx-1 opacity-40">·</span>{' '}
            <strong className="text-[var(--text-primary)]">{item.meaning}</strong>
          </div>
        </div>

        <div translate="no" className="notranslate flex items-center gap-1.5 pt-0.5">
          {KATA_DEMO.map((d, i) => (
            <button
              key={d.char}
              type="button"
              onClick={() => setIdx(i)}
              className={`w-7 h-7 rounded-md font-jp text-xs font-bold border transition cursor-pointer ${
                i === idx
                  ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]'
                  : 'border-[var(--border-subtle)] bg-[var(--bg-card)] text-[var(--text-muted)] hover:text-[var(--text-primary)]'
              }`}
            >
              {d.char}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};

/* ============================================================================
   SCENE 4: Kanji (Pictograph -> Real KanjiVG) & Romaji Bridge
   ============================================================================ */
const KANJI_DEMO = [
  { char: '山', romaji: 'yama', meaning: 'Gunung', kind: 'mountain' as const },
  { char: '日', romaji: 'hi / nichi', meaning: 'Matahari / Hari', kind: 'sun' as const },
  { char: '木', romaji: 'ki', meaning: 'Pohon', kind: 'tree' as const },
  { char: '川', romaji: 'kawa', meaning: 'Sungai', kind: 'river' as const },
];

const MinimalPictograph: React.FC<{ kind: 'mountain' | 'sun' | 'tree' | 'river' }> = ({ kind }) => (
  <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] flex items-center justify-center p-4 shrink-0">
    <svg viewBox="0 0 64 64" className="w-full h-full nd-editorial-reveal" fill="none" aria-hidden="true">
      {kind === 'mountain' && (
        <>
          <path
            d="M8 48 L21 26 L28 36 L34 15 L44 35 L49 28 L56 48 Z"
            stroke="var(--accent)"
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <line x1="6" y1="48" x2="58" y2="48" stroke="var(--text-muted)" strokeWidth="1.6" strokeLinecap="round" />
        </>
      )}
      {kind === 'sun' && (
        <>
          <circle cx="32" cy="32" r="13" stroke="var(--accent)" strokeWidth="2.4" />
          <line x1="12" y1="45" x2="52" y2="45" stroke="var(--text-muted)" strokeWidth="1.6" strokeLinecap="round" />
          <line x1="32" y1="9" x2="32" y2="14" stroke="var(--accent)" strokeWidth="2.2" strokeLinecap="round" />
          <line x1="50" y1="32" x2="55" y2="32" stroke="var(--accent)" strokeWidth="2.2" strokeLinecap="round" />
          <line x1="9" y1="32" x2="14" y2="32" stroke="var(--accent)" strokeWidth="2.2" strokeLinecap="round" />
          <line x1="45" y1="19" x2="48.5" y2="15.5" stroke="var(--accent)" strokeWidth="2" strokeLinecap="round" />
          <line x1="19" y1="19" x2="15.5" y2="15.5" stroke="var(--accent)" strokeWidth="2" strokeLinecap="round" />
        </>
      )}
      {kind === 'tree' && (
        <>
          <line x1="32" y1="12" x2="32" y2="52" stroke="var(--accent)" strokeWidth="2.4" strokeLinecap="round" />
          <path d="M16 28 L32 16 L48 28" stroke="var(--accent)" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M14 40 L32 26 L50 40" stroke="var(--accent)" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
        </>
      )}
      {kind === 'river' && (
        <>
          <path d="M18 12 C21 26, 15 38, 14 52" stroke="var(--accent)" strokeWidth="2.4" strokeLinecap="round" />
          <path d="M32 12 C35 26, 29 38, 30 52" stroke="var(--accent)" strokeWidth="2.4" strokeLinecap="round" />
          <path d="M46 12 C49 26, 43 38, 46 52" stroke="var(--accent)" strokeWidth="2.4" strokeLinecap="round" />
        </>
      )}
    </svg>
  </div>
);

const SceneKanjiRomaji: React.FC<{ playing: boolean }> = ({ playing }) => {
  const [idx, setIdx] = useState(0);
  const item = KANJI_DEMO[idx];

  return (
    <div className={`w-full max-w-md mx-auto flex flex-col items-center gap-4 ${playing ? '' : 'nd-paused'}`}>
      {/* Pictograph -> Kanji Transformation Row */}
      <div className="flex items-center justify-center gap-3 sm:gap-5">
        <MinimalPictograph key={item.kind} kind={item.kind} />

        {/* Clean animated hairline connector */}
        <div className="flex flex-col items-center gap-1 shrink-0 w-10 sm:w-14">
          <div className="relative w-full h-[2px] bg-[var(--border-subtle)] rounded-full overflow-hidden">
            <span className="nd-pulse-line absolute inset-y-0 left-0 w-1/2 bg-[var(--accent)] rounded-full" />
          </div>
          <ArrowRight className="w-3.5 h-3.5 text-[var(--accent)]" />
        </div>

        <StrokeFilm
          char={item.char}
          playing={playing}
          sizeClass="w-24 h-24 sm:w-28 sm:h-28"
          onLoopDone={() => setIdx((i) => (i + 1) % KANJI_DEMO.length)}
        />
      </div>

      {/* Clean Aligned Meaning + Romaji Bridge Footer */}
      <div
        key={item.char}
        className="nd-editorial-reveal flex flex-wrap items-center justify-center gap-2 text-xs"
      >
        <span className="px-2.5 py-1 rounded-lg bg-[var(--bg-card)] border border-[var(--border-subtle)] text-[var(--text-primary)] font-semibold">
          Kanji: {item.meaning}
        </span>
        <span className="px-2.5 py-1 rounded-lg bg-[var(--accent-soft)] border border-[var(--accent-border)] text-[var(--accent)] font-bold">
          Romaji: {item.romaji}
        </span>
      </div>
    </div>
  );
};

/* ============================================================================
   SCENE 5: 6-Step Zero -> Master Linear Progress Rail
   ============================================================================ */
const ROADMAP_BEATS = [
  { short: 'Hira', title: '01 · Hiragana Dasar', desc: 'Mulai cukup 5 huruf dulu lewat Mode Otomatis (SRS).' },
  { short: 'Kata', title: '02 · Katakana & Lanjutan', desc: 'Kuasai huruf kata serapan, dakuten & bunyi gabungan.' },
  { short: 'Kosa', title: '03 · Kosakata per Bab', desc: 'Hafalkan kosakata inti N5 lewat flashcard & kuis.' },
  { short: 'Pola', title: '04 · Pola Kalimat N5', desc: 'Pahami struktur partikel は・を・に & bentuk ます.' },
  { short: 'Kaiwa', title: '05 · Dialog & Nikki', desc: 'Praktik percakapan 2 suara dan catatan harian.' },
  { short: 'Kanji', title: '06 · 50 Kanji Dasar', desc: 'Kenali Kanji penting lengkap animasi goresan.' },
];

const SceneRoadmap: React.FC<{ playing: boolean }> = ({ playing }) => {
  const [step, setStep] = useState(0);

  useEffect(() => {
    if (!playing) return;
    const id = window.setInterval(() => {
      setStep((s) => (s + 1) % ROADMAP_BEATS.length);
    }, 2000);
    return () => window.clearInterval(id);
  }, [playing]);

  const current = ROADMAP_BEATS[step];
  const pct = (step / (ROADMAP_BEATS.length - 1)) * 100;

  return (
    <div className="w-full max-w-md mx-auto flex flex-col items-center gap-5">
      {/* Editorial Focus Card */}
      <div className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)] px-4 py-3.5 text-center min-h-[76px] flex flex-col justify-center">
        <div key={current.title} className="nd-editorial-reveal space-y-1">
          <div className="text-sm sm:text-base font-bold text-[var(--text-primary)]">{current.title}</div>
          <div className="text-xs text-[var(--text-secondary)]">{current.desc}</div>
        </div>
      </div>

      {/* Crisp 6-Node Linear Rail */}
      <div className="w-full px-1">
        <div className="relative flex items-center justify-between">
          {/* Track background */}
          <div className="absolute left-3 right-3 top-3.5 h-[2px] bg-[var(--border-subtle)] rounded-full" />
          {/* Active smooth fill */}
          <div
            className="absolute left-3 top-3.5 h-[2px] bg-[var(--accent)] rounded-full transition-[width] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)]"
            style={{ width: `calc((100% - 24px) * ${pct / 100})` }}
          />

          {ROADMAP_BEATS.map((b, i) => {
            const reached = i <= step;
            const active = i === step;
            return (
              <button
                key={b.short}
                type="button"
                onClick={() => setStep(i)}
                className="relative z-10 flex flex-col items-center gap-1.5 cursor-pointer group"
              >
                <span
                  className={`w-7 h-7 rounded-full text-[11px] font-bold tabular-nums flex items-center justify-center border transition-all duration-300 ${
                    active
                      ? 'bg-[var(--accent)] border-[var(--accent)] text-white scale-110'
                      : reached
                      ? 'bg-[var(--bg-card)] border-[var(--accent)] text-[var(--accent)]'
                      : 'bg-[var(--bg-card)] border-[var(--border-strong)] text-[var(--text-muted)]'
                  }`}
                >
                  {i + 1}
                </span>
                <span
                  className={`text-[10px] font-semibold transition-colors ${
                    active ? 'text-[var(--text-primary)]' : 'text-[var(--text-muted)]'
                  }`}
                >
                  {b.short}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};

/* ============================================================================
   MAIN ONBOARDING GUIDE MODAL
   ============================================================================ */
export const OnboardingGuideModal: React.FC = () => {
  const { onboardingOpen, closeOnboarding, navigate } = useApp();
  const [slideIdx, setSlideIdx] = useState(0);
  const [playing, setPlaying] = useState(true);
  const touchStartX = useRef<number | null>(null);

  useEffect(() => {
    if (!onboardingOpen) return;
    const prevHtml = document.documentElement.style.overflow;
    const prevBody = document.body.style.overflow;
    document.documentElement.style.overflow = 'hidden';
    document.body.style.overflow = 'hidden';
    return () => {
      document.documentElement.style.overflow = prevHtml;
      document.body.style.overflow = prevBody;
    };
  }, [onboardingOpen]);

  useEffect(() => {
    if (onboardingOpen) {
      setSlideIdx(0);
      setPlaying(true);
    }
  }, [onboardingOpen]);

  useEffect(() => {
    if (!onboardingOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeOnboarding();
      if (e.key === 'ArrowRight') setSlideIdx((i) => Math.min(SLIDES.length - 1, i + 1));
      if (e.key === 'ArrowLeft') setSlideIdx((i) => Math.max(0, i - 1));
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onboardingOpen, closeOnboarding]);

  if (!onboardingOpen) return null;

  const slide = SLIDES[slideIdx];
  const isLast = slideIdx === SLIDES.length - 1;

  const handleFinish = (goRoadmap: boolean) => {
    closeOnboarding();
    if (goRoadmap) navigate('lpk-roadmap');
  };

  const renderVisual = () => {
    switch (slideIdx) {
      case 0:
        return <SceneReasons playing={playing} />;
      case 1:
        return <SceneFourScripts playing={playing} />;
      case 2:
        return <SceneHiragana playing={playing} />;
      case 3:
        return <SceneKatakana playing={playing} />;
      case 4:
        return <SceneKanjiRomaji playing={playing} />;
      default:
        return <SceneRoadmap playing={playing} />;
    }
  };

  return (
    <div
      className="no-print fixed inset-0 z-[60] flex items-center justify-center p-3 sm:p-5 bg-black/75"
      onClick={closeOnboarding}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Panduan Pemula Nihongo Desu"
        onClick={(e) => e.stopPropagation()}
        onTouchStart={(e) => {
          touchStartX.current = e.touches[0]?.clientX ?? null;
        }}
        onTouchEnd={(e) => {
          if (touchStartX.current === null) return;
          const dx = (e.changedTouches[0]?.clientX ?? touchStartX.current) - touchStartX.current;
          touchStartX.current = null;
          if (dx < -45 && slideIdx < SLIDES.length - 1) setSlideIdx((i) => i + 1);
          if (dx > 45 && slideIdx > 0) setSlideIdx((i) => i - 1);
        }}
        className="w-full max-w-xl max-h-[92dvh] flex flex-col rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-card)] overflow-hidden shadow-2xl animate-modal-spring"
      >
        {/* Top Minimalist Story Progress Bars */}
        <div className="px-4 pt-3.5 pb-2.5 flex items-center gap-2.5 border-b border-[var(--border-subtle)] bg-[var(--bg-sidebar)] shrink-0">
          <div className="flex-1 grid grid-cols-6 gap-1.5">
            {SLIDES.map((s, idx) => (
              <button
                key={s.id}
                type="button"
                onClick={() => setSlideIdx(idx)}
                aria-label={`Bab ${idx + 1}: ${s.title}`}
                className="h-1 rounded-full overflow-hidden bg-[var(--bg-elevated)] cursor-pointer"
              >
                <span
                  className="block h-full rounded-full transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)]"
                  style={{
                    width: idx <= slideIdx ? '100%' : '0%',
                    backgroundColor: 'var(--accent)',
                    opacity: idx === slideIdx ? 1 : 0.4,
                  }}
                />
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={closeOnboarding}
            aria-label="Tutup panduan"
            className="p-1 rounded-lg text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-hover)] transition cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Scrollable Content (Visual Stage + Editorial Copy) */}
        <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain">
          {/* Minimalist Motion Graphic Stage — adapts cleanly to Dark & Light themes */}
          <div className="relative bg-[var(--bg-canvas)] border-b border-[var(--border-subtle)] px-4 sm:px-7 pt-10 pb-11 min-h-[232px] sm:min-h-[252px] flex items-center justify-center overflow-hidden">
            {/* Quiet Editorial Frame Index */}
            <div className="absolute top-3 left-4 text-[10px] font-bold uppercase tracking-[0.16em] text-[var(--text-muted)] tabular-nums">
              0{slideIdx + 1} / 0{SLIDES.length}
            </div>

            {/* Minimal Play/Pause Control */}
            <button
              type="button"
              onClick={() => setPlaying((p) => !p)}
              aria-label={playing ? 'Jeda animasi' : 'Putar animasi'}
              className="absolute top-2.5 right-3.5 inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-card)]/90 hover:border-[var(--border-strong)] text-[11px] font-semibold text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition cursor-pointer"
            >
              {playing ? <Pause className="w-3 h-3" /> : <Play className="w-3 h-3 fill-current text-[var(--accent)]" />}
              {playing ? 'Jeda' : 'Putar'}
            </button>

            <div key={slide.id} className="w-full nd-editorial-reveal">
              {renderVisual()}
            </div>
          </div>

          {/* Editorial Description */}
          <div className="p-4 sm:p-5 space-y-3.5">
            <div key={`copy-${slide.id}`} className="nd-editorial-reveal space-y-1.5">
              <div className="text-[11px] font-bold uppercase tracking-[0.14em] text-[var(--accent)]">
                {slide.tag}
              </div>
              <h2 className="text-lg sm:text-xl font-bold tracking-tight text-[var(--text-primary)] leading-snug">
                {slide.title}
              </h2>
              <p className="text-xs sm:text-sm text-[var(--text-secondary)] leading-relaxed pt-0.5">
                {slide.body}
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {slide.highlights.map((h) => (
                <div
                  key={h.label}
                  className="p-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)]/55"
                >
                  <div className="text-[10px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
                    {h.label}
                  </div>
                  <div className="text-xs font-semibold text-[var(--text-primary)] mt-0.5">
                    {h.value}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Bottom Navigation Footer */}
        <div className="px-4 sm:px-5 py-3.5 border-t border-[var(--border-subtle)] bg-[var(--bg-sidebar)] flex items-center justify-between gap-2 shrink-0">
          {slideIdx > 0 ? (
            <button
              type="button"
              onClick={() => setSlideIdx((i) => Math.max(0, i - 1))}
              className="inline-flex items-center gap-1 px-3 py-2 rounded-xl text-xs font-semibold border border-[var(--border-strong)] bg-[var(--bg-elevated)] text-[var(--text-primary)] hover:bg-[var(--bg-hover)] transition cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
              Kembali
            </button>
          ) : (
            <button
              type="button"
              onClick={closeOnboarding}
              className="px-3 py-2 rounded-xl text-xs font-semibold text-[var(--text-muted)] hover:text-[var(--text-primary)] transition cursor-pointer"
            >
              Lewati
            </button>
          )}

          {isLast ? (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => handleFinish(false)}
                className="px-3.5 py-2 rounded-xl text-xs font-semibold border border-[var(--border-strong)] bg-[var(--bg-elevated)] text-[var(--text-primary)] hover:bg-[var(--bg-hover)] transition cursor-pointer"
              >
                Tutup
              </button>
              <button
                type="button"
                onClick={() => handleFinish(true)}
                className="tactile-tile inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold text-white cursor-pointer"
                style={{ backgroundColor: 'var(--accent)' }}
              >
                <Compass className="w-3.5 h-3.5" />
                Buka Jalur Belajar
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setSlideIdx((i) => Math.min(SLIDES.length - 1, i + 1))}
              className="tactile-tile inline-flex items-center gap-1 px-4 py-2 rounded-xl text-xs font-bold text-white cursor-pointer"
              style={{ backgroundColor: 'var(--accent)' }}
            >
              Lanjut
              <ChevronRight className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
