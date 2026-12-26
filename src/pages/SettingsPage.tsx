import React, { useRef, useState } from 'react';
import {
  Download,
  Palette,
  Play,
  PlayCircle,
  RotateCcw,
  Sliders,
  Trash2,
  Type,
  Upload,
  Volume2,
} from 'lucide-react';
import { PengaturanIcon } from '../components/icons/NihongoIcons';
import { ToggleSwitch } from '../components/ToggleSwitch';
import { useApp } from '../context/AppContext';
import { AccentColor, JapaneseFont } from '../types';
import { getJapaneseVoices, getVoiceCapabilities, speakJapanese } from '../utils/audio';

const ACCENTS: { id: AccentColor; label: string; swatch: string }[] = [
  { id: 'emerald', label: 'Emerald (Bawaan)', swatch: '#10b981' },
  { id: 'sky', label: 'Biru Langit', swatch: '#0ea5e9' },
  { id: 'crimson', label: 'Crimson', swatch: '#e11d48' },
  { id: 'amber', label: 'Amber', swatch: '#f59e0b' },
  { id: 'teal', label: 'Teal', swatch: '#14b8a6' },
];

const FONTS: { id: JapaneseFont; label: string; sampleFont: string }[] = [
  { id: 'noto-sans', label: 'Noto Sans JP (Bawaan)', sampleFont: "'Noto Sans JP', sans-serif" },
  { id: 'noto-serif', label: 'Noto Serif JP', sampleFont: "'Noto Serif JP', serif" },
  { id: 'zen-maru', label: 'Zen Maru Gothic', sampleFont: "'Zen Maru Gothic', sans-serif" },
];

