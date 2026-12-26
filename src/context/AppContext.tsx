import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { BADGES } from '../data/badgesData';
import {
  ActiveQuizConfig,
  AppRoute,
  AppSettings,
  BadgeDef,
  CustomGroup,
  NikkiEntry,
  QuizStageId,
  UserProgress,
} from '../types';
import { playSfx, setDefaultPreferredVoices } from '../utils/audio';
import {
  applySrsReview,
  countMastered,
  createEmptyProgress,
  DEFAULT_SETTINGS,
  evaluateNewlyUnlockedBadges,
  getDateKey,
  loadProgress,
  loadSettings,
  migrateProgressObject,
  migrateSettingsObject,
  saveProgress,
  saveSettings,
  SRS_INTERVALS_MS,
} from '../utils/storage';

const OPTIONAL_JP_FONT_URLS: Partial<Record<AppSettings['font'], string>> = {
  'noto-serif': 'https://fonts.googleapis.com/css2?family=Noto+Serif+JP:wght@400;600;700&display=swap',
  'zen-maru': 'https://fonts.googleapis.com/css2?family=Zen+Maru+Gothic:wght@400;500;700&display=swap',
};

function ensureJapaneseFontLoaded(font: AppSettings['font']): void {
  if (typeof document === 'undefined') return;
  const href = OPTIONAL_JP_FONT_URLS[font];
  if (!href) return;
  const id = `nd-jp-font-${font}`;
  if (document.getElementById(id)) return;
  const link = document.createElement('link');
  link.id = id;
  link.rel = 'stylesheet';
  link.href = href;
  document.head.appendChild(link);
}

export interface KanaModalSequence {
  items: string[];
  index: number;
}

interface AppContextValue {
  route: AppRoute;
  navigate: (next: AppRoute) => void;
  settings: AppSettings;
  updateSettings: (patch: Partial<AppSettings>) => void;
  resetSettings: () => void;
  progress: UserProgress;
  resetProgress: () => void;
  exportBackupJson: () => string;
  importBackupJson: (jsonText: string) => boolean;
  activeQuiz: ActiveQuizConfig | null;
  startQuiz: (config: ActiveQuizConfig) => void;
  exitQuiz: () => void;
  inSubQuiz: boolean;
  setInSubQuiz: (active: boolean) => void;
  modalKana: string | null;
  modalKanaSequence: KanaModalSequence | null;
  openKanaModal: (kana: string, sequence?: string[], startIndex?: number) => void;
  stepKanaModal: (nextIndex: number) => void;
  closeKanaModal: () => void;
  recordKanaAttempt: (kanaId: string, isCorrect: boolean, comboNow?: number) => void;
  recordStageComplete: (stageId: QuizStageId, wasPerfect: boolean) => void;
  addCustomGroup: (name: string, chars: string[]) => void;
  deleteCustomGroup: (id: string) => void;
  dismissWelcome: () => void;
  onboardingOpen: boolean;
  openOnboarding: () => void;
  closeOnboarding: () => void;
  // Learning progress actions
  setVocabStatus: (wordId: string, status: 'new' | 'learning' | 'mastered') => void;
  reviewVocabSrs: (wordId: string, isCorrect: boolean) => void;
  toggleGrammarCompleted: (chapterId: string) => void;
  markSentenceSolved: (sentenceId: string) => void;
  toggleKaiwaCompleted: (kaiwaId: string) => void;
  toggleKanjiMastered: (kanji: string) => void;
  reviewKanjiSrs: (kanji: string, isCorrect: boolean) => void;
  markConjugationSolved: (id: string) => void;
  recordMockTestResult: (scorePct: number) => void;
  saveNikkiEntry: (entry: Omit<NikkiEntry, 'id'>) => void;
  deleteNikkiEntry: (id: string) => void;
  // Active toast
  activeToastBadge: BadgeDef | null;
  dismissBadgeToast: () => void;
}

