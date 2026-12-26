import React, { useMemo } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  PlayCircle,
  Sparkles,
} from 'lucide-react';
import {
  JalurBelajarIcon,
  KaiwaIcon,
  KanjiIcon,
  KonjugasiIcon,
  KosakataIcon,
  LatihanKanaIcon,
  PolaKalimatIcon,
  SimulasiN5Icon,
  TabelKanaIcon,
  TerjemahanIcon,
} from '../components/icons/NihongoIcons';
import { useApp } from '../context/AppContext';
import { CONJUGATION_DRILLS } from '../data/conjugationData';
import { ALL_KANA_ITEMS, HIRAGANA_ITEMS, KATAKANA_ITEMS } from '../data/kanaData';
import { KANJI_N5_LIST } from '../data/kanjiData';
import { ALL_VOCAB_ITEMS, GRAMMAR_CHAPTERS, KAIWA_SCENARIOS, SENTENCE_BUILDERS } from '../data/curriculumData';
import { countMastered, getDueSrsIds, selectAutoCharacters } from '../utils/storage';

export const RoadmapPage: React.FC = () => {
  const { progress, navigate, startQuiz, settings, openOnboarding } = useApp();

  const metrics = useMemo(() => {
    const hiraBasicIds = HIRAGANA_ITEMS.filter((i) => i.category === 'basic').map((i) => i.id);
    const kataBasicIds = KATAKANA_ITEMS.filter((i) => i.category === 'basic').map((i) => i.id);

    const hiraBasicDone = countMastered(progress.kanaStats, hiraBasicIds);
    const kataBasicDone = countMastered(progress.kanaStats, kataBasicIds);
    const allKanaDone = countMastered(progress.kanaStats);

    const hiraPct = Math.round((hiraBasicDone / hiraBasicIds.length) * 100);
    const kataPct = Math.round((kataBasicDone / kataBasicIds.length) * 100);

    const vocabMastered = Object.values(progress.curriculum.vocabStatus).filter((s) => s === 'mastered').length;
    const vocabPct = Math.round((vocabMastered / ALL_VOCAB_ITEMS.length) * 100);

    const grammarDone = progress.curriculum.grammarCompleted.length;
    const grammarPct = Math.round((grammarDone / GRAMMAR_CHAPTERS.length) * 100);

    const practiceTotal = SENTENCE_BUILDERS.length + KAIWA_SCENARIOS.length + 3;
    const practiceDone =
      progress.curriculum.sentenceSolved.length +
      progress.curriculum.kaiwaCompleted.length +
      Math.min(3, progress.curriculum.nikkiEntries.length);
    const practicePct = Math.min(100, Math.round((practiceDone / practiceTotal) * 100));

    const kanjiDone = (progress.curriculum.kanjiMastered ?? []).length;
    const kanjiPct = Math.round((kanjiDone / KANJI_N5_LIST.length) * 100);

    const conjDone = (progress.curriculum.conjugationSolved ?? []).length;
    const conjPct = Math.round((conjDone / CONJUGATION_DRILLS.length) * 100);

    const dueVocabCount = getDueSrsIds(progress.curriculum.vocabSrs).length;
    const dueKanjiCount = getDueSrsIds(progress.curriculum.kanjiSrs).length;

    const overall = Math.round((hiraPct + kataPct + vocabPct + grammarPct + conjPct + practicePct + kanjiPct) / 7);

    return {
      hiraBasicDone,
      kataBasicDone,
      allKanaDone,
      hiraPct,
      kataPct,
      vocabMastered,
      vocabPct,
      grammarDone,
      grammarPct,
      conjDone,
      conjPct,
      dueVocabCount,
      dueKanjiCount,
      practiceDone,
      practiceTotal,
      practicePct,
      kanjiDone,
      kanjiPct,
      overall,
    };
  }, [progress]);

  // Smart Next-Step Recommendation for complete beginners
  const nextRecommendation = useMemo(() => {
    if (metrics.hiraPct < 80) {
      return {
        badge: 'Langkah Terbaik Sekarang · Tahap 1',
        title: 'Mulai Hafalkan 46 Hiragana Dasar (5 Huruf Dulu)',
        desc: 'Jangan terburu-buru. Buka Tabel Kana untuk melihat animasi goresan + jembatan keledai, lalu latih otomatis 5 huruf per baris sampai hafal di luar kepala.',
        ctaLabel: 'Latih Hiragana Otomatis Sekarang',
        action: () =>
          startQuiz({
            chars: selectAutoCharacters(progress.kanaStats),
            stages: settings.enabledStages.length ? settings.enabledStages : [1, 2, 3, 4],
            startStage: 1,
            label: 'Mode Otomatis SRS',
          }),
      };
    }
    if (metrics.kataPct < 80) {
      return {
        badge: 'Langkah Terbaik Sekarang · Tahap 2',
        title: 'Lanjutkan ke 46 Katakana Dasar',
        desc: 'Hiragana dasarmu sudah kuat. Sekarang kuasai Katakana agar bisa membaca nama, kata serapan, menu, dan kosakata modern Jepang.',
        ctaLabel: 'Pilih & Latih Katakana',
        action: () => navigate('home'),
      };
    }
    if (metrics.vocabPct < 60) {
      return {
        badge: 'Langkah Terbaik Sekarang · Tahap 3',
        title: 'Hafalkan Kosakata Dasar Bab 0–10',
        desc: 'Gunakan Flashcard 3D dan Kuis per bab. Kuasai minimal 10–15 kata per hari sebelum menyusun kalimat.',
        ctaLabel: 'Buka Kosakata per Bab',
        action: () => navigate('vocab'),
      };
    }
    if (metrics.grammarPct < 70) {
      return {
        badge: 'Langkah Terbaik Sekarang · Tahap 4',
        title: 'Pahami Pola Kalimat & Partikel N5',
        desc: 'Pelajari partikel inti (は, が, を, に, で, へ) dan kerjakan latihan partikel langsung di tiap bab.',
        ctaLabel: 'Buka Pola Kalimat N5',
        action: () => navigate('grammar'),
      };
    }
    if (metrics.practicePct < 70) {
      return {
        badge: 'Langkah Terbaik Sekarang · Tahap 5',
        title: 'Praktik Susun Kalimat, Roleplay & Nikki',
        desc: 'Ubah teori jadi kebiasaan aktif: susun kalimat, latih percakapan 2 suara, dan tulis 2–3 kalimat catatan harian.',
        ctaLabel: 'Mulai Praktik Aktif',
        action: () => navigate('practice'),
      };
    }
    return {
      badge: 'Langkah Terbaik Sekarang · Tahap 6',
      title: 'Kuasai 50 Kanji Dasar N5',
      desc: 'Tingkatkan kemampuan membacamu ke level berikutnya dengan 50 Kanji inti lengkap animasi goresan & contoh kata nyata.',
      ctaLabel: 'Buka 50 Kanji Dasar',
      action: () => navigate('kanji'),
    };
  }, [metrics, navigate, progress.kanaStats, settings.enabledStages, startQuiz]);

  const steps = [
    {
      num: 1,
      title: 'Kuasai Hiragana (46 Huruf Dasar)',
      tag: 'Fondasi Pertama · Wajib',
      desc: 'Huruf utama bahasa Jepang. Pelajari 1 baris (5 huruf) setiap sesi menggunakan jembatan keledai dan animasi urutan goresan, lalu kunci lewat kuis.',
      stat: `${metrics.hiraBasicDone} / 46 Hiragana dasar dikuasai`,
      pct: metrics.hiraPct,
      icon: <TabelKanaIcon size={20} />,
      actions: [
        { label: 'Buka Tabel Kana', onClick: () => navigate('kana-table'), primary: false },
        { label: 'Latihan Kana', onClick: () => navigate('home'), primary: true },
      ],
    },
    {
      num: 2,
      title: 'Kuasai Katakana & Bunyi Lanjutan (231 Kana)',
      tag: 'Kata Serapan, Dakuten & Yōon',
      desc: 'Katakana digunakan untuk kata serapan asing, nama negara, dan menu. Dilanjut bunyi bersuara (が・ざ・だ・ば・ぱ) dan gabungan (きゃ・しゃ・ちゃ).',
      stat: `${metrics.kataBasicDone}/46 Katakana dasar · ${metrics.allKanaDone}/${ALL_KANA_ITEMS.length} total Kana`,
      pct: metrics.kataPct,
      icon: <LatihanKanaIcon size={20} />,
      actions: [{ label: 'Latih Katakana & Lanjutan', onClick: () => navigate('home'), primary: true }],
    },
    {
      num: 3,
      title: 'Hafalkan Kosakata Dasar per Bab (N5)',
      tag: 'Minna no Nihongo Bab 0–10',
      desc: 'Hafalkan kosakata per bab sebelum masuk pola kalimat. Tersedia audio penutur Jepang, Flashcard 3D bolak-balik, dan Kuis per bab.',
      stat: `${metrics.vocabMastered} / ${ALL_VOCAB_ITEMS.length} kosakata hafal`,
      pct: metrics.vocabPct,
      icon: <KosakataIcon size={20} />,
      actions: [{ label: 'Buka Kosakata Bab', onClick: () => navigate('vocab'), primary: true }],
    },
    {
      num: 4,
      title: 'Pahami Pola Kalimat, Partikel & Konjugasi N5',
      tag: 'Tata Bahasa & Perubahan Kata',
      desc: 'Pahami cara kerja partikel (は, が, を, に, で, へ, と, の, から, まで), perubahan kata kerja sopan (ます, て, ない), dan kata sifat い/な dengan latihan refleks.',
      stat: `${metrics.grammarDone}/${GRAMMAR_CHAPTERS.length} bab pola · ${metrics.conjDone}/${CONJUGATION_DRILLS.length} konjugasi`,
      pct: Math.round((metrics.grammarPct + metrics.conjPct) / 2),
      icon: <PolaKalimatIcon size={20} />,
      actions: [
        { label: 'Latihan Konjugasi', onClick: () => navigate('conjugation'), primary: false },
        { label: 'Pelajari Pola Kalimat', onClick: () => navigate('grammar'), primary: true },
      ],
    },
    {
      num: 5,
      title: 'Latihan Merangkai Kalimat, Percakapan & Nikki',
      tag: 'Output Bicara & Menulis',
      desc: 'Susun kata acak jadi kalimat utuh, berlatih dialog 2 suara (Wanita & Pria) dengan mode Roleplay interaktif, dan tulis catatan harian (Nikki).',
      stat: `${progress.curriculum.sentenceSolved.length}/${SENTENCE_BUILDERS.length} kalimat · ${progress.curriculum.kaiwaCompleted.length}/${KAIWA_SCENARIOS.length} dialog · ${progress.curriculum.nikkiEntries.length} nikki`,
      pct: metrics.practicePct,
      icon: <KaiwaIcon size={20} />,
      actions: [
        { label: 'Buka Terjemahan', onClick: () => navigate('translate'), primary: false },
        { label: 'Mulai Latihan & Dialog', onClick: () => navigate('practice'), primary: true },
      ],
    },
    {
      num: 6,
      title: 'Kuasai 50 Kanji Dasar & Simulasi JLPT N5',
      tag: 'Membaca Teks Nyata & Uji Coba',
      desc: 'Pelajari 50 Kanji inti lengkap animasi urutan goresan, cara ingat, & review SRS, lalu uji kesiapanmu di Simulasi Ujian JLPT N5 berwaktu.',
      stat: `${metrics.kanjiDone}/${KANJI_N5_LIST.length} Kanji · Skor terbaik N5: ${progress.curriculum.mockTestBestPct}%`,
      pct: metrics.kanjiPct,
      icon: <KanjiIcon size={20} />,
      actions: [
        { label: 'Simulasi JLPT N5', onClick: () => navigate('mock-test'), primary: false },
        { label: 'Pelajari 50 Kanji Dasar', onClick: () => navigate('kanji'), primary: true },
      ],
    },
  ];

  return (
    <div className="max-w-4xl mx-auto space-y-5">
      {/* Overall Mastery Header */}
      <div className="nd-card rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-4 sm:p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1.5 min-w-0">
            <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-[var(--text-primary)] flex items-center gap-2.5">
              <JalurBelajarIcon size={22} className="text-[var(--accent)] shrink-0" />
              <span>Jalur Belajar Bahasa Jepang</span>
            </h1>
            <p className="text-xs sm:text-sm text-[var(--text-secondary)] max-w-2xl leading-relaxed">
              Ikuti 6 langkah berurutan dari nol sampai mahir tanpa bingung mulai dari mana. Fokus pelan tapi konsisten setiap hari agar benar-benar hafal.
            </p>
            <div className="pt-1">
              <button
                type="button"
                onClick={openOnboarding}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border border-[var(--border-strong)] bg-[var(--bg-elevated)] text-[var(--text-primary)] hover:border-[var(--accent)]/60 transition-colors cursor-pointer"
              >
                <PlayCircle className="w-3.5 h-3.5 text-[var(--accent)] shrink-0" />
                <span>Tonton Pengenalan 4 Jenis Huruf Jepang</span>
              </button>
            </div>
          </div>

          <div className="shrink-0 flex flex-row sm:flex-col items-center justify-between sm:justify-center px-4 sm:px-5 py-3 sm:py-3.5 rounded-2xl border border-[var(--accent-border)] bg-[var(--accent-soft)]">
            <span className="text-xs font-medium text-[var(--text-secondary)]">
              Total progres
            </span>
            <span className="text-2xl sm:text-3xl font-bold tabular-nums text-[var(--accent)] sm:mt-0.5">
              {metrics.overall}%
            </span>
          </div>
        </div>

        <div className="h-2.5 rounded-full bg-[var(--bg-elevated)] overflow-hidden">
          <div
            className="h-full rounded-full transition-[width] duration-500"
            style={{ width: `${metrics.overall}%`, backgroundColor: 'var(--accent)' }}
          />
        </div>
      </div>

      {/* SRS Due Review Queue Banner (Kosakata & Kanji) */}
      {(metrics.dueVocabCount > 0 || metrics.dueKanjiCount > 0) && (
        <div className="nd-card rounded-2xl border border-amber-500/35 bg-amber-500/10 p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="space-y-0.5 min-w-0">
            <div className="text-xs font-bold text-amber-800 dark:text-amber-300">
              Review SRS Jatuh Tempo Hari Ini
            </div>
            <p className="text-xs text-[var(--text-secondary)]">
              Ada <strong className="tabular-nums text-[var(--text-primary)]">{metrics.dueVocabCount}</strong> kosakata dan{' '}
              <strong className="tabular-nums text-[var(--text-primary)]">{metrics.dueKanjiCount}</strong> Kanji yang waktunya diulang sebelum terlupa.
            </p>
          </div>
          <div className="flex flex-wrap gap-2 shrink-0">
            {metrics.dueVocabCount > 0 && (
              <button
                type="button"
                onClick={() => navigate('vocab')}
                className="px-3.5 py-2 rounded-xl text-xs font-bold bg-[var(--accent)] text-white cursor-pointer"
              >
                Review Kosakata ({metrics.dueVocabCount})
              </button>
            )}
            {metrics.dueKanjiCount > 0 && (
              <button
                type="button"
                onClick={() => navigate('kanji')}
                className="px-3.5 py-2 rounded-xl text-xs font-semibold border border-[var(--border-strong)] bg-[var(--bg-card)] text-[var(--text-primary)] cursor-pointer"
              >
                Review Kanji ({metrics.dueKanjiCount})
              </button>
            )}
          </div>
        </div>
      )}

      {/* Smart Next-Step Recommendation Card */}
      <div className="rounded-2xl border border-[var(--accent-border)] bg-[var(--accent-soft)]/55 p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1.5 min-w-0">
          <span className="inline-flex items-center px-2 py-0.5 rounded-md text-[11px] font-semibold bg-[var(--bg-card)] border border-[var(--accent-border)]/60 text-[var(--accent)]">
            {nextRecommendation.badge}
          </span>
          <h2 className="text-base sm:text-lg font-bold text-[var(--text-primary)]">
            {nextRecommendation.title}
          </h2>
          <p className="text-xs sm:text-sm text-[var(--text-secondary)] leading-relaxed max-w-xl">
            {nextRecommendation.desc}
          </p>
        </div>

        <button
          type="button"
          onClick={nextRecommendation.action}
          className="tactile-tile inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl text-xs sm:text-sm font-bold text-white shrink-0 cursor-pointer"
          style={{ backgroundColor: 'var(--accent)' }}
        >
          {nextRecommendation.ctaLabel}
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>

      {/* 6 Clear Steps */}
      <div className="space-y-3.5">
        {steps.map((s) => (
          <div
            key={s.num}
            className="nd-card rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-4 sm:p-5 space-y-3.5"
          >
            <div className="flex items-start gap-3 sm:gap-3.5">
              <div
                className={`w-10 h-10 sm:w-11 sm:h-11 rounded-2xl flex items-center justify-center shrink-0 font-bold ${
                  s.pct >= 100
                    ? 'bg-emerald-500/18 text-emerald-700 dark:text-emerald-400 border border-emerald-600/40 dark:border-emerald-500/40'
                    : 'bg-[var(--accent-soft)] text-[var(--accent)] border border-[var(--accent-border)]'
                }`}
              >
                {s.pct >= 100 ? <CheckCircle2 className="w-5 h-5" /> : s.icon}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-1.5 sm:gap-2 min-w-0">
                    <span className="text-xs font-bold tabular-nums text-[var(--accent)] whitespace-nowrap">Langkah {s.num}</span>
                    <span className="text-[11px] px-2 py-0.5 rounded-full bg-[var(--bg-elevated)] text-[var(--text-secondary)] truncate max-w-full">
                      {s.tag}
                    </span>
                  </div>
                  <span className="text-xs sm:text-sm font-bold tabular-nums text-[var(--text-primary)] shrink-0">
                    {s.pct}%
                  </span>
                </div>
                <h2 className="text-base sm:text-lg font-bold text-[var(--text-primary)] mt-1 leading-snug">{s.title}</h2>
                <p className="text-xs sm:text-sm text-[var(--text-secondary)] mt-1 leading-relaxed">{s.desc}</p>
              </div>
            </div>

            <div className="space-y-1.5">
              <div className="h-1.5 rounded-full bg-[var(--bg-elevated)] overflow-hidden">
                <div
                  className="h-full rounded-full transition-[width] duration-400"
                  style={{
                    width: `${s.pct}%`,
                    backgroundColor: s.pct >= 100 ? '#10b981' : 'var(--accent)',
                  }}
                />
              </div>
              <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                <span className="text-xs tabular-nums text-[var(--text-muted)]">{s.stat}</span>
                <div className="flex flex-wrap gap-2">
                  {s.actions.map((act) => (
                    <button
                      key={act.label}
                      type="button"
                      onClick={act.onClick}
                      className={`tactile-tile inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold cursor-pointer ${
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

      {/* Quick Utility & Daily Routine */}
      <div className="nd-card rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-4 sm:p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-sm font-bold text-[var(--text-primary)]">
            <Sparkles className="w-4 h-4 text-[var(--accent)]" />
            Pola Latihan Santai 20–30 Menit / Hari (Anti Bosan)
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => navigate('conjugation')}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--accent)] hover:underline cursor-pointer"
            >
              <KonjugasiIcon size={15} /> Konjugasi N5
            </button>
            <button
              type="button"
              onClick={() => navigate('mock-test')}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--accent)] hover:underline cursor-pointer"
            >
              <SimulasiN5Icon size={15} /> Simulasi JLPT N5
            </button>
            <button
              type="button"
              onClick={() => navigate('translate')}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--accent)] hover:underline cursor-pointer"
            >
              <TerjemahanIcon size={15} /> Terjemahan ID ⇄ JP
            </button>
          </div>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs text-[var(--text-secondary)]">
          <div className="p-3 rounded-xl bg-[var(--bg-elevated)]/65 border border-[var(--border-subtle)]">
            <div className="font-bold text-[var(--text-primary)] mb-1">10 Menit · Huruf Kana</div>
            Pakai Mode Otomatis (5 huruf per baris) + cek jembatan keledai &amp; animasi tulis di Tabel Kana.
          </div>
          <div className="p-3 rounded-xl bg-[var(--bg-elevated)]/65 border border-[var(--border-subtle)]">
            <div className="font-bold text-[var(--text-primary)] mb-1">10 Menit · Kosakata &amp; Pola</div>
            Hafalkan 10 kata lewat Flashcard 3D lalu kerjakan latihan partikel &amp; 3 Kanji dasar baru.
          </div>
          <div className="p-3 rounded-xl bg-[var(--bg-elevated)]/65 border border-[var(--border-subtle)]">
            <div className="font-bold text-[var(--text-primary)] mb-1">5–10 Menit · Praktik Aktif</div>
            Susun 2 kalimat, coba 1 dialog Roleplay dengan suara lantang, atau tulis 2 kalimat Nikki.
          </div>
        </div>
      </div>
    </div>
  );
};
