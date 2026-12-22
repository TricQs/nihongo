import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Gauge,
  PenTool,
  Play,
  RotateCcw,
  Sparkles,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { KANA_BY_ID, KANA_TABLE_NAVIGATION_ORDER, SPECIAL_KANA_INFO } from '../data/kanaData';
import { speakJapanese } from '../utils/audio';
import { getMasteryStatus } from '../utils/storage';
import { StrokeAnimator } from './StrokeAnimator';
import { StrokeCanvas } from './StrokeCanvas';

export const KanaDetailModal: React.FC = () => {
  const { modalKana, openKanaModal, closeKanaModal, settings, updateSettings, progress } = useApp();
  const [playKey, setPlayKey] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [slowMode, setSlowMode] = useState(false);
  const [practiceTrace, setPracticeTrace] = useState(false);
  const [traceSuccess, setTraceSuccess] = useState(false);
  const [showNumbers, setShowNumbers] = useState(false);

  const info = useMemo(() => {
    if (!modalKana) return null;
    const item = KANA_BY_ID[modalKana];
    if (item) return { kana: item.kana, romaji: item.romaji, script: item.script };
    const special = SPECIAL_KANA_INFO.find((s) => s.kana === modalKana);
    if (special) return { kana: special.kana, romaji: special.romaji, script: 'khusus' as const };
    return { kana: modalKana, romaji: '', script: 'hiragana' as const };
  }, [modalKana]);

  const navIndex = modalKana ? KANA_TABLE_NAVIGATION_ORDER.indexOf(modalKana) : -1;
  const prevId = navIndex > 0 ? KANA_TABLE_NAVIGATION_ORDER[navIndex - 1] : null;
  const nextId =
    navIndex >= 0 && navIndex < KANA_TABLE_NAVIGATION_ORDER.length - 1
      ? KANA_TABLE_NAVIGATION_ORDER[navIndex + 1]
      : null;

  const prevRomaji = prevId ? KANA_BY_ID[prevId]?.romaji ?? prevId : '';
  const nextRomaji = nextId ? KANA_BY_ID[nextId]?.romaji ?? nextId : '';

  const mastery = modalKana ? getMasteryStatus(progress.kanaStats[modalKana]) : 'unseen';

  useEffect(() => {
    if (!modalKana) return;
    setPlayKey((k) => k + 1);
    setTraceSuccess(false);
    if (settings.soundEnabled) {
      speakJapanese(modalKana, {
        gender: settings.voiceGender,
        rate: settings.voiceRate,
        soundEnabled: true,
        isSingleKana: modalKana.length === 1,
      });
    }
  }, [modalKana, settings.soundEnabled, settings.voiceGender, settings.voiceRate]);

  useEffect(() => {
    if (!modalKana) {
      setPracticeTrace(false);
    }
  }, [modalKana]);

  const handleManualPlayAudio = useCallback(() => {
    if (!modalKana) return;
    speakJapanese(modalKana, {
      gender: settings.voiceGender,
      rate: slowMode ? 0.7 : settings.voiceRate,
      force: true,
      isSingleKana: modalKana.length === 1,
    });
  }, [modalKana, settings.voiceGender, settings.voiceRate, slowMode]);

  const handleReplayAnimation = useCallback(() => {
    setPlayKey((k) => k + 1);
  }, []);

  const handleToggleSound = useCallback(() => {
    updateSettings({ soundEnabled: !settings.soundEnabled });
  }, [settings.soundEnabled, updateSettings]);

  useEffect(() => {
    if (!modalKana) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeKanaModal();
      else if (e.key === 'ArrowLeft' && prevId) openKanaModal(prevId);
      else if (e.key === 'ArrowRight' && nextId) openKanaModal(nextId);
      else if (e.key === ' ') {
        e.preventDefault();
        handleReplayAnimation();
      } else if (e.key.toLowerCase() === 'r') {
        handleManualPlayAudio();
      } else if (e.key.toLowerCase() === 'm') {
        handleToggleSound();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [modalKana, prevId, nextId, openKanaModal, closeKanaModal, handleReplayAnimation, handleManualPlayAudio, handleToggleSound]);

  if (!modalKana || !info) return null;

  const masteryBadge =
    mastery === 'mastered'
      ? { label: 'Dikuasai', cls: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30' }
      : mastery === 'learning'
      ? { label: 'Dipelajari', cls: 'bg-sky-500/15 text-sky-400 border-sky-500/30' }
      : mastery === 'fading'
      ? { label: 'Perlu Review', cls: 'bg-amber-500/15 text-amber-400 border-amber-500/30' }
      : { label: 'Baru', cls: 'bg-[var(--bg-elevated)] text-[var(--text-muted)] border-[var(--border-subtle)]' };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/65 backdrop-blur-sm"
      onClick={closeKanaModal}
      role="dialog"
      aria-modal="true"
      aria-label={`Detail karakter ${info.kana} (${info.romaji})`}
    >
      <div
        className="relative w-full max-w-[600px] rounded-3xl border border-[var(--border-strong)] bg-[var(--bg-card)] overflow-hidden animate-pop-in"
        style={{ boxShadow: 'var(--shadow-modal)' }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Close button */}
        <button
          type="button"
          onClick={closeKanaModal}
          aria-label="Tutup"
          className="absolute top-4 right-4 z-10 w-8 h-8 rounded-full flex items-center justify-center bg-[var(--bg-elevated)] border border-[var(--border-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-[var(--border-strong)] transition cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Split Studio Layout: Left Writing Canvas | Right Info & Controls */}
        <div className="grid grid-cols-1 sm:grid-cols-12">
          {/* Left Pane: Animated Writing Board / Trace Pad */}
          <div className="sm:col-span-6 p-5 sm:p-6 bg-[var(--bg-elevated)]/45 border-b sm:border-b-0 sm:border-r border-[var(--border-subtle)] flex flex-col items-center justify-center gap-3.5">
            {/* Mode Switcher */}
            <div className="inline-flex p-1 rounded-full bg-[var(--bg-card)] border border-[var(--border-subtle)]">
              <button
                type="button"
                onClick={() => {
                  setPracticeTrace(false);
                  setTraceSuccess(false);
                }}
                className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold transition cursor-pointer ${
                  !practiceTrace
                    ? 'bg-[var(--accent)] text-white'
                    : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                <Sparkles className="w-3 h-3" />
                Animasi
              </button>
              <button
                type="button"
                onClick={() => {
                  setPracticeTrace(true);
                  setTraceSuccess(false);
                }}
                className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold transition cursor-pointer ${
                  practiceTrace
                    ? 'bg-[var(--accent)] text-white'
                    : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                <PenTool className="w-3 h-3" />
                Coba Tulis
              </button>
            </div>

            {practiceTrace ? (
              <div className="flex flex-col items-center">
                <StrokeCanvas
                  kana={info.kana}
                  mode="guided"
                  size={216}
                  sfxEnabled={settings.sfxEnabled}
                  onComplete={() => {
                    setTraceSuccess(true);
                    if (settings.soundEnabled) {
                      speakJapanese(info.kana, {
                        gender: settings.voiceGender,
                        rate: settings.voiceRate,
                        force: true,
                        isSingleKana: info.kana.length === 1,
                      });
                    }
                  }}
                />
                {traceSuccess && (
                  <span className="mt-1 text-xs font-semibold text-emerald-400 animate-pop-in">
                    ✓ Urutan goresan tepat!
                  </span>
                )}
              </div>
            ) : (
              <StrokeAnimator
                kana={info.kana}
                playKey={playKey}
                speed={slowMode ? 0.55 : 1}
                showStrokeNumbers={showNumbers}
                onPlayingChange={setIsPlaying}
                size={216}
              />
            )}
          </div>

          {/* Right Pane: Character Header, Audio & Settings */}
          <div className="sm:col-span-6 p-5 sm:p-6 flex flex-col justify-between gap-5">
            <div className="space-y-4">
              {/* Header badges */}
              <div className="flex items-center gap-2 pr-8">
                <span className="text-[11px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-[var(--accent-soft)] text-[var(--accent)]">
                  {info.script}
                </span>
                <span className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-full border ${masteryBadge.cls}`}>
                  {masteryBadge.label}
                </span>
              </div>

              {/* Large Character + Romaji */}
              <div className="flex items-baseline gap-4">
                <span className="font-jp text-5xl font-bold text-[var(--text-primary)] leading-none">
                  {info.kana}
                </span>
                <div>
                  <div className="text-2xl font-extrabold tracking-tight text-[var(--accent)]">
                    {info.romaji}
                  </div>
                  <div className="text-[11px] text-[var(--text-muted)]">Pelafalan Romaji</div>
                </div>
              </div>

              {/* Action Controls */}
              <div className="space-y-2.5 pt-1">
                <button
                  type="button"
                  onClick={handleManualPlayAudio}
                  className="w-full py-2.5 px-4 rounded-xl font-semibold text-sm text-white inline-flex items-center justify-center gap-2 transition hover:brightness-110 active:scale-[0.98] cursor-pointer"
                  style={{
                    backgroundColor: 'var(--accent)',
                    boxShadow: '0 8px 22px -8px var(--accent-glow)',
                  }}
                >
                  <Play className="w-4 h-4 fill-current" />
                  Putar Pelafalan Audio
                </button>

                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      if (practiceTrace) setPracticeTrace(false);
                      handleReplayAnimation();
                    }}
                    disabled={!practiceTrace && isPlaying}
                    className="py-2 px-3 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-elevated)] hover:bg-[var(--bg-hover)] text-xs font-semibold text-[var(--text-primary)] inline-flex items-center justify-center gap-1.5 disabled:opacity-45 transition cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5 text-[var(--accent)]" />
                    Ulangi Tulis
                  </button>

                  <button
                    type="button"
                    onClick={() => setSlowMode((s) => !s)}
                    className={`py-2 px-3 rounded-xl border text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition cursor-pointer ${
                      slowMode
                        ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]'
                        : 'border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                    }`}
                  >
                    <Gauge className="w-3.5 h-3.5" />
                    {slowMode ? '0.5× Pelan' : '1× Normal'}
                  </button>
                </div>

                {/* Auto-Sound Toggle Switch */}
                <button
                  type="button"
                  onClick={handleToggleSound}
                  aria-pressed={!settings.soundEnabled}
                  className="w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)]/55 hover:border-[var(--border-strong)] transition cursor-pointer"
                >
                  <span className="inline-flex items-center gap-2 text-xs font-semibold text-[var(--text-primary)]">
                    {settings.soundEnabled ? (
                      <Volume2 className="w-4 h-4 text-[var(--accent)]" />
                    ) : (
                      <VolumeX className="w-4 h-4 text-rose-400" />
                    )}
                    Suara Otomatis
                  </span>

                  <span
                    className={`w-9 h-5 rounded-full p-0.5 transition-colors flex items-center ${
                      settings.soundEnabled ? 'bg-[var(--accent)] justify-end' : 'bg-slate-600/60 justify-start'
                    }`}
                  >
                    <span className="w-4 h-4 rounded-full bg-white shadow-xs" />
                  </span>
                </button>

                {!practiceTrace && (
                  <label className="flex items-center justify-between px-1 pt-0.5 text-xs text-[var(--text-secondary)] cursor-pointer">
                    <span>Tampilkan nomor urutan goresan</span>
                    <input
                      type="checkbox"
                      checked={showNumbers}
                      onChange={(e) => setShowNumbers(e.target.checked)}
                      className="accent-[var(--accent)] cursor-pointer"
                    />
                  </label>
                )}
              </div>
            </div>

            {/* Bottom Prev / Next Character Bar */}
            <div className="pt-3 border-t border-[var(--border-subtle)] flex items-center justify-between gap-2">
              <button
                type="button"
                disabled={!prevId}
                onClick={() => prevId && openKanaModal(prevId)}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)]/70 hover:bg-[var(--bg-hover)] text-xs font-semibold text-[var(--text-primary)] disabled:opacity-30 disabled:cursor-not-allowed transition cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4 text-[var(--accent)]" />
                <span className="font-jp">{prevId ?? '—'}</span>
                {prevId && <span className="text-[var(--text-muted)]">{prevRomaji}</span>}
              </button>

              <span className="text-[10px] text-[var(--text-muted)] hidden sm:inline">← → · Spasi</span>

              <button
                type="button"
                disabled={!nextId}
                onClick={() => nextId && openKanaModal(nextId)}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)]/70 hover:bg-[var(--bg-hover)] text-xs font-semibold text-[var(--text-primary)] disabled:opacity-30 disabled:cursor-not-allowed transition cursor-pointer"
              >
                {nextId && <span className="text-[var(--text-muted)]">{nextRomaji}</span>}
                <span className="font-jp">{nextId ?? '—'}</span>
                <ChevronRight className="w-4 h-4 text-[var(--accent)]" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
