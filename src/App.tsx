import React, { lazy, Suspense } from 'react';
import {
  ArrowLeft,
  BarChart3,
  BookOpen,
  Compass,
  GraduationCap,
  Grid3X3,
  Instagram,
  Layers,
  MessageSquareText,
  Moon,
  Settings,
  Sun,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { BadgeToast } from './components/BadgeToast';
import { KanaDetailModal } from './components/KanaDetailModal';
import { AppProvider, useApp } from './context/AppContext';
import { HomePage } from './pages/HomePage';
import { KanaTablePage } from './pages/KanaTablePage';
import { QuizPage } from './pages/QuizPage';
import { AccentColor, AppRoute } from './types';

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
const PracticePage = lazy(() =>
  import('./pages/PracticePage').then((m) => ({ default: m.PracticePage }))
);

const ACCENT_CYCLE: AccentColor[] = ['indigo', 'matcha', 'sky', 'sakura', 'amber'];
const LPK_ROUTES = new Set<AppRoute>(['lpk-roadmap', 'vocab', 'grammar', 'practice']);

const AppShell: React.FC = () => {
  const { route, navigate, activeQuiz, settings, updateSettings } = useApp();

  const isLpkRoute = LPK_ROUTES.has(route);

  const cycleAccent = () => {
    const idx = ACCENT_CYCLE.indexOf(settings.accent);
    updateSettings({ accent: ACCENT_CYCLE[(idx + 1) % ACCENT_CYCLE.length] });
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
      case 'practice':
        return <PracticePage />;
      default:
        return <HomePage />;
    }
  };

  return (
    <div className="min-h-screen flex flex-col">
      {/* Original Modern Frosted Top Navigation Bar */}
      <header
        className="no-print sticky top-0 z-40 backdrop-blur-xl border-b border-[var(--border-subtle)]"
        style={{ backgroundColor: 'var(--bg-sidebar)' }}
      >
        <div className="max-w-6xl mx-auto h-16 px-4 sm:px-6 flex items-center justify-between gap-3">
          {/* Brand Emblem + Creator Credit */}
          <div className="flex items-center gap-2 sm:gap-3 min-w-0">
            {route === 'quiz' ? (
              <button
                type="button"
                onClick={() => navigate('home')}
                className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-sm font-semibold border border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[var(--text-primary)] hover:border-[var(--accent)]/50 transition cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4 text-[var(--accent)]" />
                Keluar Kuis
              </button>
            ) : (
              <button
                type="button"
                onClick={() => navigate('home')}
                className="flex items-center gap-2.5 group cursor-pointer shrink-0"
              >
                <span
                  className="w-9 h-9 rounded-xl flex items-center justify-center font-jp text-lg font-bold text-white shadow-sm transition-transform group-hover:scale-105"
                  style={{
                    backgroundColor: 'var(--accent)',
                    boxShadow: '0 6px 18px -6px var(--accent-glow)',
                  }}
                >
                  日
                </span>
                <div className="text-left leading-tight">
                  <div className="text-sm sm:text-[15px] font-extrabold tracking-tight text-[var(--text-primary)] whitespace-nowrap">
                    Nihongo Desu
                  </div>
                  <div className="text-[10px] font-medium text-[var(--text-muted)] hidden sm:block">
                    Kana &amp; Persiapan LPK N5
                  </div>
                </div>
              </button>
            )}

            {/* Persistent Creator Instagram Link */}
            <a
              href="https://www.instagram.com/ferndaryzt/"
              target="_blank"
              rel="noopener noreferrer"
              title="Instagram @ferndaryzt"
              className="inline-flex items-center gap-1 sm:gap-1.5 px-2 sm:px-2.5 py-1 rounded-full text-[10px] sm:text-[11px] font-semibold border border-[var(--border-subtle)] bg-[var(--bg-elevated)]/80 text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-[var(--accent)]/50 transition whitespace-nowrap"
            >
              <Instagram className="w-3.5 h-3.5 text-[var(--accent)] shrink-0" />
              <span>
                By <span className="text-[var(--text-primary)]">@ferndaryzt</span>
              </span>
            </a>
          </div>

          {/* Center Desktop Segmented Pill Nav */}
          {route !== 'quiz' && (
            <nav
              aria-label="Navigasi utama"
              className="hidden md:flex items-center gap-1 p-1 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-elevated)]/70"
            >
              {([
                { id: 'home', label: 'Beranda', active: route === 'home', icon: Layers },
                { id: 'kana-table', label: 'Tabel Kana', active: route === 'kana-table', icon: Grid3X3 },
                { id: 'lpk-roadmap', label: 'LPK N5', active: isLpkRoute, icon: Compass },
                { id: 'statistics', label: 'Statistik', active: route === 'statistics', icon: BarChart3 },
              ] as const).map((item) => {
                const Icon = item.icon;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => navigate(item.id)}
                    className={`inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full text-xs font-semibold transition-all cursor-pointer ${
                      item.active
                        ? 'bg-[var(--accent)] text-white shadow-sm'
                        : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                    {item.label}
                  </button>
                );
              })}
            </nav>
          )}

          {/* Right Utility Controls */}
          <div className="flex items-center gap-1.5 shrink-0">
            {route !== 'quiz' && activeQuiz && (
              <button
                type="button"
                onClick={() => navigate('quiz')}
                className="hidden lg:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold bg-[var(--accent-soft)] text-[var(--accent)] border border-[var(--accent)]/30 hover:brightness-110 transition cursor-pointer"
              >
                Lanjut Kuis →
              </button>
            )}

            <button
              type="button"
              onClick={() => updateSettings({ soundEnabled: !settings.soundEnabled })}
              title={settings.soundEnabled ? 'Suara otomatis aktif (klik untuk matikan)' : 'Suara dimatikan (klik untuk aktifkan)'}
              aria-label={settings.soundEnabled ? 'Nonaktifkan suara' : 'Aktifkan suara'}
              className={`inline-flex items-center gap-1.5 px-2.5 py-2 rounded-full text-xs font-semibold border transition cursor-pointer ${
                settings.soundEnabled
                  ? 'border-[var(--border-subtle)] bg-[var(--bg-elevated)]/80 text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                  : 'border-rose-500/40 bg-rose-500/15 text-rose-400'
              }`}
            >
              {settings.soundEnabled ? (
                <Volume2 className="w-4 h-4 text-[var(--accent)]" />
              ) : (
                <VolumeX className="w-4 h-4" />
              )}
              <span className="hidden xl:inline">{settings.soundEnabled ? 'Suara' : 'Bisu'}</span>
            </button>

            <button
              type="button"
              onClick={cycleAccent}
              title={`Ganti warna aksen (${settings.accent})`}
              aria-label="Ubah warna aksen"
              className="hidden sm:inline-flex items-center justify-center w-9 h-9 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-elevated)]/80 hover:border-[var(--border-strong)] transition cursor-pointer"
            >
              <span
                className="w-4 h-4 rounded-full ring-2 ring-white/25 transition-colors"
                style={{ backgroundColor: 'var(--accent)' }}
              />
            </button>

            <button
              type="button"
              onClick={() => updateSettings({ theme: settings.theme === 'dark' ? 'light' : 'dark' })}
              title={settings.theme === 'dark' ? 'Beralih ke tema Terang (Washi)' : 'Beralih ke tema Gelap (Sumi)'}
              aria-label="Ubah tema"
              className="inline-flex items-center justify-center w-9 h-9 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-elevated)]/80 text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition cursor-pointer"
            >
              {settings.theme === 'dark' ? (
                <Sun className="w-4 h-4 text-amber-400" />
              ) : (
                <Moon className="w-4 h-4 text-[var(--accent)]" />
              )}
            </button>

            <button
              type="button"
              onClick={() => navigate('settings')}
              title="Pengaturan"
              aria-label="Pengaturan"
              className={`hidden md:inline-flex items-center justify-center w-9 h-9 rounded-full border transition cursor-pointer ${
                route === 'settings'
                  ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]'
                  : 'border-[var(--border-subtle)] bg-[var(--bg-elevated)]/80 text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              <Settings className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Contextual LPK N5 Sub-Navigation Bar */}
        {isLpkRoute && (
          <div className="border-t border-[var(--border-subtle)] bg-[var(--bg-canvas)]/50">
            <div className="max-w-6xl mx-auto px-4 sm:px-6 py-2 flex items-center gap-1.5 overflow-x-auto">
              {([
                { id: 'lpk-roadmap', label: 'Peta Jalur LPK', icon: Compass },
                { id: 'vocab', label: 'Kosakata Bab 0–10', icon: BookOpen },
                { id: 'grammar', label: 'Pola Kalimat N5', icon: GraduationCap },
                { id: 'practice', label: 'Susun Kalimat, Kaiwa & Nikki', icon: MessageSquareText },
              ] as const).map((sub) => {
                const Icon = sub.icon;
                const active = route === sub.id;
                return (
                  <button
                    key={sub.id}
                    type="button"
                    onClick={() => navigate(sub.id)}
                    className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition cursor-pointer ${
                      active
                        ? 'bg-[var(--accent-soft)] text-[var(--accent)] border border-[var(--accent)]/35'
                        : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-hover)]/60 border border-transparent'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                    {sub.label}
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </header>

      {/* Main Content Container */}
      <main className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 pt-6 pb-28 md:pb-12">
        <Suspense
          fallback={
            <div className="py-20 text-center text-sm text-[var(--text-muted)]">
              Memuat halaman...
            </div>
          }
        >
          {renderPage()}
        </Suspense>
      </main>

      {/* Minimal Editorial Footer (Desktop) */}
      <footer className="no-print hidden md:block border-t border-[var(--border-subtle)] mt-auto">
        <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between text-xs text-[var(--text-muted)]">
          <div className="flex items-center gap-2">
            <span className="font-semibold text-[var(--text-secondary)]">Nihongo Desu</span>
            <span>·</span>
            <a
              href="https://www.instagram.com/ferndaryzt/"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-[var(--accent)] transition"
            >
              By @ferndaryzt
            </a>
          </div>
          <div>Urutan goresan vektor bersumber dari KanjiVG (CC BY-SA 3.0) · 100% Gratis &amp; Mandiri</div>
        </div>
      </footer>

      {/* Mobile Floating Frosted Bottom Dock */}
      <nav
        aria-label="Navigasi mobile"
        className="no-print md:hidden fixed bottom-3 inset-x-3 z-40 rounded-2xl border border-[var(--border-strong)] backdrop-blur-xl shadow-2xl px-1.5 py-1.5 grid grid-cols-5 items-center"
        style={{ backgroundColor: 'var(--bg-sidebar)' }}
      >
        {([
          { id: 'home', label: 'Beranda', active: route === 'home' || route === 'quiz', icon: Layers },
          { id: 'kana-table', label: 'Tabel', active: route === 'kana-table', icon: Grid3X3 },
          { id: 'lpk-roadmap', label: 'LPK N5', active: isLpkRoute, icon: Compass },
          { id: 'statistics', label: 'Statistik', active: route === 'statistics', icon: BarChart3 },
          { id: 'settings', label: 'Atur', active: route === 'settings', icon: Settings },
        ] as const).map((item) => {
          const Icon = item.icon;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => navigate(item.id)}
              className={`flex flex-col items-center justify-center gap-0.5 py-1.5 rounded-xl transition cursor-pointer ${
                item.active
                  ? 'bg-[var(--accent-soft)] text-[var(--accent)]'
                  : 'text-[var(--text-muted)]'
              }`}
            >
              <Icon className="w-[18px] h-[18px]" />
              <span className="text-[10px] font-semibold">{item.label}</span>
            </button>
          );
        })}
      </nav>

      {/* Global Modern Split Character Modal */}
      <KanaDetailModal />

      {/* Global Badge Toast */}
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
