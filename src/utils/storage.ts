import { ALL_KANA_ITEMS, HIRAGANA_ITEMS, KANA_GROUPS, KATAKANA_ITEMS } from '../data/kanaData';
import {
  AppSettings,
  KanaStat,
  MasteryStatus,
  QuizStageId,
  UserProgress,
} from '../types';

const SETTINGS_KEY = 'nihongo_pro_settings_v1';
const PROGRESS_KEY = 'nihongo_pro_progress_v1';

export const DEFAULT_SETTINGS: AppSettings = {
  theme: 'dark',
  accent: 'emerald',
  font: 'noto-sans',
  dailyTarget: 50,
  soundEnabled: true,
  sfxEnabled: true,
  voiceGender: 'female',
  femaleVoiceName: '',
  maleVoiceName: '',
  voiceRate: 1.0,
  playAnswerAudio: true,
  showFirstAppearanceHint: true,
  autoSubmitTyping: false,
  threeOptionMc: false,
  allowNewInListeningDrawing: true,
  hideKatakanaWordMeaning: false,
  retryEnabled: true,
  retryCount: 1,
  timerEnabled: false,
  timerSeconds: 10,
  stageLength: 10,
  selectionMode: 'manual',
  selectedGroupIds: ['h-a', 'h-ka', 'h-sa'],
  selectedCustomGroupIds: [],
  enabledStages: [1, 2, 3, 4, 5, 6, 7, 8, 9],
  showRomajiInLpk: true,
};

export function createEmptyProgress(): UserProgress {
  const today = getDateKey();
  return {
    kanaStats: {},
    dailyActivity: {
      [today]: { opened: true, correct: 0, targetMet: false, stagesCompleted: 0 },
    },
    progressHistory: [{ date: today, masteredCount: 0 }],
    customGroups: [],
    unlockedBadges: {},
    totalStagesCompleted: 0,
    completedStageIds: [],
    totalCorrectAllTime: 0,
    bestCombo: 0,
    perfectStages: 0,
    lpk: {
      vocabStatus: {},
      grammarCompleted: [],
      sentenceSolved: [],
      kaiwaCompleted: [],
      nikkiEntries: [],
    },
    welcomeDismissed: false,
  };
}

