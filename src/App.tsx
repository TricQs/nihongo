import React, { lazy, Suspense, useEffect, useState } from 'react';
import {
  BarChart3,
  BookOpen,
  ChevronLeft,
  Compass,
  GraduationCap,
  Grid3X3,
  Home,
  Instagram,
  Languages,
  Menu,
  MessageSquareText,
  Moon,
  Settings,
  Sun,
  Type,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { BadgeToast } from './components/BadgeToast';
import { KanaDetailModal } from './components/KanaDetailModal';
import { Sidebar } from './components/Sidebar';
import { AppProvider, useApp } from './context/AppContext';
import { HomePage } from './pages/HomePage';
import { KanaTablePage } from './pages/KanaTablePage';
import { QuizPage } from './pages/QuizPage';
import { AppRoute } from './types';

const StatisticsPage = lazy(() =>
  import('./pages/StatisticsPage').then((m) => ({ default: m.StatisticsPage }))
);
const SettingsPage = lazy(() =>
  import('./pages/SettingsPage').then((m) => ({ default: m.SettingsPage }))
);
const LpkRoadmapPage = lazy(() =>
  import('./pages/LpkRoadmapPage').then((m) => ({ default: m.LpkRoadmapPage }))
);
const VocabPage = lazy(() =>
  import('./pages/VocabPage').then((m) => ({ default: m.VocabPage }))
);
const GrammarPage = lazy(() =>
  import('./pages/GrammarPage').then((m) => ({ default: m.GrammarPage }))
);
const KanjiPage = lazy(() =>
  import('./pages/KanjiPage').then((m) => ({ default: m.KanjiPage }))
);
const PracticePage = lazy(() =>
  import('./pages/PracticePage').then((m) => ({ default: m.PracticePage }))
);
const TranslatePage = lazy(() =>
  import('./pages/TranslatePage').then((m) => ({ default: m.TranslatePage }))
);

const AppShell: React.FC = () => {
  const { route, navigate, activeQuiz, settings, updateSettings } = useApp();
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }, [route]);

  const handleMobileNav = (next: AppRoute) => {
    navigate(next);
    setMobileMenuOpen(false);
  };

  const renderTopLeft = () => {
    if (route === 'quiz') {
      return (
        <button
          type="button"
          onClick={() => navigate('home')}
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--text-primary)] hover:text-[var(--accent)] transition cursor-pointer"
        >
          <ChevronLeft className="w-4 h-4 text-[var(--accent)]" />
          Beranda
        </button>
      );
    }

    if (route !== 'home' && activeQuiz) {
      return (
        <button
          type="button"
          onClick={() => navigate('quiz')}
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--text-primary)] hover:text-[var(--accent)] transition cursor-pointer"
        >
          <ChevronLeft className="w-4 h-4 text-[var(--accent)]" />
          Kembali ke Tahap
        </button>
      );
    }

    if (route !== 'home') {
      return (
        <button
          type="button"
          onClick={() => navigate('home')}
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--text-primary)] hover:text-[var(--accent)] transition cursor-pointer"
        >
          <ChevronLeft className="w-4 h-4 text-[var(--accent)]" />
          Beranda
        </button>
      );
    }

    return (
      <div className="flex items-center gap-2 md:hidden min-w-0">
        <span className="w-7 h-7 rounded-lg bg-[var(--accent-soft)] border border-[var(--accent-border)] flex items-center justify-center font-jp text-sm font-extrabold text-[var(--accent)] leading-none shrink-0">
          あ
        </span>
        <span className="font-bold text-[13px] sm:text-sm text-[var(--text-primary)] truncate">Nihongo Desu</span>
      </div>
    );
  };

  const renderPage = () => {
    switch (route) {
      case 'home':
        return <HomePage />;
      case 'quiz':
        return <QuizPage />;
      case 'kana-table':
        return <KanaTablePage />;
      case 'statistics':
        return <StatisticsPage />;
      case 'settings':
        return <SettingsPage />;
      case 'lpk-roadmap':
        return <LpkRoadmapPage />;
      case 'vocab':
        return <VocabPage />;
      case 'grammar':
        return <GrammarPage />;
      case 'kanji':
        return <KanjiPage />;
      case 'practice':
        return <PracticePage />;
      case 'translate':
        return <TranslatePage />;
      default:
        return <HomePage />;
    }
  };

  return (
    <div className="min-h-[100dvh] flex bg-[var(--bg-canvas)] text-[var(--text-primary)]">
      {/* Desktop Sticky Left Sidebar */}
      <Sidebar collapsed={sidebarCollapsed} onToggleCollapse={() => setSidebarCollapsed((c) => !c)} />

      {/* Main Column */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Clean Sticky Top Bar */}
        <header className="no-print sticky top-0 z-30 h-14 px-4 sm:px-6 flex items-center justify-between gap-2 bg-[var(--bg-sidebar)]/92 backdrop-blur-md border-b border-[var(--border-subtle)]">
          <div className="flex items-center gap-2 min-w-0">{renderTopLeft()}</div>

          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            {/* Persistent Creator Instagram Credit */}
            <a
              href="https://www.instagram.com/ferndaryzt/"
              target="_blank"
              rel="noopener noreferrer"
              title="Instagram @ferndaryzt"
              className="inline-flex items-center gap-1 sm:gap-1.5 px-2 sm:px-2.5 py-1.5 rounded-xl text-[11px] sm:text-xs font-semibold border border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-[var(--accent)]/50 transition whitespace-nowrap"
            >
              <Instagram className="w-3.5 h-3.5 text-[var(--accent)] shrink-0" />
              <span>
                <span className="hidden min-[400px]:inline">By </span>
                <span className="text-[var(--text-primary)]">@ferndaryzt</span>
              </span>
            </a>

            {/* Quick Global Audio Toggle */}
            <button
              type="button"
              onClick={() => updateSettings({ soundEnabled: !settings.soundEnabled })}
              title={settings.soundEnabled ? 'Nonaktifkan suara otomatis' : 'Aktifkan suara otomatis'}
              aria-label={settings.soundEnabled ? 'Nonaktifkan suara' : 'Aktifkan suara'}
              className={`inline-flex items-center justify-center gap-1.5 min-w-[34px] h-[34px] sm:h-auto sm:px-2.5 sm:py-1.5 rounded-xl text-xs font-semibold border transition active:scale-95 cursor-pointer ${
                settings.soundEnabled
                  ? 'border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                  : 'border-rose-500/40 bg-rose-500/15 text-rose-400'
              }`}
            >
              {settings.soundEnabled ? <Volume2 className="w-4 h-4 text-[var(--accent)]" /> : <VolumeX className="w-4 h-4" />}
              <span className="hidden sm:inline">{settings.soundEnabled ? 'Suara Aktif' : 'Suara Mati'}</span>
            </button>

            <button
              type="button"
              onClick={() => updateSettings({ theme: settings.theme === 'dark' ? 'light' : 'dark' })}
              aria-label="Ubah tema"
              className="md:hidden inline-flex items-center justify-center w-[34px] h-[34px] rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[var(--text-secondary)] active:scale-95 cursor-pointer"
            >
              {settings.theme === 'dark' ? <Moon className="w-4 h-4 text-[var(--accent)]" /> : <Sun className="w-4 h-4 text-amber-500" />}
            </button>

            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Buka menu"
              className="md:hidden inline-flex items-center justify-center w-[34px] h-[34px] rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[var(--text-primary)] active:scale-95 cursor-pointer"
            >
              <Menu className="w-4 h-4" />
            </button>
          </div>
        </header>

        {/* Smooth Page Transition Container — uniform top/bottom & left/right padding across all pages */}
        <main className="flex-1 px-4 sm:px-6 pt-5 sm:pt-6 pb-[84px] md:pb-6">
          <div key={route} className="animate-page-enter">
            <Suspense
              fallback={
                <div className="max-w-3xl mx-auto py-16 text-center text-sm text-[var(--text-muted)]">
                  Memuat halaman...
                </div>
              }
            >
              {renderPage()}
            </Suspense>
          </div>
        </main>
      </div>

      {/* Mobile Bottom Nav with iOS/Android Safe Area */}
      <nav className="no-print md:hidden fixed bottom-0 inset-x-0 z-30 pb-safe bg-[var(--bg-sidebar)]/95 backdrop-blur-md border-t border-[var(--border-subtle)]">
        <div className="h-16 px-1.5 grid grid-cols-5 items-center">
          {([
            { id: 'lpk-roadmap', label: 'Jalur', icon: Compass },
            { id: 'home', label: 'Kuis', icon: Home },
            { id: 'kana-table', label: 'Tabel', icon: Grid3X3 },
            { id: 'translate', label: 'Translate', icon: Languages },
            { id: 'statistics', label: 'Statistik', icon: BarChart3 },
          ] as const).map((item) => {
            const Icon = item.icon;
            const active = route === item.id || (item.id === 'home' && route === 'quiz');
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => navigate(item.id)}
                className={`flex flex-col items-center justify-center gap-0.5 py-1.5 min-h-[46px] rounded-xl transition active:scale-95 cursor-pointer ${
                  active ? 'text-[var(--accent)] bg-[var(--accent-soft)]/70' : 'text-[var(--text-muted)]'
                }`}
              >
                <Icon className="w-[19px] h-[19px]" />
                <span className="text-[10px] font-semibold leading-none">{item.label}</span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* Mobile Menu Drawer */}
      {mobileMenuOpen && (
        <div
          className="no-print md:hidden fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex justify-end"
          onClick={() => setMobileMenuOpen(false)}
        >
          <div
            className="w-72 max-w-[85vw] h-full bg-[var(--bg-sidebar)] border-l border-[var(--border-subtle)] p-4 flex flex-col gap-2 overflow-y-auto animate-pop-in"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-3 border-b border-[var(--border-subtle)]">
              <div className="flex items-center gap-2.5">
                <span className="w-8 h-8 rounded-lg bg-[var(--accent-soft)] border border-[var(--accent-border)] flex items-center justify-center font-jp text-lg font-extrabold text-[var(--accent)]">
                  あ
                </span>
                <span className="font-bold text-base">Nihongo Desu</span>
              </div>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                className="p-1.5 rounded-lg text-[var(--text-secondary)]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="text-[10px] font-bold uppercase tracking-wider text-[var(--text-muted)] px-2 pt-2">
              Utama
            </div>
            {([
              ['lpk-roadmap', 'Jalur Belajar (Nol → Master)', Compass],
              ['home', 'Latihan Kana', Home],
              ['kana-table', 'Tabel Kana', Grid3X3],
              ['statistics', 'Statistik', BarChart3],
            ] as const).map(([id, label, Icon]) => (
              <button
                key={id}
                type="button"
                onClick={() => handleMobileNav(id)}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium ${
                  route === id ? 'bg-[var(--bg-elevated)] text-[var(--text-primary)]' : 'text-[var(--text-secondary)]'
                }`}
              >
                <Icon className="w-4 h-4 text-[var(--accent)]" />
                {label}
              </button>
            ))}

            <div className="text-[10px] font-bold uppercase tracking-wider text-[var(--text-muted)] px-2 pt-3 border-t border-[var(--border-subtle)]">
              Materi &amp; Praktik (N5)
            </div>
            {([
              ['vocab', 'Kosakata Bab', BookOpen],
              ['grammar', 'Pola Kalimat', GraduationCap],
              ['kanji', 'Kanji Dasar (50)', Type],
              ['practice', 'Kalimat, Kaiwa & Nikki', MessageSquareText],
              ['translate', 'Terjemahan ID ⇄ JP', Languages],
              ['settings', 'Pengaturan', Settings],
            ] as const).map(([id, label, Icon]) => (
              <button
                key={id}
                type="button"
                onClick={() => handleMobileNav(id)}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium ${
                  route === id ? 'bg-[var(--bg-elevated)] text-[var(--text-primary)]' : 'text-[var(--text-secondary)]'
                }`}
              >
                <Icon className="w-4 h-4 text-[var(--accent)]" />
                {label}
              </button>
            ))}
          </div>
        </div>
      )}

      <KanaDetailModal />
      <BadgeToast />
    </div>
  );
};

export const App: React.FC = () => (
  <AppProvider>
    <AppShell />
  </AppProvider>
);

export default App;
