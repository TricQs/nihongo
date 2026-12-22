import React, { useMemo, useState } from 'react';
import {
  BarChart3,
  BookOpen,
  ChevronsLeft,
  ChevronsRight,
  Compass,
  GraduationCap,
  Grid3X3,
  Home,
  Lightbulb,
  MessageSquareText,
  Moon,
  Settings,
  Sparkles,
  Sun,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { AccentColor, AppRoute } from '../types';

const ACCENT_ORDER: AccentColor[] = ['coral', 'emerald', 'sky', 'violet', 'amber'];

const STUDY_TIPS = [
  'Gunakan tombol angka 1–4 pada keyboard untuk menjawab kuis pilihan ganda lebih cepat.',
  'Klik huruf mana saja di Tabel Kana untuk melihat animasi goresan dan mendengar pelafalannya.',
  'Hafalkan kosakata per bab sebelum masuk pola kalimat Minna no Nihongo agar lebih cepat paham.',
  'Latihan menulis 3 kalimat catatan harian (Nikki) setiap malam membantu daya ingat jangka panjang.',
  'Buat grup kustom di Beranda untuk melatih khusus karakter katakana yang mirip seperti シ ツ ソ ン.',
];

interface SidebarProps {
  collapsed: boolean;
  onToggleCollapse: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ collapsed, onToggleCollapse }) => {
  const { route, navigate, settings, updateSettings } = useApp();
  const [tipIndex, setTipIndex] = useState(() => new Date().getDate() % STUDY_TIPS.length);

  const cycleAccent = () => {
    const idx = ACCENT_ORDER.indexOf(settings.accent);
    const next = ACCENT_ORDER[(idx + 1) % ACCENT_ORDER.length];
    updateSettings({ accent: next });
  };

  const toggleTheme = () => {
    updateSettings({ theme: settings.theme === 'dark' ? 'light' : 'dark' });
  };

  const primaryNav: { id: AppRoute; label: string; icon: React.ReactNode }[] = useMemo(
    () => [
      { id: 'home', label: 'Latihan Kana', icon: <Home className="w-[18px] h-[18px]" /> },
      { id: 'kana-table', label: 'Tabel kana', icon: <Grid3X3 className="w-[18px] h-[18px]" /> },
      { id: 'statistics', label: 'Statistik', icon: <BarChart3 className="w-[18px] h-[18px]" /> },
      { id: 'settings', label: 'Pengaturan', icon: <Settings className="w-[18px] h-[18px]" /> },
    ],
    []
  );

  const lpkNav: { id: AppRoute; label: string; icon: React.ReactNode; badge?: string }[] = useMemo(
    () => [
      { id: 'lpk-roadmap', label: 'Jalur LPK', icon: <Compass className="w-[18px] h-[18px]" />, badge: 'N5' },
      { id: 'vocab', label: 'Kosakata Bab', icon: <BookOpen className="w-[18px] h-[18px]" /> },
      { id: 'grammar', label: 'Pola Kalimat', icon: <GraduationCap className="w-[18px] h-[18px]" /> },
      { id: 'practice', label: 'Kalimat & Nikki', icon: <MessageSquareText className="w-[18px] h-[18px]" /> },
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
        className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition cursor-pointer ${
          active
            ? 'bg-[var(--bg-elevated)] text-[var(--text-primary)] border border-[var(--border-subtle)]'
            : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-hover)]/60 border border-transparent'
        } ${collapsed ? 'justify-center px-2' : ''}`}
      >
        <span className={active ? 'text-[var(--accent)]' : 'text-[var(--accent)]/80'}>{item.icon}</span>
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
      {/* Collapse button matching kana.pro edge pill */}
      <button
        type="button"
        onClick={onToggleCollapse}
        aria-label={collapsed ? 'Perluas menu' : 'Ciutkan menu'}
        className="absolute -right-3.5 top-3.5 z-50 w-7 h-7 rounded-full border border-[var(--border-strong)] bg-[var(--bg-card)] text-[var(--accent)] flex items-center justify-center shadow-md hover:scale-105 transition cursor-pointer"
      >
        {collapsed ? <ChevronsRight className="w-4 h-4" /> : <ChevronsLeft className="w-4 h-4" />}
      </button>

      <div className="flex flex-col h-full p-3.5 overflow-y-auto">
        {/* Brand */}
        <button
          type="button"
          onClick={() => navigate('home')}
          className={`flex items-center gap-2.5 px-2 py-2 mb-3 rounded-xl hover:bg-[var(--bg-hover)]/40 transition cursor-pointer ${
            collapsed ? 'justify-center' : ''
          }`}
        >
          <span className="font-jp text-2xl font-extrabold text-[var(--accent)] leading-none">か</span>
          {!collapsed && (
            <div className="text-left">
              <div className="text-base font-bold tracking-tight text-[var(--text-primary)] leading-tight">
                Nihongo Desu
              </div>
              <div className="text-[11px] text-[var(--text-muted)]">Gratis · Tanpa Batas</div>
            </div>
          )}
        </button>

        {/* Kana Section */}
        <div className="space-y-1">
          {!collapsed && (
            <div className="px-3 pb-1 text-[10px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
              Kana
            </div>
          )}
          {primaryNav.map(renderNavBtn)}
        </div>

        {/* LPK Jepang N5 Section */}
        <div className="mt-5 pt-4 border-t border-[var(--border-subtle)] space-y-1">
          {!collapsed && (
            <div className="px-3 pb-1 flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
              <Sparkles className="w-3 h-3 text-[var(--accent)]" />
              Persiapan LPK Jepang
            </div>
          )}
          {lpkNav.map(renderNavBtn)}
        </div>

        {/* Theme + Accent Swatch Row (matching kana.pro sidebar) */}
        <div className="mt-5 pt-4 border-t border-[var(--border-subtle)]">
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
              title={`Ubah warna aksen (saat ini: ${settings.accent})`}
              aria-label="Ubah warna utama tema"
              className="p-2 rounded-xl hover:bg-[var(--bg-hover)] transition cursor-pointer shrink-0"
            >
              <span className="grid grid-cols-2 gap-0.5 w-4 h-4">
                <span className="rounded-[2px] bg-[#e85d56]" />
                <span className="rounded-[2px] bg-[#10b981]" />
                <span className="rounded-[2px] bg-[#f59e0b]" />
                <span className="rounded-[2px] bg-[#8b5cf6]" />
              </span>
            </button>
          </div>
        </div>

        {/* Rotating study tip footer */}
        {!collapsed && (
          <button
            type="button"
            onClick={() => setTipIndex((i) => (i + 1) % STUDY_TIPS.length)}
            className="mt-auto pt-5 text-left group cursor-pointer"
            title="Klik untuk tips berikutnya"
          >
            <div className="p-3 rounded-xl bg-[var(--bg-elevated)]/60 border border-[var(--border-subtle)] group-hover:border-[var(--border-strong)] transition">
              <div className="flex items-start gap-2 text-xs text-[var(--text-secondary)] leading-relaxed">
                <Lightbulb className="w-4 h-4 text-[var(--accent)] shrink-0 mt-0.5" />
                <span>{STUDY_TIPS[tipIndex]}</span>
              </div>
            </div>
          </button>
        )}
      </div>
    </aside>
  );
};
