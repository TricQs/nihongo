import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ChevronDown,
  ChevronUp,
  ChevronsLeft,
  ChevronsRight,
  Clock,
  Eye,
  Flame,
  Lock,
  Play,
  Settings2,
  ThumbsDown,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { StrokeCanvas } from '../components/StrokeCanvas';
import { useApp } from '../context/AppContext';
import {
  ALL_KANA_ITEMS,
  KANA_BY_ID,
  PRACTICE_PHRASES,
  PRACTICE_WORDS,
  QUIZ_STAGES,
} from '../data/kanaData';
import { KanaItem, QuizStageId } from '../types';
import { playSfx, speakJapanese } from '../utils/audio';
import { getMasteryStatus } from '../utils/storage';

function shuffle<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function normalizeRomaji(s: string): string {
  return s.toLowerCase().trim().replace(/\s+/g, ' ');
}

function stripSpaces(s: string): string {
  return s.toLowerCase().replace(/[^a-z]/g, '');
}

interface McQuestion {
  target: KanaItem;
  options: KanaItem[];
}

interface PairRound {
  items: KanaItem[];
  topRomaji: KanaItem[];
  bottomKana: KanaItem[];
}

interface WordQuestion {
  kana: string;
  romaji: string;
  accepted: string[];
  meaning: string;
  script: 'hiragana' | 'katakana' | 'mixed';
  primaryCharId: string;
}

