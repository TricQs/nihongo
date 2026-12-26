import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Lightbulb,
  Moon,
  PanelLeftClose,
  PanelLeftOpen,
  Sun,
} from 'lucide-react';
import {
  JalurBelajarIcon,
  KaiwaIcon,
  KanjiIcon,
  KonjugasiIcon,
  KosakataIcon,
  LatihanKanaIcon,
  PengaturanIcon,
  PolaKalimatIcon,
  SimulasiN5Icon,
  StatistikIcon,
  TabelKanaIcon,
  TerjemahanIcon,
} from './icons/NihongoIcons';
import { useApp } from '../context/AppContext';
import { AccentColor, AppRoute } from '../types';

const ACCENT_ORDER: AccentColor[] = ['emerald', 'sky', 'crimson', 'amber', 'teal'];

const STUDY_TIPS = [
  'Mulai dari menu "Jalur Belajar" jika bingung harus belajar apa dulu dari nol.',
  'Gunakan Mode Otomatis di Latihan Kana — mulai dari 5 huruf saja agar cepat hafal.',
  'Klik huruf di Tabel Kana untuk melihat animasi goresan, suara, & jembatan keledainya.',
  'Buat Grup Kustom untuk fokus melatih huruf yang sering tertukar seperti シ ツ ソ ン.',
  'Tekan angka 1–4 pada keyboard untuk menjawab kuis pilihan ganda lebih cepat.',
  'Hafalkan kosakata per bab sebelum masuk pola kalimat agar lebih mudah paham.',
  'Tulis 2–3 kalimat Nikki setiap hari supaya pola kalimat N5 menempel di ingatan.',
  'Coba modul 50 Kanji Dasar setelah hafal Hiragana & Katakana dasar.',
];

