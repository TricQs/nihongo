import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  BarChart3,
  BookOpen,
  Compass,
  GraduationCap,
  Grid3X3,
  Home,
  Languages,
  Lightbulb,
  MessageSquareText,
  Moon,
  PanelLeftClose,
  PanelLeftOpen,
  Settings,
  Sun,
  Type,
} from 'lucide-react';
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
      { id: 'lpk-roadmap', label: 'Jalur Belajar', icon: <Compass className="w-[18px] h-[18px]" />, badge: 'Mulai' },
      { id: 'home', label: 'Latihan Kana', icon: <Home className="w-[18px] h-[18px]" /> },
      { id: 'kana-table', label: 'Tabel Kana', icon: <Grid3X3 className="w-[18px] h-[18px]" /> },
      { id: 'statistics', label: 'Statistik', icon: <BarChart3 className="w-[18px] h-[18px]" /> },
    ],
    []
  );

  const curriculumNav: { id: AppRoute; label: string; icon: React.ReactNode; badge?: string }[] = useMemo(
    () => [
      { id: 'vocab', label: 'Kosakata Bab', icon: <BookOpen className="w-[18px] h-[18px]" /> },
      { id: 'grammar', label: 'Pola Kalimat', icon: <GraduationCap className="w-[18px] h-[18px]" /> },
      { id: 'kanji', label: 'Kanji Dasar', icon: <Type className="w-[18px] h-[18px]" />, badge: '50' },
      { id: 'practice', label: 'Kalimat & Kaiwa', icon: <MessageSquareText className="w-[18px] h-[18px]" /> },
      { id: 'translate', label: 'Terjemahan', icon: <Languages className="w-[18px] h-[18px]" /> },
      { id: 'settings', label: 'Pengaturan', icon: <Settings className="w-[18px] h-[18px]" /> },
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
        className={`relative w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-150 cursor-pointer ${
          active
            ? 'bg-[var(--accent-soft)]/55 text-[var(--text-primary)] font-semibold'
            : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-hover)]/55'
        } ${collapsed ? 'justify-center px-2' : ''}`}
      >
        {active && (
          <span
            aria-hidden="true"
            className="absolute left-0 top-2 bottom-2 w-[3px] rounded-r-full bg-[var(--accent)]"
          />
        )}
        <span className={active ? 'text-[var(--accent)]' : 'text-[var(--text-muted)] group-hover:text-[var(--accent)]'}>
          {item.icon}
        </span>
        {!collapsed && <span className="truncate flex-1 text-left">{item.label}</span>}
        {!collapsed && item.badge && (
          <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-md bg-[var(--accent-soft)] text-[var(--accent)]">
            {item.badge}
          </span>
        )}
      </button>
    );
  };

  return (
    <aside
      className={`no-print hidden md:flex flex-col shrink-0 border-r border-[var(--border-subtle)] bg-[var(--bg-sidebar)] transition-[width] duration-200 sticky top-0 h-screen z-40 ${
        collapsed ? 'w-[72px]' : 'w-[248px]'
      }`}
    >
      <div className="flex flex-col h-full p-3.5 overflow-y-auto">
        {/* Brand Row + Clean Inline Collapse Toggle */}
        <div className={`flex items-center mb-4 ${collapsed ? 'flex-col gap-2' : 'justify-between gap-1.5'}`}>
          <button
            type="button"
            onClick={() => navigate('lpk-roadmap')}
            className={`flex items-center gap-2.5 p-1.5 rounded-xl hover:bg-[var(--bg-hover)]/45 transition cursor-pointer min-w-0 ${
              collapsed ? 'justify-center' : 'flex-1'
            }`}
          >
            <span className="w-8 h-8 rounded-lg bg-[var(--accent-soft)] border border-[var(--accent-border)] flex items-center justify-center font-jp text-lg font-extrabold text-[var(--accent)] leading-none shrink-0">
              あ
            </span>
            {!collapsed && (
              <div className="text-left min-w-0">
                <div className="text-[15px] font-bold tracking-tight text-[var(--text-primary)] leading-tight truncate">
                  Nihongo Desu
                </div>
                <div className="text-[11px] text-[var(--text-muted)] truncate">Belajar Bahasa Jepang</div>
              </div>
            )}
          </button>

          <button
            type="button"
            onClick={onToggleCollapse}
            aria-label={collapsed ? 'Perluas menu' : 'Ciutkan menu'}
            title={collapsed ? 'Perluas sidebar' : 'Ciutkan sidebar'}
            className="w-7 h-7 rounded-lg text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-hover)] flex items-center justify-center transition cursor-pointer shrink-0"
          >
            {collapsed ? <PanelLeftOpen className="w-4 h-4" /> : <PanelLeftClose className="w-4 h-4" />}
          </button>
        </div>

        {/* Primary Menu (Jalur Belajar prioritized #1!) */}
        <div className="space-y-1">
          {!collapsed && (
            <div className="px-3 pb-1 text-[10px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
              Utama
            </div>
          )}
          {mainNav.map(renderNavBtn)}
        </div>

        {/* Structured Japanese Curriculum */}
        <div className="mt-4 pt-4 border-t border-[var(--border-subtle)] space-y-1">
          {!collapsed && (
            <div className="px-3 pb-1 text-[10px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
              Materi &amp; Praktik (N5)
            </div>
          )}
          {curriculumNav.map(renderNavBtn)}
        </div>

        {/* Theme + Accent Cycler */}
        <div className="mt-4 pt-4 border-t border-[var(--border-subtle)]">
          <div className={`flex items-center gap-2 ${collapsed ? 'flex-col' : 'justify-between px-1'}`}>
            <button
              type="button"
              onClick={toggleTheme}
              title="Ubah tema Siang / Malam"
              className={`flex items-center gap-2.5 px-2.5 py-2 rounded-xl text-sm font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-hover)]/60 transition cursor-pointer ${
                collapsed ? 'justify-center' : 'flex-1'
              }`}
            >
              {settings.theme === 'dark' ? (
                <Moon className="w-[18px] h-[18px] text-[var(--accent)]" />
              ) : (
                <Sun className="w-[18px] h-[18px] text-amber-500" />
              )}
              {!collapsed && <span>Tema: {settings.theme === 'dark' ? 'Malam' : 'Siang'}</span>}
            </button>

            <button
              type="button"
              onClick={cycleAccent}
              title={`Ubah warna aksen (${settings.accent})`}
              aria-label="Ubah warna utama tema"
              className="p-2 rounded-xl hover:bg-[var(--bg-hover)] active:scale-90 transition cursor-pointer shrink-0"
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

        {/* Auto-Rotating Study Tip (smooth fade-out / fade-in) */}
        {!collapsed && (
          <button
            type="button"
            onClick={cycleTip}
            onMouseEnter={() => setTipPaused(true)}
            onMouseLeave={() => setTipPaused(false)}
            className="mt-auto pt-4 text-left group cursor-pointer"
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
        )}
      </div>
    </aside>
  );
};
