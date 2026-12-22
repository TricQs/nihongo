import React, { useMemo } from 'react';
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Compass,
  GraduationCap,
  Grid3X3,
  MessageSquareText,
  Sparkles,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { ALL_KANA_ITEMS, HIRAGANA_ITEMS, KATAKANA_ITEMS } from '../data/kanaData';
import { ALL_VOCAB_ITEMS, GRAMMAR_CHAPTERS, KAIWA_SCENARIOS, SENTENCE_BUILDERS } from '../data/lpkData';
import { countMastered } from '../utils/storage';

export const LpkRoadmapPage: React.FC = () => {
  const { progress, navigate } = useApp();

  const metrics = useMemo(() => {
    const hiraBasicIds = HIRAGANA_ITEMS.filter((i) => i.category === 'basic').map((i) => i.id);
    const kataBasicIds = KATAKANA_ITEMS.filter((i) => i.category === 'basic').map((i) => i.id);

    const hiraBasicDone = countMastered(progress.kanaStats, hiraBasicIds);
    const kataBasicDone = countMastered(progress.kanaStats, kataBasicIds);
    const allKanaDone = countMastered(progress.kanaStats);
    const kanaPct = Math.min(100, Math.round(((hiraBasicDone + kataBasicDone) / (hiraBasicIds.length + kataBasicIds.length)) * 100));

    const vocabMastered = Object.values(progress.lpk.vocabStatus).filter((s) => s === 'mastered').length;
    const vocabPct = Math.round((vocabMastered / ALL_VOCAB_ITEMS.length) * 100);

    const grammarDone = progress.lpk.grammarCompleted.length;
    const grammarPct = Math.round((grammarDone / GRAMMAR_CHAPTERS.length) * 100);

    const practiceTotal = SENTENCE_BUILDERS.length + KAIWA_SCENARIOS.length + 3; // +3 nikki goal
    const practiceDone =
      progress.lpk.sentenceSolved.length +
      progress.lpk.kaiwaCompleted.length +
      Math.min(3, progress.lpk.nikkiEntries.length);
    const practicePct = Math.min(100, Math.round((practiceDone / practiceTotal) * 100));

    const readiness = Math.round((kanaPct + vocabPct + grammarPct + practicePct) / 4);

    return {
      hiraBasicDone,
      kataBasicDone,
      allKanaDone,
      kanaPct,
      vocabMastered,
      vocabPct,
      grammarDone,
      grammarPct,
      practiceDone,
      practiceTotal,
      practicePct,
      readiness,
    };
  }, [progress]);

  const steps = [
    {
      num: 1,
      title: 'Kuasai Huruf Hiragana & Katakana',
      tag: 'Fondasi Wajib Ujian Awal',
      desc: 'Pelajari cara baca sekaligus urutan tulis animasi untuk 46 Hiragana dasar & 46 Katakana dasar, lalu lanjut ke Dakuten dan Yōon. Ini syarat utama sebelum masuk materi buku.',
      stat: `${metrics.hiraBasicDone}/46 Hiragana dasar · ${metrics.kataBasicDone}/46 Katakana dasar (${metrics.allKanaDone}/${ALL_KANA_ITEMS.length} total)`,
      pct: metrics.kanaPct,
      icon: <Grid3X3 className="w-5 h-5" />,
      actions: [
        { label: 'Buka Tabel Kana', onClick: () => navigate('kana-table'), primary: false },
        { label: 'Mulai Kuis Kana', onClick: () => navigate('home'), primary: true },
      ],
    },
    {
      num: 2,
      title: 'Hafalkan Kosakata Dasar per Bab (N5)',
      tag: 'Minna no Nihongo Bab 0–10',
      desc: 'Hafalkan kosakata per bab sebelum masuk pola kalimatnya. Gunakan mode Flashcard 3D, dengarkan audio pelafalan asli, dan uji lewat Kuis Kosakata agar menempel di kepala.',
      stat: `${metrics.vocabMastered} / ${ALL_VOCAB_ITEMS.length} kosakata ditandai hafal`,
      pct: metrics.vocabPct,
      icon: <BookOpen className="w-5 h-5" />,
      actions: [{ label: 'Buka Kosakata per Bab', onClick: () => navigate('vocab'), primary: true }],
    },
    {
      num: 3,
      title: 'Pelajari Pola Kalimat Dasar N5',
      tag: 'Tata Bahasa & Partikel',
      desc: 'Pahami fungsi partikel (は, が, を, に, で, へ, と, の, から, まで) dan perubahan kata kerja bentuk ます serta kata sifat い/な langsung dari inti Minna no Nihongo N5.',
      stat: `${metrics.grammarDone} / ${GRAMMAR_CHAPTERS.length} bab pola kalimat selesai`,
      pct: metrics.grammarPct,
      icon: <GraduationCap className="w-5 h-5" />,
      actions: [{ label: 'Belajar Pola Kalimat', onClick: () => navigate('grammar'), primary: true }],
    },
    {
      num: 4,
      title: 'Latihan Menyusun Kalimat, Percakapan & Nikki',
      tag: 'Output Aktif & Bicara',
      desc: 'Biasakan merangkai kalimat sendiri (Sentence Builder), latih dialog nyata LPK (Kaiwa Roleplay), dan tulis catatan harian singkat (Nikki) dengan konverter Romaji → Kana otomatis.',
      stat: `${progress.lpk.sentenceSolved.length}/${SENTENCE_BUILDERS.length} kalimat · ${progress.lpk.kaiwaCompleted.length}/${KAIWA_SCENARIOS.length} kaiwa · ${progress.lpk.nikkiEntries.length} nikki`,
      pct: metrics.practicePct,
      icon: <MessageSquareText className="w-5 h-5" />,
      actions: [{ label: 'Mulai Latihan & Nikki', onClick: () => navigate('practice'), primary: true }],
    },
  ];

  return (
    <div className="max-w-4xl mx-auto space-y-5 pb-12">
      {/* Header Readiness Card */}
      <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-5 sm:p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[var(--accent)]">
              <Compass className="w-4 h-4" />
              Kurikulum Otodidak Sebelum Masuk LPK Jepang
            </div>
            <h1 className="text-2xl font-bold text-[var(--text-primary)]">
              Peta Belajar N5 dari Nol Sampai Siap Kelas
            </h1>
            <p className="text-sm text-[var(--text-secondary)] max-w-2xl">
              Ikuti 4 tahap berurutan ini dari rumah agar saat masuk LPK nanti kamu tidak tertinggal dan bisa langsung melangkah lebih cepat.
            </p>
          </div>

          <div className="shrink-0 flex flex-col items-center justify-center px-5 py-3.5 rounded-2xl border border-[var(--accent)]/35 bg-[var(--accent-soft)]">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
              Kesiapan LPK
            </span>
            <span className="text-3xl font-extrabold text-[var(--accent)] mt-0.5">{metrics.readiness}%</span>
          </div>
        </div>

        <div className="h-2.5 rounded-full bg-[var(--bg-elevated)] overflow-hidden">
          <div
            className="h-full rounded-full transition-all duration-500"
            style={{ width: `${metrics.readiness}%`, backgroundColor: 'var(--accent)' }}
          />
        </div>
      </div>

      {/* 4 Foundation Steps */}
      <div className="space-y-4">
        {steps.map((s) => (
          <div
            key={s.num}
            className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-5 space-y-3.5"
          >
            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
              <div className="flex items-start gap-3.5">
                <div
                  className={`w-11 h-11 rounded-2xl flex items-center justify-center shrink-0 font-bold ${
                    s.pct >= 100
                      ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/40'
                      : 'bg-[var(--accent-soft)] text-[var(--accent)] border border-[var(--accent)]/30'
                  }`}
                >
                  {s.pct >= 100 ? <CheckCircle2 className="w-5 h-5" /> : s.icon}
                </div>
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-xs font-bold text-[var(--accent)]">TAHAP {s.num}</span>
                    <span className="text-[11px] px-2 py-0.5 rounded-full bg-[var(--bg-elevated)] text-[var(--text-secondary)]">
                      {s.tag}
                    </span>
                  </div>
                  <h2 className="text-lg font-bold text-[var(--text-primary)] mt-0.5">{s.title}</h2>
                  <p className="text-sm text-[var(--text-secondary)] mt-1 leading-relaxed">{s.desc}</p>
                </div>
              </div>

              <span className="text-sm font-bold text-[var(--text-primary)] shrink-0 sm:pl-4">
                {s.pct}%
              </span>
            </div>

            <div className="space-y-1.5">
              <div className="h-1.5 rounded-full bg-[var(--bg-elevated)] overflow-hidden">
                <div
                  className="h-full rounded-full transition-all duration-300"
                  style={{
                    width: `${s.pct}%`,
                    backgroundColor: s.pct >= 100 ? '#10b981' : 'var(--accent)',
                  }}
                />
              </div>
              <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                <span className="text-xs text-[var(--text-muted)]">{s.stat}</span>
                <div className="flex flex-wrap gap-2">
                  {s.actions.map((act) => (
                    <button
                      key={act.label}
                      type="button"
                      onClick={act.onClick}
                      className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold transition cursor-pointer ${
                        act.primary
                          ? 'bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-white'
                          : 'bg-[var(--bg-elevated)] border border-[var(--border-strong)] text-[var(--text-primary)] hover:bg-[var(--bg-hover)]'
                      }`}
                    >
                      {act.label}
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Tips rutin belajar otodidak */}
      <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-5">
        <div className="flex items-center gap-2 text-sm font-bold text-[var(--text-primary)] mb-2">
          <Sparkles className="w-4 h-4 text-[var(--accent)]" />
          Rutinitas Harian Rekomendasi (30–45 Menit/Hari)
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs text-[var(--text-secondary)]">
          <div className="p-3 rounded-xl bg-[var(--bg-elevated)]/65 border border-[var(--border-subtle)]">
            <div className="font-bold text-[var(--text-primary)] mb-1">10 Menit · Pemanasan Kana</div>
            Selesaikan target 50 jawaban benar di Kuis Kana + 1 ronde Tahap 8/9 (tulis guratan).
          </div>
          <div className="p-3 rounded-xl bg-[var(--bg-elevated)]/65 border border-[var(--border-subtle)]">
            <div className="font-bold text-[var(--text-primary)] mb-1">15 Menit · 1 Bab Kosakata &amp; Pola</div>
            Hafalkan 10–15 kata lewat Flashcard 3D lalu kerjakan latihan partikel bab tersebut.
          </div>
          <div className="p-3 rounded-xl bg-[var(--bg-elevated)]/65 border border-[var(--border-subtle)]">
            <div className="font-bold text-[var(--text-primary)] mb-1">10 Menit · Output Kalimat &amp; Nikki</div>
            Susun 3 kalimat, tirukan 1 dialog Kaiwa dengan suara lantang, lalu tulis 2 kalimat Nikki.
          </div>
        </div>
      </div>
    </div>
  );
};
