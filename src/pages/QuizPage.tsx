import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ChevronDown,
  ChevronsLeft,
  ChevronsRight,
  Clock,
  Eye,
  Flame,
  Lightbulb,
  Lock,
  Play,
  Settings2,
  ThumbsDown,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { CompletionCrestIcon } from '../components/icons/NihongoIcons';
import { StrokeCanvas } from '../components/StrokeCanvas';
import { ToggleSwitch } from '../components/ToggleSwitch';
import { useApp } from '../context/AppContext';
import {
  ALL_KANA_ITEMS,
  KANA_BY_ID,
  PRACTICE_PHRASES,
  PRACTICE_WORDS,
  QUIZ_STAGES,
} from '../data/kanaData';
import { KANA_MNEMONICS } from '../data/kanaMnemonics';
import { KanaItem, QuizStageId } from '../types';
import { playSfx, speakJapanese, speakJapaneseAsync, stopSpeaking } from '../utils/audio';
import {
  buildKanaBreakdown,
  detectWordReadingRules,
  explainSingleKanaMistake,
  explainWordMistake,
  extractKanaSequence,
  MistakeFeedbackCard,
} from '../utils/kanaExplain';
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

interface SessionMistakeItem {
  key: string;
  stageId: QuizStageId;
  kanaId: string;
  wordQuestion?: WordQuestion;
}

interface ReviewQueueItem {
  key: string;
  stageId: QuizStageId;
  kanaId: string;
  stage3KanaIds?: string[];
  wordQuestion?: WordQuestion;
}

interface SessionSummaryState {
  completedStage: QuizStageId;
  completedStagesCount: number;
  accuracy: number;
  correct: number;
  wrong: number;
  bestCombo: number;
  mistakes: SessionMistakeItem[];
  isReviewComplete: boolean;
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
  const runCorrectRef = useRef(0);
  const runWrongRef = useRef(0);
  const runBestComboRef = useRef(0);
  const runMistakesRef = useRef<SessionMistakeItem[]>([]);
  const reviewWrongRef = useRef(0);
  const reviewBestComboRef = useRef(0);
  const [sessionSummary, setSessionSummary] = useState<SessionSummaryState | null>(null);
  const [reviewQueue, setReviewQueue] = useState<ReviewQueueItem[] | null>(null);
  const [reviewIndex, setReviewIndex] = useState(0);
  const [reviewReloadTick, setReviewReloadTick] = useState(0);
  const reviewQueueRef = useRef<ReviewQueueItem[] | null>(null);
  reviewQueueRef.current = reviewQueue;
  const preserveStageBannerRef = useRef(false);
  const [quickOpen, setQuickOpen] = useState(true);
  const [questionSeq, setQuestionSeq] = useState(0);
  const [lastAnsweredChar, setLastAnsweredChar] = useState<{
    id: string;
    kana: string;
    sequence?: string[];
  } | null>(null);

  const [banner, setBanner] = useState<{
    tone: 'neutral' | 'success' | 'error' | 'info';
    text: string;
  }>({ tone: 'neutral', text: 'Karakter apa ini?' });
  const [mistakeCard, setMistakeCard] = useState<MistakeFeedbackCard | null>(null);
  const [ruleTipOpen, setRuleTipOpen] = useState(false);
  const bannerRef = useRef<HTMLDivElement | null>(null);
  const questionBoxRef = useRef<HTMLDivElement | null>(null);
  const [retriesLeft, setRetriesLeft] = useState(settings.retryEnabled ? settings.retryCount : 0);
  const [hintRevealed, setHintRevealed] = useState(false);
  const [wrongOptionId, setWrongOptionId] = useState<string | null>(null);
  const [timerLeft, setTimerLeft] = useState(settings.timerSeconds);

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
  const [isStage7AudioPlaying, setIsStage7AudioPlaying] = useState(false);
  const stage7AudioSeqRef = useRef(0);
  const inputRef = useRef<HTMLInputElement | null>(null);

  const playStage7Audio = useCallback(
    (kana: string, customRate?: number) => {
      const seq = ++stage7AudioSeqRef.current;
      setIsStage7AudioPlaying(true);
      void speakJapaneseAsync(kana, {
        gender: settings.voiceGender,
        rate: customRate ?? settings.voiceRate,
        force: true,
        isSingleKana: kana.length === 1,
      }).finally(() => {
        if (stage7AudioSeqRef.current === seq) {
          setIsStage7AudioPlaying(false);
        }
      });
    },
    [settings.voiceGender, settings.voiceRate]
  );

