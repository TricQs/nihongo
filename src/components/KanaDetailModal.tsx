import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Lightbulb,
  PenTool,
  Play,
  RotateCcw,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { KANA_BY_ID, KANA_TABLE_NAVIGATION_ORDER, SPECIAL_KANA_INFO } from '../data/kanaData';
import { KANA_MNEMONICS } from '../data/kanaMnemonics';
import { speakJapanese } from '../utils/audio';
import { StrokeAnimator } from './StrokeAnimator';
import { StrokeCanvas } from './StrokeCanvas';

export const KanaDetailModal: React.FC = () => {
  const {
    modalKana,
    modalKanaSequence,
    openKanaModal,
    stepKanaModal,
    closeKanaModal,
    settings,
    updateSettings,
  } = useApp();
  const [playKey, setPlayKey] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [slowMode, setSlowMode] = useState(false);
  const [practiceTrace, setPracticeTrace] = useState(false);
  const [traceSuccess, setTraceSuccess] = useState(false);
  const [audioPulse, setAudioPulse] = useState(false);

  // Draggable floating card offset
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

  const isCustomSequence = Boolean(modalKanaSequence && modalKanaSequence.items.length > 1);
  const globalIndex = modalKana ? KANA_TABLE_NAVIGATION_ORDER.indexOf(modalKana) : -1;

  const hasPrev = isCustomSequence
    ? (modalKanaSequence?.index ?? 0) > 0
    : globalIndex > 0;
  const hasNext = isCustomSequence
    ? (modalKanaSequence?.index ?? 0) < (modalKanaSequence?.items.length ?? 0) - 1
    : globalIndex >= 0 && globalIndex < KANA_TABLE_NAVIGATION_ORDER.length - 1;

  const goPrev = useCallback(() => {
    if (isCustomSequence && modalKanaSequence) {
      if (modalKanaSequence.index > 0) stepKanaModal(modalKanaSequence.index - 1);
      return;
    }
    if (globalIndex > 0) openKanaModal(KANA_TABLE_NAVIGATION_ORDER[globalIndex - 1]);
  }, [globalIndex, isCustomSequence, modalKanaSequence, openKanaModal, stepKanaModal]);

  const goNext = useCallback(() => {
    if (isCustomSequence && modalKanaSequence) {
      if (modalKanaSequence.index < modalKanaSequence.items.length - 1) {
        stepKanaModal(modalKanaSequence.index + 1);
      }
      return;
    }
    if (globalIndex >= 0 && globalIndex < KANA_TABLE_NAVIGATION_ORDER.length - 1) {
      openKanaModal(KANA_TABLE_NAVIGATION_ORDER[globalIndex + 1]);
    }
  }, [globalIndex, isCustomSequence, modalKanaSequence, openKanaModal, stepKanaModal]);

  const modalStepKey = modalKanaSequence ? `${modalKana}-${modalKanaSequence.index}` : modalKana;

  const triggerAudioPulse = useCallback(() => {
    setAudioPulse(false);
    window.requestAnimationFrame(() => setAudioPulse(true));
  }, []);

  useEffect(() => {
    if (!modalKana) return;
    setPlayKey((k) => k + 1);
    setTraceSuccess(false);
    if (settings.soundEnabled) {
      triggerAudioPulse();
      speakJapanese(modalKana, {
        gender: settings.voiceGender,
        rate: settings.voiceRate,
        soundEnabled: true,
        isSingleKana: modalKana.length === 1,
      });
    }
  }, [modalKana, modalStepKey, settings.soundEnabled, settings.voiceGender, settings.voiceRate, triggerAudioPulse]);

  useEffect(() => {
    if (!modalKana) {
      setOffset({ x: 0, y: 0 });
      setPracticeTrace(false);
    }
  }, [modalKana]);

  const handleManualPlayAudio = useCallback(() => {
    if (!modalKana) return;
    triggerAudioPulse();
    speakJapanese(modalKana, {
      gender: settings.voiceGender,
      rate: slowMode ? 0.7 : settings.voiceRate,
      force: true,
      isSingleKana: modalKana.length === 1,
    });
  }, [modalKana, settings.voiceGender, settings.voiceRate, slowMode, triggerAudioPulse]);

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
      else if (e.key === 'ArrowLeft' && hasPrev) goPrev();
      else if (e.key === 'ArrowRight' && hasNext) goNext();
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
  }, [modalKana, hasPrev, hasNext, goPrev, goNext, closeKanaModal, handleReplayAnimation, handleManualPlayAudio, handleToggleSound]);

  if (!modalKana || !info) return null;

  const onDragStart = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === 'touch') return;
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
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/68"
      onClick={closeKanaModal}
      role="dialog"
      aria-modal="true"
      aria-label={`Detail karakter ${info.kana} (${info.romaji})`}
    >
      <div
        className="relative w-full max-w-[368px] max-h-[92dvh] overflow-y-auto overscroll-contain rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-card)] p-4 animate-modal-spring"
        style={{
          boxShadow: 'var(--shadow-modal)',
          transform: `translate3d(${offset.x}px, ${offset.y}px, 0)`,
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top bar */}
        <div
          className="flex items-center justify-between mb-3 cursor-grab active:cursor-grabbing select-none"
          onPointerDown={onDragStart}
          onPointerMove={onDragMove}
          onPointerUp={onDragEnd}
          onPointerCancel={onDragEnd}
        >
          <div className="flex items-center gap-2 min-w-0">
            <span className="text-base font-bold text-[var(--text-primary)] truncate">{info.romaji}</span>
            <span className="text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-md bg-[var(--bg-elevated)] text-[var(--text-muted)] shrink-0">
              {info.script}
            </span>
          </div>

          <div className="w-10 h-1 rounded-full bg-[var(--border-strong)]" title="Geser jendela" />

          <button
            type="button"
            onPointerDown={(e) => e.stopPropagation()}
            onClick={closeKanaModal}
            aria-label="Tutup"
            className="p-1.5 rounded-lg text-[var(--text-secondary)] hover:text-[var(--accent)] hover:bg-[var(--bg-hover)] active:scale-90 transition cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Word/phrase character sequence stepper (when opened from Stage 5/6 word/phrase) */}
        {isCustomSequence && modalKanaSequence && (
          <div className="mb-3 flex items-center gap-2">
            <div className="flex items-center gap-1 overflow-x-auto no-scrollbar py-0.5 flex-1 min-w-0">
              {modalKanaSequence.items.map((ch, idx) => {
                const active = idx === modalKanaSequence.index;
                return (
                  <button
                    key={`${ch}-${idx}`}
                    type="button"
                    lang="ja"
                    onClick={() => stepKanaModal(idx)}
                    className={`font-jp px-2 py-1 rounded-lg text-xs font-bold border transition-colors shrink-0 cursor-pointer ${
                      active
                        ? 'bg-[var(--accent)] border-[var(--accent)] text-white'
                        : 'bg-[var(--bg-elevated)] border-[var(--border-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-[var(--accent)]/50'
                    }`}
                  >
                    {ch}
                  </button>
                );
              })}
            </div>
            <span className="text-[11px] font-semibold tabular-nums text-[var(--text-muted)] shrink-0">
              {modalKanaSequence.index + 1}/{modalKanaSequence.items.length}
            </span>
          </div>
        )}

        {/* Center canvas + prev/next arrows */}
        <div className="flex items-center justify-between gap-1.5 sm:gap-2 my-1">
          <button
            type="button"
            disabled={!hasPrev}
            onClick={goPrev}
            aria-label="Karakter sebelumnya"
            className="p-2 rounded-xl text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-hover)] active:scale-90 disabled:opacity-25 disabled:cursor-not-allowed transition shrink-0 cursor-pointer"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>

          <div key={modalStepKey ?? info.kana} className="animate-question-enter flex-1 min-w-0 flex justify-center">
            {practiceTrace ? (
              <div className="flex flex-col items-center">
                <StrokeCanvas
                  kana={info.kana}
                  mode="guided"
                  size={218}
                  sfxEnabled={settings.sfxEnabled}
                  onComplete={() => {
                    setTraceSuccess(true);
                    if (settings.soundEnabled) {
                      triggerAudioPulse();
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
                  <span className="mt-1 text-xs font-semibold text-emerald-700 dark:text-emerald-400 animate-pop-in">
                    Urutan goresan tepat.
                  </span>
                )}
              </div>
            ) : (
              <StrokeAnimator
                kana={info.kana}
                playKey={playKey}
                speed={slowMode ? 0.55 : 1}
                onPlayingChange={setIsPlaying}
                size={218}
              />
            )}
          </div>

          <button
            type="button"
            disabled={!hasNext}
            onClick={goNext}
            aria-label="Karakter berikutnya"
            className="p-2 rounded-xl text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-hover)] active:scale-90 disabled:opacity-25 disabled:cursor-not-allowed transition shrink-0 cursor-pointer"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>

        {/* 3 primary tactile circular buttons */}
        <div className="mt-3.5 flex items-center justify-center gap-3">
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
            className="w-11 h-11 rounded-full flex items-center justify-center bg-[var(--accent-soft)] border border-[var(--accent-border)] text-[var(--accent)] hover:scale-105 active:scale-90 disabled:opacity-40 transition cursor-pointer"
          >
            <RotateCcw className="w-5 h-5" />
          </button>

          <button
            type="button"
            onClick={handleManualPlayAudio}
            title="Putar pelafalan audio (R)"
            aria-label="Putar pelafalan audio"
            className={`w-11 h-11 rounded-full flex items-center justify-center bg-[var(--accent-soft)] border border-[var(--accent-border)] text-[var(--accent)] hover:scale-105 active:scale-90 transition cursor-pointer ${
              audioPulse ? 'animate-audio-pulse' : ''
            }`}
          >
            <Play className="w-5 h-5 fill-current ml-0.5" />
          </button>

          <button
            type="button"
            onClick={handleToggleSound}
            aria-pressed={!settings.soundEnabled}
            title={settings.soundEnabled ? 'Nonaktifkan suara otomatis (M)' : 'Aktifkan suara otomatis (M)'}
            aria-label={settings.soundEnabled ? 'Nonaktifkan suara' : 'Aktifkan suara'}
            className={`w-11 h-11 rounded-full flex items-center justify-center border hover:scale-105 active:scale-90 transition cursor-pointer ${
              settings.soundEnabled
                ? 'bg-[var(--accent-soft)] border-[var(--accent-border)] text-[var(--accent)]'
                : 'bg-rose-500/15 border-rose-500/40 text-rose-700 dark:text-rose-400'
            }`}
          >
            {settings.soundEnabled ? <Volume2 className="w-5 h-5" /> : <VolumeX className="w-5 h-5" />}
          </button>
        </div>

        {/* Visual Mnemonic Tip (Jembatan Keledai) for easier memorization */}
        {KANA_MNEMONICS[info.kana] && (
          <div className="mt-3 p-2.5 rounded-xl bg-[var(--accent-soft)]/60 border border-[var(--accent-border)]/60 flex items-start gap-2 text-xs text-[var(--text-primary)] leading-relaxed">
            <Lightbulb className="w-4 h-4 text-[var(--accent)] shrink-0 mt-0.5" />
            <div>
              <span className="font-bold text-[var(--accent)]">Cara ingat: </span>
              {KANA_MNEMONICS[info.kana]}
            </div>
          </div>
        )}

        {/* Speed + Trace row */}
        <div className="mt-3.5 pt-3 border-t border-[var(--border-subtle)] flex items-center justify-between text-xs">
          <button
            type="button"
            onClick={() => setSlowMode((s) => !s)}
            className={`px-2.5 py-1.5 rounded-lg border transition active:scale-95 cursor-pointer ${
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
            className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border transition active:scale-95 cursor-pointer ${
              practiceTrace
                ? 'border-[var(--accent)] text-[var(--accent)] bg-[var(--accent-soft)]'
                : 'border-[var(--border-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            }`}
          >
            <PenTool className="w-3.5 h-3.5" />
            {practiceTrace ? 'Lihat Animasi' : 'Coba Tulis'}
          </button>
        </div>

        <p className="mt-2 text-center text-[11px] text-[var(--text-muted)]">
          Suara otomatis:{' '}
          <span className={settings.soundEnabled ? 'text-emerald-700 dark:text-emerald-400 font-medium' : 'text-rose-700 dark:text-rose-400 font-medium'}>
            {settings.soundEnabled ? 'Aktif' : 'Nonaktif'}
          </span>{' '}
          · Panah ← → pindah huruf
        </p>
      </div>
    </div>
  );
};