const VALID_ROUTES = new Set<AppRoute>([
  'home',
  'quiz',
  'kana-table',
  'statistics',
  'settings',
  'roadmap',
  'vocab',
  'grammar',
  'kanji',
  'conjugation',
  'mock-test',
  'practice',
  'translate',
]);

function readInitialHashRoute(): AppRoute {
  if (typeof window === 'undefined') return 'home';
  const rawHash = window.location.hash.replace(/^#\/?/, '');
  if (rawHash === 'lpk-roadmap') {
    window.history.replaceState(null, '', '#/roadmap');
    return 'roadmap';
  }
  const hash = rawHash as AppRoute;
  if (VALID_ROUTES.has(hash) && hash !== 'quiz') return hash;
  return 'home';
}

const AppContext = createContext<AppContextValue | null>(null);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [settings, setSettings] = useState<AppSettings>(() => loadSettings());
  const [progress, setProgress] = useState<UserProgress>(() => loadProgress());
  const [route, setRoute] = useState<AppRoute>(() => readInitialHashRoute());
  const [activeQuiz, setActiveQuiz] = useState<ActiveQuizConfig | null>(null);
  const [inSubQuiz, setInSubQuiz] = useState(false);
  const [modalKana, setModalKana] = useState<string | null>(null);
  const [modalKanaSequence, setModalKanaSequence] = useState<KanaModalSequence | null>(null);
  const [onboardingOpen, setOnboardingOpen] = useState<boolean>(() => !loadProgress().onboardingSeen);
  const [badgeQueue, setBadgeQueue] = useState<BadgeDef[]>([]);

  // Apply theme, accent color, and Japanese font to <html>
  useEffect(() => {
    const html = document.documentElement;
    html.classList.remove('dark', 'light');
    html.classList.add(settings.theme);
    html.setAttribute('data-accent', settings.accent);
    html.setAttribute('data-jp-font', settings.font);
    ensureJapaneseFontLoaded(settings.font);
    setDefaultPreferredVoices(settings.femaleVoiceName, settings.maleVoiceName);
    saveSettings(settings);
  }, [settings]);

  // Persist progress
  useEffect(() => {
    saveProgress(progress);
  }, [progress]);

  // Sync URL hash cleanly for back/forward support
  useEffect(() => {
    const onHashChange = () => {
      const next = readInitialHashRoute();
      setRoute((prev) => (prev === 'quiz' && !activeQuiz ? next : next));
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, [activeQuiz]);

  const navigate = useCallback((next: AppRoute) => {
    setRoute(next);
    if (next !== 'quiz') {
      window.history.replaceState(null, '', `#/${next === 'home' ? '' : next}`);
    }
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }, []);

  const updateSettings = useCallback((patch: Partial<AppSettings>) => {
    setSettings((prev) => ({ ...prev, ...patch }));
  }, []);

  const resetSettings = useCallback(() => {
    setSettings(DEFAULT_SETTINGS);
  }, []);

  const applyProgressUpdate = useCallback(
    (updater: (prev: UserProgress) => UserProgress) => {
      setProgress((prev) => {
        const next = updater(prev);
        const newlyUnlockedIds = evaluateNewlyUnlockedBadges(next);
        if (newlyUnlockedIds.length > 0) {
          const now = Date.now();
          const unlockedBadges = { ...next.unlockedBadges };
          const defs: BadgeDef[] = [];
          for (const id of newlyUnlockedIds) {
            unlockedBadges[id] = now;
            const found = BADGES.find((b) => b.id === id);
            if (found) defs.push(found);
          }
          if (defs.length > 0) {
            setBadgeQueue((q) => [...q, ...defs]);
            playSfx('badge', settings.sfxEnabled);
          }
          return { ...next, unlockedBadges };
        }
        return next;
      });
    },
    [settings.sfxEnabled]
  );

  // Auto-dismiss badge toast after 4.2s
  useEffect(() => {
    if (badgeQueue.length === 0) return;
    const timer = window.setTimeout(() => {
      setBadgeQueue((q) => q.slice(1));
    }, 4200);
    return () => window.clearTimeout(timer);
  }, [badgeQueue]);

  const recordKanaAttempt = useCallback(
    (kanaId: string, isCorrect: boolean, comboNow = 0) => {
      applyProgressUpdate((prev) => {
        const now = Date.now();
        const today = getDateKey();
        const existing = prev.kanaStats[kanaId] ?? {
          history: [],
          totalCorrect: 0,
          totalWrong: 0,
          lastAnsweredAt: now,
        };

        const newHistory = [isCorrect, ...existing.history].slice(0, 10);
        const correctInWindow = newHistory.filter(Boolean).length;
        const becameMastered = newHistory.length >= 9 && correctInWindow >= 9 && isCorrect;
        const prevSrs = existing.srsLevel ?? 0;
        const nextSrs = isCorrect ? Math.min(5, prevSrs + 1) : Math.max(0, prevSrs - 1);
        const intervalMs = SRS_INTERVALS_MS[Math.min(nextSrs, SRS_INTERVALS_MS.length - 1)];

        const nextStats = {
          ...prev.kanaStats,
          [kanaId]: {
            history: newHistory,
            totalCorrect: existing.totalCorrect + (isCorrect ? 1 : 0),
            totalWrong: existing.totalWrong + (isCorrect ? 0 : 1),
            lastAnsweredAt: now,
            masteredAt: existing.masteredAt ?? (becameMastered ? now : undefined),
            srsLevel: nextSrs,
            nextReviewAt: now + intervalMs,
          },
        };

        const curDay = prev.dailyActivity[today] ?? {
          opened: true,
          correct: 0,
          targetMet: false,
          stagesCompleted: 0,
        };
        const nextCorrectDay = curDay.correct + (isCorrect ? 1 : 0);
        const nextDaily = {
          ...prev.dailyActivity,
          [today]: {
            ...curDay,
            opened: true,
            correct: nextCorrectDay,
            targetMet: curDay.targetMet || nextCorrectDay >= settings.dailyTarget,
          },
        };

        const masteredNow = countMastered(nextStats);
        const historyList = [...prev.progressHistory];
        const lastSnap = historyList[historyList.length - 1];
        if (lastSnap && lastSnap.date === today) {
          historyList[historyList.length - 1] = { date: today, masteredCount: masteredNow };
        } else {
          historyList.push({ date: today, masteredCount: masteredNow });
        }

        return {
          ...prev,
          kanaStats: nextStats,
          dailyActivity: nextDaily,
          progressHistory: historyList.slice(-90),
          totalCorrectAllTime: prev.totalCorrectAllTime + (isCorrect ? 1 : 0),
          bestCombo: Math.max(prev.bestCombo, comboNow),
        };
      });
    },
    [applyProgressUpdate, settings.dailyTarget]
  );

  const recordStageComplete = useCallback(
    (stageId: QuizStageId, wasPerfect: boolean) => {
      applyProgressUpdate((prev) => {
        const today = getDateKey();
        const curDay = prev.dailyActivity[today] ?? {
          opened: true,
          correct: 0,
          targetMet: false,
          stagesCompleted: 0,
        };
        const completedSet = new Set<QuizStageId>(prev.completedStageIds);
        completedSet.add(stageId);

        return {
          ...prev,
          totalStagesCompleted: prev.totalStagesCompleted + 1,
          completedStageIds: Array.from(completedSet),
          perfectStages: prev.perfectStages + (wasPerfect ? 1 : 0),
          dailyActivity: {
            ...prev.dailyActivity,
            [today]: {
              ...curDay,
              stagesCompleted: curDay.stagesCompleted + 1,
            },
          },
        };
      });
    },
    [applyProgressUpdate]
  );

  const startQuiz = useCallback((config: ActiveQuizConfig) => {
    setActiveQuiz(config);
    setRoute('quiz');
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }, []);

  const exitQuiz = useCallback(() => {
    setActiveQuiz(null);
    navigate('home');
  }, [navigate]);

  const addCustomGroup = useCallback((name: string, chars: string[]) => {
    const id = `cg-${Date.now()}`;
    const newGroup: CustomGroup = { id, name: name.trim() || 'Grup Kustom', chars };
    setProgress((prev) => ({
      ...prev,
      customGroups: [...prev.customGroups, newGroup],
    }));
    setSettings((prev) => ({
      ...prev,
      selectionMode: 'manual',
      selectedCustomGroupIds: [...prev.selectedCustomGroupIds, id],
    }));
  }, []);

  const deleteCustomGroup = useCallback((id: string) => {
    setProgress((prev) => ({
      ...prev,
      customGroups: prev.customGroups.filter((g) => g.id !== id),
    }));
    setSettings((prev) => ({
      ...prev,
      selectedCustomGroupIds: prev.selectedCustomGroupIds.filter((cid) => cid !== id),
    }));
  }, []);

  const dismissWelcome = useCallback(() => {
    setProgress((prev) => ({ ...prev, welcomeDismissed: true }));
  }, []);

  const setVocabStatus = useCallback(
    (wordId: string, status: 'new' | 'learning' | 'mastered') => {
      applyProgressUpdate((prev) => {
        const nextSrs =
          status === 'mastered'
            ? applySrsReview(prev.curriculum.vocabSrs[wordId], true)
            : status === 'learning'
            ? applySrsReview(prev.curriculum.vocabSrs[wordId], false)
            : prev.curriculum.vocabSrs[wordId];
        return {
          ...prev,
          curriculum: {
            ...prev.curriculum,
            vocabStatus: {
              ...prev.curriculum.vocabStatus,
              [wordId]: status,
            },
            vocabSrs: nextSrs
              ? { ...prev.curriculum.vocabSrs, [wordId]: nextSrs }
              : prev.curriculum.vocabSrs,
          },
        };
      });
    },
    [applyProgressUpdate]
  );

  const reviewVocabSrs = useCallback(
    (wordId: string, isCorrect: boolean) => {
      applyProgressUpdate((prev) => {
        const nextRec = applySrsReview(prev.curriculum.vocabSrs[wordId], isCorrect);
        return {
          ...prev,
          curriculum: {
            ...prev.curriculum,
            vocabStatus: {
              ...prev.curriculum.vocabStatus,
              [wordId]: isCorrect ? 'mastered' : 'learning',
            },
            vocabSrs: {
              ...prev.curriculum.vocabSrs,
              [wordId]: nextRec,
            },
          },
        };
      });
    },
    [applyProgressUpdate]
  );

  const toggleGrammarCompleted = useCallback(
    (chapterId: string) => {
      applyProgressUpdate((prev) => {
        const exists = prev.curriculum.grammarCompleted.includes(chapterId);
        return {
          ...prev,
          curriculum: {
            ...prev.curriculum,
            grammarCompleted: exists
              ? prev.curriculum.grammarCompleted.filter((id) => id !== chapterId)
              : [...prev.curriculum.grammarCompleted, chapterId],
          },
        };
      });
    },
    [applyProgressUpdate]
  );

  const markSentenceSolved = useCallback(
    (sentenceId: string) => {
      applyProgressUpdate((prev) => {
        if (prev.curriculum.sentenceSolved.includes(sentenceId)) return prev;
        return {
          ...prev,
          curriculum: {
            ...prev.curriculum,
            sentenceSolved: [...prev.curriculum.sentenceSolved, sentenceId],
          },
        };
      });
    },
    [applyProgressUpdate]
  );

  const toggleKaiwaCompleted = useCallback(
    (kaiwaId: string) => {
      applyProgressUpdate((prev) => {
        const exists = prev.curriculum.kaiwaCompleted.includes(kaiwaId);
        return {
          ...prev,
          curriculum: {
            ...prev.curriculum,
            kaiwaCompleted: exists
              ? prev.curriculum.kaiwaCompleted.filter((id) => id !== kaiwaId)
              : [...prev.curriculum.kaiwaCompleted, kaiwaId],
          },
        };
      });
    },
    [applyProgressUpdate]
  );

  const toggleKanjiMastered = useCallback(
    (kanji: string) => {
      applyProgressUpdate((prev) => {
        const list = prev.curriculum.kanjiMastered ?? [];
        const exists = list.includes(kanji);
        const nextRec = applySrsReview(prev.curriculum.kanjiSrs[kanji], !exists);
        return {
          ...prev,
          curriculum: {
            ...prev.curriculum,
            kanjiMastered: exists ? list.filter((k) => k !== kanji) : [...list, kanji],
            kanjiSrs: {
              ...prev.curriculum.kanjiSrs,
              [kanji]: nextRec,
            },
          },
        };
      });
    },
    [applyProgressUpdate]
  );

  const reviewKanjiSrs = useCallback(
    (kanji: string, isCorrect: boolean) => {
      applyProgressUpdate((prev) => {
        const list = prev.curriculum.kanjiMastered ?? [];
        const nextMastered = isCorrect
          ? list.includes(kanji)
            ? list
            : [...list, kanji]
          : list.filter((k) => k !== kanji);
        return {
          ...prev,
          curriculum: {
            ...prev.curriculum,
            kanjiMastered: nextMastered,
            kanjiSrs: {
              ...prev.curriculum.kanjiSrs,
              [kanji]: applySrsReview(prev.curriculum.kanjiSrs[kanji], isCorrect),
            },
          },
        };
      });
    },
    [applyProgressUpdate]
  );

  const markConjugationSolved = useCallback(
    (id: string) => {
      applyProgressUpdate((prev) => {
        if (prev.curriculum.conjugationSolved.includes(id)) return prev;
        return {
          ...prev,
          curriculum: {
            ...prev.curriculum,
            conjugationSolved: [...prev.curriculum.conjugationSolved, id],
          },
        };
      });
    },
    [applyProgressUpdate]
  );

  const recordMockTestResult = useCallback(
    (scorePct: number) => {
      applyProgressUpdate((prev) => ({
        ...prev,
        curriculum: {
          ...prev.curriculum,
          mockTestAttempts: prev.curriculum.mockTestAttempts + 1,
          mockTestBestPct: Math.max(prev.curriculum.mockTestBestPct, Math.round(scorePct)),
        },
      }));
    },
    [applyProgressUpdate]
  );

  const saveNikkiEntry = useCallback(
    (entry: Omit<NikkiEntry, 'id'>) => {
      applyProgressUpdate((prev) => ({
        ...prev,
        curriculum: {
          ...prev.curriculum,
          nikkiEntries: [{ ...entry, id: `nikki-${Date.now()}` }, ...prev.curriculum.nikkiEntries],
        },
      }));
    },
    [applyProgressUpdate]
  );

  const deleteNikkiEntry = useCallback((id: string) => {
    setProgress((prev) => ({
      ...prev,
      curriculum: {
        ...prev.curriculum,
        nikkiEntries: prev.curriculum.nikkiEntries.filter((e) => e.id !== id),
      },
    }));
  }, []);

  const openKanaModal = useCallback((kana: string, sequence?: string[], startIndex?: number) => {
    if (sequence && sequence.length > 1) {
      const idx =
        typeof startIndex === 'number' && startIndex >= 0 && startIndex < sequence.length
          ? startIndex
          : Math.max(0, sequence.indexOf(kana));
      setModalKanaSequence({ items: sequence, index: idx });
      setModalKana(sequence[idx] ?? kana);
    } else {
      setModalKanaSequence(null);
      setModalKana(kana);
    }
  }, []);

  const stepKanaModal = useCallback((nextIndex: number) => {
    setModalKanaSequence((prev) => {
      if (!prev || nextIndex < 0 || nextIndex >= prev.items.length) return prev;
      setModalKana(prev.items[nextIndex]);
      return { items: prev.items, index: nextIndex };
    });
  }, []);

  const closeKanaModal = useCallback(() => {
    setModalKana(null);
    setModalKanaSequence(null);
  }, []);
  const dismissBadgeToast = useCallback(() => setBadgeQueue((q) => q.slice(1)), []);

  const openOnboarding = useCallback(() => setOnboardingOpen(true), []);
  const closeOnboarding = useCallback(() => {
    setOnboardingOpen(false);
    setProgress((prev) => (prev.onboardingSeen ? prev : { ...prev, onboardingSeen: true }));
  }, []);

  const resetProgress = useCallback(() => {
    setProgress(createEmptyProgress());
    setActiveQuiz(null);
  }, []);

  const exportBackupJson = useCallback(() => {
    return JSON.stringify({ version: 1, exportedAt: new Date().toISOString(), settings, progress }, null, 2);
  }, [settings, progress]);

  const importBackupJson = useCallback((jsonText: string): boolean => {
    try {
      const data = JSON.parse(jsonText) as {
        settings?: Record<string, unknown>;
        progress?: Record<string, unknown>;
      };
      if (!data.progress && !data.settings) return false;
      if (data.settings) setSettings((prev) => ({ ...prev, ...migrateSettingsObject(data.settings!) }));
      if (data.progress) {
        setProgress(migrateProgressObject(data.progress));
      }
      return true;
    } catch {
      return false;
    }
  }, []);

  const value = useMemo<AppContextValue>(
    () => ({
      route,
      navigate,
      settings,
      updateSettings,
      resetSettings,
      progress,
      resetProgress,
      exportBackupJson,
      importBackupJson,
      activeQuiz,
      startQuiz,
      exitQuiz,
      inSubQuiz,
      setInSubQuiz,
      modalKana,
      modalKanaSequence,
      openKanaModal,
      stepKanaModal,
      closeKanaModal,
      recordKanaAttempt,
      recordStageComplete,
      addCustomGroup,
      deleteCustomGroup,
      dismissWelcome,
      onboardingOpen,
      openOnboarding,
      closeOnboarding,
      setVocabStatus,
      reviewVocabSrs,
      toggleGrammarCompleted,
      markSentenceSolved,
      toggleKaiwaCompleted,
      toggleKanjiMastered,
      reviewKanjiSrs,
      markConjugationSolved,
      recordMockTestResult,
      saveNikkiEntry,
      deleteNikkiEntry,
      activeToastBadge: badgeQueue[0] ?? null,
      dismissBadgeToast,
    }),
    [
      route,
      navigate,
      settings,
      updateSettings,
      resetSettings,
      progress,
      resetProgress,
      exportBackupJson,
      importBackupJson,
      activeQuiz,
      startQuiz,
      exitQuiz,
      inSubQuiz,
      setInSubQuiz,
      modalKana,
      modalKanaSequence,
      openKanaModal,
      stepKanaModal,
      closeKanaModal,
      recordKanaAttempt,
      recordStageComplete,
      addCustomGroup,
      deleteCustomGroup,
      dismissWelcome,
      onboardingOpen,
      openOnboarding,
      closeOnboarding,
      setVocabStatus,
      reviewVocabSrs,
      toggleGrammarCompleted,
      markSentenceSolved,
      toggleKaiwaCompleted,
      toggleKanjiMastered,
      reviewKanjiSrs,
      markConjugationSolved,
      recordMockTestResult,
      saveNikkiEntry,
      deleteNikkiEntry,
      badgeQueue,
      dismissBadgeToast,
    ]
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
