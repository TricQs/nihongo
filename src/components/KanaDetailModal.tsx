import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  PenTool,
  Play,
  RotateCcw,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { KANA_BY_ID, KANA_TABLE_NAVIGATION_ORDER, SPECIAL_KANA_INFO } from '../data/kanaData';
import { speakJapanese } from '../utils/audio';
import { StrokeAnimator } from './StrokeAnimator';
import { StrokeCanvas } from './StrokeCanvas';

export const KanaDetailModal: React.FC = () => {
  const { modalKana, openKanaModal, closeKanaModal, settings, updateSettings } = useApp();
  const [playKey, setPlayKey] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [slowMode, setSlowMode] = useState(false);
  const [practiceTrace, setPracticeTrace] = useState(false);
  const [traceSuccess, setTraceSuccess] = useState(false);

  // Draggable floating card offset (desktop)
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const dragRef = useRef<{ dragging: boolean; startX: number; startY: number; origX: number; origY: number }>({
    dragging: false,
    startX: 0,
    startY: 0,
    origX: 0,
    origY: 0,
  });

  const info = useMemo(() => {
    if (!modalKana) return null;
    const item = KANA_BY_ID[modalKana];
    if (item) return { kana: item.kana, romaji: item.romaji, script: item.script };
    const special = SPECIAL_KANA_INFO.find((s) => s.kana === modalKana);
    if (special) return { kana: special.kana, romaji: special.romaji, script: 'khusus' as const };
    return { kana: modalKana, romaji: '', script: 'hiragana' as const };
  }, [modalKana]);

  const navIndex = modalKana ? KANA_TABLE_NAVIGATION_ORDER.indexOf(modalKana) : -1;
  const prevKana = navIndex > 0 ? KANA_TABLE_NAVIGATION_ORDER[navIndex - 1] : null;
  const nextKana =
    navIndex >= 0 && navIndex < KANA_TABLE_NAVIGATION_ORDER.length - 1
      ? KANA_TABLE_NAVIGATION_ORDER[navIndex + 1]
      : null;

  // Auto-play pronunciation & reset animation when character opens/changes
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

  // Reset drag position when modal reopens from closed state
  useEffect(() => {
    if (!modalKana) {
      setOffset({ x: 0, y: 0 });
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

  // Keyboard shortcuts while modal is open
  useEffect(() => {
    if (!modalKana) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeKanaModal();
      else if (e.key === 'ArrowLeft' && prevKana) openKanaModal(prevKana);
      else if (e.key === 'ArrowRight' && nextKana) openKanaModal(nextKana);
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
  }, [modalKana, prevKana, nextKana, openKanaModal, closeKanaModal, handleReplayAnimation, handleManualPlayAudio, handleToggleSound]);

  if (!modalKana || !info) return null;

  const onDragStart = (e: React.PointerEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest('button')) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    dragRef.current = {
      dragging: true,
      startX: e.clientX,
      startY: e.clientY,
      origX: offset.x,
      origY: offset.y,
    };
  };

  const onDragMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragRef.current.dragging) return;
    setOffset({
      x: dragRef.current.origX + (e.clientX - dragRef.current.startX),
      y: dragRef.current.origY + (e.clientY - dragRef.current.startY),
    });
  };

  const onDragEnd = () => {
    dragRef.current.dragging = false;
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/55 backdrop-blur-[2px]"
      onClick={closeKanaModal}
      role="dialog"
      aria-modal="true"
      aria-label={`Detail karakter ${info.kana} (${info.romaji})`}
    >
      <div
        className="relative w-full max-w-[356px] rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-card)] p-4 animate-pop-in"
        style={{
          boxShadow: 'var(--shadow-modal)',
          transform: `translate3d(${offset.x}px, ${offset.y}px, 0)`,
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top bar: romaji on left, draggable pill center, close button right (matching kana.pro) */}
        <div
          className="flex items-center justify-between mb-3 cursor-grab active:cursor-grabbing select-none"
          onPointerDown={onDragStart}
          onPointerMove={onDragMove}
          onPointerUp={onDragEnd}
          onPointerCancel={onDragEnd}
        >
          <div className="flex items-center gap-2">
            <span className="text-base font-semibold text-[var(--text-primary)]">{info.romaji}</span>
            <span className="text-[11px] uppercase tracking-wider px-1.5 py-0.5 rounded bg-[var(--bg-elevated)] text-[var(--text-muted)]">
              {info.script}
            </span>
          </div>

          <div className="w-10 h-1 rounded-full bg-[var(--border-strong)]" title="Geser jendela" />

          <button
            type="button"
            onPointerDown={(e) => e.stopPropagation()}
            onClick={closeKanaModal}
            aria-label="Tutup"
            className="p-1.5 rounded-lg text-[var(--accent)] hover:bg-[var(--bg-hover)] transition cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Center canvas + Previous / Next navigation arrows */}
        <div className="flex items-center justify-between gap-2 my-1">
          <button
            type="button"
            disabled={!prevKana}
            onClick={() => prevKana && openKanaModal(prevKana)}
            aria-label="Karakter sebelumnya"
            className="p-2 rounded-xl text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-hover)] disabled:opacity-25 disabled:cursor-not-allowed transition cursor-pointer"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>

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
                  Mantap! Urutan goresan tepat.
                </span>
              )}
            </div>
          ) : (
            <StrokeAnimator
              kana={info.kana}
              playKey={playKey}
              speed={slowMode ? 0.55 : 1}
              onPlayingChange={setIsPlaying}
              size={216}
            />
          )}

          <button
            type="button"
            disabled={!nextKana}
            onClick={() => nextKana && openKanaModal(nextKana)}
            aria-label="Karakter berikutnya"
            className="p-2 rounded-xl text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-hover)] disabled:opacity-25 disabled:cursor-not-allowed transition cursor-pointer"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>

        {/* Bottom 3 primary circular action buttons matching kana.pro + speed & trace mode toggle */}
        <div className="mt-4 flex items-center justify-center gap-3">
          {/* 1. Replay stroke animation */}
          <button
            type="button"
            onClick={() => {
              if (practiceTrace) {
                setPracticeTrace(false);
                setTraceSuccess(false);
              }
              handleReplayAnimation();
            }}
            disabled={!practiceTrace && isPlaying}
            title="Putar ulang animasi goresan (Spasi)"
            aria-label="Putar ulang animasi goresan"
            className="w-11 h-11 rounded-full flex items-center justify-center bg-sky-500/12 border border-sky-500/20 text-[var(--accent)] hover:bg-sky-500/20 disabled:opacity-40 transition cursor-pointer"
          >
            <RotateCcw className="w-5 h-5" />
          </button>

          {/* 2. Play audio pronunciation */}
          <button
            type="button"
            onClick={handleManualPlayAudio}
            title="Putar pelafalan audio (R)"
            aria-label="Putar pelafalan audio"
            className="w-11 h-11 rounded-full flex items-center justify-center bg-sky-500/12 border border-sky-500/20 text-[var(--accent)] hover:bg-sky-500/20 transition cursor-pointer"
          >
            <Play className="w-5 h-5 fill-current ml-0.5" />
          </button>

          {/* 3. Mute / Unmute auto-sound */}
          <button
            type="button"
            onClick={handleToggleSound}
            aria-pressed={!settings.soundEnabled}
            title={settings.soundEnabled ? 'Nonaktifkan suara otomatis (M)' : 'Aktifkan suara otomatis (M)'}
            aria-label={settings.soundEnabled ? 'Nonaktifkan suara' : 'Aktifkan suara'}
            className={`w-11 h-11 rounded-full flex items-center justify-center border transition cursor-pointer ${
              settings.soundEnabled
                ? 'bg-sky-500/12 border-sky-500/20 text-[var(--accent)] hover:bg-sky-500/20'
                : 'bg-rose-500/18 border-rose-500/40 text-rose-400 hover:bg-rose-500/25'
            }`}
          >
            {settings.soundEnabled ? <Volume2 className="w-5 h-5" /> : <VolumeX className="w-5 h-5" />}
          </button>
        </div>

        {/* Compact secondary row: Sound status label, Slow toggle, Try Tracing button */}
        <div className="mt-3 pt-3 border-t border-[var(--border-subtle)] flex items-center justify-between text-xs">
          <button
            type="button"
            onClick={() => setSlowMode((s) => !s)}
            className={`px-2.5 py-1 rounded-lg border transition cursor-pointer ${
              slowMode
                ? 'border-[var(--accent)] text-[var(--accent)] bg-[var(--accent-soft)]'
                : 'border-[var(--border-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            }`}
          >
            Kecepatan: {slowMode ? '0.5× Pelan' : '1× Normal'}
          </button>

          <button
            type="button"
            onClick={() => {
              setPracticeTrace((p) => !p);
              setTraceSuccess(false);
            }}
            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border transition cursor-pointer ${
              practiceTrace
                ? 'border-sky-500 text-sky-400 bg-sky-500/15'
                : 'border-[var(--border-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            }`}
          >
            <PenTool className="w-3.5 h-3.5" />
            {practiceTrace ? 'Lihat Animasi' : 'Coba Tulis'}
          </button>
        </div>

        <p className="mt-2 text-center text-[11px] text-[var(--text-muted)]">
          Suara otomatis:{' '}
          <span className={settings.soundEnabled ? 'text-emerald-400 font-medium' : 'text-rose-400 font-medium'}>
            {settings.soundEnabled ? 'Aktif' : 'Nonaktif'}
          </span>{' '}
          · Panah ← → pindah huruf
        </p>
      </div>
    </div>
  );
};