interface SidebarProps {
  collapsed: boolean;
  onToggleCollapse: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ collapsed, onToggleCollapse }) => {
  const { route, navigate, settings, updateSettings } = useApp();
  const [tipIndex, setTipIndex] = useState(() => new Date().getDate() % STUDY_TIPS.length);
  const [tipVisible, setTipVisible] = useState(true);
  const [tipPaused, setTipPaused] = useState(false);
  const fadeTimeoutRef = useRef<number | null>(null);

  const cycleTip = useCallback(() => {
    if (fadeTimeoutRef.current !== null) {
      window.clearTimeout(fadeTimeoutRef.current);
    }
    setTipVisible(false);
    fadeTimeoutRef.current = window.setTimeout(() => {
      setTipIndex((i) => (i + 1) % STUDY_TIPS.length);
      setTipVisible(true);
      fadeTimeoutRef.current = null;
    }, 280);
  }, []);

  useEffect(() => {
    if (collapsed || tipPaused) return;
    const interval = window.setInterval(cycleTip, 6500);
    return () => window.clearInterval(interval);
  }, [collapsed, tipPaused, cycleTip]);

  useEffect(() => {
    return () => {
      if (fadeTimeoutRef.current !== null) {
        window.clearTimeout(fadeTimeoutRef.current);
      }
    };
  }, []);

  const cycleAccent = () => {
    const idx = ACCENT_ORDER.indexOf(settings.accent);
    updateSettings({ accent: ACCENT_ORDER[(idx + 1) % ACCENT_ORDER.length] });
  };

  const toggleTheme = () => {
    updateSettings({ theme: settings.theme === 'dark' ? 'light' : 'dark' });
  };

  const mainNav: { id: AppRoute; label: string; icon: React.ReactNode; badge?: string }[] = useMemo(
    () => [
      { id: 'roadmap', label: 'Jalur Belajar', icon: <JalurBelajarIcon size={18} />, badge: 'Mulai' },
      { id: 'home', label: 'Latihan Kana', icon: <LatihanKanaIcon size={18} /> },
      { id: 'kana-table', label: 'Tabel Kana', icon: <TabelKanaIcon size={18} /> },
      { id: 'statistics', label: 'Statistik', icon: <StatistikIcon size={18} /> },
    ],
    []
  );

  const curriculumNav: { id: AppRoute; label: string; icon: React.ReactNode; badge?: string }[] = useMemo(
    () => [
      { id: 'vocab', label: 'Kosakata Bab', icon: <KosakataIcon size={18} /> },
      { id: 'grammar', label: 'Pola Kalimat', icon: <PolaKalimatIcon size={18} /> },
      { id: 'conjugation', label: 'Konjugasi N5', icon: <KonjugasiIcon size={18} /> },
      { id: 'kanji', label: 'Kanji Dasar', icon: <KanjiIcon size={18} />, badge: '50' },
      { id: 'practice', label: 'Kalimat & Kaiwa', icon: <KaiwaIcon size={18} /> },
      { id: 'mock-test', label: 'Simulasi N5', icon: <SimulasiN5Icon size={18} /> },
      { id: 'translate', label: 'Terjemahan', icon: <TerjemahanIcon size={18} /> },
      { id: 'settings', label: 'Pengaturan', icon: <PengaturanIcon size={18} /> },
    ],
    []
  );

  const renderNavBtn = (item: { id: AppRoute; label: string; icon: React.ReactNode; badge?: string }) => {
    const active = route === item.id || (route === 'quiz' && item.id === 'home');
    return (
      <button
        key={item.id}
        type="button"
        onClick={() => navigate(item.id)}
        title={collapsed ? item.label : undefined}
        className={`relative w-full h-10 flex items-center px-[14px] rounded-xl text-sm font-medium border transition-colors duration-200 overflow-hidden cursor-pointer ${
          active
            ? 'bg-[var(--accent-soft)]/70 border-[var(--accent-border)]/70 text-[var(--text-primary)] font-semibold'
            : 'border-transparent text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-hover)]/55'
        }`}
      >
        <span className={`shrink-0 ${active ? 'text-[var(--accent)]' : 'text-[var(--text-muted)]'}`}>
          {item.icon}
        </span>
        <span
          className={`flex items-center flex-1 min-w-0 overflow-hidden whitespace-nowrap transition-[max-width,opacity,margin] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
            collapsed ? 'max-w-0 opacity-0 ml-0' : 'max-w-[180px] opacity-100 ml-3'
          }`}
        >
          <span className="truncate flex-1 text-left">{item.label}</span>
          {item.badge && (
            <span className="ml-2 text-[10px] font-semibold tabular-nums px-1.5 py-0.5 rounded-md bg-[var(--accent-soft)] text-[var(--accent)] shrink-0">
              {item.badge}
            </span>
          )}
        </span>
      </button>
    );
  };

  return (
    <aside
      className={`no-print hidden md:flex flex-col shrink-0 border-r border-[var(--border-subtle)] bg-[var(--bg-sidebar)] transition-[width] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] sticky top-0 h-screen z-40 overflow-hidden will-change-[width] ${
        collapsed ? 'w-[72px]' : 'w-[248px]'
      }`}
    >
      <div className="flex flex-col h-full p-3 overflow-y-auto overflow-x-hidden">
        {/* Brand Row + Smooth Open/Close Sidebar Toggle */}
        <div className="mb-3">
          <div className="flex items-center">
            <button
              type="button"
              onClick={() => navigate('roadmap')}
              title={collapsed ? 'Nihongo Desu' : undefined}
              className="flex items-center p-1.5 rounded-xl hover:bg-[var(--bg-hover)]/45 transition-colors cursor-pointer min-w-0 flex-1 overflow-hidden"
            >
              <span
                lang="ja"
                className="w-9 h-9 rounded-lg bg-[var(--accent-soft)] border border-[var(--accent-border)] flex items-center justify-center font-jp text-lg font-bold text-[var(--accent)] leading-none shrink-0"
              >
                あ
              </span>
              <div
                className={`text-left min-w-0 overflow-hidden whitespace-nowrap transition-[max-width,opacity,margin] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                  collapsed ? 'max-w-0 opacity-0 ml-0' : 'max-w-[140px] opacity-100 ml-2.5'
                }`}
              >
                <div className="text-[15px] font-bold tracking-tight text-[var(--text-primary)] leading-tight truncate">
                  Nihongo Desu
                </div>
                <div className="text-[11px] text-[var(--text-muted)] truncate">Belajar Bahasa Jepang</div>
              </div>
            </button>

            <button
              type="button"
              onClick={onToggleCollapse}
              aria-label="Tutup sidebar"
              title="Tutup sidebar"
              tabIndex={collapsed ? -1 : 0}
              className={`h-8 rounded-lg text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-hover)] flex items-center justify-center shrink-0 overflow-hidden transition-[width,opacity,margin] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] cursor-pointer ${
                collapsed ? 'w-0 opacity-0 pointer-events-none' : 'w-8 opacity-100 ml-1'
              }`}
            >
              <PanelLeftClose className="w-4 h-4 shrink-0" />
            </button>
          </div>

          {/* Smoothly revealed expand button when collapsed */}
          <div
            className={`grid transition-[grid-template-rows,opacity,margin] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
              collapsed ? 'grid-rows-[1fr] opacity-100 mt-1.5' : 'grid-rows-[0fr] opacity-0 mt-0 pointer-events-none'
            }`}
          >
            <div className="overflow-hidden flex justify-center">
              <button
                type="button"
                onClick={onToggleCollapse}
                aria-label="Buka sidebar"
                title="Buka sidebar"
                tabIndex={collapsed ? 0 : -1}
                className="w-10 h-8 rounded-lg text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-hover)] flex items-center justify-center transition-colors cursor-pointer"
              >
                <PanelLeftOpen className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Primary Menu (Jalur Belajar prioritized #1!) */}
        <div className="space-y-1">
          <div
            className={`grid transition-[grid-template-rows,opacity] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
              collapsed ? 'grid-rows-[0fr] opacity-0' : 'grid-rows-[1fr] opacity-100'
            }`}
          >
            <div className="overflow-hidden">
              <div className="px-3.5 pb-1 text-[10px] font-bold uppercase tracking-wider text-[var(--text-muted)] whitespace-nowrap">
                Utama
              </div>
            </div>
          </div>
          {mainNav.map(renderNavBtn)}
        </div>

        {/* Structured Japanese Curriculum */}
        <div className="mt-3.5 pt-3.5 border-t border-[var(--border-subtle)] space-y-1">
          <div
            className={`grid transition-[grid-template-rows,opacity] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
              collapsed ? 'grid-rows-[0fr] opacity-0' : 'grid-rows-[1fr] opacity-100'
            }`}
          >
            <div className="overflow-hidden">
              <div className="px-3.5 pb-1 text-[10px] font-bold uppercase tracking-wider text-[var(--text-muted)] whitespace-nowrap">
                Materi &amp; Praktik (N5)
              </div>
            </div>
          </div>
          {curriculumNav.map(renderNavBtn)}
        </div>

        {/* Theme + Accent Cycler */}
        <div className="mt-3.5 pt-3.5 border-t border-[var(--border-subtle)] space-y-1">
          <div className="flex items-center">
            <button
              type="button"
              onClick={toggleTheme}
              title="Ubah tema Siang / Malam"
              className="flex items-center h-10 px-[15px] rounded-xl text-sm font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-hover)]/60 transition-colors cursor-pointer flex-1 min-w-0 overflow-hidden"
            >
              <span className="shrink-0">
                {settings.theme === 'dark' ? (
                  <Moon className="w-[18px] h-[18px] text-[var(--accent)]" />
                ) : (
                  <Sun className="w-[18px] h-[18px] text-amber-500" />
                )}
              </span>
              <span
                className={`whitespace-nowrap overflow-hidden transition-[max-width,opacity,margin] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                  collapsed ? 'max-w-0 opacity-0 ml-0' : 'max-w-[130px] opacity-100 ml-3'
                }`}
              >
                Tema: {settings.theme === 'dark' ? 'Malam' : 'Siang'}
              </span>
            </button>

            <button
              type="button"
              onClick={cycleAccent}
              title={`Ubah warna aksen (${settings.accent})`}
              aria-label="Ubah warna utama tema"
              tabIndex={collapsed ? -1 : 0}
              className={`h-9 rounded-xl hover:bg-[var(--bg-hover)] active:scale-90 flex items-center justify-center shrink-0 overflow-hidden transition-[width,opacity,margin] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] cursor-pointer ${
                collapsed ? 'w-0 opacity-0 pointer-events-none' : 'w-9 opacity-100 ml-1'
              }`}
            >
              <span className="grid grid-cols-2 gap-0.5 w-4 h-4 shrink-0">
                <span className="rounded-[2px] bg-[#10b981]" />
                <span className="rounded-[2px] bg-[#0ea5e9]" />
                <span className="rounded-[2px] bg-[#f59e0b]" />
                <span className="rounded-[2px] bg-[#e11d48]" />
              </span>
            </button>
          </div>

          <div
            className={`grid transition-[grid-template-rows,opacity] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
              collapsed ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0 pointer-events-none'
            }`}
          >
            <div className="overflow-hidden flex justify-center">
              <button
                type="button"
                onClick={cycleAccent}
                title={`Ubah warna aksen (${settings.accent})`}
                aria-label="Ubah warna utama tema"
                tabIndex={collapsed ? 0 : -1}
                className="w-10 h-9 rounded-xl hover:bg-[var(--bg-hover)] active:scale-90 flex items-center justify-center transition-colors cursor-pointer"
              >
                <span className="grid grid-cols-2 gap-0.5 w-4 h-4">
                  <span className="rounded-[2px] bg-[#10b981]" />
                  <span className="rounded-[2px] bg-[#0ea5e9]" />
                  <span className="rounded-[2px] bg-[#f59e0b]" />
                  <span className="rounded-[2px] bg-[#e11d48]" />
                </span>
              </button>
            </div>
          </div>
        </div>

        {/* Auto-Rotating Study Tip (smoothly collapses & expands with sidebar) */}
        <div
          className={`mt-auto grid transition-[grid-template-rows,opacity,padding] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
            collapsed ? 'grid-rows-[0fr] opacity-0 pt-0 pointer-events-none' : 'grid-rows-[1fr] opacity-100 pt-3.5'
          }`}
        >
          <div className="overflow-hidden">
            <button
              type="button"
              onClick={cycleTip}
              onMouseEnter={() => setTipPaused(true)}
              onMouseLeave={() => setTipPaused(false)}
              tabIndex={collapsed ? -1 : 0}
              className="w-full text-left group cursor-pointer"
              title="Tips berganti otomatis — klik untuk tips berikutnya"
            >
              <div className="p-3 rounded-xl bg-[var(--bg-elevated)]/55 border border-[var(--border-subtle)] group-hover:border-[var(--border-strong)] transition-colors">
                <div className="flex items-start gap-2 min-h-[54px] text-xs text-[var(--text-secondary)] leading-relaxed">
                  <Lightbulb className="w-4 h-4 text-[var(--accent)] shrink-0 mt-0.5" />
                  <span
                    className={`transition-opacity duration-300 ease-in-out ${
                      tipVisible ? 'opacity-100' : 'opacity-0'
                    }`}
                  >
                    {STUDY_TIPS[tipIndex]}
                  </span>
                </div>
              </div>
            </button>
          </div>
        </div>
      </div>
    </aside>
  );
};
