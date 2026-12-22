import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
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
  artwork: string;
  artworkAlt: string;
  motionVariant: 'a' | 'b';
  highlights: { label: string; value: string }[];
}

const SLIDES: OnboardingSlide[] = [
  {
    id: 'why-japanese',
    tag: '01 · Motivasi',
    title: 'Alasan Belajar Bahasa Jepang',
    body: 'Bahasa Jepang semakin populer di Indonesia karena berbagai alasan — mulai dari menyukai bahasa dan budayanya, pop culture seperti anime dan manga, sekadar menambah soft skill baru, melanjutkan sekolah atau studi, hingga ingin bekerja di Jepang bergaji yen.',
    artwork: './onboarding/slide-1.webp',
    artworkAlt: 'Ilustrasi Gunung Fuji, gerbang Torii, Shinkansen, dan kelopak sakura',
    motionVariant: 'a',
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
    artwork: './onboarding/slide-2.webp',
    artworkAlt: 'Ilustrasi meja tulis Jepang dengan kertas washi, kuas kaligrafi, pena, dan stempel hanko',
    motionVariant: 'b',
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
    artwork: './onboarding/slide-3.webp',
    artworkAlt: 'Ilustrasi sapuan kuas tinta sumi melengkung lembut dan bunga plum',
    motionVariant: 'a',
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
    artwork: './onboarding/slide-4.webp',
    artworkAlt: 'Ilustrasi kafe modern Tokyo dengan secangkir kopi dan kamera di depan siluet kota',
    motionVariant: 'b',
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
    artwork: './onboarding/slide-5.webp',
    artworkAlt: 'Ilustrasi lanskap Jepang dengan pohon pinus, pegunungan, matahari terbit, dan sungai',
    motionVariant: 'a',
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
    artwork: './onboarding/slide-6.webp',
    artworkAlt: 'Ilustrasi jalan batu taman bambu Jepang dengan lentera menyala menuju pagoda di fajar',
    motionVariant: 'b',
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
 * Authentic KanjiVG SVG Stroke-by-Stroke Calligraphic Overlay.
 * Runs cleanly on requestAnimationFrame at native 60–144Hz.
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
  sizeClass = 'w-20 h-20 sm:w-24 sm:h-24',
}) => {
  const strokes = useMemo(() => getKanaRenderStrokes(char), [char]);
  const pathRefs = useRef<(SVGPathElement | null)[]>([]);
  const nibRef = useRef<SVGCircleElement | null>(null);
  const doneCallbackRef = useRef(onLoopDone);
  doneCallbackRef.current = onLoopDone;

  useEffect(() => {
    const count = strokes.length;
    if (count === 0) return;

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

    const strokeSec = angular ? 0.36 : 0.46;
    const gapSec = angular ? 0.08 : 0.1;
    const holdSec = 1.1;
    const totalCycleSec = count * (strokeSec + gapSec) + holdSec;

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
      } border border-white/20 bg-[#0d1016]/85 flex items-center justify-center overflow-hidden shadow-lg`}
    >
      {angular && (
        <>
          <span className="pointer-events-none absolute top-1 left-1 w-2 h-2 border-t-2 border-l-2 border-[var(--accent)]" />
          <span className="pointer-events-none absolute top-1 right-1 w-2 h-2 border-t-2 border-r-2 border-[var(--accent)]" />
          <span className="pointer-events-none absolute bottom-1 left-1 w-2 h-2 border-b-2 border-l-2 border-[var(--accent)]" />
          <span className="pointer-events-none absolute bottom-1 right-1 w-2 h-2 border-b-2 border-r-2 border-[var(--accent)]" />
        </>
      )}

      <svg viewBox="0 0 109 109" className="w-full h-full p-2" aria-hidden="true">
        <line
          x1="54.5"
          y1="6"
          x2="54.5"
          y2="103"
          stroke="rgba(255,255,255,0.12)"
          strokeWidth="1"
          strokeDasharray="3 3"
        />
        <line
          x1="6"
          y1="54.5"
          x2="103"
          y2="54.5"
          stroke="rgba(255,255,255,0.12)"
          strokeWidth="1"
          strokeDasharray="3 3"
        />

        {strokes.map((st, i) => (
          <path
            key={`ghost-${char}-${i}`}
            d={st.d}
            transform={st.transform}
            fill="none"
            stroke="rgba(255,255,255,0.18)"
            strokeWidth={7 * st.strokeScale}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        ))}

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
            stroke="#ffffff"
            strokeWidth={7.2 * st.strokeScale}
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeDasharray="100"
            strokeDashoffset="100"
          />
        ))}

        <circle
          ref={nibRef}
          cx="54.5"
          cy="54.5"
          r="4.2"
          fill="var(--accent)"
          style={{ opacity: 0 }}
        />
      </svg>
    </div>
  );
};

