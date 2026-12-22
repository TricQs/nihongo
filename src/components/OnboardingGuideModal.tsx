import React, { useEffect, useRef, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Compass,
  Pause,
  Play,
  Sparkles,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';

interface OnboardingSlide {
  id: string;
  tag: string;
  title: string;
  body: string;
  highlights: { label: string; value: string }[];
  accent: string;
}

const SLIDES: OnboardingSlide[] = [
  {
    id: 'why-japanese',
    tag: 'Pengenalan 01 · Motivasi',
    title: 'Alasan Belajar Bahasa Jepang',
    body: 'Bahasa Jepang semakin populer di Indonesia karena berbagai alasan — mulai dari menyukai bahasa dan budayanya, pop culture seperti anime dan manga, sekadar menambah soft skill baru, melanjutkan sekolah atau studi, hingga berkarier di Jepang dengan penghasilan yen.',
    highlights: [
      { label: 'Budaya & Pop Culture', value: 'Anime, manga, musik & kuliner' },
      { label: 'Studi & Karier', value: 'Beasiswa, soft skill, kerja bergaji yen' },
    ],
    accent: '#10b981',
  },
  {
    id: 'four-scripts',
    tag: 'Pengenalan 02 · Sistem Tulisan',
    title: 'Keunikan & Empat Jenis Huruf Jepang',
    body: 'Keunikan bahasa Jepang yang paling mencolok terlihat dari sistem tulisannya yang menggabungkan empat jenis huruf sekaligus: Hiragana, Katakana, Kanji, dan Romaji. Masing-masing punya peran berbeda — mari kenali satu per satu!',
    highlights: [
      { label: 'Hiragana & Katakana', value: 'Huruf bunyi (Kana) — fondasi wajib' },
      { label: 'Kanji & Romaji', value: 'Simbol makna & jembatan baca pemula' },
    ],
    accent: '#0ea5e9',
  },
  {
    id: 'hiragana',
    tag: 'Huruf 1 dari 4 · Fondasi Utama',
    title: 'Hiragana (ひらがな) — Langkah Pertama',
    body: 'Ciri khas Hiragana adalah garisnya yang bulat dan melengkung lembut. Dipakai untuk kosakata asli Jepang, partikel tata bahasa (は・を・に), serta akhiran kata kerja. Kuasai 46 huruf dasarnya terlebih dahulu sebelum masuk ke materi lain.',
    highlights: [
      { label: 'Bentuk Garis', value: 'Melengkung lembut (あ い う え お)' },
      { label: 'Fungsi Utama', value: 'Kata asli Jepang & struktur kalimat' },
    ],
    accent: '#10b981',
  },
  {
    id: 'katakana',
    tag: 'Huruf 2 dari 4 · Kata Serapan',
    title: 'Katakana (カタカナ) — Kata Asing & Modern',
    body: 'Berbeda dengan Hiragana, Katakana bergaris lurus, tegas, dan bersudut. Dipakai untuk kata serapan dari bahasa asing (misalnya コーヒー kopi, アニメ anime, カメラ kamera), nama negara seperti インドネシア (Indonesia), hingga efek suara di manga.',
    highlights: [
      { label: 'Bentuk Garis', value: 'Lurus & bersudut (ア イ ウ エ オ)' },
      { label: 'Fungsi Utama', value: 'Kata serapan asing & nama luar Jepang' },
    ],
    accent: '#38bdf8',
  },
  {
    id: 'kanji-romaji',
    tag: 'Huruf 3 & 4 · Makna & Jembatan',
    title: 'Kanji (漢字) & Romaji (ローマ字)',
    body: 'Kanji berasal dari gambar benda nyata — satu karakter langsung membawa arti (山 gunung, 日 matahari, 木 pohon, 川 sungai) sehingga kalimat cepat dipahami. Sementara Romaji adalah ejaan alfabet (a, i, u) yang cukup dipakai sebagai jembatan sementara di awal; begitu hafal Kana, biasakan membaca tanpa Romaji.',
    highlights: [
      { label: 'Kanji (漢字)', value: '1 huruf = 1 makna (hemat & cepat dibaca)' },
      { label: 'Romaji (A-Z)', value: 'Bantu baca di awal, lepas setelah lancar Kana' },
    ],
    accent: '#f59e0b',
  },
  {
    id: 'roadmap',
    tag: 'Mulai Sekarang · Dari Nol → Master',
    title: 'Alur Belajar Santai tapi Konsisten',
    body: 'Tidak perlu bingung harus mulai dari mana. Buka menu Jalur Belajar, pakai Mode Otomatis (SRS) yang memulai dari 5 huruf saja, lalu lanjut bertahap ke Kosakata per Bab, Pola Kalimat N5, Percakapan 2 suara, hingga 50 Kanji Dasar.',
    highlights: [
      { label: 'Tips Pemula', value: '10–15 menit/hari jauh lebih efektif' },
      { label: 'Tonton Ulang', value: 'Bisa diputar lagi kapan saja di Pengaturan' },
    ],
    accent: '#10b981',
  },
];

function easeInOutSine(x: number): number {
  return -(Math.cos(Math.PI * x) - 1) / 2;
}

function easeOutCubic(x: number): number {
  return 1 - Math.pow(1 - Math.max(0, Math.min(1, x)), 3);
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

/**
 * Pure 2D-canvas kinetic motion graphic engine.
 * - Uses native requestAnimationFrame (automatically silky at 60/90/120/144Hz)
 * - Zero ctx.filter blur / zero DOM mutations per frame -> ultra-light on low-end phones & PCs
 */
function renderScene(
  ctx: CanvasRenderingContext2D,
  sceneIdx: number,
  t: number,
  W: number,
  H: number
) {
  // Subtle dark cinema backdrop
  const bg = ctx.createLinearGradient(0, 0, W, H);
  bg.addColorStop(0, '#0d1016');
  bg.addColorStop(1, '#141923');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  // Fine architectural dot grid (very cheap & clean)
  ctx.fillStyle = 'rgba(255,255,255,0.035)';
  const step = 36;
  const gridShift = (t * 8) % step;
  for (let gx = -step + gridShift; gx < W + step; gx += step) {
    for (let gy = 24; gy < H; gy += step) {
      ctx.fillRect(gx, gy, 1.5, 1.5);
    }
  }

  // Soft ambient radial glow (single lightweight draw)
  const accentColors = ['#10b981', '#0ea5e9', '#10b981', '#38bdf8', '#f59e0b', '#10b981'];
  const col = accentColors[sceneIdx] ?? '#10b981';
  const glowX = W * (0.5 + Math.sin(t * 0.6) * 0.12);
  const glowY = H * (0.48 + Math.cos(t * 0.5) * 0.08);
  const rad = ctx.createRadialGradient(glowX, glowY, 10, glowX, glowY, 210);
  rad.addColorStop(0, `${col}2e`);
  rad.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = rad;
  ctx.fillRect(0, 0, W, H);

  if (sceneIdx === 0) {
    // SCENE 0: Alasan Belajar Bahasa Jepang — Torii silhouette + floating sakura + orbiting goals
    // Drifting sakura petals (12 lightweight bezier petals)
    for (let i = 0; i < 12; i++) {
      const speed = 0.22 + (i % 4) * 0.06;
      const px = ((i * 67 + t * 48 * speed) % (W + 40)) - 20;
      const py = ((i * 41 + t * 24 * speed + Math.sin(t * 1.4 + i) * 18) % (H + 30)) - 15;
      const rot = t * (0.8 + (i % 3) * 0.3) + i;
      ctx.save();
      ctx.translate(px, py);
      ctx.rotate(rot);
      ctx.fillStyle = i % 2 === 0 ? 'rgba(244,114,182,0.42)' : 'rgba(251,191,36,0.28)';
      ctx.beginPath();
      ctx.ellipse(0, 0, 6.5, 3.2, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Center minimalist rising sun & torii gate
    const cx = W / 2;
    const cy = H / 2 + 6;
    const pulse = 1 + Math.sin(t * 2.1) * 0.025;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(pulse, pulse);

    // Sun halo
    ctx.beginPath();
    ctx.arc(0, -10, 62, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(16, 185, 129, 0.14)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(16, 185, 129, 0.45)';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // Crisp Torii gate vector
    ctx.fillStyle = '#f4f5f7';
    drawRoundedRect(ctx, -56, -42, 112, 9, 4);
    ctx.fill();
    drawRoundedRect(ctx, -44, -22, 88, 6, 3);
    ctx.fill();
    ctx.fillRect(-34, -36, 9, 76);
    ctx.fillRect(25, -36, 9, 76);
    ctx.fillStyle = '#10b981';
    ctx.fillRect(-4, -34, 8, 13);
    ctx.restore();

    // 4 smooth orbiting reason pills
    const reasons = [
      { jp: '文化', sub: 'Budaya', angle: 0 },
      { jp: 'アニメ', sub: 'Anime & Manga', angle: Math.PI / 2 },
      { jp: '留学', sub: 'Studi & Skill', angle: Math.PI },
      { jp: '¥ Yen', sub: 'Karier Jepang', angle: (Math.PI * 3) / 2 },
    ];
    reasons.forEach((r, idx) => {
      const a = r.angle + t * 0.45;
      const rx = cx + Math.cos(a) * 195;
      const ry = cy + Math.sin(a) * 86;
      const bob = Math.sin(t * 2.2 + idx) * 3.5;

      drawRoundedRect(ctx, rx - 58, ry - 22 + bob, 116, 44, 12);
      ctx.fillStyle = 'rgba(21, 24, 30, 0.92)';
      ctx.fill();
      ctx.strokeStyle = idx === 3 ? 'rgba(245, 158, 11, 0.55)' : 'rgba(16, 185, 129, 0.45)';
      ctx.lineWidth = 1.25;
      ctx.stroke();

      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.font = '700 14px "Noto Sans JP", sans-serif';
      ctx.fillStyle = '#f4f5f7';
      ctx.fillText(r.jp, rx, ry - 6 + bob);
      ctx.font = '600 10px Inter, sans-serif';
      ctx.fillStyle = '#a1a6b3';
      ctx.fillText(r.sub, rx, ry + 11 + bob);
    });
  } else if (sceneIdx === 1) {
    // SCENE 1: 4 Jenis Huruf Jepang — Synchronized glowing 4-card showcase + live sentence breakdown
    const scripts = [
      { name: 'Hiragana', sample: 'にほんご', tag: 'Melengkung', color: '#10b981' },
      { name: 'Katakana', sample: 'アニメ', tag: 'Tegas', color: '#38bdf8' },
      { name: 'Kanji', sample: '日本', tag: 'Makna', color: '#f59e0b' },
      { name: 'Romaji', sample: 'Nihongo', tag: 'Latin', color: '#a78bfa' },
    ];

    const phase = (t * 0.65) % 4;
    const activeIdx = Math.floor(phase);
    const localP = phase - activeIdx;

    // Top sentence banner showing all 4 scripts harmoniously
    drawRoundedRect(ctx, 74, 36, W - 148, 56, 14);
    ctx.fillStyle = 'rgba(21, 24, 30, 0.9)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.09)';
    ctx.lineWidth = 1;
    ctx.stroke();

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = '700 22px "Noto Sans JP", sans-serif';
    ctx.fillStyle = activeIdx === 2 ? '#f59e0b' : '#e5e7eb';
    ctx.fillText('私', 180, 64);
    ctx.fillStyle = activeIdx === 0 ? '#10b981' : '#e5e7eb';
    ctx.fillText('は', 216, 64);
    ctx.fillStyle = activeIdx === 1 ? '#38bdf8' : '#e5e7eb';
    ctx.fillText('アニメ', 284, 64);
    ctx.fillStyle = activeIdx === 0 ? '#10b981' : '#e5e7eb';
    ctx.fillText('がすき', 376, 64);
    ctx.font = '600 13px Inter, sans-serif';
    ctx.fillStyle = activeIdx === 3 ? '#a78bfa' : '#717786';
    ctx.fillText('(Watashi wa anime ga suki)', 480, 65);

    // 4 script cards with silky spring lift on the active script
    const cardW = 128;
    const cardH = 148;
    const gap = 16;
    const startX = (W - (cardW * 4 + gap * 3)) / 2;
    const baseY = 132;

    scripts.forEach((sc, i) => {
      const isAct = i === activeIdx;
      const lift = isAct ? Math.sin(Math.min(1, localP * 1.6) * Math.PI) * 8 + 6 : 0;
      const x = startX + i * (cardW + gap);
      const y = baseY - lift;

      drawRoundedRect(ctx, x, y, cardW, cardH, 16);
      ctx.fillStyle = isAct ? `${sc.color}22` : 'rgba(21, 24, 30, 0.85)';
      ctx.fill();
      ctx.strokeStyle = isAct ? sc.color : 'rgba(255,255,255,0.09)';
      ctx.lineWidth = isAct ? 2 : 1;
      ctx.stroke();

      // Number tag
      ctx.font = '700 10px Inter, sans-serif';
      ctx.fillStyle = isAct ? sc.color : '#717786';
      ctx.fillText(`0${i + 1} · ${sc.tag.toUpperCase()}`, x + cardW / 2, y + 24);

      // Sample glyph
      ctx.font = i === 3 ? '700 20px Inter, sans-serif' : '700 24px "Noto Sans JP", sans-serif';
      ctx.fillStyle = '#f4f5f7';
      ctx.fillText(sc.sample, x + cardW / 2, y + 76);

      // Name
      ctx.font = '700 13px Inter, sans-serif';
      ctx.fillStyle = isAct ? '#ffffff' : '#a1a6b3';
      ctx.fillText(sc.name, x + cardW / 2, y + 122);
    });
  } else if (sceneIdx === 2) {
    // SCENE 2: Hiragana — Smooth flowing calligraphy ribbon & vowel loop (あ い う え お)
    const chars = [
      { k: 'あ', r: 'a', note: 'bulat lembut' },
      { k: 'い', r: 'i', note: 'dua lengkung' },
      { k: 'う', r: 'u', note: 'telinga miring' },
      { k: 'え', r: 'e', note: 'enerjik' },
      { k: 'お', r: 'o', note: 'lingkar bawah' },
    ];
    const phase = (t * 0.55) % chars.length;
    const idx = Math.floor(phase);
    const frac = phase - idx;
    const fade = frac < 0.15 ? easeOutCubic(frac / 0.15) : frac > 0.85 ? easeOutCubic((1 - frac) / 0.15) : 1;

    // Flowing organic sine ribbon across background (evoking curved Hiragana brush motion)
    for (let layer = 0; layer < 2; layer++) {
      ctx.beginPath();
      for (let x = 0; x <= W; x += 12) {
        const y =
          H * 0.52 +
          Math.sin(x * 0.012 + t * (1.8 + layer * 0.5) + layer * 2) * (28 + layer * 14) +
          Math.cos(x * 0.006 - t * 1.1) * 14;
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.strokeStyle = layer === 0 ? 'rgba(16, 185, 129, 0.35)' : 'rgba(52, 211, 153, 0.16)';
      ctx.lineWidth = layer === 0 ? 3 : 1.5;
      ctx.stroke();
    }

    // Center calligraphy tile
    const cx = W / 2;
    const cy = H / 2 - 8;
    drawRoundedRect(ctx, cx - 86, cy - 86, 172, 172, 26);
    ctx.fillStyle = 'rgba(21, 24, 30, 0.94)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(16, 185, 129, 0.5)';
    ctx.lineWidth = 2;
    ctx.stroke();

    // Animated circular stroke ring
    ctx.beginPath();
    ctx.arc(cx, cy, 74, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * easeInOutSine(frac));
    ctx.strokeStyle = 'rgba(16, 185, 129, 0.45)';
    ctx.lineWidth = 3;
    ctx.lineCap = 'round';
    ctx.stroke();

    // Active Hiragana character
    ctx.save();
    ctx.globalAlpha = fade;
    const sc = 0.92 + fade * 0.08;
    ctx.translate(cx, cy - 6);
    ctx.scale(sc, sc);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = '700 84px "Noto Sans JP", sans-serif';
    ctx.fillStyle = '#f4f5f7';
    ctx.fillText(chars[idx].k, 0, 0);
    ctx.restore();

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = '700 15px Inter, sans-serif';
    ctx.fillStyle = '#10b981';
    ctx.fillText(`${chars[idx].r}  ·  ${chars[idx].note}`, cx, cy + 56);

    // Bottom 5 vowel pills
    chars.forEach((c, i) => {
      const px = W / 2 - 120 + i * 60;
      const py = H - 36;
      const act = i === idx;
      drawRoundedRect(ctx, px - 22, py - 15, 44, 30, 9);
      ctx.fillStyle = act ? '#10b981' : 'rgba(28, 32, 40, 0.9)';
      ctx.fill();
      ctx.font = '700 14px "Noto Sans JP", sans-serif';
      ctx.fillStyle = act ? '#ffffff' : '#a1a6b3';
      ctx.fillText(c.k, px, py);
    });
  } else if (sceneIdx === 3) {
    // SCENE 3: Katakana — Crisp geometric lines + gliding everyday loanword stream
    // Sharp angular animated background strokes
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.2)';
    ctx.lineWidth = 1.5;
    for (let i = 0; i < 6; i++) {
      const shift = ((t * 55 + i * 120) % (W + 180)) - 90;
      ctx.beginPath();
      ctx.moveTo(shift, 20);
      ctx.lineTo(shift + 54, H - 20);
      ctx.stroke();
    }

    const loanwords = [
      { jp: 'コーヒー', romaji: 'kōhī', id: 'Kopi' },
      { jp: 'アニメ', romaji: 'anime', id: 'Anime' },
      { jp: 'カメラ', romaji: 'kamera', id: 'Kamera' },
      { jp: 'インドネシア', romaji: 'Indoneshia', id: 'Indonesia' },
      { jp: 'ラーメン', romaji: 'rāmen', id: 'Ramen' },
    ];

    // Smooth horizontal marquee lane 1 (top) & active showcase card center
    const phase = (t * 0.5) % loanwords.length;
    const idx = Math.floor(phase);
    const frac = phase - idx;
    const fade = frac < 0.14 ? easeOutCubic(frac / 0.14) : frac > 0.86 ? easeOutCubic((1 - frac) / 0.14) : 1;

    // Top geometric katakana row
    const katas = ['ア', 'イ', 'ウ', 'エ', 'オ'];
    katas.forEach((k, i) => {
      const px = W / 2 - 140 + i * 70;
      const py = 58 + Math.sin(t * 2.5 + i * 0.9) * 4;
      drawRoundedRect(ctx, px - 24, py - 24, 48, 48, 10);
      ctx.fillStyle = i === idx ? 'rgba(56, 189, 248, 0.22)' : 'rgba(21, 24, 30, 0.88)';
      ctx.fill();
      ctx.strokeStyle = i === idx ? '#38bdf8' : 'rgba(255,255,255,0.09)';
      ctx.lineWidth = i === idx ? 1.8 : 1;
      ctx.stroke();
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.font = '700 22px "Noto Sans JP", sans-serif';
      ctx.fillStyle = i === idx ? '#38bdf8' : '#e5e7eb';
      ctx.fillText(k, px, py);
    });

    // Featured loanword card
    const cx = W / 2;
    const cy = 204;
    const slideX = (0.5 - easeInOutSine(Math.min(1, frac * 1.2))) * -14;
    ctx.save();
    ctx.globalAlpha = fade;
    drawRoundedRect(ctx, cx - 175 + slideX, cy - 66, 350, 132, 18);
    ctx.fillStyle = 'rgba(21, 24, 30, 0.94)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.45)';
    ctx.lineWidth = 1.6;
    ctx.stroke();

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = '700 10px Inter, sans-serif';
    ctx.fillStyle = '#38bdf8';
    ctx.fillText('CONTOH KATA SERAPAN KATAKANA', cx + slideX, cy - 40);

    ctx.font = '700 34px "Noto Sans JP", sans-serif';
    ctx.fillStyle = '#f4f5f7';
    ctx.fillText(loanwords[idx].jp, cx + slideX, cy + 2);

    ctx.font = '600 13px Inter, sans-serif';
    ctx.fillStyle = '#a1a6b3';
    ctx.fillText(`${loanwords[idx].romaji}  =  ${loanwords[idx].id}`, cx + slideX, cy + 40);
    ctx.restore();
  } else if (sceneIdx === 4) {
    // SCENE 4: Kanji pictograph-to-character morph + Romaji bridge
    const items = [
      { kanji: '山', romaji: 'yama', meaning: 'Gunung', type: 'mountain' as const },
      { kanji: '日', romaji: 'hi / nichi', meaning: 'Matahari / Hari', type: 'sun' as const },
      { kanji: '木', romaji: 'ki', meaning: 'Pohon', type: 'tree' as const },
      { kanji: '川', romaji: 'kawa', meaning: 'Sungai', type: 'river' as const },
    ];
    const phase = (t * 0.48) % items.length;
    const idx = Math.floor(phase);
    const frac = phase - idx;
    const fade = frac < 0.14 ? easeOutCubic(frac / 0.14) : frac > 0.86 ? easeOutCubic((1 - frac) / 0.14) : 1;
    const item = items[idx];

    ctx.save();
    ctx.globalAlpha = fade;

    // Left box: Pictograph illustration
    const leftX = 186;
    const rightX = W - 186;
    const midY = 152;

    drawRoundedRect(ctx, leftX - 78, midY - 78, 156, 156, 20);
    ctx.fillStyle = 'rgba(21, 24, 30, 0.92)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(245, 158, 11, 0.4)';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    ctx.strokeStyle = '#fbbf24';
    ctx.lineWidth = 4;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    if (item.type === 'mountain') {
      ctx.moveTo(leftX - 46, midY + 26);
      ctx.lineTo(leftX - 24, midY - 12);
      ctx.lineTo(leftX - 10, midY + 8);
      ctx.lineTo(leftX, midY - 36);
      ctx.lineTo(leftX + 14, midY + 6);
      ctx.lineTo(leftX + 28, midY - 14);
      ctx.lineTo(leftX + 46, midY + 26);
      ctx.moveTo(leftX - 48, midY + 26);
      ctx.lineTo(leftX + 48, midY + 26);
    } else if (item.type === 'sun') {
      ctx.arc(leftX, midY, 26, 0, Math.PI * 2);
      for (let r = 0; r < 8; r++) {
        const ang = (r * Math.PI) / 4 + t * 0.6;
        ctx.moveTo(leftX + Math.cos(ang) * 34, midY + Math.sin(ang) * 34);
        ctx.lineTo(leftX + Math.cos(ang) * 44, midY + Math.sin(ang) * 44);
      }
    } else if (item.type === 'tree') {
      ctx.moveTo(leftX, midY - 40);
      ctx.lineTo(leftX, midY + 38);
      ctx.moveTo(leftX - 36, midY - 8);
      ctx.lineTo(leftX + 36, midY - 8);
      ctx.moveTo(leftX, midY - 8);
      ctx.lineTo(leftX - 32, midY + 28);
      ctx.moveTo(leftX, midY - 8);
      ctx.lineTo(leftX + 32, midY + 28);
    } else {
      for (let s = -1; s <= 1; s++) {
        const sx = leftX + s * 24;
        const wave = Math.sin(t * 3 + s) * 4;
        ctx.moveTo(sx, midY - 34);
        ctx.quadraticCurveTo(sx + wave, midY, sx - 6, midY + 36);
      }
    }
    ctx.stroke();

    // Animated transformation arrow in center
    const arrowProgress = easeInOutSine((t * 1.4) % 1);
    ctx.strokeStyle = 'rgba(245, 158, 11, 0.55)';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(leftX + 94, midY);
    ctx.lineTo(rightX - 94, midY);
    ctx.stroke();

    const dotX = leftX + 94 + (rightX - leftX - 188) * arrowProgress;
    ctx.beginPath();
    ctx.arc(dotX, midY, 5, 0, Math.PI * 2);
    ctx.fillStyle = '#fbbf24';
    ctx.fill();

    // Right box: Real Kanji
    drawRoundedRect(ctx, rightX - 78, midY - 78, 156, 156, 20);
    ctx.fillStyle = 'rgba(245, 158, 11, 0.14)';
    ctx.fill();
    ctx.strokeStyle = '#f59e0b';
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = '700 84px "Noto Sans JP", sans-serif';
    ctx.fillStyle = '#f4f5f7';
    ctx.fillText(item.kanji, rightX, midY + 2);

    // Bottom Romaji phonetic bridge pill
    drawRoundedRect(ctx, W / 2 - 170, H - 68, 340, 40, 12);
    ctx.fillStyle = 'rgba(21, 24, 30, 0.92)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.1)';
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.font = '700 13px Inter, sans-serif';
    ctx.fillStyle = '#fbbf24';
    ctx.fillText(`Romaji: ${item.romaji}  ·  Arti: ${item.meaning}`, W / 2, H - 48);

    ctx.restore();
  } else {
    // SCENE 5: 6-step Zero -> Master luminous journey
    const nodes = [
      { label: 'Hiragana', sub: 'あ–ん' },
      { label: 'Katakana', sub: 'ア–ン' },
      { label: 'Kosakata', sub: 'Bab 0–10' },
      { label: 'Pola N5', sub: 'は・を・に' },
      { label: 'Kaiwa', sub: '2 Suara' },
      { label: 'Kanji', sub: '50 N5' },
    ];
    const startX = 68;
    const endX = W - 68;
    const stepX = (endX - startX) / (nodes.length - 1);
    const cy = H / 2;

    // Curved connecting track
    ctx.beginPath();
    for (let x = startX; x <= endX; x += 8) {
      const p = (x - startX) / (endX - startX);
      const y = cy + Math.sin(p * Math.PI * 2) * 32;
      if (x === startX) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.strokeStyle = 'rgba(255,255,255,0.12)';
    ctx.lineWidth = 3;
    ctx.stroke();

    // Smooth traveling comet along the 6-step path
    const travel = (t * 0.24) % 1;
    const cometX = startX + (endX - startX) * travel;
    ctx.beginPath();
    for (let x = startX; x <= cometX; x += 6) {
      const p = (x - startX) / (endX - startX);
      const y = cy + Math.sin(p * Math.PI * 2) * 32;
      if (x === startX) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.strokeStyle = '#10b981';
    ctx.lineWidth = 3.5;
    ctx.lineCap = 'round';
    ctx.stroke();

    const cometY = cy + Math.sin(travel * Math.PI * 2) * 32;
    ctx.beginPath();
    ctx.arc(cometX, cometY, 7, 0, Math.PI * 2);
    ctx.fillStyle = '#34d399';
    ctx.fill();

    // Draw 6 milestone nodes
    nodes.forEach((n, i) => {
      const p = i / (nodes.length - 1);
      const nx = startX + i * stepX;
      const ny = cy + Math.sin(p * Math.PI * 2) * 32;
      const reached = travel >= p - 0.03;

      ctx.beginPath();
      ctx.arc(nx, ny, reached ? 19 : 16, 0, Math.PI * 2);
      ctx.fillStyle = reached ? '#10b981' : '#1c2028';
      ctx.fill();
      ctx.strokeStyle = reached ? '#6ee7b7' : 'rgba(255,255,255,0.18)';
      ctx.lineWidth = 2;
      ctx.stroke();

      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.font = '700 12px Inter, sans-serif';
      ctx.fillStyle = reached ? '#ffffff' : '#a1a6b3';
      ctx.fillText(String(i + 1), nx, ny);

      const textBelow = i % 2 === 0;
      const ty = textBelow ? ny + 38 : ny - 38;
      ctx.font = '700 12px Inter, sans-serif';
      ctx.fillStyle = reached ? '#f4f5f7' : '#a1a6b3';
      ctx.fillText(n.label, nx, ty);
      ctx.font = '600 10px "Noto Sans JP", Inter, sans-serif';
      ctx.fillStyle = reached ? '#34d399' : '#717786';
      ctx.fillText(n.sub, nx, ty + 15);
    });
  }
}

export const OnboardingGuideModal: React.FC = () => {
  const { onboardingOpen, closeOnboarding, navigate } = useApp();
  const [slideIdx, setSlideIdx] = useState(0);
  const [playing, setPlaying] = useState(true);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const touchStartX = useRef<number | null>(null);
  const timeRef = useRef(0);

  // Lock background scroll while modal is open
  useEffect(() => {
    if (!onboardingOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prev;
    };
  }, [onboardingOpen]);

  // Reset to slide 0 when re-opened
  useEffect(() => {
    if (onboardingOpen) {
      setSlideIdx(0);
      setPlaying(true);
      timeRef.current = 0;
    }
  }, [onboardingOpen]);

  // Keyboard navigation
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

  // High-FPS smooth canvas animation loop (zero work when paused / hidden / closed)
  useEffect(() => {
    if (!onboardingOpen) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d', { alpha: false });
    if (!ctx) return;

    const W = 640;
    const H = 320;
    const dpr = Math.min(window.devicePixelRatio || 1, 1.75);
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    let rafId = 0;
    let lastTs = performance.now();

    const frame = (now: number) => {
      const dt = Math.min(0.05, (now - lastTs) / 1000);
      lastTs = now;
      if (playing && !document.hidden) {
        timeRef.current += reducedMotion ? dt * 0.2 : dt;
      }
      renderScene(ctx, slideIdx, timeRef.current, W, H);
      if (playing) {
        rafId = window.requestAnimationFrame(frame);
      }
    };

    renderScene(ctx, slideIdx, timeRef.current, W, H);
    if (playing) {
      rafId = window.requestAnimationFrame(frame);
    }

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [onboardingOpen, slideIdx, playing]);

  if (!onboardingOpen) return null;

  const slide = SLIDES[slideIdx];
  const isLast = slideIdx === SLIDES.length - 1;

  const handleFinish = (goRoadmap: boolean) => {
    closeOnboarding();
    if (goRoadmap) navigate('lpk-roadmap');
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
        {/* Top Story-Style Slide Progress Indicators */}
        <div className="px-4 pt-3.5 pb-2.5 flex items-center gap-2 border-b border-[var(--border-subtle)] bg-[var(--bg-sidebar)]">
          <div className="flex-1 grid grid-cols-6 gap-1.5">
            {SLIDES.map((s, idx) => (
              <button
                key={s.id}
                type="button"
                onClick={() => setSlideIdx(idx)}
                aria-label={`Slide ${idx + 1}: ${s.title}`}
                className="h-1.5 rounded-full overflow-hidden bg-[var(--bg-elevated)] cursor-pointer"
              >
                <span
                  className="block h-full rounded-full transition-all duration-300"
                  style={{
                    width: idx <= slideIdx ? '100%' : '0%',
                    backgroundColor: idx === slideIdx ? slide.accent : 'var(--accent)',
                    opacity: idx === slideIdx ? 1 : 0.45,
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

        {/* Scrollable Body (Video Canvas + Description) */}
        <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain">
          {/* Smooth Looping Motion Visual Frame */}
          <div className="relative bg-[#0d1016] border-b border-[var(--border-subtle)] aspect-[2/1] w-full overflow-hidden">
            <canvas
              ref={canvasRef}
              className="block w-full h-full"
              aria-hidden="true"
            />

            {/* Minimalist Playback Badge & Play/Pause Control */}
            <div className="absolute top-2.5 left-3 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-black/55 border border-white/10 text-[10px] font-semibold text-white/90">
              <span
                className={`w-1.5 h-1.5 rounded-full ${playing ? 'bg-emerald-400 animate-pulse' : 'bg-zinc-400'}`}
              />
              {slideIdx + 1} / {SLIDES.length}
            </div>

            <button
              type="button"
              onClick={() => setPlaying((p) => !p)}
              aria-label={playing ? 'Jeda animasi' : 'Putar animasi'}
              className="absolute bottom-2.5 right-3 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-black/60 hover:bg-black/80 border border-white/15 text-[11px] font-semibold text-white transition cursor-pointer"
            >
              {playing ? <Pause className="w-3 h-3" /> : <Play className="w-3 h-3 fill-current" />}
              {playing ? 'Jeda' : 'Putar'}
            </button>
          </div>

          {/* Crisp Slide Content */}
          <div className="p-4 sm:p-5 space-y-3.5">
            <div className="space-y-1">
              <div
                className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider"
                style={{ color: slide.accent }}
              >
                <Sparkles className="w-3.5 h-3.5" />
                {slide.tag}
              </div>
              <h2 className="text-lg sm:text-xl font-bold tracking-tight text-[var(--text-primary)] leading-snug">
                {slide.title}
              </h2>
            </div>

            <p className="text-xs sm:text-sm text-[var(--text-secondary)] leading-relaxed">
              {slide.body}
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-0.5">
              {slide.highlights.map((h) => (
                <div
                  key={h.label}
                  className="p-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)]/65"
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

        {/* Bottom Action Footer */}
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
