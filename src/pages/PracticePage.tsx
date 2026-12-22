import React, { useMemo, useState } from 'react';
import {
  BookMarked,
  CheckCircle2,
  Eye,
  EyeOff,
  MessageCircle,
  Play,
  Puzzle,
  RotateCcw,
  Save,
  Trash2,
  Volume2,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import {
  KAIWA_SCENARIOS,
  NIKKI_PROMPTS,
  NIKKI_QUICK_PHRASES,
  SENTENCE_BUILDERS,
} from '../data/lpkData';
import { playSfx, speakJapanese, stopSpeaking } from '../utils/audio';
import { convertRomajiToKana } from '../utils/romajiToKana';
import { getDateKey } from '../utils/storage';

type PracticeTab = 'builder' | 'kaiwa' | 'nikki';

function deterministicShuffle(arr: string[], seed: number): string[] {
  const copy = [...arr];
  let s = seed + 17;
  for (let i = copy.length - 1; i > 0; i--) {
    s = (s * 9301 + 49297) % 233280;
    const j = s % (i + 1);
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export const PracticePage: React.FC = () => {
  const {
    progress,
    settings,
    markSentenceSolved,
    toggleKaiwaCompleted,
    saveNikkiEntry,
    deleteNikkiEntry,
  } = useApp();

  const [tab, setTab] = useState<PracticeTab>('builder');

  // --- Sentence Builder state ---
  const [sbIdx, setSbIdx] = useState(0);
  const [pickedIndices, setPickedIndices] = useState<number[]>([]);
  const [sbStatus, setSbStatus] = useState<'idle' | 'correct' | 'wrong'>('idle');

  const currentSb = SENTENCE_BUILDERS[sbIdx] ?? SENTENCE_BUILDERS[0];
  const shuffledTokens = useMemo(
    () => deterministicShuffle(currentSb.tokens, sbIdx * 31 + currentSb.tokens.length),
    [currentSb, sbIdx]
  );

  const builtSentence = pickedIndices.map((i) => shuffledTokens[i]).join('');
  const targetSentence = currentSb.tokens.join('');

  const selectSb = (idx: number) => {
    setSbIdx(idx);
    setPickedIndices([]);
    setSbStatus('idle');
  };

  const checkSentence = () => {
    if (builtSentence === targetSentence) {
      setSbStatus('correct');
      markSentenceSolved(currentSb.id);
      playSfx('correct', settings.sfxEnabled);
      speakJapanese(targetSentence, {
        gender: settings.voiceGender,
        rate: settings.voiceRate,
        force: true,
      });
    } else {
      setSbStatus('wrong');
      playSfx('wrong', settings.sfxEnabled);
    }
  };

  // --- Kaiwa state ---
  const [kaiwaId, setKaiwaId] = useState(KAIWA_SCENARIOS[0].id);
  const [roleplayMode, setRoleplayMode] = useState(false);
  const [revealedLines, setRevealedLines] = useState<Record<number, boolean>>({});
  const [playingDialog, setPlayingDialog] = useState(false);

  const activeKaiwa = useMemo(
    () => KAIWA_SCENARIOS.find((k) => k.id === kaiwaId) ?? KAIWA_SCENARIOS[0],
    [kaiwaId]
  );

  const playFullDialog = () => {
    stopSpeaking();
    setPlayingDialog(true);
    let idx = 0;

    const next = () => {
      if (idx >= activeKaiwa.lines.length) {
        setPlayingDialog(false);
        return;
      }
      const line = activeKaiwa.lines[idx];
      idx++;
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        const utt = new SpeechSynthesisUtterance(line.jp);
        utt.lang = 'ja-JP';
        utt.rate = settings.voiceRate;
        utt.onend = () => window.setTimeout(next, 450);
        utt.onerror = () => setPlayingDialog(false);
        window.speechSynthesis.speak(utt);
      } else {
        setPlayingDialog(false);
      }
    };
    next();
  };

  // --- Nikki (Daily Journal) state ---
  const [nikkiTitle, setNikkiTitle] = useState('');
  const [nikkiJp, setNikkiJp] = useState('');
  const [nikkiTranslation, setNikkiTranslation] = useState('');
  const [imeMode, setImeMode] = useState<'hiragana' | 'katakana' | 'off'>('hiragana');
  const [nikkiSavedMsg, setNikkiSavedMsg] = useState(false);

  const handleNikkiJpChange = (val: string) => {
    if (imeMode === 'off') {
      setNikkiJp(val);
    } else {
      setNikkiJp(convertRomajiToKana(val, imeMode));
    }
  };

  const handleSaveNikki = (e: React.FormEvent) => {
    e.preventDefault();
    if (!nikkiJp.trim()) return;
    saveNikkiEntry({
      date: getDateKey(),
      title: nikkiTitle.trim() || `Nikki ${getDateKey()}`,
      japanese: nikkiJp.trim(),
      translation: nikkiTranslation.trim(),
    });
    setNikkiTitle('');
    setNikkiJp('');
    setNikkiTranslation('');
    setNikkiSavedMsg(true);
    playSfx('correct', settings.sfxEnabled);
    window.setTimeout(() => setNikkiSavedMsg(false), 3000);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-5 pb-12">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-[var(--text-primary)]">
            Susun Kalimat, Percakapan &amp; Nikki
          </h1>
          <p className="text-sm text-[var(--text-secondary)]">
            Ubah hafalan kosakata &amp; pola N5 menjadi kemampuan aktif merangkai kalimat dan berbicara.
          </p>
        </div>

        <div className="grid grid-cols-3 sm:inline-flex p-1 rounded-xl bg-[var(--bg-card)] border border-[var(--border-subtle)] w-full sm:w-auto shrink-0">
          <button
            type="button"
            onClick={() => setTab('builder')}
            aria-pressed={tab === 'builder'}
            className={`inline-flex items-center justify-center gap-1 sm:gap-1.5 px-2 sm:px-3.5 py-2 rounded-lg text-[11px] sm:text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${
              tab === 'builder'
                ? 'bg-[var(--accent)] text-white'
                : 'bg-transparent text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            }`}
          >
            <Puzzle className="w-3.5 h-3.5 shrink-0" /> <span>Susun</span><span className="hidden sm:inline"> Kalimat</span>
          </button>
          <button
            type="button"
            onClick={() => setTab('kaiwa')}
            aria-pressed={tab === 'kaiwa'}
            className={`inline-flex items-center justify-center gap-1 sm:gap-1.5 px-2 sm:px-3.5 py-2 rounded-lg text-[11px] sm:text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${
              tab === 'kaiwa'
                ? 'bg-[var(--accent)] text-white'
                : 'bg-transparent text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            }`}
          >
            <MessageCircle className="w-3.5 h-3.5 shrink-0" /> Percakapan
          </button>
          <button
            type="button"
            onClick={() => setTab('nikki')}
            aria-pressed={tab === 'nikki'}
            className={`inline-flex items-center justify-center gap-1 sm:gap-1.5 px-2 sm:px-3.5 py-2 rounded-lg text-[11px] sm:text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${
              tab === 'nikki'
                ? 'bg-[var(--accent)] text-white'
                : 'bg-transparent text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            }`}
          >
            <BookMarked className="w-3.5 h-3.5 shrink-0" /> <span>Nikki</span><span className="hidden sm:inline"> (Harian)</span>
          </button>
        </div>
      </div>

      {/* TAB 1: SENTENCE BUILDER */}
      {tab === 'builder' && (
        <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-5 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <span className="text-xs font-bold text-[var(--accent)]">
                SOAL {sbIdx + 1} / {SENTENCE_BUILDERS.length} · BAB {currentSb.chapter}
              </span>
              <h2 className="text-xl font-bold text-[var(--text-primary)] mt-1">
                “{currentSb.meaning}”
              </h2>
            </div>

            <span className="text-xs font-semibold px-3 py-1 rounded-full bg-emerald-500/15 text-emerald-400">
              {progress.lpk.sentenceSolved.length}/{SENTENCE_BUILDERS.length} selesai
            </span>
          </div>

          {/* Answer Drop Area */}
          <div
            className={`min-h-[76px] p-3.5 rounded-2xl border-2 border-dashed flex flex-wrap items-center gap-2 transition ${
              sbStatus === 'correct'
                ? 'border-emerald-500 bg-emerald-500/10'
                : sbStatus === 'wrong'
                ? 'border-rose-500 bg-rose-500/10 animate-shake'
                : 'border-[var(--border-strong)] bg-[var(--bg-canvas)]/50'
            }`}
          >
            {pickedIndices.length === 0 ? (
              <span className="text-sm text-[var(--text-muted)]">
                Ketuk potongan kata di bawah ini sesuai urutan kalimat Jepang yang benar...
              </span>
            ) : (
              pickedIndices.map((tokenIdx, pos) => (
                <button
                  key={`${tokenIdx}-${pos}`}
                  type="button"
                  onClick={() => {
                    setPickedIndices((prev) => prev.filter((_, p) => p !== pos));
                    setSbStatus('idle');
                  }}
                  className="px-3.5 py-2 rounded-xl font-jp text-base font-bold bg-[var(--accent)] text-white shadow-sm hover:brightness-110 transition cursor-pointer"
                >
                  {shuffledTokens[tokenIdx]}
                </button>
              ))
            )}
          </div>

          {/* Shuffled Word Bank */}
          <div className="flex flex-wrap gap-2">
            {shuffledTokens.map((tok, idx) => {
              const used = pickedIndices.includes(idx);
              return (
                <button
                  key={`${tok}-${idx}`}
                  type="button"
                  disabled={used}
                  onClick={() => {
                    setPickedIndices((prev) => [...prev, idx]);
                    setSbStatus('idle');
                  }}
                  className={`px-4 py-2.5 rounded-xl border font-jp text-base font-semibold transition cursor-pointer ${
                    used
                      ? 'border-[var(--border-subtle)] bg-[var(--bg-elevated)]/40 text-transparent cursor-default'
                      : 'border-[var(--border-strong)] bg-[var(--bg-elevated)] text-[var(--text-primary)] hover:border-[var(--accent)] hover:bg-[var(--bg-hover)]'
                  }`}
                >
                  {tok}
                </button>
              );
            })}
          </div>

          {/* Feedback */}
          {sbStatus === 'correct' && (
            <div className="p-4 rounded-xl bg-emerald-500/15 border border-emerald-500/35 space-y-1 animate-pop-in">
              <div className="flex items-center justify-between gap-2">
                <span className="font-jp text-lg font-bold text-emerald-300">{targetSentence}</span>
                <button
                  type="button"
                  onClick={() =>
                    speakJapanese(targetSentence, {
                      gender: settings.voiceGender,
                      rate: settings.voiceRate,
                      force: true,
                    })
                  }
                  className="p-1.5 rounded-lg bg-emerald-500/20 text-emerald-300 cursor-pointer"
                >
                  <Volume2 className="w-4 h-4" />
                </button>
              </div>
              <div className="text-xs text-emerald-200/90">{currentSb.romaji}</div>
              <div className="text-xs text-[var(--text-secondary)] pt-0.5">{currentSb.note}</div>
            </div>
          )}

          {sbStatus === 'wrong' && (
            <div className="p-3 rounded-xl bg-rose-500/15 border border-rose-500/35 text-xs text-rose-300">
              Urutan belum tepat. Ingat: dalam bahasa Jepang, predikat/kata kerja (です / ます) selalu berada di paling akhir!
            </div>
          )}

          {/* Action buttons */}
          <div className="flex flex-wrap items-center justify-between gap-2 pt-2">
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => {
                  setPickedIndices([]);
                  setSbStatus('idle');
                }}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold border border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" /> Reset
              </button>
              <button
                type="button"
                disabled={pickedIndices.length !== shuffledTokens.length}
                onClick={checkSentence}
                className="px-5 py-2 rounded-xl text-sm font-bold bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-white disabled:opacity-40 cursor-pointer"
              >
                Periksa Jawaban
              </button>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => selectSb((sbIdx - 1 + SENTENCE_BUILDERS.length) % SENTENCE_BUILDERS.length)}
                className="px-3 py-2 rounded-xl text-xs font-semibold border border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[var(--text-secondary)] cursor-pointer"
              >
                Sebelumnya
              </button>
              <button
                type="button"
                onClick={() => selectSb((sbIdx + 1) % SENTENCE_BUILDERS.length)}
                className="px-3.5 py-2 rounded-xl text-xs font-semibold border border-[var(--border-strong)] bg-[var(--bg-elevated)] text-[var(--text-primary)] cursor-pointer"
              >
                Soal Berikutnya →
              </button>
            </div>
          </div>

          {/* Quick problem number pills */}
          <div className="flex flex-wrap gap-1.5 pt-2 border-t border-[var(--border-subtle)]">
            {SENTENCE_BUILDERS.map((item, idx) => {
              const solved = progress.lpk.sentenceSolved.includes(item.id);
              const active = idx === sbIdx;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => selectSb(idx)}
                  className={`w-8 h-8 rounded-lg text-xs font-bold border transition cursor-pointer ${
                    active
                      ? 'border-[var(--accent)] bg-[var(--accent)] text-white'
                      : solved
                      ? 'border-emerald-500/40 bg-emerald-500/15 text-emerald-400'
                      : 'border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[var(--text-muted)]'
                  }`}
                >
                  {idx + 1}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* TAB 2: KAIWA (INTERACTIVE CONVERSATION) */}
      {tab === 'kaiwa' && (
        <div className="space-y-4">
          <div className="flex gap-2 overflow-x-auto pb-1 no-scrollbar">
            {KAIWA_SCENARIOS.map((k) => {
              const done = progress.lpk.kaiwaCompleted.includes(k.id);
              const active = k.id === kaiwaId;
              return (
                <button
                  key={k.id}
                  type="button"
                  onClick={() => {
                    stopSpeaking();
                    setPlayingDialog(false);
                    setKaiwaId(k.id);
                    setRevealedLines({});
                  }}
                  className={`shrink-0 px-3.5 py-2 rounded-xl border text-left transition cursor-pointer ${
                    active
                      ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--text-primary)]'
                      : 'border-[var(--border-subtle)] bg-[var(--bg-card)] text-[var(--text-secondary)] hover:bg-[var(--bg-hover)]'
                  }`}
                >
                  <div className="flex items-center gap-1.5 text-xs font-bold">
                    {done && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />}
                    {k.title}
                  </div>
                  <div className="text-[11px] text-[var(--text-muted)]">{k.level}</div>
                </button>
              );
            })}
          </div>

          <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-5 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h2 className="text-lg font-bold text-[var(--text-primary)]">{activeKaiwa.title}</h2>
                <p className="text-xs text-[var(--text-secondary)] mt-0.5">{activeKaiwa.context}</p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={playingDialog ? () => { stopSpeaking(); setPlayingDialog(false); } : playFullDialog}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold bg-[var(--accent)] text-white cursor-pointer"
                >
                  <Play className="w-3.5 h-3.5 fill-current" />
                  {playingDialog ? 'Hentikan Audio' : 'Putar Seluruh Dialog'}
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setRoleplayMode((r) => !r);
                    setRevealedLines({});
                  }}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold border transition cursor-pointer ${
                    roleplayMode
                      ? 'border-amber-500 bg-amber-500/15 text-amber-400'
                      : 'border-[var(--border-strong)] bg-[var(--bg-elevated)] text-[var(--text-secondary)]'
                  }`}
                >
                  {roleplayMode ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                  {roleplayMode ? 'Mode Roleplay: Aktif' : 'Latihan Peran (Roleplay)'}
                </button>
              </div>
            </div>

            {roleplayMode && (
              <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/25 text-xs text-amber-300">
                Mode Roleplay aktif: Baca arti Indonesia pada giliran <strong>Kamu</strong> lalu ucapkan bahasa Jepangnya dengan suara lantang. Klik bubble untuk mengecek teks Jepangnya!
              </div>
            )}

            <div className="space-y-3 pt-1">
              {activeKaiwa.lines.map((line, idx) => {
                const isUser = line.speaker === 'B';
                const hidden = roleplayMode && isUser && !revealedLines[idx];

                return (
                  <div key={idx} className={`flex ${isUser ? 'justify-end' : 'justify-start'}`}>
                    <div
                      onClick={() => hidden && setRevealedLines((prev) => ({ ...prev, [idx]: true }))}
                      className={`max-w-[88%] sm:max-w-[78%] rounded-2xl p-4 border space-y-1.5 ${
                        isUser
                          ? 'bg-[var(--accent-soft)] border-[var(--accent)]/35'
                          : 'bg-[var(--bg-elevated)] border-[var(--border-subtle)]'
                      } ${hidden ? 'cursor-pointer hover:brightness-110' : ''}`}
                    >
                      <div className="flex items-center justify-between gap-4">
                        <span className="text-[11px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
                          {line.speakerName}
                        </span>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            speakJapanese(line.jp, {
                              gender: isUser ? settings.voiceGender : settings.voiceGender === 'female' ? 'male' : 'female',
                              rate: settings.voiceRate,
                              force: true,
                            });
                          }}
                          className="p-1 rounded-lg text-[var(--accent)] hover:bg-[var(--bg-hover)] cursor-pointer"
                          aria-label="Putar baris ini"
                        >
                          <Volume2 className="w-4 h-4" />
                        </button>
                      </div>

                      {hidden ? (
                        <div className="space-y-1">
                          <div className="text-sm font-semibold text-[var(--text-primary)]">
                            “{line.id}”
                          </div>
                          <div className="text-[11px] text-amber-400">
                            Coba ucapkan dalam bahasa Jepang, lalu klik untuk melihat jawaban →
                          </div>
                        </div>
                      ) : (
                        <>
                          <div className="font-jp text-base font-bold text-[var(--text-primary)] leading-relaxed">
                            {line.jp}
                          </div>
                          {settings.showRomajiInLpk && (
                            <div className="text-xs text-[var(--accent)]">{line.romaji}</div>
                          )}
                          <div className="text-xs text-[var(--text-secondary)]">{line.id}</div>
                        </>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="pt-2 flex justify-end">
              <button
                type="button"
                onClick={() => toggleKaiwaCompleted(activeKaiwa.id)}
                className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold border transition cursor-pointer ${
                  progress.lpk.kaiwaCompleted.includes(activeKaiwa.id)
                    ? 'bg-emerald-500/20 border-emerald-500/45 text-emerald-400'
                    : 'bg-[var(--bg-elevated)] border-[var(--border-strong)] text-[var(--text-primary)]'
                }`}
              >
                <CheckCircle2 className="w-4 h-4" />
                {progress.lpk.kaiwaCompleted.includes(activeKaiwa.id)
                  ? 'Sudah Dilatih'
                  : 'Tandai Dialog Sudah Dilatih'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: NIKKI (JAPANESE DAILY JOURNAL WITH LIVE ROMAJI->KANA IME) */}
      {tab === 'nikki' && (
        <div className="space-y-5">
          {/* Daily Prompts */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {NIKKI_PROMPTS.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => {
                  setNikkiTitle(p.title);
                  setNikkiJp(p.starterJp);
                  setNikkiTranslation(p.starterMeaning);
                }}
                className="p-3.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)] hover:border-[var(--accent)] text-left transition cursor-pointer"
              >
                <div className="text-xs font-bold text-[var(--accent)]">Gunakan Template Tema</div>
                <div className="text-sm font-bold text-[var(--text-primary)] mt-0.5">{p.title}</div>
                <div className="text-xs text-[var(--text-muted)] mt-1">{p.guide}</div>
              </button>
            ))}
          </div>

          {/* Nikki Editor */}
          <form
            onSubmit={handleSaveNikki}
            className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-5 space-y-4"
          >
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-lg font-bold text-[var(--text-primary)]">Tulis Catatan Harian (日記 · Nikki)</h2>
                <p className="text-xs text-[var(--text-secondary)]">
                  Ketik huruf romaji biasa — otomatis berubah jadi Hiragana/Katakana!
                </p>
              </div>

              <div className="inline-flex p-1 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-subtle)] text-xs">
                {(['hiragana', 'katakana', 'off'] as const).map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => setImeMode(m)}
                    className={`px-3 py-1 rounded-lg font-semibold transition cursor-pointer ${
                      imeMode === m ? 'bg-[var(--accent)] text-white' : 'text-[var(--text-secondary)]'
                    }`}
                  >
                    {m === 'hiragana' ? 'あ Hiragana' : m === 'katakana' ? 'ア Katakana' : 'Keyboard Asli'}
                  </button>
                ))}
              </div>
            </div>

            {nikkiSavedMsg && (
              <div className="px-3.5 py-2 rounded-xl bg-emerald-500/15 border border-emerald-500/35 text-xs font-semibold text-emerald-400">
                ✓ Catatan harian (Nikki) tersimpan!
              </div>
            )}

            <input
              type="text"
              value={nikkiTitle}
              onChange={(e) => setNikkiTitle(e.target.value)}
              placeholder="Judul catatan hari ini (misal: Belajar Bab 4 di rumah)"
              className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-input)] text-base sm:text-sm text-[var(--text-primary)] focus:outline-none focus:border-[var(--accent)]"
            />

            <div className="space-y-2">
              <textarea
                rows={4}
                value={nikkiJp}
                onChange={(e) => handleNikkiJpChange(e.target.value)}
                placeholder="Coba ketik: kyou nihongo wo benkyoushimashita. totemo tanoshikatta desu."
                className="w-full px-3.5 py-3 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-input)] font-jp text-base text-[var(--text-primary)] focus:outline-none focus:border-[var(--accent)] leading-relaxed"
              />

              {/* Quick insert Japanese phrases */}
              <div className="flex flex-wrap gap-1.5">
                {NIKKI_QUICK_PHRASES.map((ph) => (
                  <button
                    key={ph.jp}
                    type="button"
                    onClick={() => setNikkiJp((prev) => `${prev}${ph.jp}`)}
                    className="px-2.5 py-1 rounded-lg bg-[var(--bg-elevated)] border border-[var(--border-subtle)] hover:border-[var(--accent)] text-xs transition cursor-pointer"
                  >
                    <span className="font-jp font-semibold text-[var(--text-primary)]">{ph.jp}</span>{' '}
                    <span className="text-[var(--text-muted)]">({ph.label})</span>
                  </button>
                ))}
              </div>
            </div>

            <input
              type="text"
              value={nikkiTranslation}
              onChange={(e) => setNikkiTranslation(e.target.value)}
              placeholder="Arti bahasa Indonesia (opsional, untuk review nanti)"
              className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-input)] text-base sm:text-sm text-[var(--text-primary)] focus:outline-none focus:border-[var(--accent)]"
            />

            <div className="flex flex-wrap items-center justify-between gap-2">
              <button
                type="button"
                disabled={!nikkiJp.trim()}
                onClick={() =>
                  speakJapanese(nikkiJp, {
                    gender: settings.voiceGender,
                    rate: settings.voiceRate,
                    force: true,
                  })
                }
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold border border-[var(--border-strong)] bg-[var(--bg-elevated)] text-[var(--text-primary)] disabled:opacity-40 cursor-pointer"
              >
                <Volume2 className="w-4 h-4 text-[var(--accent)]" />
                Dengarkan Tulisanmu
              </button>

              <button
                type="submit"
                disabled={!nikkiJp.trim()}
                className="inline-flex items-center gap-1.5 px-5 py-2 rounded-xl text-sm font-bold bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-white disabled:opacity-40 cursor-pointer"
              >
                <Save className="w-4 h-4" />
                Simpan Nikki
              </button>
            </div>
          </form>

          {/* Saved Nikki Archive */}
          <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-5 space-y-3">
            <h3 className="text-base font-bold text-[var(--text-primary)]">
              Arsip Nikki ({progress.lpk.nikkiEntries.length})
            </h3>
            {progress.lpk.nikkiEntries.length === 0 ? (
              <p className="text-xs text-[var(--text-muted)]">
                Belum ada catatan harian tersimpan. Mulai tulis 2–3 kalimat pertamamu hari ini!
              </p>
            ) : (
              <div className="space-y-3">
                {progress.lpk.nikkiEntries.map((entry) => (
                  <div
                    key={entry.id}
                    className="p-4 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)]/50 space-y-1.5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div>
                        <span className="text-sm font-bold text-[var(--text-primary)]">{entry.title}</span>
                        <span className="ml-2 text-xs text-[var(--text-muted)]">{entry.date}</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() =>
                            speakJapanese(entry.japanese, {
                              gender: settings.voiceGender,
                              rate: settings.voiceRate,
                              force: true,
                            })
                          }
                          className="p-1.5 rounded-lg text-[var(--accent)] hover:bg-[var(--bg-hover)] cursor-pointer"
                          title="Bacakan catatan"
                        >
                          <Volume2 className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => deleteNikkiEntry(entry.id)}
                          className="p-1.5 rounded-lg text-[var(--text-muted)] hover:text-rose-400 hover:bg-[var(--bg-hover)] cursor-pointer"
                          title="Hapus catatan"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                    <p className="font-jp text-base text-[var(--text-primary)] leading-relaxed whitespace-pre-wrap">
                      {entry.japanese}
                    </p>
                    {entry.translation && (
                      <p className="text-xs text-[var(--text-secondary)]">{entry.translation}</p>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