  const stageLength = stageId === 3 ? Math.max(3, Math.ceil(settings.stageLength / 2)) : settings.stageLength;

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
        if (status === 'unseen') return 3.2;
        if (status === 'fading') return 3.0;
        if (status === 'learning') {
          const wrongs = stat?.history.filter((x) => !x).length ?? 0;
          return Math.min(3.2, 1.8 + wrongs * 0.35);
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

  // Safe Web Animations API triggers (never unmount/remount DOM nodes via changing React keys!)
  const pulseBanner = useCallback((kind: 'success' | 'error' | 'info') => {
    const el = bannerRef.current;
    if (!el || typeof el.animate !== 'function') return;
    if (kind === 'error') {
      el.animate(
        [
          { transform: 'translateX(0)' },
          { transform: 'translateX(-7px)' },
          { transform: 'translateX(7px)' },
          { transform: 'translateX(-4px)' },
          { transform: 'translateX(4px)' },
          { transform: 'translateX(0)' },
        ],
        { duration: 300, easing: 'ease-out' }
      );
    } else if (kind === 'success') {
      el.animate(
        [
          { transform: 'scale(1)' },
          { transform: 'scale(1.025)' },
          { transform: 'scale(1)' },
        ],
        { duration: 220, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' }
      );
    } else {
      el.animate(
        [
          { opacity: 0.75, transform: 'translateY(-3px)' },
          { opacity: 1, transform: 'translateY(0)' },
        ],
        { duration: 180, easing: 'ease-out' }
      );
    }
  }, []);

  useEffect(() => {
    const el = questionBoxRef.current;
    if (!el || typeof el.animate !== 'function') return;
    el.animate(
      [
        { opacity: 0.35, transform: 'translateY(8px) scale(0.98)' },
        { opacity: 1, transform: 'translateY(0) scale(1)' },
      ],
      { duration: 200, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' }
    );
  }, [questionSeq]);

  const buildWordQuestion = useCallback(
    (isPhrase: boolean): WordQuestion => {
      const poolSet = new Set(poolItems.map((i) => i.kana));

      if (isPhrase) {
        const isAllowedChar = (c: string) =>
          c === ' ' || c === '　' || c === '。' || c === '、' || c === '？' || c === '！' || c === 'っ' || c === 'ッ' || c === 'ー';

        const exactPhrases = PRACTICE_PHRASES.filter((p) => {
          const chars = Array.from(p.kana).filter((c) => !isAllowedChar(c));
          return chars.length > 0 && chars.every((c) => poolSet.has(c));
        });

        if (exactPhrases.length > 0) {
          const pick = exactPhrases[Math.floor(Math.random() * exactPhrases.length)];
          return {
            kana: pick.kana,
            romaji: pick.romaji,
            accepted: [pick.romaji, ...(pick.accepted ?? [])],
            meaning: pick.meaning,
            script: pick.script,
            primaryCharId: poolItems[0].id,
          };
        }

        // Synthesize a 2-word mini phrase strictly from user's selected pool
        const exactPoolWords = PRACTICE_WORDS.filter((w) => {
          const chars = Array.from(w.kana).filter((c) => c !== 'っ' && c !== 'ッ' && c !== 'ー');
          return chars.length > 0 && chars.every((c) => poolSet.has(c));
        });

        const makeChunk = () => {
          if (exactPoolWords.length > 0 && Math.random() < 0.7) {
            const w = exactPoolWords[Math.floor(Math.random() * exactPoolWords.length)];
            return { kana: w.kana, romaji: w.romaji, script: w.script, id: Array.from(w.kana)[0] ?? poolItems[0].id };
          }
          const len = poolItems.length >= 4 ? 3 : 2;
          const parts: KanaItem[] = [];
          for (let i = 0; i < len; i++) {
            parts.push(poolItems[Math.floor(Math.random() * poolItems.length)]);
          }
          return {
            kana: parts.map((p) => p.kana).join(''),
            romaji: parts.map((p) => p.romaji).join(''),
            script: parts[0].script,
            id: parts[0].id,
          };
        };

        const c1 = makeChunk();
        const c2 = makeChunk();
        const kana = `${c1.kana} ${c2.kana}`;
        const romaji = `${c1.romaji} ${c2.romaji}`;
        return {
          kana,
          romaji,
          accepted: [romaji, `${c1.romaji}${c2.romaji}`],
          meaning: 'Latihan mengetik rangkaian huruf pilihanmu',
          script: c1.script === c2.script ? c1.script : 'mixed',
          primaryCharId: c1.id,
        };
      }

      // Stage 5: STRICTLY only real words composed 100% of user's selected pool characters!
      const exactWords = PRACTICE_WORDS.filter((w) => {
        const chars = Array.from(w.kana).filter((c) => c !== 'っ' && c !== 'ッ' && c !== 'ー');
        return chars.length > 0 && chars.every((c) => poolSet.has(c));
      });

      if (exactWords.length >= 2 && Math.random() < 0.75) {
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

      // Otherwise build a 2-3 syllable practice word strictly from user's selected pool!
      const len = poolItems.length >= 4 ? 3 : 2;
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
        meaning: 'Kombinasi latihan membaca dari huruf pilihanmu',
        script: parts[0].script,
        primaryCharId: parts[0].id,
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
      setRuleTipOpen(false);
      setMistakeCard((prev) => (prev?.isRetryHint ? null : prev));
      setTimerLeft(settings.timerSeconds);
      setQuestionSeq((s) => s + 1);

      if (forStage !== 7) {
        stage7AudioSeqRef.current++;
        setIsStage7AudioPlaying(false);
      }

      if (forStage === 1 || forStage === 2 || forStage === 7) {
        const target = pickWeightedChar(lastTargetRef.current);
        lastTargetRef.current = target.id;
        const optCount = settings.threeOptionMc ? 3 : 4;
        const options = buildOptions(target, optCount);
        setMcQ({ target, options });

        if (forStage === 7) {
          playStage7Audio(target.kana);
        } else if (forStage === 1 && settings.soundEnabled) {
          speakJapanese(target.kana, {
            gender: settings.voiceGender,
            rate: settings.voiceRate,
            soundEnabled: true,
            isSingleKana: target.kana.length === 1,
          });
        }
      } else if (forStage === 3) {
        // STRICTLY pick pairs ONLY from user's selected poolItems (never leak random unchosen rows!)
        const unique: KanaItem[] = [];
        const usedRomaji = new Set<string>();
        const shuffledPool = shuffle(poolItems);
        for (const item of shuffledPool) {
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
      playStage7Audio,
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

  const getStageDefaultBanner = useCallback((forStage: QuizStageId) => {
    const def = QUIZ_STAGES.find((s) => s.id === forStage);
    return forStage === 8
      ? 'Gambar mengikuti panah merah'
      : forStage === 9
      ? 'Gambar kana dari ingatanmu'
      : forStage === 7
      ? 'Dengarkan pelafalan lalu pilih karakter'
      : def?.description ?? 'Karakter apa ini?';
  }, []);

  const loadReviewItem = useCallback(
    (item: ReviewQueueItem) => {
      setRetriesLeft(settings.retryEnabled ? settings.retryCount : 0);
      setHintRevealed(false);
      setWrongOptionId(null);
      setTypedAnswer('');
      setRuleTipOpen(false);
      setMistakeCard((prev) => (prev?.isRetryHint ? null : prev));
      setTimerLeft(settings.timerSeconds);
      setQuestionSeq((s) => s + 1);
      setStageId(item.stageId);

      const forStage = item.stageId;
      if (forStage !== 7) {
        stage7AudioSeqRef.current++;
        setIsStage7AudioPlaying(false);
      }
      if (forStage === 1 || forStage === 2 || forStage === 7) {
        const target = KANA_BY_ID[item.kanaId] ?? poolItems[0];
        lastTargetRef.current = target.id;
        const optCount = settings.threeOptionMc ? 3 : 4;
        const options = buildOptions(target, optCount);
        setMcQ({ target, options });

        if (forStage === 7) {
          playStage7Audio(target.kana);
        } else if (forStage === 1 && settings.soundEnabled) {
          speakJapanese(target.kana, {
            gender: settings.voiceGender,
            rate: settings.voiceRate,
            soundEnabled: true,
            isSingleKana: target.kana.length === 1,
          });
        }
      } else if (forStage === 3) {
        const targetCount = Math.min(5, poolItems.length);
        const unique: KanaItem[] = [];
        const usedRomaji = new Set<string>();
        const priorityIds = item.stage3KanaIds ?? [item.kanaId];
        for (const id of priorityIds) {
          const found = KANA_BY_ID[id];
          if (!found || unique.length >= targetCount || usedRomaji.has(found.romaji)) continue;
          unique.push(found);
          usedRomaji.add(found.romaji);
        }
        for (const candidate of shuffle(poolItems)) {
          if (unique.length >= targetCount) break;
          if (usedRomaji.has(candidate.romaji)) continue;
          unique.push(candidate);
          usedRomaji.add(candidate.romaji);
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
        const target = KANA_BY_ID[item.kanaId] ?? poolItems[0];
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
        const wq = item.wordQuestion ?? buildWordQuestion(forStage === 6);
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
        const target = KANA_BY_ID[item.kanaId] ?? poolItems[0];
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
      playStage7Audio,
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

  useEffect(() => {
    if (!reviewQueue || reviewQueue.length === 0) return;
    const item = reviewQueue[reviewIndex];
    if (!item) return;
    loadReviewItem(item);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reviewQueue, reviewIndex, reviewReloadTick]);

  useEffect(() => {
    if (reviewQueueRef.current !== null) return;
    setStageDoneCount(0);
    setStageHadMistake(false);
    setSessionSummary(null);
    setLastAnsweredChar(null);
    setMistakeCard(null);
    setRuleTipOpen(false);
    if (preserveStageBannerRef.current) {
      preserveStageBannerRef.current = false;
    } else {
      setBanner({
        tone: 'neutral',
        text: getStageDefaultBanner(stageId),
      });
    }
    loadNextQuestion(stageId);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stageId]);

  const jumpStage = useCallback(
    (delta: number) => {
      reviewQueueRef.current = null;
      setReviewQueue(null);
      setReviewIndex(0);
      setSessionSummary(null);
      const idx = enabledStages.indexOf(stageId);
      const nextIdx = (idx + delta + enabledStages.length) % enabledStages.length;
      setStageId(enabledStages[nextIdx]);
    },
    [enabledStages, stageId]
  );

  const recordRunMistake = useCallback((entry: SessionMistakeItem) => {
    if (reviewQueueRef.current !== null) return;
    if (!runMistakesRef.current.some((m) => m.key === entry.key)) {
      runMistakesRef.current = [...runMistakesRef.current, entry];
    }
  }, []);

  const advanceProgress = useCallback(
    (credited: boolean) => {
      // Scoped finite Mistake Review mode: never mutates activeQuiz / original pool
      if (reviewQueueRef.current !== null) {
        const queue = reviewQueueRef.current;
        if (!credited) {
          if (queue.length > 1) {
            const current = queue[reviewIndex];
            const reordered = [...queue.slice(0, reviewIndex), ...queue.slice(reviewIndex + 1), current];
            reviewQueueRef.current = reordered;
            setReviewQueue(reordered);
          }
          setReviewReloadTick((t) => t + 1);
          return;
        }

        if (reviewIndex + 1 < queue.length) {
          setReviewIndex((idx) => idx + 1);
        } else {
          const totalReviewed = queue.length;
          const totalReviewWrong = reviewWrongRef.current;
          const reviewAccuracy = Math.round(
            (totalReviewed / Math.max(1, totalReviewed + totalReviewWrong)) * 100
          );
          reviewQueueRef.current = null;
          setReviewQueue(null);
          setReviewIndex(0);
          setSessionSummary({
            completedStage: stageId,
            completedStagesCount: enabledStages.length,
            accuracy: reviewAccuracy,
            correct: totalReviewed,
            wrong: totalReviewWrong,
            bestCombo: reviewBestComboRef.current,
            mistakes: [],
            isReviewComplete: true,
          });
          setBanner({
            tone: 'success',
            text: `Semua ${totalReviewed} huruf salah berhasil diperbaiki!`,
          });
          pulseBanner('success');
        }
        return;
      }

      if (!credited) {
        loadNextQuestion(stageId);
        return;
      }

      const nextCount = stageDoneCount + 1;
      if (nextCount >= stageLength) {
        recordStageComplete(stageId, !stageHadMistake);
        if (stageLocked) {
          setStageDoneCount(0);
          setStageHadMistake(false);
          setBanner({ tone: 'success', text: `Tahap ${stageId} selesai! Melanjutkan ronde baru.` });
          pulseBanner('success');
          loadNextQuestion(stageId);
          return;
        }

        const curIdx = enabledStages.indexOf(stageId);
        const hasNextStage = curIdx >= 0 && curIdx < enabledStages.length - 1;
        if (hasNextStage) {
          const nextStage = enabledStages[curIdx + 1];
          preserveStageBannerRef.current = true;
          setBanner({
            tone: 'success',
            text: `Tahap ${stageId} selesai! Lanjut ke Tahap ${nextStage}.`,
          });
          pulseBanner('success');
          setStageId(nextStage);
        } else {
          // All selected stages completed — show end-of-run summary once
          setStageDoneCount(stageLength);
          const totalCorrect = runCorrectRef.current;
          const totalWrong = runWrongRef.current;
          const totalTries = Math.max(1, totalCorrect + totalWrong);
          const accuracy = Math.round((totalCorrect / totalTries) * 100);
          setSessionSummary({
            completedStage: stageId,
            completedStagesCount: enabledStages.length,
            accuracy,
            correct: totalCorrect,
            wrong: totalWrong,
            bestCombo: runBestComboRef.current,
            mistakes: [...runMistakesRef.current],
            isReviewComplete: false,
          });
          setBanner({
            tone: 'success',
            text:
              enabledStages.length > 1
                ? `Semua ${enabledStages.length} tahap selesai · Akurasi ${accuracy}%`
                : `Tahap ${stageId} selesai · Akurasi ${accuracy}%`,
          });
          pulseBanner('success');
        }
      } else {
        setStageDoneCount(nextCount);
        loadNextQuestion(stageId);
      }
    },
    [
      enabledStages,
      loadNextQuestion,
      pulseBanner,
      recordStageComplete,
      reviewIndex,
      stageDoneCount,
      stageHadMistake,
      stageId,
      stageLength,
      stageLocked,
    ]
  );

  const handleRestartFullRun = () => {
    reviewQueueRef.current = null;
    setReviewQueue(null);
    setReviewIndex(0);
    setSessionSummary(null);
    setStageDoneCount(0);
    setStageHadMistake(false);
    setCombo(0);
    runCorrectRef.current = 0;
    runWrongRef.current = 0;
    runBestComboRef.current = 0;
    runMistakesRef.current = [];
    reviewWrongRef.current = 0;
    reviewBestComboRef.current = 0;
    setLastAnsweredChar(null);
    setMistakeCard(null);
    setRuleTipOpen(false);
    const firstStage = enabledStages[0];
    if (firstStage !== stageId) {
      setStageId(firstStage);
    } else {
      setBanner({ tone: 'neutral', text: getStageDefaultBanner(firstStage) });
      loadNextQuestion(firstStage);
    }
  };

  const handleStartMistakeReview = () => {
    if (!sessionSummary || sessionSummary.mistakes.length === 0) return;
    const queue: ReviewQueueItem[] = [];
    let stage3Entry: ReviewQueueItem | null = null;
    for (const m of sessionSummary.mistakes) {
      if (m.stageId === 3) {
        if (!stage3Entry) {
          stage3Entry = {
            key: '3:group',
            stageId: 3,
            kanaId: m.kanaId,
            stage3KanaIds: [m.kanaId],
          };
          queue.push(stage3Entry);
        } else if (stage3Entry.stage3KanaIds && !stage3Entry.stage3KanaIds.includes(m.kanaId)) {
          stage3Entry.stage3KanaIds.push(m.kanaId);
        }
      } else {
        if (m.stageId !== 5 && m.stageId !== 6 && !KANA_BY_ID[m.kanaId]) continue;
        queue.push({
          key: m.key,
          stageId: m.stageId,
          kanaId: m.kanaId,
          wordQuestion: m.wordQuestion,
        });
      }
    }
    if (queue.length === 0) return;

    reviewQueueRef.current = queue;
    reviewWrongRef.current = 0;
    reviewBestComboRef.current = 0;
    setCombo(0);
    setSessionSummary(null);
    setLastAnsweredChar(null);
    setMistakeCard(null);
    setRuleTipOpen(false);
    setBanner({
      tone: 'info',
      text: `Ulangi ${queue.length} soal yang sempat salah di tahap asalnya.`,
    });
    pulseBanner('info');
    setReviewQueue(queue);
    setReviewIndex(0);
    setReviewReloadTick((t) => t + 1);
  };

  const handleCorrectAnswer = useCallback(
    (
      kanaId: string,
      displayLabel: string,
      audioText?: string,
      kanaSequence?: string[],
      hadPriorMistake = false
    ) => {
      const countsAsCleanCombo = !hintRevealed && !hadPriorMistake;
      const nextCombo = countsAsCleanCombo ? combo + 1 : 0;
      setCombo(nextCombo);
      if (reviewQueueRef.current === null) {
        if (!hintRevealed) {
          runCorrectRef.current += 1;
          runBestComboRef.current = Math.max(runBestComboRef.current, nextCombo);
        }
      } else if (!hintRevealed) {
        reviewBestComboRef.current = Math.max(reviewBestComboRef.current, nextCombo);
      }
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

      if (kanaSequence && kanaSequence.length > 1) {
        setLastAnsweredChar({ id: kanaSequence[0], kana: kanaSequence.join(''), sequence: kanaSequence });
      } else {
        const answeredObj = KANA_BY_ID[kanaId];
        if (answeredObj) setLastAnsweredChar({ id: answeredObj.id, kana: answeredObj.kana });
      }
      setMistakeCard(null);
      setBanner({ tone: 'success', text: `✓ ${displayLabel}` });
      pulseBanner('success');
      advanceProgress(!hintRevealed);
    },
    [
      advanceProgress,
      combo,
      hintRevealed,
      pulseBanner,
      recordKanaAttempt,
      settings.playAnswerAudio,
      settings.sfxEnabled,
      settings.soundEnabled,
      settings.voiceGender,
      settings.voiceRate,
    ]
  );

  const handleWrongAnswer = useCallback(
    (
      kanaId: string,
      wrongLabel: string,
      correctDisplay: string,
      optionId?: string,
      explanation?: MistakeFeedbackCard | null,
      kanaSequence?: string[],
      failedWord?: WordQuestion
    ) => {
      setCombo(0);
      setStageHadMistake(true);
      if (reviewQueueRef.current === null) {
        runWrongRef.current += 1;
        recordRunMistake({
          key: failedWord ? `${stageId}:${failedWord.kana}` : `${stageId}:${kanaId}`,
          stageId,
          kanaId,
          wordQuestion: failedWord,
        });
      } else {
        reviewWrongRef.current += 1;
      }
      pulseBanner('error');
      playSfx('wrong', settings.sfxEnabled);
      recordKanaAttempt(kanaId, false, 0);

      if (retriesLeft > 0) {
        setRetriesLeft((r) => r - 1);
        setWrongOptionId(optionId ?? null);
        setMistakeCard(explanation ?? null);
        setBanner({ tone: 'error', text: `× Bukan ${wrongLabel}. Coba lagi.` });
      } else {
        if (kanaSequence && kanaSequence.length > 1) {
          setLastAnsweredChar({ id: kanaSequence[0], kana: kanaSequence.join(''), sequence: kanaSequence });
        } else {
          const answeredObj = KANA_BY_ID[kanaId];
          if (answeredObj) setLastAnsweredChar({ id: answeredObj.id, kana: answeredObj.kana });
        }
        setMistakeCard(explanation ?? null);
        setBanner({ tone: 'error', text: `× ${correctDisplay}, bukan ${wrongLabel}` });
        advanceProgress(false);
      }
    },
    [advanceProgress, pulseBanner, recordKanaAttempt, recordRunMistake, retriesLeft, settings.sfxEnabled, stageId]
  );

  const handleSelectOption = useCallback(
    (opt: KanaItem) => {
      if (!mcQ) return;
      const target = mcQ.target;
      if (opt.id === target.id) {
        handleCorrectAnswer(target.id, `${target.kana} = ${target.romaji}`, stageId === 2 ? target.kana : undefined);
      } else {
        const wrongText = stageId === 1 ? opt.romaji : opt.kana;
        const explanation = explainSingleKanaMistake(target.kana, target.romaji, wrongText, retriesLeft > 0);
        handleWrongAnswer(target.id, wrongText, `${target.kana} = ${target.romaji}`, opt.id, explanation);
      }
    },
    [handleCorrectAnswer, handleWrongAnswer, mcQ, retriesLeft, stageId]
  );

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (sessionSummary) return;
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if ((stageId === 1 || stageId === 2 || stageId === 7) && mcQ) {
        const num = Number(e.key);
        if (num >= 1 && num <= mcQ.options.length) {
          e.preventDefault();
          handleSelectOption(mcQ.options[num - 1]);
        } else if (e.key.toLowerCase() === 'r' && stageId === 7 && !isStage7AudioPlaying) {
          playStage7Audio(mcQ.target.kana);
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleSelectOption, isStage7AudioPlaying, mcQ, playStage7Audio, sessionSummary, stageId]);

  useEffect(() => {
    if (!settings.timerEnabled || sessionSummary) return;
    if (stageId === 3 || stageId === 8 || stageId === 9) return;
    const interval = window.setInterval(() => {
      setTimerLeft((prev) => {
        if (prev <= 1) {
          if (mcQ && (stageId === 1 || stageId === 2 || stageId === 4 || stageId === 7)) {
            recordKanaAttempt(mcQ.target.id, false, 0);
            if (reviewQueueRef.current === null) {
              runWrongRef.current += 1;
              recordRunMistake({ key: `${stageId}:${mcQ.target.id}`, stageId, kanaId: mcQ.target.id });
            } else {
              reviewWrongRef.current += 1;
            }
            setLastAnsweredChar({ id: mcQ.target.id, kana: mcQ.target.kana });
            setBanner({ tone: 'error', text: `Waktu habis · ${mcQ.target.kana} = ${mcQ.target.romaji}` });
            pulseBanner('error');
            setStageHadMistake(true);
            setCombo(0);
            advanceProgress(false);
          } else if (wordQ && (stageId === 5 || stageId === 6)) {
            const seq = extractKanaSequence(wordQ.kana);
            if (seq.length > 0) {
              setLastAnsweredChar({ id: seq[0], kana: seq.join(''), sequence: seq });
            }
            if (reviewQueueRef.current === null) {
              runWrongRef.current += 1;
              recordRunMistake({
                key: `${stageId}:${wordQ.kana}`,
                stageId,
                kanaId: wordQ.primaryCharId,
                wordQuestion: wordQ,
              });
            } else {
              reviewWrongRef.current += 1;
            }
            setMistakeCard(explainWordMistake(wordQ.kana, wordQ.romaji, '', false));
            setBanner({ tone: 'error', text: `Waktu habis · ${wordQ.kana} = ${wordQ.romaji}` });
            pulseBanner('error');
            setStageHadMistake(true);
            setCombo(0);
            advanceProgress(false);
          }
          return settings.timerSeconds;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(interval);
  }, [
    advanceProgress,
    mcQ,
    pulseBanner,
    recordKanaAttempt,
    recordRunMistake,
    sessionSummary,
    settings.timerEnabled,
    settings.timerSeconds,
    stageId,
    wordQ,
  ]);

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
      if (reviewQueueRef.current === null) {
        runCorrectRef.current += 1;
        runBestComboRef.current = Math.max(runBestComboRef.current, nextCombo);
      } else {
        reviewBestComboRef.current = Math.max(reviewBestComboRef.current, nextCombo);
      }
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
      setLastAnsweredChar({ id: topItem.id, kana: topItem.kana });
      setMistakeCard(null);
      setBanner({ tone: 'success', text: `✓ ${topItem.kana} = ${topItem.romaji}` });
      pulseBanner('success');

      if (nextMatched.length >= pairRound.items.length) {
        window.setTimeout(() => advanceProgress(true), 320);
      }
    } else {
      setCombo(0);
      setStageHadMistake(true);
      if (reviewQueueRef.current === null) {
        runWrongRef.current += 1;
        recordRunMistake({ key: `3:${botItem.id}`, stageId: 3, kanaId: botItem.id });
      } else {
        reviewWrongRef.current += 1;
      }
      pulseBanner('error');
      recordKanaAttempt(botItem.id, false, 0);
      playSfx('wrong', settings.sfxEnabled);
      setMistakeCard(explainSingleKanaMistake(botItem.kana, botItem.romaji, topItem.romaji, true));
      setBanner({ tone: 'error', text: `× ${botItem.kana} bukan ${topItem.romaji}. Coba lagi.` });
      setSelectedTopId(null);
      setSelectedBottomId(null);
    }
  };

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
          const explanation = explainSingleKanaMistake(t.kana, t.romaji, norm, retriesLeft > 0);
          handleWrongAnswer(t.id, norm, `${t.kana} = ${t.romaji}`, undefined, explanation);
          setTypedAnswer('');
        }
      } else if ((stageId === 5 || stageId === 6) && wordQ) {
        const cleanVal = stripSpaces(norm);
        const ok = wordQ.accepted.some((a) => stripSpaces(a) === cleanVal) || norm === wordQ.kana;
        const seq = extractKanaSequence(wordQ.kana);
        if (ok) {
          handleCorrectAnswer(wordQ.primaryCharId, `${wordQ.kana} = ${wordQ.romaji}`, undefined, seq);
        } else if (!isAutoCheck) {
          const explanation = explainWordMistake(wordQ.kana, wordQ.romaji, norm, retriesLeft > 0);
          handleWrongAnswer(
            wordQ.primaryCharId,
            norm,
            `${wordQ.kana} = ${wordQ.romaji}`,
            undefined,
            explanation,
            seq,
            wordQ
          );
          setTypedAnswer('');
        }
      }
    },
    [handleCorrectAnswer, handleWrongAnswer, mcQ, retriesLeft, stageId, wordQ]
  );

  const wordReadingRules = useMemo(
    () => (wordQ && (stageId === 5 || stageId === 6) ? detectWordReadingRules(wordQ.kana, wordQ.romaji) : []),
    [stageId, wordQ]
  );

  const isFirstAppearance =
    settings.showFirstAppearanceHint &&
    (stageId === 1 || stageId === 2) &&
    mcQ !== null &&
    (progress.kanaStats[mcQ.target.id]?.history.length ?? 0) === 0;

  const isReviewMode = reviewQueue !== null && reviewQueue.length > 0;
  const progressPct = sessionSummary
    ? 100
    : isReviewMode
    ? Math.min(100, Math.round((reviewIndex / Math.max(1, reviewQueue.length)) * 100))
    : Math.min(100, Math.round((stageDoneCount / stageLength) * 100));
  const currentStageDef = QUIZ_STAGES.find((s) => s.id === stageId);

  return (
    <div className="max-w-3xl mx-auto space-y-4">
      {/* Main Quiz Card */}
      <div
        translate="no"
        className="nd-card notranslate relative overflow-hidden rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-4 sm:p-6 space-y-6"
      >
        {/* Subtle integrated top progress hairline */}
        <div className="absolute inset-x-0 top-0 h-[3px] bg-[var(--bg-elevated)]">
          <div
            className="h-full transition-[width] duration-300 ease-out"
            style={{ width: `${progressPct}%`, backgroundColor: 'var(--accent)' }}
          />
        </div>
        {/* Top Feedback Banner — PERMANENT single DOM node (never stacks!) */}
        <div
          ref={bannerRef}
          className={`flex items-center justify-between gap-2.5 px-4 py-3 rounded-xl border text-sm font-medium transition-colors ${
            banner.tone === 'success'
              ? 'bg-emerald-500/15 border-emerald-500/35 text-emerald-800 dark:text-emerald-400'
              : banner.tone === 'error'
              ? 'bg-rose-500/15 border-rose-500/35 text-rose-700 dark:text-rose-400'
              : banner.tone === 'info'
              ? 'bg-amber-500/15 border-amber-500/35 text-amber-900 dark:text-amber-300'
              : 'bg-[var(--bg-canvas)]/70 border-[var(--border-subtle)] text-[var(--text-secondary)]'
          }`}
        >
          <div className="flex-1 flex flex-wrap items-center justify-center gap-2 text-center">
            <span className="font-jp">{banner.text}</span>
            {lastAnsweredChar && (banner.tone === 'success' || banner.tone === 'error') && (
              <button
                type="button"
                onClick={() => openKanaModal(lastAnsweredChar.id, lastAnsweredChar.sequence, 0)}
                className="text-[11px] font-semibold px-2 py-0.5 rounded-md border border-[var(--border-strong)] bg-[var(--bg-card)]/90 hover:bg-[var(--bg-elevated)] text-[var(--text-primary)] max-w-[165px] truncate transition-colors cursor-pointer"
                title={
                  lastAnsweredChar.sequence && lastAnsweredChar.sequence.length > 1
                    ? `Lihat animasi goresan berurutan (${lastAnsweredChar.sequence.join(' → ')})`
                    : 'Lihat animasi urutan goresan huruf yang baru dijawab'
                }
              >
                {lastAnsweredChar.sequence && lastAnsweredChar.sequence.length > 1
                  ? `Goresan (${lastAnsweredChar.sequence.length} huruf)`
                  : `Goresan ${lastAnsweredChar.kana}`}
              </button>
            )}
          </div>

          <div className="flex items-center gap-2 shrink-0 tabular-nums">
            {combo >= 3 && (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-bold bg-amber-500/20 text-amber-800 dark:text-amber-400 whitespace-nowrap">
                <Flame className="w-3.5 h-3.5 shrink-0" />
                {combo.toLocaleString('id-ID')}x
              </span>
            )}
            {settings.timerEnabled && stageId !== 3 && stageId !== 8 && stageId !== 9 && (
              <span
                className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-bold whitespace-nowrap ${
                  timerLeft <= 3 ? 'bg-rose-500/20 text-rose-700 dark:text-rose-400' : 'bg-[var(--bg-elevated)] text-[var(--text-secondary)]'
                }`}
              >
                <Clock className="w-3.5 h-3.5 shrink-0" />
                {timerLeft}d
              </span>
            )}
          </div>
        </div>

        {/* Inline Reading-Rule Explanation Card ("Kenapa dibaca begitu?") */}
        {mistakeCard && (
          <div
            className={`rounded-xl border p-3.5 space-y-2.5 animate-pop-in ${
              mistakeCard.isRetryHint
                ? 'bg-amber-500/10 border-amber-500/35 text-[var(--text-primary)]'
                : 'bg-[var(--bg-elevated)]/75 border-[var(--border-strong)] text-[var(--text-primary)]'
            }`}
          >
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-start gap-2 min-w-0">
                <Lightbulb
                  className={`w-4 h-4 shrink-0 mt-0.5 ${
                    mistakeCard.isRetryHint ? 'text-amber-700 dark:text-amber-400' : 'text-[var(--accent)]'
                  }`}
                />
                <div className="min-w-0 space-y-1">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span
                      className={`text-[10px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded ${
                        mistakeCard.isRetryHint
                          ? 'bg-amber-500/20 text-amber-900 dark:text-amber-300'
                          : 'bg-[var(--accent-soft)] text-[var(--accent)]'
                      }`}
                    >
                      {mistakeCard.isRetryHint ? 'Petunjuk aturan baca' : 'Kenapa begitu?'}
                    </span>
                    <span className="text-xs font-bold text-[var(--text-primary)] [overflow-wrap:anywhere]">
                      {mistakeCard.rule.title}
                    </span>
                  </div>
                  <p className="text-xs text-[var(--text-secondary)] leading-relaxed [overflow-wrap:anywhere]">
                    {mistakeCard.isRetryHint ? mistakeCard.rule.preHint : mistakeCard.rule.detail}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-1 shrink-0">
                {!mistakeCard.isRetryHint && (
                  <button
                    type="button"
                    onClick={() =>
                      speakJapanese(mistakeCard.kana, {
                        gender: settings.voiceGender,
                        rate: settings.voiceRate,
                        force: true,
                        isSingleKana: Array.from(mistakeCard.kana).length === 1,
                      })
                    }
                    aria-label={`Putar pelafalan ${mistakeCard.kana}`}
                    title="Dengar pelafalan"
                    className="p-1.5 rounded-lg text-[var(--accent)] hover:bg-[var(--bg-hover)] transition-colors cursor-pointer"
                  >
                    <Volume2 className="w-3.5 h-3.5" />
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setMistakeCard(null)}
                  aria-label="Tutup penjelasan"
                  className="p-1.5 rounded-lg text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-hover)] transition-colors cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {/* Syllable-by-syllable visual breakdown (shown only after reveal/final wrong, never spoils retry!) */}
            {!mistakeCard.isRetryHint && mistakeCard.chips.length > 0 && (
              <div className="flex flex-wrap items-center gap-1.5 pt-2 border-t border-[var(--border-subtle)]">
                {mistakeCard.chips.map((chip, idx) => (
                  <React.Fragment key={`${chip.kana}-${idx}`}>
                    {idx > 0 && mistakeCard.rule.id !== 'lookalike' && (
                      <span className="text-[11px] text-[var(--text-muted)]" aria-hidden="true">
                        +
                      </span>
                    )}
                    <button
                      type="button"
                      onClick={() => {
                        const fullSeq = extractKanaSequence(mistakeCard.kana);
                        const chipUnits = extractKanaSequence(chip.kana);
                        const targetChar = chipUnits[0] ?? chip.kana;
                        if (fullSeq.length > 1) {
                          const startIdx = Math.max(0, fullSeq.indexOf(targetChar));
                          openKanaModal(targetChar, fullSeq, startIdx);
                        } else if (KANA_BY_ID[targetChar]) {
                          openKanaModal(targetChar);
                        }
                      }}
                      title="Ketuk untuk lihat urutan goresan"
                      className={`inline-flex items-center gap-1.5 px-2 py-1 rounded-lg border text-xs transition-colors cursor-pointer ${
                        chip.highlight
                          ? 'bg-amber-500/15 border-amber-500/45 text-amber-900 dark:text-amber-200 font-semibold'
                          : 'bg-[var(--bg-card)] border-[var(--border-subtle)] text-[var(--text-primary)] hover:border-[var(--accent)]/50'
                      }`}
                    >
                      <span lang="ja" className="font-jp font-bold">
                        {chip.kana}
                      </span>
                      <span className="text-[11px] text-[var(--text-secondary)]">({chip.romaji})</span>
                    </button>
                  </React.Fragment>
                ))}
                {mistakeCard.rule.id !== 'lookalike' && (
                  <span className="inline-flex items-center gap-1 text-xs font-bold text-[var(--accent)] ml-1">
                    = {mistakeCard.romaji}
                  </span>
                )}
              </div>
            )}
          </div>
        )}

        <div ref={questionBoxRef}>
        {/* End-of-Run Summary Card (shown once after all selected stages finish) */}
        {sessionSummary ? (
          <div className="p-5 sm:p-6 rounded-2xl border border-[var(--accent-border)] bg-[var(--bg-elevated)]/65 space-y-5 text-center animate-pop-in">
            <div className="flex flex-col items-center gap-2">
              <div className="text-[var(--accent)]">
                <CompletionCrestIcon size={48} />
              </div>
              <h2 className="text-lg sm:text-xl font-bold text-[var(--text-primary)]">
                {sessionSummary.isReviewComplete
                  ? 'Review Huruf Salah Selesai'
                  : sessionSummary.completedStagesCount > 1
                  ? `Semua ${sessionSummary.completedStagesCount} Tahap Selesai`
                  : `Tahap ${sessionSummary.completedStage} Selesai`}
              </h2>
              <p className="text-xs text-[var(--text-secondary)]">
                {sessionSummary.isReviewComplete
                  ? 'Semua soal yang sempat keliru sudah kamu jawab dengan benar.'
                  : 'Ringkasan performa latihanmu dari awal sampai akhir.'}
              </p>
            </div>

            <div className="grid grid-cols-3 gap-2.5 text-center">
              <div className="p-3 rounded-xl bg-[var(--bg-card)] border border-[var(--border-subtle)]">
                <div className="text-[11px] text-[var(--text-muted)]">Akurasi</div>
                <div className="text-xl font-bold tabular-nums text-[var(--accent)] mt-0.5">
                  {sessionSummary.accuracy}%
                </div>
              </div>
              <div className="p-3 rounded-xl bg-[var(--bg-card)] border border-[var(--border-subtle)]">
                <div className="text-[11px] text-[var(--text-muted)]">Benar / Salah</div>
                <div className="text-xl font-bold tabular-nums text-[var(--text-primary)] mt-0.5">
                  {sessionSummary.correct}/{sessionSummary.wrong}
                </div>
              </div>
              <div className="p-3 rounded-xl bg-[var(--bg-card)] border border-[var(--border-subtle)]">
                <div className="text-[11px] text-[var(--text-muted)]">Combo Terbaik</div>
                <div className="text-xl font-bold tabular-nums text-amber-700 dark:text-amber-400 mt-0.5">
                  {sessionSummary.bestCombo}x
                </div>
              </div>
            </div>

            {sessionSummary.mistakes.length > 0 && (
              <div className="p-3.5 rounded-xl bg-[var(--bg-card)] border border-[var(--border-subtle)] text-left space-y-2">
                <div className="text-xs font-semibold text-[var(--text-secondary)]">
                  Sempat keliru ({sessionSummary.mistakes.length} soal) — ketuk untuk lihat goresan:
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {sessionSummary.mistakes.map((m) => {
                    const item = KANA_BY_ID[m.kanaId];
                    const labelKana = m.wordQuestion ? m.wordQuestion.kana : item?.kana;
                    const labelRomaji = m.wordQuestion ? m.wordQuestion.romaji : item?.romaji;
                    if (!labelKana || !labelRomaji) return null;
                    return (
                      <button
                        key={m.key}
                        type="button"
                        onClick={() => {
                          if (m.wordQuestion) {
                            const seq = extractKanaSequence(m.wordQuestion.kana);
                            if (seq.length > 0) openKanaModal(seq[0], seq, 0);
                          } else {
                            openKanaModal(m.kanaId);
                          }
                        }}
                        className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border border-rose-500/35 bg-rose-500/10 text-rose-800 dark:text-rose-300 text-xs font-semibold cursor-pointer"
                      >
                        <span lang="ja" className="font-jp font-bold">{labelKana}</span>
                        <span>({labelRomaji})</span>
                        <span className="text-[10px] opacity-75">· T{m.stageId}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            <div className="flex flex-wrap items-center justify-center gap-2.5 pt-1">
              {sessionSummary.mistakes.length > 0 && !sessionSummary.isReviewComplete && (
                <button
                  type="button"
                  onClick={handleStartMistakeReview}
                  className="tactile-tile px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold border border-[var(--border-strong)] bg-[var(--bg-card)] text-[var(--text-primary)] hover:border-[var(--accent)] cursor-pointer"
                >
                  Ulangi yang Salah Saja
                </button>
              )}
              <button
                type="button"
                onClick={handleRestartFullRun}
                className="tactile-tile px-5 py-2.5 rounded-xl text-xs sm:text-sm font-bold bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-white cursor-pointer"
              >
                Mulai Ronde Baru
              </button>
              <button
                type="button"
                onClick={exitQuiz}
                className="px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-hover)] transition-colors cursor-pointer"
              >
                Selesai
              </button>
            </div>
          </div>
        ) : (
        <>
        {/* STAGE 1, 2, 7: Multiple Choice & Listening */}
        {(stageId === 1 || stageId === 2 || stageId === 7) && mcQ && (
          <div className="space-y-6">
            <div className="flex flex-col items-center justify-center min-h-[120px] gap-2">
              {stageId === 7 ? (
                <div className="flex flex-col items-center gap-3">
                  <button
                    type="button"
                    disabled={isStage7AudioPlaying}
                    onClick={() => {
                      if (isStage7AudioPlaying) return;
                      playStage7Audio(mcQ.target.kana);
                    }}
                    className={`tactile-tile w-24 h-24 rounded-full border-2 flex items-center justify-center transition-colors ${
                      isStage7AudioPlaying
                        ? 'bg-[var(--accent)] border-[var(--accent)] text-white animate-pulse cursor-wait'
                        : 'bg-[var(--accent-soft)] border-[var(--accent)] text-[var(--accent)] hover:bg-[var(--accent)]/20 cursor-pointer'
                    }`}
                    aria-label={isStage7AudioPlaying ? 'Sedang membacakan audio' : 'Putar ulang audio soal'}
                  >
                    <Volume2 className="w-10 h-10" />
                  </button>
                  {isStage7AudioPlaying ? (
                    <span className="text-xs font-medium text-[var(--accent)]">
                      Sedang membacakan audio...
                    </span>
                  ) : (
                    <button
                      type="button"
                      onClick={() => {
                        if (isStage7AudioPlaying) return;
                        playStage7Audio(mcQ.target.kana, 0.65);
                      }}
                      className="text-xs text-[var(--text-muted)] hover:text-[var(--text-primary)] underline cursor-pointer"
                    >
                      Putar lebih pelan (0.65×) · Tekan R
                    </button>
                  )}
                </div>
              ) : (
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
                  lang={stageId === 1 ? 'ja' : undefined}
                  className={`${
                    stageId === 1
                      ? 'font-jp text-7xl sm:text-8xl cursor-pointer hover:text-[var(--accent)] hover:scale-105 active:scale-95'
                      : 'text-5xl sm:text-6xl'
                  } font-bold text-[var(--text-primary)] tracking-tight transition-[transform,color] select-none`}
                  title={stageId === 1 ? 'Klik untuk dengar pelafalan' : undefined}
                >
                  {stageId === 1 ? mcQ.target.kana : mcQ.target.romaji}
                </button>
              )}

              {stageId === 2 && (
                <span className="text-xs uppercase tracking-widest text-[var(--text-muted)]">
                  {mcQ.target.script}
                </span>
              )}

              {!isFirstAppearance && (
                <div className="flex items-center gap-2 mt-1">
                  <button
                    type="button"
                    onClick={() => {
                      setHintRevealed(true);
                      setBanner({ tone: 'info', text: `Petunjuk: ${mcQ.target.kana} = ${mcQ.target.romaji}` });
                      pulseBanner('info');
                    }}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-hover)] transition cursor-pointer"
                  >
                    <Eye className="w-3.5 h-3.5" />
                    Tampilkan jawaban
                  </button>
                </div>
              )}
            </div>

            <div className={`grid gap-3 ${mcQ.options.length === 3 ? 'grid-cols-3' : 'grid-cols-2 sm:grid-cols-4'}`}>
              {mcQ.options.map((opt, idx) => {
                const highlightNew = isFirstAppearance && opt.id === mcQ.target.id;
                const isWrongFlash = wrongOptionId === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => handleSelectOption(opt)}
                    className={`tactile-tile relative flex items-center justify-center min-h-[84px] sm:min-h-[94px] rounded-2xl border cursor-pointer ${
                      highlightNew
                        ? 'bg-emerald-500/16 dark:bg-emerald-500/20 border-emerald-600/60 dark:border-emerald-400/70 text-emerald-900 dark:text-emerald-200'
                        : isWrongFlash
                        ? 'bg-rose-500/15 border-rose-500/60 text-rose-800 dark:text-rose-300 animate-shake'
                        : 'bg-[var(--bg-canvas)]/80 border-[var(--border-subtle)] hover:border-[var(--accent)]/60 hover:bg-[var(--bg-hover)] text-[var(--text-primary)]'
                    }`}
                  >
                    <span className="nd-keycap absolute top-2.5 left-2.5">
                      {idx + 1}
                    </span>
                    <span
                      lang={stageId === 1 ? undefined : 'ja'}
                      className={
                        stageId === 1 ? 'text-2xl sm:text-3xl font-bold' : 'font-jp text-3xl sm:text-4xl font-bold'
                      }
                    >
                      {stageId === 1 ? opt.romaji : opt.kana}
                    </span>
                  </button>
                );
              })}
            </div>

            {isFirstAppearance && (
              <div className="space-y-2.5 px-4 py-3.5 rounded-xl bg-amber-500/12 border border-amber-500/30 text-xs">
                {!settings.firstAppearancePromptAnswered ? (
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="text-[var(--text-primary)] leading-relaxed">
                      <strong className="text-amber-800 dark:text-amber-400">Huruf baru pertama muncul:</strong> jawaban benar disorot hijau &amp; suara pelafalan otomatis aktif. Sudah cocok?
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => {
                          updateSettings({
                            showFirstAppearanceHint: true,
                            soundEnabled: true,
                            firstAppearancePromptAnswered: true,
                          });
                          speakJapanese(mcQ.target.kana, {
                            gender: settings.voiceGender,
                            rate: settings.voiceRate,
                            force: true,
                            isSingleKana: mcQ.target.kana.length === 1,
                          });
                        }}
                        className="px-3 py-1.5 rounded-lg bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-white font-bold transition active:scale-95 cursor-pointer"
                      >
                        OK, aktifkan
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          stopSpeaking();
                          updateSettings({
                            showFirstAppearanceHint: false,
                            soundEnabled: false,
                            firstAppearancePromptAnswered: true,
                          });
                        }}
                        className="px-3 py-1.5 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-elevated)] hover:bg-[var(--bg-hover)] text-[var(--text-primary)] font-semibold transition active:scale-95 cursor-pointer"
                      >
                        Tidak, matikan
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-[var(--text-primary)]">
                      <strong className="text-amber-800 dark:text-amber-400">Huruf baru:</strong> Ketuk kartu hijau untuk mulai menghafalnya.
                    </span>
                    <button
                      type="button"
                      onClick={() => updateSettings({ showFirstAppearanceHint: false })}
                      className="px-2.5 py-1 rounded-lg bg-[var(--bg-elevated)] hover:bg-[var(--bg-hover)] text-[var(--text-secondary)] font-semibold cursor-pointer"
                    >
                      Matikan petunjuk baru
                    </button>
                  </div>
                )}

                {KANA_MNEMONICS[mcQ.target.id] && (
                  <div className="pt-2 border-t border-amber-500/20 text-[var(--text-secondary)] leading-relaxed">
                    <strong className="text-[var(--text-primary)]">
                      Tips hafal {mcQ.target.kana} ({mcQ.target.romaji}):
                    </strong>{' '}
                    {KANA_MNEMONICS[mcQ.target.id]}
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* STAGE 3: Temukan Pasangan (strictly from user's selected pool!) */}
        {stageId === 3 && pairRound && (
          <div className="space-y-5 py-2">
            <div className="text-center text-xs text-[var(--text-muted)]">
              Cocokkan pasangan romaji di atas dengan huruf kana di bawah ({matchedIds.length}/{pairRound.items.length})
            </div>

            <div
              className="grid gap-1.5 sm:gap-3"
              style={{ gridTemplateColumns: `repeat(${pairRound.items.length}, minmax(0, 1fr))` }}
            >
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
                    className={`tactile-tile min-w-0 px-1 py-3 sm:py-4 rounded-xl border text-xs min-[390px]:text-sm sm:text-xl font-bold truncate cursor-pointer ${
                      matched
                        ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-800 dark:text-emerald-400 opacity-55 cursor-default'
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

            <div
              className="grid gap-1.5 sm:gap-3"
              style={{ gridTemplateColumns: `repeat(${pairRound.items.length}, minmax(0, 1fr))` }}
            >
              {pairRound.bottomKana.map((item) => {
                const matched = matchedIds.includes(item.id);
                const selected = selectedBottomId === item.id;
                return (
                  <button
                    key={`bot-${item.id}`}
                    type="button"
                    lang="ja"
                    disabled={matched}
                    onClick={() => {
                      setSelectedBottomId(item.id);
                      if (selectedTopId) tryMatchPair(selectedTopId, item.id);
                    }}
                    className={`tactile-tile min-w-0 px-0.5 sm:px-1 py-3 sm:py-4 rounded-xl border font-jp text-base min-[390px]:text-xl sm:text-3xl font-bold truncate cursor-pointer ${
                      matched
                        ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-800 dark:text-emerald-400 opacity-55 cursor-default'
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

        {/* STAGE 4, 5, 6: Typing */}
        {(stageId === 4 || stageId === 5 || stageId === 6) && (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              checkTypingMatch(typedAnswer, false);
            }}
            className="space-y-5 flex flex-col items-center"
          >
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
                  className="font-jp text-7xl sm:text-8xl font-bold text-[var(--text-primary)] hover:text-[var(--accent)] hover:scale-105 transition cursor-pointer"
                >
                  {mcQ.target.kana}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setHintRevealed(true);
                    setBanner({ tone: 'info', text: `Jawaban: ${mcQ.target.kana} = ${mcQ.target.romaji}` });
                    pulseBanner('info');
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
                    className="p-2 rounded-full bg-[var(--bg-elevated)] border border-[var(--border-subtle)] text-[var(--accent)] hover:bg-[var(--bg-hover)] active:scale-90 transition cursor-pointer shrink-0"
                  >
                    <Play className="w-4 h-4 fill-current" />
                  </button>
                </div>

                {!(settings.hideKatakanaWordMeaning && wordQ.script === 'katakana') && (
                  <span className="text-sm text-[var(--text-secondary)]">“{wordQ.meaning}”</span>
                )}

                <div className="flex flex-wrap items-center justify-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setHintRevealed(true);
                      setBanner({ tone: 'info', text: `Jawaban: ${wordQ.romaji}` });
                      pulseBanner('info');
                      const rules = detectWordReadingRules(wordQ.kana, wordQ.romaji);
                      const chips = buildKanaBreakdown(wordQ.kana, wordQ.romaji);
                      if (rules[0]) {
                        setMistakeCard({
                          kana: wordQ.kana,
                          romaji: wordQ.romaji,
                          chips,
                          rule: rules[0],
                          isRetryHint: false,
                        });
                      } else if (chips.length > 1) {
                        setMistakeCard({
                          kana: wordQ.kana,
                          romaji: wordQ.romaji,
                          chips,
                          isRetryHint: false,
                          rule: {
                            id: 'lookalike',
                            shortTag: 'Pecahan suku kata',
                            title: `Cara membaca ${wordQ.kana}`,
                            preHint: '',
                            detail: `Gabungkan bacaan tiap huruf dari kiri ke kanan: ${chips.map((c) => `${c.kana} (${c.romaji})`).join(' + ')} → ${wordQ.romaji}.`,
                          },
                        });
                      }
                    }}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-hover)] transition-colors cursor-pointer"
                  >
                    <Eye className="w-3.5 h-3.5" /> Tampilkan jawaban
                  </button>

                  {wordReadingRules.length > 0 && (
                    <button
                      type="button"
                      onClick={() => setRuleTipOpen((open) => !open)}
                      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold border transition-colors cursor-pointer ${
                        ruleTipOpen
                          ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]'
                          : 'border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                      }`}
                    >
                      <Lightbulb className="w-3.5 h-3.5 text-[var(--accent)] shrink-0" />
                      <span>
                        {wordReadingRules.length === 1
                          ? wordReadingRules[0].shortTag
                          : `Aturan baca (${wordReadingRules.length})`}
                      </span>
                    </button>
                  )}
                </div>

                {ruleTipOpen && wordReadingRules.length > 0 && (
                  <div className="w-full text-left rounded-xl border border-[var(--accent-border)]/70 bg-[var(--accent-soft)]/45 p-3.5 space-y-2 animate-pop-in">
                    {wordReadingRules.map((rule) => (
                      <div key={rule.id} className="space-y-0.5">
                        <div className="text-xs font-bold text-[var(--text-primary)]">{rule.title}</div>
                        <p className="text-xs text-[var(--text-secondary)] leading-relaxed">{rule.preHint}</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            <div className="w-full max-w-md flex gap-2">
              <input
                ref={inputRef}
                type="text"
                value={typedAnswer}
                onChange={(e) => {
                  setTypedAnswer(e.target.value);
                  if (settings.autoSubmitTyping) checkTypingMatch(e.target.value, true);
                }}
                autoComplete="off"
                autoCorrect="off"
                autoCapitalize="off"
                spellCheck={false}
                placeholder={stageId === 6 ? 'Ketik bacaan romaji di sini...' : 'Ketik romaji lalu Enter...'}
                className="min-w-0 flex-1 px-3.5 py-3 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-input)] text-center text-base sm:text-lg font-semibold text-[var(--text-primary)] focus:outline-none focus:border-[var(--accent)] transition"
              />
              <button
                type="submit"
                className="tactile-tile px-4 sm:px-5 py-3 rounded-xl font-semibold text-sm bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-white shrink-0 cursor-pointer"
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
                className="p-2 rounded-full bg-[var(--bg-elevated)] border border-[var(--border-subtle)] text-[var(--accent)] hover:bg-[var(--bg-hover)] active:scale-90 transition cursor-pointer"
              >
                <Volume2 className="w-4 h-4" />
              </button>
            </div>

            <StrokeCanvas
              key={`${drawTarget.id}-${drawKey}`}
              kana={drawTarget.kana}
              mode={stageId === 8 ? 'guided' : 'freehand'}
              sfxEnabled={settings.sfxEnabled}
              onMistake={() => {
                setCombo(0);
                setStageHadMistake(true);
              }}
              onComplete={(hadStrokeMistake) => {
                if (hadStrokeMistake) {
                  setStageHadMistake(true);
                  if (reviewQueueRef.current === null) {
                    runWrongRef.current += 1;
                    recordRunMistake({ key: `${stageId}:${drawTarget.id}`, stageId, kanaId: drawTarget.id });
                  } else {
                    reviewWrongRef.current += 1;
                  }
                  recordKanaAttempt(drawTarget.id, false, 0);
                }
                handleCorrectAnswer(
                  drawTarget.id,
                  `${drawTarget.kana} = ${drawTarget.romaji}`,
                  drawTarget.kana,
                  undefined,
                  hadStrokeMistake
                );
              }}
            />
          </div>
        )}
        </>
        )}
        </div>

        {/* Bottom Stage Progress Bar + << / >> Stage Switcher */}
        <div className="flex items-center gap-2 pt-2">
          <button
            type="button"
            onClick={() => jumpStage(-1)}
            disabled={isReviewMode || enabledStages.length <= 1}
            aria-label="Tahap sebelumnya"
            className="tactile-tile px-3 py-2.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)]/70 text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-hover)] disabled:opacity-35 cursor-pointer"
          >
            <ChevronsLeft className="w-4 h-4" />
          </button>

          <div className="relative flex-1 min-w-0 h-10 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)]/80 overflow-hidden flex items-center justify-center px-2">
            <div
              className="absolute inset-y-0 left-0 transition-[width] duration-400 ease-out"
              style={{ width: `${progressPct}%`, backgroundColor: 'var(--accent)', opacity: 0.28 }}
            />
            <span className="relative z-10 text-xs sm:text-sm font-bold tabular-nums text-[var(--text-primary)] truncate">
              {sessionSummary
                ? sessionSummary.isReviewComplete
                  ? `Review Selesai (${sessionSummary.correct}/${sessionSummary.correct})`
                  : `Tahap ${sessionSummary.completedStage} · ${currentStageDef?.shortName} (${stageLength}/${stageLength})`
                : isReviewMode
                ? `Ulangi Salah · Tahap ${stageId} (${reviewIndex + 1}/${reviewQueue.length})`
                : `Tahap ${stageId} · ${currentStageDef?.shortName} (${stageDoneCount}/${stageLength})`}
            </span>
          </div>

          {isReviewMode ? (
            <button
              type="button"
              onClick={handleRestartFullRun}
              title="Keluar review dan mulai ronde penuh"
              className="tactile-tile px-3 py-2.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)]/70 text-xs font-semibold text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-hover)] shrink-0 cursor-pointer"
            >
              Ronde Baru
            </button>
          ) : (
            <button
              type="button"
              onClick={() => jumpStage(1)}
              disabled={enabledStages.length <= 1}
              aria-label="Tahap berikutnya"
              className="tactile-tile px-3 py-2.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)]/70 text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-hover)] disabled:opacity-35 cursor-pointer"
            >
              <ChevronsRight className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* Pengaturan Cepat Card */}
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
          <ChevronDown
            className={`w-4 h-4 text-[var(--text-muted)] transition-transform duration-200 ${quickOpen ? 'rotate-180' : ''}`}
          />
        </button>

        <div className="accordion-content" data-open={quickOpen}>
          <div className="accordion-inner">
            <div className="px-4 pb-4 space-y-3 border-t border-[var(--border-subtle)] pt-3">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                <button
                  type="button"
                  onClick={() => setStageLocked((l) => !l)}
                  className={`flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl border text-xs font-semibold transition active:scale-95 cursor-pointer ${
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
                  disabled={enabledStages.length <= 1 || isReviewMode}
                  onClick={() => {
                    const remaining = enabledStages.filter((s) => s !== stageId);
                    if (remaining.length === 0) return;
                    reviewQueueRef.current = null;
                    setReviewQueue(null);
                    setReviewIndex(0);
                    setSessionSummary(null);
                    updateSettings({ enabledStages: remaining });
                    setStageId(remaining[0]);
                  }}
                  className="flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)]/60 text-xs font-semibold text-[var(--text-secondary)] hover:text-[var(--text-primary)] disabled:opacity-35 active:scale-95 transition cursor-pointer"
                >
                  <ThumbsDown className="w-3.5 h-3.5" />
                  Nonaktifkan tahap
                </button>

                <button
                  type="button"
                  onClick={() => updateSettings({ timerEnabled: !settings.timerEnabled })}
                  className={`flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl border text-xs font-semibold transition active:scale-95 cursor-pointer ${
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
                  className={`flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl border text-xs font-semibold transition active:scale-95 cursor-pointer ${
                    !settings.soundEnabled
                      ? 'border-rose-500/40 bg-rose-500/15 text-rose-700 dark:text-rose-400'
                      : 'border-[var(--border-subtle)] bg-[var(--bg-canvas)]/60 text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  {settings.soundEnabled ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
                  {settings.soundEnabled ? 'Nonaktifkan suara' : 'Aktifkan suara'}
                </button>
              </div>

              <div className="flex flex-wrap items-center gap-4 text-xs text-[var(--text-secondary)] pt-1">
                {(stageId === 1 || stageId === 2 || stageId === 7) && (
                  <div
                    onClick={() => updateSettings({ threeOptionMc: !settings.threeOptionMc })}
                    className="inline-flex items-center gap-2.5 cursor-pointer select-none"
                  >
                    <div onClick={(e) => e.stopPropagation()}>
                      <ToggleSwitch
                        size="sm"
                        checked={settings.threeOptionMc}
                        onChange={(v) => updateSettings({ threeOptionMc: v })}
                        ariaLabel="Tampilkan 3 opsi pada tahap pilihan ganda"
                      />
                    </div>
                    <span>Tampilkan 3 opsi pada pilihan ganda</span>
                  </div>
                )}

                {(stageId === 4 || stageId === 5 || stageId === 6) && (
                  <div
                    onClick={() => updateSettings({ autoSubmitTyping: !settings.autoSubmitTyping })}
                    className="inline-flex items-center gap-2.5 cursor-pointer select-none"
                  >
                    <div onClick={(e) => e.stopPropagation()}>
                      <ToggleSwitch
                        size="sm"
                        checked={settings.autoSubmitTyping}
                        onChange={(v) => updateSettings({ autoSubmitTyping: v })}
                        ariaLabel="Kirim jawaban tulis tanpa menekan Enter"
                      />
                    </div>
                    <span>Kirim jawaban tanpa Enter</span>
                  </div>
                )}

                {stageId === 5 && (
                  <div
                    onClick={() => updateSettings({ hideKatakanaWordMeaning: !settings.hideKatakanaWordMeaning })}
                    className="inline-flex items-center gap-2.5 cursor-pointer select-none"
                  >
                    <div onClick={(e) => e.stopPropagation()}>
                      <ToggleSwitch
                        size="sm"
                        checked={settings.hideKatakanaWordMeaning}
                        onChange={(v) => updateSettings({ hideKatakanaWordMeaning: v })}
                        ariaLabel="Sembunyikan arti untuk kata katakana"
                      />
                    </div>
                    <span>Sembunyikan arti kata katakana</span>
                  </div>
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
          </div>
        </div>
      </div>
    </div>
  );
};