export const SettingsPage: React.FC = () => {
  const {
    settings,
    updateSettings,
    resetSettings,
    resetProgress,
    exportBackupJson,
    importBackupJson,
    openOnboarding,
  } = useApp();

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);

  const jaVoices = getJapaneseVoices();
  const voiceCaps = getVoiceCapabilities();

  const handleExport = () => {
    const json = exportBackupJson();
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `nihongo-desu-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setStatusMsg('Cadangan data berhasil diunduh.');
  };

  const handleImportFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const ok = importBackupJson(String(reader.result ?? ''));
      setStatusMsg(ok ? 'Data kemajuan berhasil dipulihkan.' : 'File cadangan tidak valid.');
    };
    reader.readAsText(file);
  };

  const toggleRow = (label: string, desc: string, checked: boolean, onChange: (v: boolean) => void) => (
    <div
      onClick={() => onChange(!checked)}
      className="flex items-center justify-between gap-4 py-3.5 cursor-pointer select-none group"
    >
      <div className="min-w-0">
        <div className="text-sm font-semibold text-[var(--text-primary)] group-hover:text-[var(--accent)] transition-colors">
          {label}
        </div>
        <div className="text-xs text-[var(--text-muted)] mt-0.5 leading-relaxed">{desc}</div>
      </div>
      <div onClick={(e) => e.stopPropagation()}>
        <ToggleSwitch checked={checked} onChange={onChange} ariaLabel={label} />
      </div>
    </div>
  );

  return (
    <div className="max-w-3xl mx-auto space-y-5">
      <div>
        <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-[var(--text-primary)] flex items-center gap-2.5">
          <PengaturanIcon size={22} className="text-[var(--accent)] shrink-0" />
          <span>Pengaturan</span>
        </h1>
        <p className="text-xs sm:text-sm text-[var(--text-secondary)] mt-1">
          Sesuaikan tampilan, suara pelafalan Jepang, gaya huruf, dan target latihan harian.
        </p>
      </div>

      {statusMsg && (
        <div className="px-4 py-3 rounded-2xl bg-emerald-500/15 border border-emerald-500/35 text-sm text-emerald-800 dark:text-emerald-400">
          {statusMsg}
        </div>
      )}

      {/* Panduan Visual User Baru (Replay) */}
      <section className="nd-card rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <PlayCircle className="w-5 h-5 text-[var(--accent)]" />
            <h2 className="text-base font-bold text-[var(--text-primary)]">
              Panduan &amp; Visual Pengenalan Pemula
            </h2>
          </div>
          <p className="text-xs text-[var(--text-muted)] leading-relaxed">
            Tonton ulang animasi pengenalan alasan belajar bahasa Jepang, 4 jenis huruf Jepang (Hiragana, Katakana, Kanji, Romaji), dan peta belajar dari nol.
          </p>
        </div>

        <button
          type="button"
          onClick={openOnboarding}
          className="tactile-tile inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold text-white shrink-0 cursor-pointer"
          style={{ backgroundColor: 'var(--accent)' }}
        >
          <Play className="w-3.5 h-3.5 fill-current" />
          Tonton Ulang
        </button>
      </section>

      {/* Tema & Warna Aksen */}
      <section className="nd-card rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-4 sm:p-5 space-y-4">
        <div className="flex items-center gap-2">
          <Palette className="w-5 h-5 text-[var(--accent)]" />
          <h2 className="text-base font-bold text-[var(--text-primary)]">Tampilan &amp; Warna Aksen</h2>
        </div>

        <div className="flex flex-wrap gap-2">
          {([
            ['dark', 'Tema: Malam'],
            ['light', 'Tema: Siang'],
          ] as const).map(([mode, label]) => (
            <button
              key={mode}
              type="button"
              onClick={() => updateSettings({ theme: mode })}
              className={`px-4 py-2 rounded-xl text-xs font-semibold border transition-colors cursor-pointer ${
                settings.theme === mode
                  ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]'
                  : 'border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {ACCENTS.map((a) => (
            <button
              key={a.id}
              type="button"
              onClick={() => updateSettings({ accent: a.id })}
              className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border text-xs font-semibold transition-colors cursor-pointer ${
                settings.accent === a.id
                  ? 'border-[var(--text-primary)] bg-[var(--bg-elevated)] text-[var(--text-primary)]'
                  : 'border-[var(--border-subtle)] text-[var(--text-secondary)] hover:bg-[var(--bg-hover)]'
              }`}
            >
              <span className="w-3.5 h-3.5 rounded-full shrink-0" style={{ backgroundColor: a.swatch }} />
              {a.label}
            </button>
          ))}
        </div>
      </section>

      {/* Pengaturan Suara — clean symmetrical divide-y (zero space-y distortion!) */}
      <section className="nd-card rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-4 sm:p-5">
        <div className="flex items-center gap-2 pb-3 border-b border-[var(--border-subtle)]">
          <Volume2 className="w-5 h-5 text-[var(--accent)]" />
          <h2 className="text-base font-bold text-[var(--text-primary)]">Suara &amp; Pelafalan</h2>
        </div>

        <div className="divide-y divide-[var(--border-subtle)]">
          {toggleRow(
            'Putar suara kana otomatis',
            'Memutar audio pelafalan Jepang otomatis saat membuka huruf di Tabel Kana atau saat soal muncul.',
            settings.soundEnabled,
            (v) => updateSettings({ soundEnabled: v })
          )}

          {toggleRow(
            'Putar suara setelah menjawab benar',
            'Membacakan ulang huruf atau kata saat jawaban benar.',
            settings.playAnswerAudio,
            (v) => updateSettings({ playAnswerAudio: v })
          )}

          {toggleRow(
            'Efek suara antarmuka (SFX)',
            'Nada umpan balik halus untuk jawaban benar, combo, goresan tepat, dan lencana.',
            settings.sfxEnabled,
            (v) => updateSettings({ sfxEnabled: v })
          )}
        </div>

        <div className="pt-4 border-t border-[var(--border-subtle)] space-y-3">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <div className="text-sm font-semibold text-[var(--text-primary)]">Suara Jepang &amp; Kecepatan</div>
              <div className="text-xs text-[var(--text-muted)] mt-0.5">
                {jaVoices.length > 0
                  ? `${jaVoices.length} suara Jepang (ja-JP) terdeteksi di browser.`
                  : 'Menggunakan mesin pelafalan bahasa Jepang (ja-JP) bawaan browser.'}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {(['female', 'male'] as const).map((g) => (
                <button
                  key={g}
                  type="button"
                  onClick={() => updateSettings({ voiceGender: g })}
                  title="Suara bawaan untuk Tabel Kana & Kuis"
                  className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition cursor-pointer ${
                    settings.voiceGender === g
                      ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]'
                      : 'border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[var(--text-secondary)]'
                  }`}
                >
                  Default: {g === 'female' ? 'Wanita' : 'Pria'}
                </button>
              ))}

              <select
                value={settings.voiceRate}
                onChange={(e) => updateSettings({ voiceRate: Number(e.target.value) })}
                className="px-3 py-1.5 rounded-xl text-xs font-semibold border border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[var(--text-primary)]"
              >
                <option value={0.75}>Pelan (0.75×)</option>
                <option value={1}>Normal (1×)</option>
                <option value={1.15}>Cepat (1.15×)</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() =>
                speakJapanese('おはようございます。はじめまして。私は田中です。', {
                  gender: 'female',
                  preferredVoiceName: settings.femaleVoiceName,
                  rate: settings.voiceRate,
                  force: true,
                })
              }
              className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold text-white cursor-pointer"
              style={{ backgroundColor: 'var(--accent)' }}
            >
              <Play className="w-3 h-3 fill-current" />
              Tes Wanita
            </button>

            <button
              type="button"
              onClick={() =>
                speakJapanese('おはようございます。私はインドネシアから来ました。', {
                  gender: 'male',
                  preferredVoiceName: settings.maleVoiceName,
                  rate: settings.voiceRate,
                  force: true,
                })
              }
              className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold border border-[var(--border-strong)] bg-[var(--bg-elevated)] text-[var(--text-primary)] hover:bg-[var(--bg-hover)] cursor-pointer"
            >
              <Play className="w-3 h-3 fill-current text-sky-600 dark:text-sky-400" />
              Tes Pria
            </button>
          </div>

          {/* Dedicated Female & Male Voice Selection */}
          {jaVoices.length > 0 && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
              <label className="block space-y-1">
                <span className="text-xs font-semibold text-[var(--text-secondary)]">
                  Suara Wanita (Sensei / Lawan Bicara)
                </span>
                <select
                  value={settings.femaleVoiceName}
                  onChange={(e) => updateSettings({ femaleVoiceName: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl text-xs border border-[var(--border-strong)] bg-[var(--bg-input)] text-[var(--text-primary)]"
                >
                  <option value="">Otomatis terbaik ({voiceCaps.bestFemaleName ?? 'ja-JP'})</option>
                  {jaVoices.map((v) => (
                    <option key={`f-${v.name}`} value={v.name}>
                      {v.name} ({v.lang})
                    </option>
                  ))}
                </select>
              </label>

              <label className="block space-y-1">
                <span className="text-xs font-semibold text-[var(--text-secondary)]">
                  Suara Pria (Kamu / Roleplay)
                </span>
                <select
                  value={settings.maleVoiceName}
                  onChange={(e) => updateSettings({ maleVoiceName: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl text-xs border border-[var(--border-strong)] bg-[var(--bg-input)] text-[var(--text-primary)]"
                >
                  <option value="">
                    Otomatis terbaik ({voiceCaps.hasDedicatedMale ? voiceCaps.bestMaleName : 'Simulasi Pria dari ' + (voiceCaps.bestMaleName ?? 'ja-JP')})
                  </option>
                  {jaVoices.map((v) => (
                    <option key={`m-${v.name}`} value={v.name}>
                      {v.name} ({v.lang})
                    </option>
                  ))}
                </select>
              </label>
            </div>
          )}

          <p className="text-[11px] text-[var(--text-muted)] leading-relaxed">
            {voiceCaps.isCloudSingleVoiceOnly
              ? 'Browser Chrome kamu saat ini hanya membawa 1 suara cloud Jepang (wanita) yang mengabaikan pengaturan nada suara pria. Untuk suara Pria (Keita) & Wanita (Nanami) Jepang asli terpisah, buka aplikasi ini di Microsoft Edge atau tambahkan paket suara Bahasa Jepang di Pengaturan Windows.'
              : 'Info aksen: Audio memakai mesin suara asli bahasa Jepang (ja-JP) di perangkatmu. Untuk hasil paling alami dengan suara Wanita (Nanami) & Pria (Keita) terpisah, browser Microsoft Edge atau perangkat dengan paket suara Jepang memberikan aksen paling natural.'}
          </p>
        </div>
      </section>

      {/* Pengaturan Font Jepang */}
      <section className="nd-card rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-4 sm:p-5 space-y-3">
        <div className="flex items-center gap-2">
          <Type className="w-5 h-5 text-[var(--accent)]" />
          <h2 className="text-base font-bold text-[var(--text-primary)]">Gaya Font Jepang</h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
          {FONTS.map((f) => {
            const active = settings.font === f.id;
            return (
              <button
                key={f.id}
                type="button"
                onClick={() => updateSettings({ font: f.id })}
                className={`p-4 rounded-2xl border text-left transition cursor-pointer ${
                  active
                    ? 'border-[var(--accent)] bg-[var(--accent-soft)]'
                    : 'border-[var(--border-subtle)] bg-[var(--bg-elevated)]/55 hover:bg-[var(--bg-hover)]'
                }`}
              >
                <div className="text-xs font-semibold text-[var(--text-secondary)]">{f.label}</div>
                <div
                  lang="ja"
                  className="text-xl font-bold text-[var(--text-primary)] mt-1.5"
                  style={{ fontFamily: f.sampleFont }}
                >
                  あいう アイウ
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Pengaturan Latihan & Target — clean symmetrical divide-y */}
      <section className="nd-card rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-4 sm:p-5">
        <div className="flex items-center gap-2 pb-3 border-b border-[var(--border-subtle)]">
          <Sliders className="w-5 h-5 text-[var(--accent)]" />
          <h2 className="text-base font-bold text-[var(--text-primary)]">Latihan &amp; Target Harian</h2>
        </div>

        <div className="divide-y divide-[var(--border-subtle)]">
          {toggleRow(
            'Sorot jawaban saat karakter baru pertama muncul',
            'Menandai opsi benar saat huruf belum pernah dijawab sebelumnya.',
            settings.showFirstAppearanceHint,
            (v) => updateSettings({ showFirstAppearanceHint: v })
          )}

          {toggleRow(
            'Kirim jawaban ketik otomatis tanpa Enter',
            'Langsung lanjut ke soal berikutnya begitu romaji sesuai.',
            settings.autoSubmitTyping,
            (v) => updateSettings({ autoSubmitTyping: v })
          )}

          {toggleRow(
            'Gunakan 3 opsi pada pilihan ganda',
            'Lebih cepat untuk latihan refleks dengan tombol 1–3.',
            settings.threeOptionMc,
            (v) => updateSettings({ threeOptionMc: v })
          )}

          {toggleRow(
            'Beri kesempatan coba ulang saat salah',
            'Kesempatan 1 kali perbaikan sebelum berpindah ke soal berikutnya.',
            settings.retryEnabled,
            (v) => updateSettings({ retryEnabled: v })
          )}

          {toggleRow(
            'Tampilkan Romaji pada modul Materi N5',
            'Matikan untuk melatih membaca Hiragana & Katakana murni.',
            settings.showRomajiInCurriculum,
            (v) => updateSettings({ showRomajiInCurriculum: v })
          )}
        </div>

        <div className="pt-4 border-t border-[var(--border-subtle)] grid grid-cols-1 sm:grid-cols-3 gap-3">
          <label className="block space-y-1">
            <span className="text-xs font-semibold text-[var(--text-secondary)]">Target harian (10–500)</span>
            <input
              type="number"
              min={10}
              max={500}
              step={10}
              value={settings.dailyTarget}
              onChange={(e) =>
                updateSettings({
                  dailyTarget: Math.min(500, Math.max(10, Math.round(Number(e.target.value)) || 50)),
                })
              }
              className="w-full px-3.5 py-2 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-input)] text-sm tabular-nums text-[var(--text-primary)] focus:border-[var(--accent)]"
            />
          </label>

          <label className="block space-y-1">
            <span className="text-xs font-semibold text-[var(--text-secondary)]">Soal per tahap (5–30)</span>
            <input
              type="number"
              min={5}
              max={30}
              value={settings.stageLength}
              onChange={(e) =>
                updateSettings({
                  stageLength: Math.min(30, Math.max(5, Math.round(Number(e.target.value)) || 10)),
                })
              }
              className="w-full px-3.5 py-2 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-input)] text-sm tabular-nums text-[var(--text-primary)] focus:border-[var(--accent)]"
            />
          </label>

          <label className="block space-y-1">
            <span className="text-xs font-semibold text-[var(--text-secondary)]">Durasi timer (3–30 detik)</span>
            <input
              type="number"
              min={3}
              max={30}
              value={settings.timerSeconds}
              onChange={(e) =>
                updateSettings({
                  timerSeconds: Math.min(30, Math.max(3, Math.round(Number(e.target.value)) || 10)),
                })
              }
              className="w-full px-3.5 py-2 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-input)] text-sm tabular-nums text-[var(--text-primary)] focus:border-[var(--accent)]"
            />
          </label>
        </div>
      </section>

      {/* Cadangan & Reset */}
      <section className="nd-card rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-4 sm:p-5 space-y-3">
        <h2 className="text-base font-bold text-[var(--text-primary)]">Data &amp; Cadangan</h2>
        <p className="text-xs text-[var(--text-muted)]">
          Seluruh kemajuan tersimpan lokal di perangkatmu. Gunakan ekspor/impor JSON untuk memindahkan data antar perangkat.
        </p>

        <div className="flex flex-wrap gap-2 pt-1">
          <button
            type="button"
            onClick={handleExport}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold border border-[var(--border-strong)] bg-[var(--bg-elevated)] text-[var(--text-primary)] hover:bg-[var(--bg-hover)] transition-colors cursor-pointer"
          >
            <Download className="w-3.5 h-3.5 text-[var(--accent)]" />
            Ekspor JSON
          </button>

          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold border border-[var(--border-strong)] bg-[var(--bg-elevated)] text-[var(--text-primary)] hover:bg-[var(--bg-hover)] transition-colors cursor-pointer"
          >
            <Upload className="w-3.5 h-3.5 text-[var(--accent)]" />
            Impor JSON
          </button>
          <input ref={fileInputRef} type="file" accept="application/json" onChange={handleImportFile} className="hidden" />

          <button
            type="button"
            onClick={() => {
              resetSettings();
              setStatusMsg('Pengaturan dikembalikan ke bawaan.');
            }}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold border border-[var(--border-subtle)] bg-[var(--bg-card)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset pengaturan
          </button>

          {!confirmReset ? (
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold border border-rose-500/35 bg-rose-500/10 text-rose-700 dark:text-rose-400 hover:bg-rose-500/20 transition-colors cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
              Reset kemajuan
            </button>
          ) : (
            <div className="inline-flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  resetProgress();
                  setConfirmReset(false);
                  setStatusMsg('Seluruh kemajuan berhasil direset.');
                }}
                className="px-4 py-2 rounded-xl text-xs font-bold bg-rose-600 text-white cursor-pointer"
              >
                Yakin hapus semua?
              </button>
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="px-3.5 py-2 rounded-xl text-xs font-semibold bg-[var(--bg-elevated)] text-[var(--text-secondary)] cursor-pointer"
              >
                Batal
              </button>
            </div>
          )}
        </div>
      </section>
    </div>
  );
};