/* ============================================================================
   OVERLAY 0: Alasan Belajar — Bottom Editorial Caption Bar (leaves Fuji & Torii unobstructed!)
   ============================================================================ */
const REASONS = [
  { num: '01', jp: '文化', title: 'Bahasa & Budaya', sub: 'Tradisi, kuliner & etika khas Jepang' },
  { num: '02', jp: 'アニメ', title: 'Anime & Manga', sub: 'Menikmati pop culture asli tanpa subtitle' },
  { num: '03', jp: 'スキル', title: 'Soft Skill Baru', sub: 'Nilai tambah unik di dunia modern' },
  { num: '04', jp: '留学', title: 'Sekolah & Studi', sub: 'Peluang kuliah & beasiswa ke Jepang' },
  { num: '05', jp: '¥ 仕事', title: 'Kerja Bergaji Yen', sub: 'Karier profesional di perusahaan Jepang' },
];

const OverlayReasons: React.FC<{ playing: boolean }> = ({ playing }) => {
  const [idx, setIdx] = useState(0);

  useEffect(() => {
    if (!playing) return;
    const id = window.setInterval(() => setIdx((i) => (i + 1) % REASONS.length), 2400);
    return () => window.clearInterval(id);
  }, [playing]);

  const item = REASONS[idx];

  return (
    <div className="w-full flex items-end justify-between gap-3">
      <div key={item.num} className="nd-editorial-reveal min-w-0">
        <div className="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.16em] text-white/80">
          <span className="px-1.5 py-0.5 rounded bg-[var(--accent)] text-white font-jp">{item.jp}</span>
          <span>{item.num} / 05</span>
        </div>
        <div className="text-base sm:text-lg font-extrabold text-white leading-tight mt-1 drop-shadow-sm">
          {item.title}
        </div>
        <div className="text-[11px] sm:text-xs text-white/80 truncate">{item.sub}</div>
      </div>

      <div className="flex items-center gap-1 shrink-0 pb-1">
        {REASONS.map((r, i) => (
          <button
            key={r.num}
            type="button"
            onClick={() => setIdx(i)}
            aria-label={r.title}
            className={`h-1.5 rounded-full transition-all duration-300 cursor-pointer ${
              i === idx ? 'w-5 bg-[var(--accent)]' : 'w-1.5 bg-white/35 hover:bg-white/60'
            }`}
          />
        ))}
      </div>
    </div>
  );
};

/* ============================================================================
   OVERLAY 1: 4 Jenis Huruf Jepang — Crisp Translucent Sentence Deconstruction
   ============================================================================ */
const SCRIPT_STEPS = [
  { id: 'hiragana', label: 'Hiragana' },
  { id: 'katakana', label: 'Katakana' },
  { id: 'kanji', label: 'Kanji' },
  { id: 'romaji', label: 'Romaji' },
] as const;

const SENTENCE_TOKENS: { text: string; script: 'kanji' | 'hiragana' | 'katakana'; badge: string }[] = [
  { text: '私', script: 'kanji', badge: 'Kanji' },
  { text: 'は', script: 'hiragana', badge: 'Hiragana' },
  { text: 'アニメ', script: 'katakana', badge: 'Katakana' },
  { text: 'がすき', script: 'hiragana', badge: 'Hiragana' },
];