export const QuizPage: React.FC = () => {
  const {
    activeQuiz,
    exitQuiz,
    settings,
    updateSettings,
    progress,
    recordKanaAttempt,
    recordStageComplete,
    openKanaModal,
  } = useApp();

  const poolItems: KanaItem[] = useMemo(() => {
    const ids = activeQuiz?.chars ?? ['あ', 'い', 'う', 'え', 'お'];
    const items = ids.map((id) => KANA_BY_ID[id]).filter((x): x is KanaItem => Boolean(x));
    return items.length > 0 ? items : ALL_KANA_ITEMS.slice(0, 5);
  }, [activeQuiz]);

  const enabledStages: QuizStageId[] = useMemo(() => {
    const list = activeQuiz?.stages?.length ? activeQuiz.stages : settings.enabledStages;
    return list.length > 0 ? list : [1];
  }, [activeQuiz, settings.enabledStages]);

  const [stageId, setStageId] = useState<QuizStageId>(() => activeQuiz?.startStage ?? enabledStages[0]);
  const [stageDoneCount, setStageDoneCount] = useState(0);
  const [stageHadMistake, setStageHadMistake] = useState(false);
  const [stageLocked, setStageLocked] = useState(false);
  const [combo, setCombo] = useState(0);
  const [quickOpen, setQuickOpen] = useState(true);

  // Feedback banner state
  const [banner, setBanner] = useState<{
    tone: 'neutral' | 'success' | 'error' | 'info';
    text: string;
  }>({ tone: 'neutral', text: 'Ayo! Karakter apa ini?' });
  const [shakeKey, setShakeKey] = useState(0);
  const [retriesLeft, setRetriesLeft] = useState(settings.retryEnabled ? settings.retryCount : 0);
  const [hintRevealed, setHintRevealed] = useState(false);
  const [wrongOptionId, setWrongOptionId] = useState<string | null>(null);
  const [timerLeft, setTimerLeft] = useState(settings.timerSeconds);

  // Question states
  const lastTargetRef = useRef<string | null>(null);
  const [mcQ, setMcQ] = useState<McQuestion | null>(null);
  const [pairRound, setPairRound] = useState<PairRound | null>(null);
  const [selectedTopId, setSelectedTopId] = useState<string | null>(null);
  const [selectedBottomId, setSelectedBottomId] = useState<string | null>(null);
  const [matchedIds, setMatchedIds] = useState<string[]>([]);
  const [wordQ, setWordQ] = useState<WordQuestion | null>(null);
  const [typedAnswer, setTypedAnswer] = useState('');
  const [drawTarget, setDrawTarget] = useState<KanaItem | null>(null);
  const [drawKey, setDrawKey] = useState(0);
  const inputRef = useRef<HTMLInputElement | null>(null);

  const stageLength = stageId === 3 ? Math.max(3, Math.ceil(settings.stageLength / 2)) : settings.stageLength;

  // Weighted picker favoring characters that are learning/fading/mistaken
  const pickWeightedChar = useCallback(
    (avoidId?: string | null, singleCharOnly = false): KanaItem => {
      let candidates = singleCharOnly
        ? poolItems.filter((i) => Array.from(i.kana).length === 1)
        : poolItems;
      if (candidates.length === 0) candidates = poolItems;
      if (candidates.length > 1 && avoidId) {
        const filtered = candidates.filter((c) => c.id !== avoidId);
        if (filtered.length > 0) candidates = filtered;
      }

      const weights = candidates.map((item) => {
        const stat = progress.kanaStats[item.id];
        const status = getMasteryStatus(stat);
        if (status === 'unseen') return 4.5;
        if (status === 'fading') return 5;
        if (status === 'learning') {
          const wrongs = stat?.history.filter((x) => !x).length ?? 0;
          return 3 + wrongs * 1.4;
        }
        return 1.2;
      });

      const sum = weights.reduce((a, b) => a + b, 0);
      let r = Math.random() * sum;
      for (let i = 0; i < candidates.length; i++) {
        r -= weights[i];
        if (r <= 0) return candidates[i];
      }
      return candidates[candidates.length - 1];
    },
    [poolItems, progress.kanaStats]
  );

  // Build distractor options without duplicate romaji
  const buildOptions = useCallback(
    (target: KanaItem, count: number): KanaItem[] => {
      const sameScript = ALL_KANA_ITEMS.filter((i) => i.script === target.script);
      const poolPreferred = shuffle(poolItems.filter((i) => i.id !== target.id && i.romaji !== target.romaji));
      const fallback = shuffle(sameScript.filter((i) => i.id !== target.id && i.romaji !== target.romaji));

      const picked: KanaItem[] = [target];
      const usedRomaji = new Set([target.romaji]);
      const usedIds = new Set([target.id]);

      for (const item of [...poolPreferred, ...fallback]) {
        if (picked.length >= count) break;
        if (usedIds.has(item.id) || usedRomaji.has(item.romaji)) continue;
        picked.push(item);
        usedIds.add(item.id);
        usedRomaji.add(item.romaji);
      }

      return shuffle(picked);
    },
    [poolItems]
  );

  const buildWordQuestion = useCallback(
    (isPhrase: boolean): WordQuestion => {
      const hasHira = poolItems.some((i) => i.script === 'hiragana');
      const hasKata = poolItems.some((i) => i.script === 'katakana');

      if (isPhrase) {
        const eligible = PRACTICE_PHRASES.filter((p) => {
          if (p.script === 'hiragana') return hasHira;
          if (p.script === 'katakana') return hasKata;
          return hasHira && hasKata;
        });
        const list = eligible.length > 0 ? eligible : PRACTICE_PHRASES;
        const pick = list[Math.floor(Math.random() * list.length)];
        return {
          kana: pick.kana,
          romaji: pick.romaji,
          accepted: [pick.romaji, ...(pick.accepted ?? [])],
          meaning: pick.meaning,
          script: pick.script,
          primaryCharId: poolItems[0].id,
        };
      }

      // Stage 5: prefer real words whose kana appear in pool or script
      const poolSet = new Set(poolItems.map((i) => i.kana));
      const exactWords = PRACTICE_WORDS.filter((w) => {
        const chars = Array.from(w.kana).filter((c) => c !== 'っ' && c !== 'ッ' && c !== 'ー');
        return chars.every((c) => poolSet.has(c));
      });

      const scriptWords = PRACTICE_WORDS.filter(
        (w) => (w.script === 'hiragana' && hasHira) || (w.script === 'katakana' && hasKata)
      );

      if (exactWords.length >= 2) {
        const w = exactWords[Math.floor(Math.random() * exactWords.length)];
        return {
          kana: w.kana,
          romaji: w.romaji,
          accepted: [w.romaji, ...(w.accepted ?? [])],
          meaning: w.meaning,
          script: w.script,
          primaryCharId: Array.from(w.kana)[0] ?? poolItems[0].id,
        };
      }

      // Dynamic 3-kana word from selected pool so small sets (like a-row) always test selected letters!
      if (poolItems.length <= 15 && Math.random() < 0.65) {
        const len = 3;
        const parts: KanaItem[] = [];
        for (let i = 0; i < len; i++) {
          parts.push(poolItems[Math.floor(Math.random() * poolItems.length)]);
        }
        const kana = parts.map((p) => p.kana).join('');
        const romaji = parts.map((p) => p.romaji).join('');
        return {
          kana,
          romaji,
          accepted: [romaji],
          meaning: 'Kombinasi latihan membaca cepat',
          script: parts[0].script,
          primaryCharId: parts[0].id,
        };
      }

      const fallbackList = scriptWords.length > 0 ? scriptWords : PRACTICE_WORDS;
      const w = fallbackList[Math.floor(Math.random() * fallbackList.length)];
      return {
        kana: w.kana,
        romaji: w.romaji,
        accepted: [w.romaji, ...(w.accepted ?? [])],
        meaning: w.meaning,
        script: w.script,
        primaryCharId: poolItems[0].id,
      };
    },
    [poolItems]
  );

  const loadNextQuestion = useCallback(
    (forStage: QuizStageId) => {
      setRetriesLeft(settings.retryEnabled ? settings.retryCount : 0);
      setHintRevealed(false);
      setWrongOptionId(null);
      setTypedAnswer('');
      setTimerLeft(settings.timerSeconds);

      if (forStage === 1 || forStage === 2 || forStage === 7) {
        const target = pickWeightedChar(lastTargetRef.current);
        lastTargetRef.current = target.id;
        const optCount = settings.threeOptionMc ? 3 : 4;
        const options = buildOptions(target, optCount);
        setMcQ({ target, options });

        if (forStage === 7) {
          speakJapanese(target.kana, {
            gender: settings.voiceGender,
            rate: settings.voiceRate,
            force: true,
            isSingleKana: target.kana.length === 1,
          });
        } else if (forStage === 1 && settings.soundEnabled) {
          speakJapanese(target.kana, {
            gender: settings.voiceGender,
            rate: settings.voiceRate,
            soundEnabled: true,
            isSingleKana: target.kana.length === 1,
          });
        }
      } else if (forStage === 3) {
        // 5 unique romaji pairs
        const unique: KanaItem[] = [];
        const usedRomaji = new Set<string>();
        const candidates = shuffle([...poolItems, ...ALL_KANA_ITEMS.filter((i) => i.script === poolItems[0].script)]);
        for (const item of candidates) {
          if (unique.length >= 5) break;
          if (usedRomaji.has(item.romaji)) continue;
          unique.push(item);
          usedRomaji.add(item.romaji);
        }
        setPairRound({
          items: unique,
          topRomaji: shuffle(unique),
          bottomKana: shuffle(unique),
        });
        setSelectedTopId(null);
        setSelectedBottomId(null);
        setMatchedIds([]);
      } else if (forStage === 4) {
        const target = pickWeightedChar(lastTargetRef.current);
        lastTargetRef.current = target.id;
        setMcQ({ target, options: [] });
        if (settings.soundEnabled) {
          speakJapanese(target.kana, {
            gender: settings.voiceGender,
            rate: settings.voiceRate,
            soundEnabled: true,
            isSingleKana: target.kana.length === 1,
          });
        }
        window.setTimeout(() => inputRef.current?.focus(), 40);
      } else if (forStage === 5 || forStage === 6) {
        const wq = buildWordQuestion(forStage === 6);
        setWordQ(wq);
        if (settings.soundEnabled) {
          speakJapanese(wq.kana, {
            gender: settings.voiceGender,
            rate: settings.voiceRate,
            soundEnabled: true,
          });
        }
        window.setTimeout(() => inputRef.current?.focus(), 40);
      } else if (forStage === 8 || forStage === 9) {
        const target = pickWeightedChar(lastTargetRef.current);
        lastTargetRef.current = target.id;
        setDrawTarget(target);
        setDrawKey((k) => k + 1);
        if (settings.soundEnabled) {
          speakJapanese(target.kana, {
            gender: settings.voiceGender,
            rate: settings.voiceRate,
            soundEnabled: true,
            isSingleKana: target.kana.length === 1,
          });
        }
      }
    },
    [
      buildOptions,
      buildWordQuestion,
      pickWeightedChar,
      poolItems,
      settings.retryCount,
      settings.retryEnabled,
      settings.soundEnabled,
      settings.threeOptionMc,
      settings.timerSeconds,
      settings.voiceGender,
      settings.voiceRate,
    ]
  );

  // Initialize question whenever stage changes
  useEffect(() => {
    const def = QUIZ_STAGES.find((s) => s.id === stageId);
    setStageDoneCount(0);
    setStageHadMistake(false);
    setBanner({
      tone: 'neutral',
      text:
        stageId === 8
          ? 'Gambar mengikuti panah merah'
          : stageId === 9
          ? 'Gambar kana dari ingatanmu'
          : stageId === 7
          ? 'Dengarkan pelafalan lalu pilih karakter'
          : def?.description ?? 'Ayo! Karakter apa ini?',
    });
    loadNextQuestion(stageId);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stageId]);

  const jumpStage = useCallback(
    (delta: number) => {
      const idx = enabledStages.indexOf(stageId);
      const nextIdx = (idx + delta + enabledStages.length) % enabledStages.length;
      setStageId(enabledStages[nextIdx]);
    },
    [enabledStages, stageId]
  );

  const advanceProgress = useCallback(
    (credited: boolean) => {
      if (!credited) {
        loadNextQuestion(stageId);
        return;
      }

      const nextCount = stageDoneCount + 1;
      if (nextCount >= stageLength) {
        recordStageComplete(stageId, !stageHadMistake);
        if (stageLocked || enabledStages.length <= 1) {
          setStageDoneCount(0);
          setStageHadMistake(false);
          setBanner({
            tone: 'success',
            text: `Tahap ${stageId} selesai! Melanjutkan latihan di tahap ini.`,
          });
          loadNextQuestion(stageId);
        } else {
          const curIdx = enabledStages.indexOf(stageId);
          const nextStage = enabledStages[(curIdx + 1) % enabledStages.length];
          setBanner({
            tone: 'success',
            text: `Tahap ${stageId} selesai 100%! Lanjut ke Tahap ${nextStage}.`,
          });
          setStageId(nextStage);
        }
      } else {
        setStageDoneCount(nextCount);
        loadNextQuestion(stageId);
      }
    },
    [
      enabledStages,
      loadNextQuestion,
      recordStageComplete,
      stageDoneCount,
      stageHadMistake,
      stageId,
      stageLength,
      stageLocked,
    ]
  );

  const handleCorrectAnswer = useCallback(
    (kanaId: string, displayLabel: string, audioText?: string) => {
      const nextCombo = combo + 1;
      setCombo(nextCombo);
      recordKanaAttempt(kanaId, true, nextCombo);
      playSfx(nextCombo > 0 && nextCombo % 5 === 0 ? 'combo' : 'correct', settings.sfxEnabled);

      if (settings.soundEnabled && settings.playAnswerAudio && audioText) {
        speakJapanese(audioText, {
          gender: settings.voiceGender,
          rate: settings.voiceRate,
          soundEnabled: true,
          isSingleKana: audioText.length === 1,
        });
      }

      setBanner({ tone: 'success', text: `✓ ${displayLabel}` });
      advanceProgress(!hintRevealed);
    },
    [
      advanceProgress,
      combo,
      hintRevealed,
      recordKanaAttempt,
      settings.playAnswerAudio,
      settings.sfxEnabled,
      settings.soundEnabled,
      settings.voiceGender,
      settings.voiceRate,
    ]
  );

  const handleWrongAnswer = useCallback(
    (kanaId: string, wrongLabel: string, correctDisplay: string, optionId?: string) => {
      setCombo(0);
      setStageHadMistake(true);
      setShakeKey((k) => k + 1);
      playSfx('wrong', settings.sfxEnabled);
      recordKanaAttempt(kanaId, false, 0);

      if (retriesLeft > 0) {
        setRetriesLeft((r) => r - 1);
        setWrongOptionId(optionId ?? null);
        setBanner({ tone: 'error', text: `× Bukan ${wrongLabel}. Coba lagi.` });
      } else {
        setBanner({ tone: 'error', text: `× ${correctDisplay}, bukan ${wrongLabel}` });
        advanceProgress(false);
      }
    },
    [advanceProgress, recordKanaAttempt, retriesLeft, settings.sfxEnabled]
  );

  // Multiple choice answer handler (Stage 1, 2, 7)
  const handleSelectOption = useCallback(
    (opt: KanaItem) => {
      if (!mcQ) return;
      const target = mcQ.target;
      if (opt.id === target.id) {
        handleCorrectAnswer(target.id, `${target.kana} = ${target.romaji}`, stageId === 2 ? target.kana : undefined);
      } else {
        const wrongText = stageId === 1 ? opt.romaji : opt.kana;
        handleWrongAnswer(target.id, wrongText, `${target.kana} = ${target.romaji}`, opt.id);
      }
    },
    [handleCorrectAnswer, handleWrongAnswer, mcQ, stageId]
  );

  // Keyboard shortcuts 1-4 for MC stages & R to replay listening
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if ((stageId === 1 || stageId === 2 || stageId === 7) && mcQ) {
        const num = Number(e.key);
        if (num >= 1 && num <= mcQ.options.length) {
          e.preventDefault();
          handleSelectOption(mcQ.options[num - 1]);
        } else if (e.key.toLowerCase() === 'r' && stageId === 7) {
          speakJapanese(mcQ.target.kana, {
            gender: settings.voiceGender,
            rate: settings.voiceRate,
            force: true,
            isSingleKana: mcQ.target.kana.length === 1,
          });
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleSelectOption, mcQ, settings.voiceGender, settings.voiceRate, stageId]);

  // Optional countdown timer
  useEffect(() => {
    if (!settings.timerEnabled) return;
    if (stageId === 3 || stageId === 8 || stageId === 9) return;
    const interval = window.setInterval(() => {
      setTimerLeft((prev) => {
        if (prev <= 1) {
          if (mcQ && (stageId === 1 || stageId === 2 || stageId === 4 || stageId === 7)) {
            recordKanaAttempt(mcQ.target.id, false, 0);
            setBanner({ tone: 'error', text: `⏱ Waktu habis! ${mcQ.target.kana} = ${mcQ.target.romaji}` });
            setStageHadMistake(true);
            setCombo(0);
            loadNextQuestion(stageId);
          } else if (wordQ && (stageId === 5 || stageId === 6)) {
            setBanner({ tone: 'error', text: `⏱ Waktu habis! ${wordQ.kana} = ${wordQ.romaji}` });
            setStageHadMistake(true);
            setCombo(0);
            loadNextQuestion(stageId);
          }
          return settings.timerSeconds;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(interval);
  }, [loadNextQuestion, mcQ, recordKanaAttempt, settings.timerEnabled, settings.timerSeconds, stageId, wordQ]);

  // Stage 3 matching logic
  const tryMatchPair = (topId: string | null, bottomId: string | null) => {
    if (!topId || !bottomId || !pairRound) return;
    const topItem = pairRound.items.find((i) => i.id === topId);
    const botItem = pairRound.items.find((i) => i.id === bottomId);
    if (!topItem || !botItem) return;

    if (topItem.id === botItem.id) {
      const nextMatched = [...matchedIds, topItem.id];
      setMatchedIds(nextMatched);
      setSelectedTopId(null);
      setSelectedBottomId(null);
      const nextCombo = combo + 1;
      setCombo(nextCombo);
      recordKanaAttempt(topItem.id, true, nextCombo);
      playSfx('correct', settings.sfxEnabled);
      if (settings.soundEnabled) {
        speakJapanese(topItem.kana, {
          gender: settings.voiceGender,
          rate: settings.voiceRate,
          soundEnabled: true,
          isSingleKana: topItem.kana.length === 1,
        });
      }
      setBanner({ tone: 'success', text: `✓ ${topItem.kana} = ${topItem.romaji}` });

      if (nextMatched.length >= pairRound.items.length) {
        window.setTimeout(() => {
          advanceProgress(true);
        }, 320);
      }
    } else {
      setCombo(0);
      setStageHadMistake(true);
      setShakeKey((k) => k + 1);
      recordKanaAttempt(botItem.id, false, 0);
      playSfx('wrong', settings.sfxEnabled);
      setBanner({ tone: 'error', text: `× ${botItem.kana} bukan ${topItem.romaji}. Coba lagi.` });
      setSelectedTopId(null);
      setSelectedBottomId(null);
    }
  };

  // Typing stages (4, 5, 6) submit check
  const checkTypingMatch = useCallback(
    (val: string, isAutoCheck = false) => {
      const norm = normalizeRomaji(val);
      if (!norm) return;

      if (stageId === 4 && mcQ) {
        const t = mcQ.target;
        const ok = t.acceptedRomaji.includes(norm) || norm === t.kana;
        if (ok) {
          handleCorrectAnswer(t.id, `${t.kana} = ${t.romaji}`);
        } else if (!isAutoCheck) {
          handleWrongAnswer(t.id, norm, `${t.kana} = ${t.romaji}`);
          setTypedAnswer('');
        }
      } else if ((stageId === 5 || stageId === 6) && wordQ) {
        const cleanVal = stripSpaces(norm);
        const ok =
          wordQ.accepted.some((a) => stripSpaces(a) === cleanVal) || norm === wordQ.kana;
        if (ok) {
          handleCorrectAnswer(wordQ.primaryCharId, `${wordQ.kana} = ${wordQ.romaji}`);
        } else if (!isAutoCheck) {
          handleWrongAnswer(wordQ.primaryCharId, norm, `${wordQ.kana} = ${wordQ.romaji}`);
          setTypedAnswer('');
        }
      }
    },
    [handleCorrectAnswer, handleWrongAnswer, mcQ, stageId, wordQ]
  );

  const handleTypingChange = (val: string) => {
    setTypedAnswer(val);
    if (settings.autoSubmitTyping) {
      checkTypingMatch(val, true);
    }
  };

  const handleTypingSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    checkTypingMatch(typedAnswer, false);
  };

  const isFirstAppearance =
    settings.showFirstAppearanceHint &&
    (stageId === 1 || stageId === 2) &&
    mcQ !== null &&
    (progress.kanaStats[mcQ.target.id]?.history.length ?? 0) === 0;

  const progressPct = Math.min(100, Math.round((stageDoneCount / stageLength) * 100));
  const currentStageDef = QUIZ_STAGES.find((s) => s.id === stageId);

  return (
    <div className="max-w-3xl mx-auto space-y-4 pb-12">
      {/* Main Quiz Card matching kana.pro */}
      <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-4 sm:p-6 space-y-6">
        {/* Top Feedback Banner */}
        <div
          key={shakeKey}
          className={`flex items-center justify-between gap-3 px-4 py-3 rounded-xl border text-sm font-medium transition-colors ${
            banner.tone === 'success'
              ? 'bg-emerald-500/15 border-emerald-500/35 text-emerald-400'
              : banner.tone === 'error'
              ? 'bg-rose-500/15 border-rose-500/35 text-rose-400 animate-shake'
              : banner.tone === 'info'
              ? 'bg-amber-500/15 border-amber-500/35 text-amber-300'
              : 'bg-[var(--bg-canvas)]/70 border-[var(--border-subtle)] text-[var(--text-secondary)]'
          }`}
        >
          <span className="flex-1 text-center font-jp">{banner.text}</span>

          <div className="flex items-center gap-2 shrink-0">
            {combo >= 3 && (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-bold bg-amber-500/20 text-amber-400 animate-pop-in">
                <Flame className="w-3.5 h-3.5" />
                {combo}x
              </span>
            )}
            {settings.timerEnabled && stageId !== 3 && stageId !== 8 && stageId !== 9 && (
              <span
                className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-bold ${
                  timerLeft <= 3 ? 'bg-rose-500/25 text-rose-400' : 'bg-[var(--bg-elevated)] text-[var(--text-secondary)]'
                }`}
              >
                <Clock className="w-3.5 h-3.5" />
                {timerLeft}d
              </span>
            )}
          </div>
        </div>

        {/* STAGE 1, 2, 7: Multiple Choice & Listening */}
        {(stageId === 1 || stageId === 2 || stageId === 7) && mcQ && (
          <div className="space-y-6">
            <div className="flex flex-col items-center justify-center min-h-[120px] gap-2">
              {stageId === 7 ? (
                <div className="flex flex-col items-center gap-3">
                  <button
                    type="button"
                    onClick={() =>
                      speakJapanese(mcQ.target.kana, {
                        gender: settings.voiceGender,
                        rate: settings.voiceRate,
                        force: true,
                        isSingleKana: mcQ.target.kana.length === 1,
                      })
                    }
                    className="w-24 h-24 rounded-full bg-[var(--accent-soft)] border-2 border-[var(--accent)] text-[var(--accent)] flex items-center justify-center hover:scale-105 active:scale-95 transition cursor-pointer shadow-lg"
                    aria-label="Putar audio soal"
                  >
                    <Volume2 className="w-10 h-10" />
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      speakJapanese(mcQ.target.kana, {
                        gender: settings.voiceGender,
                        rate: 0.65,
                        force: true,
                        isSingleKana: mcQ.target.kana.length === 1,
                      })
                    }
                    className="text-xs text-[var(--text-muted)] hover:text-[var(--text-primary)] underline cursor-pointer"
                  >
                    Putar lebih pelan (0.65×) · Tekan R
                  </button>
                </div>
              ) : (
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      if (stageId === 1) {
                        speakJapanese(mcQ.target.kana, {
                          gender: settings.voiceGender,
                          rate: settings.voiceRate,
                          force: true,
                          isSingleKana: mcQ.target.kana.length === 1,
                        });
                      }
                    }}
                    className={`${
                      stageId === 1 ? 'font-jp text-7xl sm:text-8xl cursor-pointer hover:text-[var(--accent)]' : 'text-5xl sm:text-6xl'
                    } font-bold text-[var(--text-primary)] tracking-tight transition select-none`}
                    title={stageId === 1 ? 'Klik untuk dengar pelafalan' : undefined}
                  >
                    {stageId === 1 ? mcQ.target.kana : mcQ.target.romaji}
                  </button>
                </div>
              )}

              {stageId === 2 && (
                <span className="text-xs uppercase tracking-widest text-[var(--text-muted)]">
                  {mcQ.target.script}
                </span>
              )}

              {/* Hint eye button (on previously seen chars) */}
              {!isFirstAppearance && (
                <div className="flex items-center gap-2 mt-1">
                  <button
                    type="button"
                    onClick={() => {
                      setHintRevealed(true);
                      setBanner({
                        tone: 'info',
                        text: `Petunjuk: ${mcQ.target.kana} = ${mcQ.target.romaji}`,
                      });
                    }}
                    title="Tampilkan jawaban (tidak menambah progres)"
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-hover)] transition cursor-pointer"
                  >
                    <Eye className="w-3.5 h-3.5" />
                    Tampilkan jawaban
                  </button>
                  {stageId === 1 && (
                    <button
                      type="button"
                      onClick={() => openKanaModal(mcQ.target.id)}
                      className="text-xs text-[var(--text-muted)] hover:text-[var(--accent)] transition cursor-pointer"
                    >
                      Lihat goresan
                    </button>
                  )}
                </div>
              )}
            </div>

            {/* Option Cards 1–4 matching kana.pro */}
            <div
              className={`grid gap-3 ${
                mcQ.options.length === 3 ? 'grid-cols-3' : 'grid-cols-2 sm:grid-cols-4'
              }`}
            >
              {mcQ.options.map((opt, idx) => {
                const highlightNew = isFirstAppearance && opt.id === mcQ.target.id;
                const isWrongFlash = wrongOptionId === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => handleSelectOption(opt)}
                    className={`relative flex items-center justify-center min-h-[82px] sm:min-h-[92px] rounded-2xl border transition active:scale-95 cursor-pointer ${
                      highlightNew
                        ? 'bg-emerald-500/20 border-emerald-400/70 text-emerald-200 shadow-lg shadow-emerald-500/15'
                        : isWrongFlash
                        ? 'bg-rose-500/15 border-rose-500/60 text-rose-300'
                        : 'bg-[var(--bg-canvas)]/80 border-[var(--border-subtle)] hover:border-[var(--border-strong)] hover:bg-[var(--bg-hover)] text-[var(--text-primary)]'
                    }`}
                  >
                    <span className="absolute top-2.5 left-3 text-xs font-semibold text-[var(--text-muted)]">
                      {idx + 1}
                    </span>
                    <span
                      className={`${
                        stageId === 1 ? 'text-2xl sm:text-3xl font-bold' : 'font-jp text-3xl sm:text-4xl font-bold'
                      }`}
                    >
                      {stageId === 1 ? opt.romaji : opt.kana}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* First appearance notice bar matching step_24.png */}
            {isFirstAppearance && (
              <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 rounded-xl bg-amber-100 text-amber-950 text-xs font-medium animate-pop-in">
                <span>Karakter ini baru! Konfirmasi huruf ini dengan mengetuk kartu hijau.</span>
                <button
                  type="button"
                  onClick={() => updateSettings({ showFirstAppearanceHint: false })}
                  className="px-2.5 py-1 rounded-lg bg-amber-900/15 hover:bg-amber-900/25 font-semibold cursor-pointer"
                >
                  Matikan petunjuk baru
                </button>
              </div>
            )}
          </div>
        )}

        {/* STAGE 3: Temukan Pasangan */}
        {stageId === 3 && pairRound && (
          <div className="space-y-5 py-2">
            <div className="text-center text-xs text-[var(--text-muted)]">
              Cocokkan pasangan romaji di atas dengan huruf kana di bawah ({matchedIds.length}/5)
            </div>

            {/* Top row: Romaji */}
            <div className="grid grid-cols-5 gap-2 sm:gap-3">
              {pairRound.topRomaji.map((item) => {
                const matched = matchedIds.includes(item.id);
                const selected = selectedTopId === item.id;
                return (
                  <button
                    key={`top-${item.id}`}
                    type="button"
                    disabled={matched}
                    onClick={() => {
                      setSelectedTopId(item.id);
                      if (selectedBottomId) tryMatchPair(item.id, selectedBottomId);
                    }}
                    className={`py-4 rounded-xl border text-base sm:text-xl font-bold transition cursor-pointer ${
                      matched
                        ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-400 opacity-50 cursor-default'
                        : selected
                        ? 'bg-[var(--accent-soft)] border-[var(--accent)] text-[var(--accent)] scale-[1.03]'
                        : 'bg-[var(--bg-canvas)]/80 border-[var(--border-subtle)] hover:bg-[var(--bg-hover)] text-[var(--text-primary)]'
                    }`}
                  >
                    {item.romaji}
                  </button>
                );
              })}
            </div>

            {/* Bottom row: Kana */}
            <div className="grid grid-cols-5 gap-2 sm:gap-3">
              {pairRound.bottomKana.map((item) => {
                const matched = matchedIds.includes(item.id);
                const selected = selectedBottomId === item.id;
                return (
                  <button
                    key={`bot-${item.id}`}
                    type="button"
                    disabled={matched}
                    onClick={() => {
                      setSelectedBottomId(item.id);
                      if (selectedTopId) tryMatchPair(selectedTopId, item.id);
                    }}
                    className={`py-4 rounded-xl border font-jp text-2xl sm:text-3xl font-bold transition cursor-pointer ${
                      matched
                        ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-400 opacity-50 cursor-default'
                        : selected
                        ? 'bg-[var(--accent-soft)] border-[var(--accent)] text-[var(--accent)] scale-[1.03]'
                        : 'bg-[var(--bg-canvas)]/80 border-[var(--border-subtle)] hover:bg-[var(--bg-hover)] text-[var(--text-primary)]'
                    }`}
                  >
                    {item.kana}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* STAGE 4, 5, 6: Typing Romaji / Word / Text */}
        {(stageId === 4 || stageId === 5 || stageId === 6) && (
          <form onSubmit={handleTypingSubmit} className="space-y-5 flex flex-col items-center">
            {stageId === 4 && mcQ && (
              <div className="flex flex-col items-center gap-2">
                <button
                  type="button"
                  onClick={() =>
                    speakJapanese(mcQ.target.kana, {
                      gender: settings.voiceGender,
                      rate: settings.voiceRate,
                      force: true,
                      isSingleKana: mcQ.target.kana.length === 1,
                    })
                  }
                  className="font-jp text-7xl sm:text-8xl font-bold text-[var(--text-primary)] hover:text-[var(--accent)] transition cursor-pointer"
                >
                  {mcQ.target.kana}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setHintRevealed(true);
                    setBanner({ tone: 'info', text: `Jawaban: ${mcQ.target.kana} = ${mcQ.target.romaji}` });
                  }}
                  className="inline-flex items-center gap-1 text-xs text-[var(--text-muted)] hover:text-[var(--text-primary)] cursor-pointer"
                >
                  <Eye className="w-3.5 h-3.5" /> Tampilkan jawaban
                </button>
              </div>
            )}

            {(stageId === 5 || stageId === 6) && wordQ && (
              <div className="flex flex-col items-center text-center gap-2.5 max-w-xl">
                <div className="flex items-center gap-2.5">
                  <span
                    className={`font-jp font-bold text-[var(--text-primary)] ${
                      stageId === 6 ? 'text-2xl sm:text-3xl leading-relaxed' : 'text-4xl sm:text-5xl'
                    }`}
                  >
                    {wordQ.kana}
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      speakJapanese(wordQ.kana, {
                        gender: settings.voiceGender,
                        rate: settings.voiceRate,
                        force: true,
                      })
                    }
                    aria-label="Putar audio"
                    className="p-2 rounded-full bg-[var(--bg-elevated)] border border-[var(--border-subtle)] text-[var(--accent)] hover:bg-[var(--bg-hover)] cursor-pointer shrink-0"
                  >
                    <Play className="w-4 h-4 fill-current" />
                  </button>
                </div>

                {!(settings.hideKatakanaWordMeaning && wordQ.script === 'katakana') && (
                  <span className="text-sm text-[var(--text-secondary)]">“{wordQ.meaning}”</span>
                )}

                <button
                  type="button"
                  onClick={() => {
                    setHintRevealed(true);
                    setBanner({ tone: 'info', text: `Jawaban: ${wordQ.romaji}` });
                  }}
                  className="inline-flex items-center gap-1 text-xs text-[var(--text-muted)] hover:text-[var(--text-primary)] cursor-pointer"
                >
                  <Eye className="w-3.5 h-3.5" /> Tampilkan jawaban
                </button>
              </div>
            )}

            <div className="w-full max-w-md flex gap-2">
              <input
                ref={inputRef}
                type="text"
                value={typedAnswer}
                onChange={(e) => handleTypingChange(e.target.value)}
                autoComplete="off"
                autoCorrect="off"
                autoCapitalize="off"
                spellCheck={false}
                placeholder={stageId === 6 ? 'Ketik bacaan romaji di sini...' : 'Ketik romaji lalu Enter...'}
                className="flex-1 px-4 py-3 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-input)] text-center text-lg font-semibold text-[var(--text-primary)] focus:outline-none focus:border-[var(--accent)]"
              />
              <button
                type="submit"
                className="px-5 py-3 rounded-xl font-semibold text-sm bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-white transition cursor-pointer"
              >
                Kirim
              </button>
            </div>
          </form>
        )}

        {/* STAGE 8 & 9: Guided Stroke Order & Freehand Drawing */}
        {(stageId === 8 || stageId === 9) && drawTarget && (
          <div className="flex flex-col items-center gap-3">
            <div className="flex items-center gap-3">
              <span className="text-xs uppercase tracking-widest px-2.5 py-1 rounded-full bg-[var(--bg-elevated)] text-[var(--text-secondary)] font-semibold">
                {drawTarget.script}
              </span>
              <span className="text-3xl font-bold text-[var(--text-primary)]">{drawTarget.romaji}</span>
              <button
                type="button"
                onClick={() =>
                  speakJapanese(drawTarget.kana, {
                    gender: settings.voiceGender,
                    rate: settings.voiceRate,
                    force: true,
                    isSingleKana: drawTarget.kana.length === 1,
                  })
                }
                aria-label="Putar pelafalan"
                className="p-2 rounded-full bg-[var(--bg-elevated)] border border-[var(--border-subtle)] text-[var(--accent)] hover:bg-[var(--bg-hover)] cursor-pointer"
              >
                <Volume2 className="w-4 h-4" />
              </button>
            </div>

            <StrokeCanvas
              key={`${drawTarget.id}-${stageId}-${drawKey}`}
              kana={drawTarget.kana}
              mode={stageId === 8 ? 'guided' : 'freehand'}
              sfxEnabled={settings.sfxEnabled}
              onComplete={(hadStrokeMistake) => {
                if (hadStrokeMistake) setStageHadMistake(true);
                handleCorrectAnswer(
                  drawTarget.id,
                  `${drawTarget.kana} = ${drawTarget.romaji}`,
                  drawTarget.kana
                );
              }}
            />
          </div>
        )}

        {/* Bottom Stage Progress Bar + << / >> Stage Switcher matching kana.pro */}
        <div className="flex items-center gap-2 pt-2">
          <button
            type="button"
            onClick={() => jumpStage(-1)}
            disabled={enabledStages.length <= 1}
            aria-label="Tahap sebelumnya"
            className="px-3 py-2.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)]/70 text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-hover)] disabled:opacity-35 transition cursor-pointer"
          >
            <ChevronsLeft className="w-4 h-4" />
          </button>

          <div className="relative flex-1 h-10 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)]/80 overflow-hidden flex items-center justify-center">
            <div
              className="absolute inset-y-0 left-0 transition-all duration-300"
              style={{ width: `${progressPct}%`, backgroundColor: 'var(--accent)', opacity: 0.28 }}
            />
            <span className="relative z-10 text-xs sm:text-sm font-bold text-[var(--text-primary)]">
              Tahap {stageId} · {currentStageDef?.shortName} ({stageDoneCount}/{stageLength})
            </span>
          </div>

          <button
            type="button"
            onClick={() => jumpStage(1)}
            disabled={enabledStages.length <= 1}
            aria-label="Tahap berikutnya"
            className="px-3 py-2.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)]/70 text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-hover)] disabled:opacity-35 transition cursor-pointer"
          >
            <ChevronsRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Pengaturan Cepat Card matching kana.pro */}
      <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] overflow-hidden">
        <button
          type="button"
          onClick={() => setQuickOpen((o) => !o)}
          className="w-full flex items-center justify-between px-4 py-3 text-sm font-semibold text-[var(--text-primary)] hover:bg-[var(--bg-hover)]/40 transition cursor-pointer"
        >
          <span className="inline-flex items-center gap-2">
            <Settings2 className="w-4 h-4 text-[var(--accent)]" />
            Pengaturan cepat
          </span>
          {quickOpen ? <ChevronUp className="w-4 h-4 text-[var(--text-muted)]" /> : <ChevronDown className="w-4 h-4 text-[var(--text-muted)]" />}
        </button>

        {quickOpen && (
          <div className="px-4 pb-4 space-y-3 border-t border-[var(--border-subtle)] pt-3">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              <button
                type="button"
                onClick={() => setStageLocked((l) => !l)}
                className={`flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl border text-xs font-semibold transition cursor-pointer ${
                  stageLocked
                    ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]'
                    : 'border-[var(--border-subtle)] bg-[var(--bg-canvas)]/60 text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                <Lock className="w-3.5 h-3.5" />
                {stageLocked ? 'Tahap terkunci' : 'Kunci tahap'}
              </button>

              <button
                type="button"
                disabled={enabledStages.length <= 1}
                onClick={() => {
                  const remaining = enabledStages.filter((s) => s !== stageId);
                  if (remaining.length === 0) return;
                  updateSettings({ enabledStages: remaining });
                  setStageId(remaining[0]);
                }}
                className="flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)]/60 text-xs font-semibold text-[var(--text-secondary)] hover:text-[var(--text-primary)] disabled:opacity-35 transition cursor-pointer"
              >
                <ThumbsDown className="w-3.5 h-3.5" />
                Nonaktifkan tahap
              </button>

              <button
                type="button"
                onClick={() => updateSettings({ timerEnabled: !settings.timerEnabled })}
                className={`flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl border text-xs font-semibold transition cursor-pointer ${
                  settings.timerEnabled
                    ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]'
                    : 'border-[var(--border-subtle)] bg-[var(--bg-canvas)]/60 text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                <Clock className="w-3.5 h-3.5" />
                {settings.timerEnabled ? `Timer ${settings.timerSeconds}d` : 'Aktifkan timer'}
              </button>

              <button
                type="button"
                onClick={() => updateSettings({ soundEnabled: !settings.soundEnabled })}
                className={`flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl border text-xs font-semibold transition cursor-pointer ${
                  !settings.soundEnabled
                    ? 'border-rose-500/40 bg-rose-500/15 text-rose-400'
                    : 'border-[var(--border-subtle)] bg-[var(--bg-canvas)]/60 text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                {settings.soundEnabled ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
                {settings.soundEnabled ? 'Nonaktifkan suara' : 'Aktifkan suara'}
              </button>
            </div>

            {/* Contextual quick toggles */}
            <div className="flex flex-wrap items-center gap-4 text-xs text-[var(--text-secondary)] pt-1">
              {(stageId === 1 || stageId === 2 || stageId === 7) && (
                <label className="inline-flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={settings.threeOptionMc}
                    onChange={(e) => updateSettings({ threeOptionMc: e.target.checked })}
                    className="accent-[var(--accent)] rounded"
                  />
                  Tampilkan 3 opsi pada tahap pilihan ganda
                </label>
              )}

              {(stageId === 4 || stageId === 5 || stageId === 6) && (
                <label className="inline-flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={settings.autoSubmitTyping}
                    onChange={(e) => updateSettings({ autoSubmitTyping: e.target.checked })}
                    className="accent-[var(--accent)] rounded"
                  />
                  Kirim jawaban tulis tanpa menekan Enter
                </label>
              )}

              {stageId === 5 && (
                <label className="inline-flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={settings.hideKatakanaWordMeaning}
                    onChange={(e) => updateSettings({ hideKatakanaWordMeaning: e.target.checked })}
                    className="accent-[var(--accent)] rounded"
                  />
                  Sembunyikan arti untuk kata katakana
                </label>
              )}

              <button
                type="button"
                onClick={exitQuiz}
                className="ml-auto text-xs text-[var(--text-muted)] hover:text-[var(--accent)] cursor-pointer"
              >
                Keluar sesi
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
