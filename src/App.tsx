import React, { lazy, Suspense, useEffect, useState } from 'react';
import {
  ChevronLeft,
  Instagram,
  Moon,
  PlayCircle,
  Search,
  Sun,
  Volume2,
  VolumeX,
  X,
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
} from './components/icons/NihongoIcons';
import { BadgeToast } from './components/BadgeToast';
import { Sidebar } from './components/Sidebar';
import { AppProvider, useApp } from './context/AppContext';
import { HomePage } from './pages/HomePage';
import { AppRoute } from './types';

// Lazy-load secondary pages & heavy stroke/canvas modals so initial load stays ultra-light on low-end devices
const KanaTablePage = lazy(() =>
  import('./pages/KanaTablePage').then((m) => ({ default: m.KanaTablePage }))
);
const QuizPage = lazy(() =>
  import('./pages/QuizPage').then((m) => ({ default: m.QuizPage }))
);
const KanaDetailModal = lazy(() =>
  import('./components/KanaDetailModal').then((m) => ({ default: m.KanaDetailModal }))
);
const OnboardingGuideModal = lazy(() =>
  import('./components/OnboardingGuideModal').then((m) => ({ default: m.OnboardingGuideModal }))
);
const GlobalSearchModal = lazy(() =>
  import('./components/GlobalSearchModal').then((m) => ({ default: m.GlobalSearchModal }))
);
const StatisticsPage = lazy(() =>
  import('./pages/StatisticsPage').then((m) => ({ default: m.StatisticsPage }))
);
const SettingsPage = lazy(() =>
  import('./pages/SettingsPage').then((m) => ({ default: m.SettingsPage }))
);
const RoadmapPage = lazy(() =>
  import('./pages/RoadmapPage').then((m) => ({ default: m.RoadmapPage }))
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
const ConjugationPage = lazy(() =>
  import('./pages/ConjugationPage').then((m) => ({ default: m.ConjugationPage }))
);
const MockTestPage = lazy(() =>
  import('./pages/MockTestPage').then((m) => ({ default: m.MockTestPage }))
);
const PracticePage = lazy(() =>
  import('./pages/PracticePage').then((m) => ({ default: m.PracticePage }))
);
const TranslatePage = lazy(() =>
  import('./pages/TranslatePage').then((m) => ({ default: m.TranslatePage }))
);

const AppShell: React.FC = () => {
  const {
    route,
    navigate,
    activeQuiz,
    inSubQuiz,
    settings,
    updateSettings,
    modalKana,
    onboardingOpen,
    openOnboarding,
  } = useApp();
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const isQuizMode = route === 'quiz' || inSubQuiz;

  // Close search immediately whenever user enters any quiz/exam mode
  useEffect(() => {
    if (isQuizMode) setSearchOpen(false);
  }, [isQuizMode]);

  // Global Ctrl+K / Cmd+K quick search shortcut (disabled during active quizzes/exams)
  useEffect(() => {
    if (isQuizMode) return;
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isQuizMode]);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }, [route]);

  // Lock background page scroll (both <html> & <body>) while mobile drawer is open
  useEffect(() => {
    if (!mobileMenuOpen) return;
    const prevHtml = document.documentElement.style.overflow;
    const prevBody = document.body.style.overflow;
    document.documentElement.style.overflow = 'hidden';
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileMenuOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.documentElement.style.overflow = prevHtml;
      document.body.style.overflow = prevBody;
      window.removeEventListener('keydown', onKey);
    };
  }, [mobileMenuOpen]);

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
      <div className="flex items-center gap-1.5 sm:gap-2 md:hidden min-w-0">
        <span
          lang="ja"
          className="w-6 h-6 min-[390px]:w-7 min-[390px]:h-7 rounded-lg bg-[var(--accent-soft)] border border-[var(--accent-border)] flex items-center justify-center font-jp text-xs min-[390px]:text-sm font-bold text-[var(--accent)] leading-none shrink-0"
        >
          あ
        </span>
        <span className="font-bold text-[11px] min-[360px]:text-[12px] min-[390px]:text-sm text-[var(--text-primary)] truncate">
          Nihongo Desu
        </span>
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
      case 'roadmap':
        return <RoadmapPage />;
      case 'vocab':
        return <VocabPage />;
      case 'grammar':
        return <GrammarPage />;
      case 'kanji':
        return <KanjiPage />;
      case 'conjugation':
        return <ConjugationPage />;
      case 'mock-test':
        return <MockTestPage />;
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
        {/* Clean Sticky Top Bar (no heavy backdrop-blur for 60–120fps scroll on low-end devices) */}
        <header className="no-print sticky top-0 z-30 h-14 px-2.5 min-[360px]:px-3 min-[390px]:px-4 sm:px-6 flex items-center justify-between gap-1.5 min-[360px]:gap-2 bg-[var(--bg-sidebar)]/[0.97] border-b border-[var(--border-subtle)]">
          <div className="flex items-center gap-1.5 sm:gap-2 min-w-0 flex-1">{renderTopLeft()}</div>

          <div className="flex items-center gap-1 min-[390px]:gap-1.5 sm:gap-2 shrink-0">
            {/* Global Quick Search Trigger (Ctrl+K) — hidden during active quizzes/exams */}
            {!isQuizMode && (
              <button
                type="button"
                onClick={() => setSearchOpen(true)}
                title="Pencarian cepat (Ctrl+K)"
                aria-label="Pencarian cepat"
                className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-xs font-semibold border border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-[var(--accent)]/50 transition-colors cursor-pointer"
              >
                <Search className="w-3.5 h-3.5 text-[var(--accent)] shrink-0" />
                <span className="hidden lg:inline">Cari</span>
                <kbd className="hidden lg:inline-flex items-center px-1.5 py-0.5 rounded bg-[var(--bg-card)] border border-[var(--border-subtle)] text-[10px] font-semibold text-[var(--text-muted)]">
                  Ctrl K
                </kbd>
              </button>
            )}

            {/* Persistent Creator Instagram Credit */}
            <a
              href="https://www.instagram.com/ferndaryzt/"
              target="_blank"
              rel="noopener noreferrer"
              title="Instagram @ferndaryzt"
              className="inline-flex items-center gap-1 sm:gap-1.5 px-1.5 min-[390px]:px-2 sm:px-2.5 h-[28px] min-[360px]:h-[30px] min-[390px]:h-[32px] sm:h-auto sm:py-1.5 rounded-xl text-[10px] min-[390px]:text-[11px] sm:text-xs font-semibold border border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-[var(--accent)]/50 transition-colors whitespace-nowrap"
            >
              <Instagram className="w-3 h-3 min-[390px]:w-3.5 min-[390px]:h-3.5 text-[var(--accent)] shrink-0" />
              <span>
                <span className="hidden min-[440px]:inline">By </span>
                <span className="text-[var(--text-primary)]">@ferndaryzt</span>
              </span>
            </a>

            {/* Quick Global Audio Toggle */}
            <button
              type="button"
              onClick={() => updateSettings({ soundEnabled: !settings.soundEnabled })}
              title={settings.soundEnabled ? 'Nonaktifkan suara otomatis' : 'Aktifkan suara otomatis'}
              aria-label={settings.soundEnabled ? 'Nonaktifkan suara' : 'Aktifkan suara'}
              className={`inline-flex items-center justify-center gap-1.5 w-[28px] h-[28px] min-[360px]:w-[30px] min-[360px]:h-[30px] min-[390px]:w-[32px] min-[390px]:h-[32px] sm:w-auto sm:h-auto sm:px-2.5 sm:py-1.5 rounded-xl text-xs font-semibold border transition-colors active:scale-95 cursor-pointer ${
                settings.soundEnabled
                  ? 'border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                  : 'border-rose-500/40 bg-rose-500/15 text-rose-700 dark:text-rose-400'
              }`}
            >
              {settings.soundEnabled ? <Volume2 className="w-3.5 h-3.5 min-[390px]:w-4 min-[390px]:h-4 text-[var(--accent)]" /> : <VolumeX className="w-3.5 h-3.5 min-[390px]:w-4 min-[390px]:h-4" />}
              <span className="hidden sm:inline">{settings.soundEnabled ? 'Suara Aktif' : 'Suara Mati'}</span>
            </button>

            <button
              type="button"
              onClick={() => updateSettings({ theme: settings.theme === 'dark' ? 'light' : 'dark' })}
              aria-label="Ubah tema"
              className="md:hidden inline-flex items-center justify-center w-[28px] h-[28px] min-[360px]:w-[30px] min-[360px]:h-[30px] min-[390px]:w-[32px] min-[390px]:h-[32px] rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[var(--text-secondary)] active:scale-95 cursor-pointer"
            >
              {settings.theme === 'dark' ? <Moon className="w-3.5 h-3.5 min-[390px]:w-4 min-[390px]:h-4 text-[var(--accent)]" /> : <Sun className="w-3.5 h-3.5 min-[390px]:w-4 min-[390px]:h-4 text-amber-500" />}
            </button>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((o) => !o)}
              aria-label={mobileMenuOpen ? 'Tutup menu' : 'Buka menu'}
              aria-expanded={mobileMenuOpen}
              className="md:hidden inline-flex flex-col items-center justify-center gap-[3.5px] w-[28px] h-[28px] min-[360px]:w-[30px] min-[360px]:h-[30px] min-[390px]:w-[32px] min-[390px]:h-[32px] rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[var(--text-primary)] active:scale-95 transition-colors cursor-pointer"
            >
              <span
                className={`block w-4 h-[1.75px] rounded-full bg-current transition-transform duration-200 ${
                  mobileMenuOpen ? 'translate-y-[5.75px] rotate-45' : ''
                }`}
              />
              <span
                className={`block w-4 h-[1.75px] rounded-full bg-current transition-opacity duration-150 ${
                  mobileMenuOpen ? 'opacity-0' : 'opacity-100'
                }`}
              />
              <span
                className={`block w-4 h-[1.75px] rounded-full bg-current transition-transform duration-200 ${
                  mobileMenuOpen ? '-translate-y-[5.75px] -rotate-45' : ''
                }`}
              />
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

      {/* Mobile Bottom Nav with iOS/Android Safe Area (lightweight matte surface for budget phones) */}
      <nav className="no-print md:hidden fixed bottom-0 inset-x-0 z-30 pb-safe bg-[var(--bg-sidebar)]/[0.98] border-t border-[var(--border-subtle)]">
        <div className="h-16 px-1.5 grid grid-cols-5 items-center">
          {([
            { id: 'roadmap', label: 'Jalur', icon: JalurBelajarIcon },
            { id: 'home', label: 'Kuis', icon: LatihanKanaIcon },
            { id: 'kana-table', label: 'Tabel', icon: TabelKanaIcon },
            { id: 'translate', label: 'Translate', icon: TerjemahanIcon },
            { id: 'statistics', label: 'Statistik', icon: StatistikIcon },
          ] as const).map((item) => {
            const Icon = item.icon;
            const active = route === item.id || (item.id === 'home' && route === 'quiz');
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => navigate(item.id)}
                className={`flex flex-col items-center justify-center gap-0.5 py-1.5 min-h-[46px] rounded-xl transition-colors active:scale-95 cursor-pointer ${
                  active ? 'text-[var(--accent)] bg-[var(--accent-soft)]/70' : 'text-[var(--text-muted)]'
                }`}
              >
                <Icon size={19} />
                <span className="text-[10px] font-semibold leading-none">{item.label}</span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* Animated Mobile Menu Drawer — silky slide open/close + native independent scroll */}
      <div
        aria-hidden={!mobileMenuOpen}
        className={`no-print md:hidden fixed inset-0 z-50 flex justify-end transition-opacity duration-300 ease-out ${
          mobileMenuOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
        }`}
      >
        {/* Backdrop */}
        <div
          className="absolute inset-0 bg-black/65"
          onClick={() => setMobileMenuOpen(false)}
        />

        {/* Sliding Panel */}
        <aside
          role="dialog"
          aria-modal="true"
          aria-label="Menu navigasi"
          className={`relative z-10 w-[284px] max-w-[85vw] h-[100dvh] bg-[var(--bg-sidebar)] border-l border-[var(--border-subtle)] flex flex-col shadow-2xl transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] will-change-transform ${
            mobileMenuOpen ? 'translate-x-0' : 'translate-x-full'
          }`}
        >
          {/* Fixed Drawer Header */}
          <div className="flex items-center justify-between px-4 py-3.5 border-b border-[var(--border-subtle)] shrink-0">
            <div className="flex items-center gap-2.5">
              <span
                lang="ja"
                className="w-8 h-8 rounded-lg bg-[var(--accent-soft)] border border-[var(--accent-border)] flex items-center justify-center font-jp text-lg font-bold text-[var(--accent)]"
              >
                あ
              </span>
              <div>
                <div className="font-bold text-sm text-[var(--text-primary)] leading-tight">Nihongo Desu</div>
                <div className="text-[11px] text-[var(--text-muted)]">Belajar Bahasa Jepang</div>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setMobileMenuOpen(false)}
              aria-label="Tutup menu"
              className="p-1.5 rounded-lg text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-hover)] active:scale-90 transition cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Independently Scrollable Menu List (body locked behind) */}
          <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain touch-pan-y p-3.5 pb-8 flex flex-col gap-1">
            {!isQuizMode && (
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  setSearchOpen(true);
                }}
                className="mb-2 shrink-0 w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold border border-[var(--border-strong)] bg-[var(--bg-elevated)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
              >
                <Search className="w-3.5 h-3.5 text-[var(--accent)] shrink-0" />
                <span className="truncate">Cari Kana, Kanji, Kosakata...</span>
              </button>
            )}

            <div className="text-[10px] font-bold uppercase tracking-wider text-[var(--text-muted)] px-2.5 pt-1 pb-1 shrink-0">
              Utama
            </div>
            {([
              ['roadmap', 'Jalur Belajar (Nol → Master)', JalurBelajarIcon],
              ['home', 'Latihan Kana', LatihanKanaIcon],
              ['kana-table', 'Tabel Kana', TabelKanaIcon],
              ['statistics', 'Statistik', StatistikIcon],
            ] as const).map(([id, label, Icon]) => {
              const active = route === id || (route === 'quiz' && id === 'home');
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => handleMobileNav(id)}
                  className={`relative shrink-0 flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium border transition-colors cursor-pointer ${
                    active
                      ? 'bg-[var(--accent-soft)]/70 border-[var(--accent-border)]/70 text-[var(--text-primary)] font-semibold'
                      : 'border-transparent text-[var(--text-secondary)] hover:bg-[var(--bg-hover)]/55'
                  }`}
                >
                  <Icon size={17} className={`shrink-0 ${active ? 'text-[var(--accent)]' : 'text-[var(--text-muted)]'}`} />
                  <span className="truncate">{label}</span>
                </button>
              );
            })}

            <div className="text-[10px] font-bold uppercase tracking-wider text-[var(--text-muted)] px-2.5 pt-3.5 pb-1 mt-2 border-t border-[var(--border-subtle)] shrink-0">
              Materi &amp; Praktik (N5)
            </div>
            {([
              ['vocab', 'Kosakata Bab', KosakataIcon],
              ['grammar', 'Pola Kalimat', PolaKalimatIcon],
              ['conjugation', 'Konjugasi N5', KonjugasiIcon],
              ['kanji', 'Kanji Dasar (50)', KanjiIcon],
              ['practice', 'Kalimat, Kaiwa & Nikki', KaiwaIcon],
              ['mock-test', 'Simulasi JLPT N5', SimulasiN5Icon],
              ['translate', 'Terjemahan ID ⇄ JP', TerjemahanIcon],
              ['settings', 'Pengaturan', PengaturanIcon],
            ] as const).map(([id, label, Icon]) => {
              const active = route === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => handleMobileNav(id)}
                  className={`relative shrink-0 flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium border transition-colors cursor-pointer ${
                    active
                      ? 'bg-[var(--accent-soft)]/70 border-[var(--accent-border)]/70 text-[var(--text-primary)] font-semibold'
                      : 'border-transparent text-[var(--text-secondary)] hover:bg-[var(--bg-hover)]/55'
                  }`}
                >
                  <Icon size={17} className={`shrink-0 ${active ? 'text-[var(--accent)]' : 'text-[var(--text-muted)]'}`} />
                  <span className="truncate">{label}</span>
                </button>
              );
            })}

            {/* Replay Beginner Video Guide shortcut */}
            <div className="pt-3 mt-2 border-t border-[var(--border-subtle)] shrink-0 pb-safe">
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  openOnboarding();
                }}
                className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-xs font-semibold bg-[var(--bg-elevated)] border border-[var(--border-subtle)] text-[var(--text-primary)] hover:border-[var(--accent)]/50 transition cursor-pointer"
              >
                <PlayCircle className="w-4 h-4 text-[var(--accent)] shrink-0" />
                <span>Tonton Panduan Pemula</span>
              </button>
            </div>
          </div>
        </aside>
      </div>

      {modalKana !== null && (
        <Suspense fallback={null}>
          <KanaDetailModal />
        </Suspense>
      )}
      {onboardingOpen && (
        <Suspense fallback={null}>
          <OnboardingGuideModal />
        </Suspense>
      )}
      {!isQuizMode && searchOpen && (
        <Suspense fallback={null}>
          <GlobalSearchModal open={searchOpen} onClose={() => setSearchOpen(false)} />
        </Suspense>
      )}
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