const OverlayFourScripts: React.FC<{ playing: boolean }> = ({ playing }) => {
  const [stepIdx, setStepIdx] = useState(0);

  useEffect(() => {
    if (!playing) return;
    const id = window.setInterval(() => setStepIdx((i) => (i + 1) % SCRIPT_STEPS.length), 2100);
    return () => window.clearInterval(id);
  }, [playing]);

  const active = SCRIPT_STEPS[stepIdx];

  return (
    <div className="w-full rounded-xl border border-white/15 bg-[#0d1016]/82 px-3.5 py-3 space-y-2.5 shadow-xl">
      <div translate="no" className="notranslate flex flex-wrap items-end justify-center gap-x-3.5 sm:gap-x-5 gap-y-1.5">
        {SENTENCE_TOKENS.map((tok, i) => {
          const isFocus = active.id === tok.script;
          const isRomajiMode = active.id === 'romaji';
          return (
            <div
              key={i}
              className={`flex flex-col items-center transition-all duration-300 ${
                isFocus ? 'opacity-100 -translate-y-0.5' : isRomajiMode ? 'opacity-50' : 'opacity-30'
              }`}
            >
              <span
                className={`text-[9px] font-bold uppercase tracking-wider mb-0.5 ${
                  isFocus ? 'text-[var(--accent)]' : 'text-white/60'
                }`}
              >
                {tok.badge}
              </span>
              <span className="font-jp text-xl sm:text-2xl font-bold text-white leading-none">
                {tok.text}
              </span>
              <span
                className={`mt-1 h-[2px] rounded-full transition-all duration-300 ${
                  isFocus ? 'w-full bg-[var(--accent)]' : 'w-0'
                }`}
              />
            </div>
          );
        })}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 pt-1 border-t border-white/10">
        <span
          className={`text-[11px] sm:text-xs font-semibold transition-colors ${
            active.id === 'romaji' ? 'text-[var(--accent)]' : 'text-white/75'
          }`}
        >
          Watashi wa anime ga suki <span className="text-white/45 font-normal">· Saya suka anime</span>
        </span>

        <div className="flex items-center gap-1">
          {SCRIPT_STEPS.map((st, i) => (
            <button
              key={st.id}
              type="button"
              onClick={() => setStepIdx(i)}
              className={`px-2 py-0.5 rounded-md text-[10px] font-bold transition cursor-pointer ${
                i === stepIdx ? 'bg-[var(--accent)] text-white' : 'bg-white/10 text-white/70 hover:bg-white/20'
              }`}
            >
              {st.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};

/* ============================================================================
   OVERLAY 2: Hiragana — Real KanjiVG Calligraphy floating on Sumi-e Artwork
   ============================================================================ */
const HIRA_DEMO = [
  { char: 'あ', romaji: 'a', word: 'あめ', reading: 'ame', meaning: 'hujan' },
  { char: 'い', romaji: 'i', word: 'いぬ', reading: 'inu', meaning: 'anjing' },
  { char: 'う', romaji: 'u', word: 'うみ', reading: 'umi', meaning: 'laut' },
  { char: 'え', romaji: 'e', word: 'えき', reading: 'eki', meaning: 'stasiun' },
  { char: 'お', romaji: 'o', word: 'おちゃ', reading: 'ocha', meaning: 'teh' },
];

const OverlayHiragana: React.FC<{ playing: boolean }> = ({ playing }) => {
  const [idx, setIdx] = useState(0);
  const item = HIRA_DEMO[idx];

  return (
    <div className="w-full flex items-end gap-3.5 sm:gap-4">
      <StrokeFilm
        char={item.char}
        playing={playing}
        onLoopDone={() => setIdx((i) => (i + 1) % HIRA_DEMO.length)}
      />

      <div className="flex-1 min-w-0 space-y-2 pb-0.5">
        <div key={item.char} className="nd-editorial-reveal">
          <div className="text-[10px] font-bold uppercase tracking-[0.14em] text-[var(--accent)]">
            Hiragana · Garis Melengkung
          </div>
          <div className="flex items-baseline gap-2 mt-0.5">
            <span className="text-xl sm:text-2xl font-extrabold text-white leading-none">{item.romaji}</span>
            <span className="text-xs text-white/80 truncate">
              <span translate="no" className="font-jp font-bold text-white">{item.word}</span> ({item.reading}) = {item.meaning}
            </span>
          </div>
        </div>

        <div translate="no" className="notranslate flex items-center gap-1.5">
          {HIRA_DEMO.map((d, i) => (
            <button
              key={d.char}
              type="button"
              onClick={() => setIdx(i)}
              className={`w-7 h-7 rounded-lg font-jp text-xs font-bold border transition cursor-pointer ${
                i === idx
                  ? 'border-[var(--accent)] bg-[var(--accent)] text-white'
                  : 'border-white/15 bg-[#0d1016]/75 text-white/75 hover:text-white'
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
   OVERLAY 3: Katakana — Geometric KanjiVG + Tokyo Café Loanwords
   ============================================================================ */
const KATA_DEMO = [
  { char: 'コ', word: 'コーヒー', reading: 'kōhī', meaning: 'Kopi' },
  { char: 'カ', word: 'カメラ', reading: 'kamera', meaning: 'Kamera' },
  { char: 'ア', word: 'アニメ', reading: 'anime', meaning: 'Anime' },
  { char: 'サ', word: 'サッカー', reading: 'sakkā', meaning: 'Sepak bola' },
  { char: 'イ', word: 'インドネシア', reading: 'Indoneshia', meaning: 'Indonesia' },
];

const OverlayKatakana: React.FC<{ playing: boolean }> = ({ playing }) => {
  const [idx, setIdx] = useState(0);
  const item = KATA_DEMO[idx];

  return (
    <div className="w-full flex items-end gap-3.5 sm:gap-4">
      <StrokeFilm
        char={item.char}
        playing={playing}
        angular
        onLoopDone={() => setIdx((i) => (i + 1) % KATA_DEMO.length)}
      />

      <div className="flex-1 min-w-0 space-y-2 pb-0.5">
        <div key={item.char} className="nd-editorial-reveal">
          <div className="text-[10px] font-bold uppercase tracking-[0.14em] text-sky-400">
            Katakana · Kata Serapan
          </div>
          <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5 mt-0.5">
            <span translate="no" className="notranslate font-jp text-lg sm:text-xl font-bold text-white leading-tight">
              {item.word}
            </span>
            <span className="text-xs text-white/80">
              {item.reading} · <strong className="text-white">{item.meaning}</strong>
            </span>
          </div>
        </div>

        <div translate="no" className="notranslate flex items-center gap-1.5">
          {KATA_DEMO.map((d, i) => (
            <button
              key={d.char}
              type="button"
              onClick={() => setIdx(i)}
              className={`w-7 h-7 rounded-md font-jp text-xs font-bold border transition cursor-pointer ${
                i === idx
                  ? 'border-sky-400 bg-sky-500 text-white'
                  : 'border-white/15 bg-[#0d1016]/75 text-white/75 hover:text-white'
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
   OVERLAY 4: Kanji & Romaji — Live KanjiVG Drawing directly over Nature Landscape!
   ============================================================================ */
const KANJI_DEMO = [
  { char: '山', romaji: 'yama', meaning: 'Gunung' },
  { char: '日', romaji: 'hi / nichi', meaning: 'Matahari / Hari' },
  { char: '木', romaji: 'ki', meaning: 'Pohon' },
  { char: '川', romaji: 'kawa', meaning: 'Sungai' },
];

const OverlayKanjiRomaji: React.FC<{ playing: boolean }> = ({ playing }) => {
  const [idx, setIdx] = useState(0);
  const item = KANJI_DEMO[idx];

  return (
    <div className="w-full flex items-end gap-3.5 sm:gap-4">
      <StrokeFilm
        char={item.char}
        playing={playing}
        sizeClass="w-[74px] h-[74px] sm:w-[88px] sm:h-[88px]"
        onLoopDone={() => setIdx((i) => (i + 1) % KANJI_DEMO.length)}
      />

      <div className="flex-1 min-w-0 space-y-2 pb-0.5">
        <div key={item.char} className="nd-editorial-reveal">
          <div className="text-[10px] font-bold uppercase tracking-[0.14em] text-amber-300">
            Alam Menjadi Kanji
          </div>
          <div className="flex flex-wrap items-center gap-1.5 mt-1">
            <span className="px-2 py-0.5 rounded-md bg-[#0d1016]/80 border border-white/15 text-xs font-bold text-white">
              Kanji: {item.meaning}
            </span>
            <span className="px-2 py-0.5 rounded-md bg-amber-500/25 border border-amber-400/40 text-xs font-bold text-amber-200">
              Romaji: {item.romaji}
            </span>
          </div>
        </div>

        <div translate="no" className="notranslate flex items-center gap-1.5">
          {KANJI_DEMO.map((d, i) => (
            <button
              key={d.char}
              type="button"
              onClick={() => setIdx(i)}
              className={`px-2.5 h-7 rounded-lg font-jp text-xs font-bold border transition cursor-pointer ${
                i === idx
                  ? 'border-amber-400 bg-amber-500 text-zinc-950'
                  : 'border-white/15 bg-[#0d1016]/75 text-white/80 hover:text-white'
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
   OVERLAY 5: 6-Step Zero -> Master Rail anchored over Dawn Pagoda Path
   ============================================================================ */
const ROADMAP_BEATS = [
  { short: 'Hira', title: '01 · Hiragana Dasar', desc: 'Mulai 5 huruf dulu lewat Mode Otomatis (SRS).' },
  { short: 'Kata', title: '02 · Katakana & Lanjutan', desc: 'Kuasai kata serapan, dakuten & bunyi gabungan.' },
  { short: 'Kosa', title: '03 · Kosakata per Bab', desc: 'Hafalkan kosakata inti N5 lewat flashcard.' },
  { short: 'Pola', title: '04 · Pola Kalimat N5', desc: 'Pahami partikel は・を・に & bentuk ます.' },
  { short: 'Kaiwa', title: '05 · Dialog & Nikki', desc: 'Praktik percakapan 2 suara & catatan harian.' },
  { short: 'Kanji', title: '06 · 50 Kanji Dasar', desc: 'Kenali Kanji penting lengkap animasi goresan.' },
];

const OverlayRoadmap: React.FC<{ playing: boolean }> = ({ playing }) => {
  const [step, setStep] = useState(0);

  useEffect(() => {
    if (!playing) return;
    const id = window.setInterval(() => setStep((s) => (s + 1) % ROADMAP_BEATS.length), 2000);
    return () => window.clearInterval(id);
  }, [playing]);

  const current = ROADMAP_BEATS[step];
  const pct = (step / (ROADMAP_BEATS.length - 1)) * 100;

  return (
    <div className="w-full rounded-xl border border-white/15 bg-[#0d1016]/80 px-3.5 py-3 space-y-3 shadow-xl">
      <div key={current.title} className="nd-editorial-reveal flex flex-wrap items-baseline justify-between gap-x-2">
        <span className="text-xs sm:text-sm font-bold text-white">{current.title}</span>
        <span className="text-[11px] text-white/75">{current.desc}</span>
      </div>

      <div className="relative flex items-center justify-between px-1">
        <div className="absolute left-3 right-3 top-3 h-[2px] bg-white/18 rounded-full" />
        <div
          className="absolute left-3 top-3 h-[2px] bg-[var(--accent)] rounded-full transition-[width] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)]"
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
              className="relative z-10 flex flex-col items-center gap-1 cursor-pointer"
            >
              <span
                className={`w-6 h-6 rounded-full text-[10px] font-bold tabular-nums flex items-center justify-center border transition-all duration-300 ${
                  active
                    ? 'bg-[var(--accent)] border-[var(--accent)] text-white scale-110'
                    : reached
                    ? 'bg-[#0d1016] border-[var(--accent)] text-[var(--accent)]'
                    : 'bg-[#0d1016] border-white/25 text-white/60'
                }`}
              >
                {i + 1}
              </span>
              <span className={`text-[9px] font-semibold ${active ? 'text-white' : 'text-white/60'}`}>
                {b.short}
              </span>
            </button>
          );
        })}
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

  // Lock both <html> & <body> scroll while open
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

  // Reset to slide 0 and silently preload next WebP artworks for zero-flicker transitions
  useEffect(() => {
    if (!onboardingOpen) return;
    setSlideIdx(0);
    setPlaying(true);
    SLIDES.forEach((s) => {
      const img = new Image();
      img.src = s.artwork;
    });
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

  const renderOverlay = () => {
    switch (slideIdx) {
      case 0:
        return <OverlayReasons playing={playing} />;
      case 1:
        return <OverlayFourScripts playing={playing} />;
      case 2:
        return <OverlayHiragana playing={playing} />;
      case 3:
        return <OverlayKatakana playing={playing} />;
      case 4:
        return <OverlayKanjiRomaji playing={playing} />;
      default:
        return <OverlayRoadmap playing={playing} />;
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

        {/* Scrollable Content (Full-Bleed Illustrated Cinema Stage + Copy) */}
        <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain">
          {/* Full-Bleed Cinema Visual Frame with Smooth GPU Ken Burns Motion */}
          <div
            className={`relative w-full h-[248px] sm:h-[304px] bg-[#0d1016] border-b border-[var(--border-subtle)] overflow-hidden ${
              playing ? '' : 'nd-paused'
            }`}
          >
            {/* Animated Editorial Artwork Layer */}
            <img
              key={slide.artwork}
              src={slide.artwork}
              alt={slide.artworkAlt}
              decoding="async"
              className={`absolute inset-0 w-full h-full object-cover select-none pointer-events-none ${
                slide.motionVariant === 'a' ? 'nd-ken-burns-a' : 'nd-ken-burns-b'
              }`}
            />

            {/* Balanced Cinema Scrim — lets top artwork breathe while keeping bottom overlay razor-sharp */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0"
              style={{
                background:
                  'linear-gradient(180deg, rgba(10,12,18,0.42) 0%, rgba(10,12,18,0.08) 38%, rgba(10,12,18,0.78) 82%, rgba(10,12,18,0.94) 100%)',
              }}
            />

            {/* Top Controls: Quiet Index + Play/Pause */}
            <div className="absolute top-3 inset-x-3.5 z-10 flex items-center justify-between">
              <span className="px-2 py-0.5 rounded-md bg-black/55 border border-white/12 text-[10px] font-bold tracking-[0.14em] text-white/90 tabular-nums">
                0{slideIdx + 1} / 0{SLIDES.length}
              </span>

              <button
                type="button"
                onClick={() => setPlaying((p) => !p)}
                aria-label={playing ? 'Jeda animasi' : 'Putar animasi'}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-white/15 bg-black/55 hover:bg-black/75 text-[11px] font-semibold text-white transition cursor-pointer"
              >
                {playing ? <Pause className="w-3 h-3" /> : <Play className="w-3 h-3 fill-current text-[var(--accent)]" />}
                {playing ? 'Jeda' : 'Putar'}
              </button>
            </div>

            {/* Bottom Anchored Kinetic Motion Graphic Overlay */}
            <div key={`ov-${slide.id}`} className="absolute inset-x-3.5 sm:inset-x-5 bottom-3.5 sm:bottom-4 z-10 nd-editorial-reveal">
              {renderOverlay()}
            </div>
          </div>

          {/* Clean Editorial Description */}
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