export function getDateKey(date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getPastDateKeys(days: number): string[] {
  const keys: string[] = [];
  const today = new Date();
  for (let i = days - 1; i >= 0; i--) {
    const d = new Date(today);
    d.setDate(today.getDate() - i);
    keys.push(getDateKey(d));
  }
  return keys;
}

export function loadSettings(): AppSettings {
  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    if (!raw) return DEFAULT_SETTINGS;
    const parsed = JSON.parse(raw) as Partial<AppSettings>;
    const legacyAccentMap: Record<string, AppSettings['accent']> = {
      coral: 'crimson',
      indigo: 'emerald',
      matcha: 'emerald',
      sakura: 'crimson',
      violet: 'emerald',
    };
    const rawAccent = parsed.accent as string | undefined;
    const mappedAccent =
      rawAccent && legacyAccentMap[rawAccent]
        ? legacyAccentMap[rawAccent]
        : parsed.accent;
    return { ...DEFAULT_SETTINGS, ...parsed, accent: mappedAccent ?? DEFAULT_SETTINGS.accent };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export function saveSettings(settings: AppSettings): void {
  try {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
  } catch {
    // ignore storage quota errors
  }
}

export function loadProgress(): UserProgress {
  try {
    const raw = localStorage.getItem(PROGRESS_KEY);
    const today = getDateKey();
    if (!raw) return createEmptyProgress();
    const parsed = JSON.parse(raw) as Partial<UserProgress>;
    const base = createEmptyProgress();
    const merged: UserProgress = {
      ...base,
      ...parsed,
      lpk: {
        ...base.lpk,
        ...(parsed.lpk ?? {}),
      },
      dailyActivity: {
        ...(parsed.dailyActivity ?? {}),
      },
    };
    if (!merged.dailyActivity[today]) {
      merged.dailyActivity[today] = {
        opened: true,
        correct: 0,
        targetMet: false,
        stagesCompleted: 0,
      };
    } else {
      merged.dailyActivity[today] = {
        ...merged.dailyActivity[today],
        opened: true,
      };
    }
    return merged;
  } catch {
    return createEmptyProgress();
  }
}

export function saveProgress(progress: UserProgress): void {
  try {
    localStorage.setItem(PROGRESS_KEY, JSON.stringify(progress));
  } catch {
    // ignore storage quota errors
  }
}

const FOURTEEN_DAYS_MS = 14 * 24 * 60 * 60 * 1000;

/**
 * Exact kana.pro mastery formula:
 * - Mastered when >= 9 of the last 10 answers are correct AND latest answer is correct.
 * - Fading when previously mastered, and either > 14 days without answering or >= 2 mistakes in recent 4.
 * - Learning when seen at least once.
 * - Unseen when never answered.
 */
export function getMasteryStatus(stat?: KanaStat, now = Date.now()): MasteryStatus {
  if (!stat || stat.history.length === 0) return 'unseen';

  const correctCount = stat.history.filter(Boolean).length;
  const latestCorrect = stat.history[0] === true;

  if (stat.history.length >= 9 && correctCount >= 9 && latestCorrect) {
    if (now - stat.lastAnsweredAt > FOURTEEN_DAYS_MS) {
      return 'fading';
    }
    return 'mastered';
  }

  if (stat.masteredAt) {
    const recentMistakes = stat.history.slice(0, 4).filter((x) => !x).length;
    if (recentMistakes >= 2 || now - stat.lastAnsweredAt > FOURTEEN_DAYS_MS) {
      return 'fading';
    }
    if (correctCount >= 8 && latestCorrect) return 'mastered';
    return 'fading';
  }

  return 'learning';
}

export function getKanaProgressPercent(stat?: KanaStat): number {
  if (!stat || stat.history.length === 0) return 0;
  const correctCount = stat.history.filter(Boolean).length;
  return Math.min(100, Math.round((correctCount / 9) * 100));
}

export function countMastered(kanaStats: Record<string, KanaStat>, charIds?: string[]): number {
  const list = charIds ?? ALL_KANA_ITEMS.map((i) => i.id);
  let count = 0;
  for (const id of list) {
    if (getMasteryStatus(kanaStats[id]) === 'mastered') count++;
  }
  return count;
}

export function computeStreaks(
  dailyActivity: Record<string, { opened: boolean; targetMet: boolean }>,
  field: 'opened' | 'targetMet'
): { total: number; current: number; best: number } {
  const keys = Object.keys(dailyActivity).sort();
  let total = 0;
  let best = 0;
  let run = 0;
  let prevDate: Date | null = null;

  for (const key of keys) {
    if (!dailyActivity[key]?.[field]) continue;
    total++;
    const cur = new Date(`${key}T00:00:00`);
    if (prevDate) {
      const diffDays = Math.round((cur.getTime() - prevDate.getTime()) / (24 * 60 * 60 * 1000));
      run = diffDays === 1 ? run + 1 : 1;
    } else {
      run = 1;
    }
    if (run > best) best = run;
    prevDate = cur;
  }

  // Current streak ending today or yesterday
  let current = 0;
  const today = new Date();
  const todayKey = getDateKey(today);
  const startOffset = dailyActivity[todayKey]?.[field] ? 0 : 1;

  for (let i = startOffset; i < 400; i++) {
    const d = new Date(today);
    d.setDate(today.getDate() - i);
    const k = getDateKey(d);
    if (dailyActivity[k]?.[field]) {
      current++;
    } else {
      break;
    }
  }

  return { total, current, best };
}

/**
 * Adaptive selection for "Otomatis" mode:
 * Prioritizes fading -> learning -> next unlearned basic Hiragana -> Dakuten -> Yōon -> Katakana.
 */
export function selectAutoCharacters(kanaStats: Record<string, KanaStat>, limit = 15): string[] {
  const fading: string[] = [];
  const learning: string[] = [];
  const unseenOrdered: string[] = [];

  for (const item of ALL_KANA_ITEMS) {
    const st = getMasteryStatus(kanaStats[item.id]);
    if (st === 'fading') fading.push(item.id);
    else if (st === 'learning') learning.push(item.id);
    else if (st === 'unseen') unseenOrdered.push(item.id);
  }

  const picked = new Set<string>();
  for (const ch of [...fading, ...learning]) {
    if (picked.size >= limit) break;
    picked.add(ch);
  }
  // Always ensure at least 5 characters (introduce next unseen row)
  for (const ch of unseenOrdered) {
    if (picked.size >= Math.max(10, limit)) break;
    picked.add(ch);
  }

  if (picked.size < 5) {
    for (const item of ALL_KANA_ITEMS.slice(0, 10)) {
      picked.add(item.id);
    }
  }

  return Array.from(picked);
}

export function resolveSelectedCharacters(
  settings: AppSettings,
  progress: UserProgress
): string[] {
  if (settings.selectionMode === 'auto') {
    return selectAutoCharacters(progress.kanaStats, 15);
  }

  const set = new Set<string>();
  for (const gid of settings.selectedGroupIds) {
    const group = KANA_GROUPS.find((g) => g.id === gid);
    if (group) {
      group.chars.forEach((c) => set.add(c));
    }
  }
  for (const cid of settings.selectedCustomGroupIds) {
    const cg = progress.customGroups.find((g) => g.id === cid);
    if (cg) {
      cg.chars.forEach((c) => set.add(c));
    }
  }

  return Array.from(set);
}

export function evaluateNewlyUnlockedBadges(progress: UserProgress): string[] {
  const already = progress.unlockedBadges;
  const newlyUnlocked: string[] = [];
  const check = (id: string, condition: boolean) => {
    if (!already[id] && condition) newlyUnlocked.push(id);
  };

  const openStreak = computeStreaks(progress.dailyActivity, 'opened');
  const targetStreak = computeStreaks(progress.dailyActivity, 'targetMet');

  check('open-3', openStreak.best >= 3);
  check('open-7', openStreak.best >= 7);
  check('open-30', openStreak.best >= 30);

  check('target-1', targetStreak.total >= 1);
  check('target-7', targetStreak.best >= 7);
  check('target-30', targetStreak.best >= 30);

  const isAllMastered = (chars: string[]) =>
    chars.every((ch) => getMasteryStatus(progress.kanaStats[ch]) === 'mastered');

  check('kana-first-row', isAllMastered(['あ', 'い', 'う', 'え', 'お']));
  check(
    'kana-hiragana-basic',
    isAllMastered(HIRAGANA_ITEMS.filter((i) => i.category === 'basic').map((i) => i.id))
  );
  check(
    'kana-dakuten',
    isAllMastered(HIRAGANA_ITEMS.filter((i) => i.category === 'dakuten').map((i) => i.id))
  );
  check(
    'kana-yoon',
    isAllMastered(HIRAGANA_ITEMS.filter((i) => i.category === 'yoon').map((i) => i.id))
  );
  check('kana-katakana-start', isAllMastered(['ア', 'イ', 'ウ', 'エ', 'オ']));
  check(
    'kana-katakana-basic',
    isAllMastered(KATAKANA_ITEMS.filter((i) => i.category === 'basic').map((i) => i.id))
  );
  check('kana-similar', isAllMastered(['シ', 'ツ', 'ソ', 'ン', 'ノ']));
  check('kana-all', countMastered(progress.kanaStats) >= ALL_KANA_ITEMS.length);

  const doneStages = new Set<QuizStageId>(progress.completedStageIds);
  check('stage-explorer', progress.totalCorrectAllTime >= 5);
  check('stage-word', doneStages.has(5));
  check('stage-typist', doneStages.has(6));
  check('stage-ears', doneStages.has(7));
  check('stage-stroke', doneStages.has(8));
  check('stage-draw', doneStages.has(9));
  check('stage-perfect', progress.perfectStages >= 1);

  check('practice-first', progress.totalStagesCompleted >= 1);
  check('practice-all-stages', doneStages.size >= 9);
  check('practice-100-stages', progress.totalStagesCompleted >= 100);
  check('practice-1000-correct', progress.totalCorrectAllTime >= 1000);

  const masteredVocab = Object.values(progress.lpk.vocabStatus).filter((v) => v === 'mastered').length;
  check('lpk-vocab-50', masteredVocab >= 50);
  check('lpk-grammar-5', progress.lpk.grammarCompleted.length >= 5);
  check('lpk-sentence-10', progress.lpk.sentenceSolved.length >= 10);
  check('lpk-nikki-1', progress.lpk.nikkiEntries.length >= 1);

  return newlyUnlocked;
}
