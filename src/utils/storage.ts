import { ALL_KANA_ITEMS, HIRAGANA_ITEMS, KANA_GROUPS, KATAKANA_ITEMS } from '../data/kanaData';
import {
  AppSettings,
  KanaStat,
  MasteryStatus,
  QuizStageId,
  SrsRecord,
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
  firstAppearancePromptAnswered: false,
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
  showRomajiInCurriculum: true,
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
    curriculum: {
      vocabStatus: {},
      vocabSrs: {},
      grammarCompleted: [],
      sentenceSolved: [],
      kaiwaCompleted: [],
      kanjiMastered: [],
      kanjiSrs: {},
      conjugationSolved: [],
      mockTestBestPct: 0,
      mockTestAttempts: 0,
      nikkiEntries: [],
    },
    welcomeDismissed: false,
    onboardingSeen: false,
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

/**
 * Returns the 7 date keys of the current calendar week strictly Monday -> Sunday
 * (Sen, Sel, Rab, Kam, Jum, Sab, Min).
 */
export function getCurrentWeekDateKeys(): { key: string; label: string; isToday: boolean; isFuture: boolean }[] {
  const labels = ['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'];
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const todayKey = getDateKey(today);
  const dow = today.getDay(); // 0=Sun, 1=Mon, ...
  const diffToMonday = dow === 0 ? -6 : 1 - dow;
  const monday = new Date(today);
  monday.setDate(today.getDate() + diffToMonday);

  return labels.map((label, i) => {
    const d = new Date(monday);
    d.setDate(monday.getDate() + i);
    const key = getDateKey(d);
    return {
      key,
      label,
      isToday: key === todayKey,
      isFuture: d.getTime() > today.getTime(),
    };
  });
}

export function migrateSettingsObject(rawObj: Record<string, unknown>): AppSettings {
  const parsed = rawObj as Partial<AppSettings> & { showRomajiInLpk?: boolean };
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
  const showRomajiInCurriculum =
    typeof parsed.showRomajiInCurriculum === 'boolean'
      ? parsed.showRomajiInCurriculum
      : typeof parsed.showRomajiInLpk === 'boolean'
      ? parsed.showRomajiInLpk
      : DEFAULT_SETTINGS.showRomajiInCurriculum;
  const { showRomajiInLpk: _legacyRomaji, ...rest } = parsed;
  void _legacyRomaji;
  return {
    ...DEFAULT_SETTINGS,
    ...rest,
    accent: mappedAccent ?? DEFAULT_SETTINGS.accent,
    showRomajiInCurriculum,
  };
}

export function loadSettings(): AppSettings {
  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    if (!raw) return DEFAULT_SETTINGS;
    return migrateSettingsObject(JSON.parse(raw) as Record<string, unknown>);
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

export function migrateProgressObject(rawObj: Record<string, unknown>): UserProgress {
  const parsed = rawObj as Partial<UserProgress> & { lpk?: Partial<UserProgress['curriculum']> };
  const base = createEmptyProgress();
  const rawCurriculum = parsed.curriculum ?? parsed.lpk ?? {};
  const { lpk: _legacyLpk, ...rest } = parsed;
  void _legacyLpk;
  return {
    ...base,
    ...rest,
    curriculum: {
      ...base.curriculum,
      ...rawCurriculum,
      vocabSrs: rawCurriculum.vocabSrs ?? {},
      kanjiSrs: rawCurriculum.kanjiSrs ?? {},
      conjugationSolved: rawCurriculum.conjugationSolved ?? [],
      mockTestBestPct: rawCurriculum.mockTestBestPct ?? 0,
      mockTestAttempts: rawCurriculum.mockTestAttempts ?? 0,
    },
    dailyActivity: {
      ...(parsed.dailyActivity ?? {}),
    },
  };
}

export function loadProgress(): UserProgress {
  try {
    const raw = localStorage.getItem(PROGRESS_KEY);
    const today = getDateKey();
    if (!raw) return createEmptyProgress();
    const merged = migrateProgressObject(JSON.parse(raw) as Record<string, unknown>);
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
    // Tolerate 1 slip/typo on an already-mastered kana; only fade when >= 2 recent mistakes or < 8/10
    if (correctCount >= 8) return 'mastered';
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

function getIsoWeekKey(d: Date): string {
  const tmp = new Date(d.getFullYear(), d.getMonth(), d.getDate());
  const day = tmp.getDay() || 7; // Mon=1 .. Sun=7
  tmp.setDate(tmp.getDate() + 4 - day);
  const yearStart = new Date(tmp.getFullYear(), 0, 1);
  const weekNo = Math.ceil(((tmp.getTime() - yearStart.getTime()) / 86400000 + 1) / 7);
  return `${tmp.getFullYear()}-W${String(weekNo).padStart(2, '0')}`;
}

/**
 * Computes streak with automatic "Pelindung Streak" (1x free grace day per calendar week)
 * so missing 1 busy day in a week does not immediately wipe a streak to 0.
 */
export function computeStreaksWithFreeze(
  dailyActivity: Record<string, { opened: boolean; targetMet: boolean }>,
  field: 'opened' | 'targetMet',
  todayDate = new Date()
): { total: number; current: number; best: number; freezesUsedThisWeek: number; protectedDates: string[] } {
  const base = computeStreaks(dailyActivity, field);
  const today = new Date(todayDate.getFullYear(), todayDate.getMonth(), todayDate.getDate());
  const todayKey = getDateKey(today);
  const thisWeekKey = getIsoWeekKey(today);
  const startOffset = dailyActivity[todayKey]?.[field] ? 0 : 1;

  let current = 0;
  const usedWeekFreezes = new Set<string>();
  const protectedDates: string[] = [];

  for (let i = startOffset; i < 400; i++) {
    const d = new Date(today);
    d.setDate(today.getDate() - i);
    const k = getDateKey(d);
    if (dailyActivity[k]?.[field]) {
      current++;
    } else {
      const wk = getIsoWeekKey(d);
      const prev = new Date(d);
      prev.setDate(d.getDate() - 1);
      const prevActive = Boolean(dailyActivity[getDateKey(prev)]?.[field]);
      if (prevActive && !usedWeekFreezes.has(wk)) {
        usedWeekFreezes.add(wk);
        protectedDates.push(k);
        continue;
      }
      break;
    }
  }

  return {
    total: base.total,
    current,
    best: Math.max(base.best, current),
    freezesUsedThisWeek: usedWeekFreezes.has(thisWeekKey) ? 1 : 0,
    protectedDates,
  };
}

/** Updates a single Vocab/Kanji SRS record using the shared interval ladder. */
export function applySrsReview(prev: SrsRecord | undefined, isCorrect: boolean, now = Date.now()): SrsRecord {
  const prevLevel = prev?.level ?? 0;
  const nextLevel = isCorrect ? Math.min(SRS_INTERVALS_MS.length - 1, prevLevel + 1) : 0;
  const interval = SRS_INTERVALS_MS[nextLevel];
  return {
    level: nextLevel,
    nextReviewAt: now + interval,
    lastReviewedAt: now,
    correct: (prev?.correct ?? 0) + (isCorrect ? 1 : 0),
    wrong: (prev?.wrong ?? 0) + (isCorrect ? 0 : 1),
  };
}

/** Returns IDs from a Vocab/Kanji SRS map whose nextReviewAt is due at or before `now`. */
export function getDueSrsIds(srsMap: Record<string, SrsRecord> | undefined, now = Date.now()): string[] {
  if (!srsMap) return [];
  return Object.entries(srsMap)
    .filter(([, rec]) => rec.nextReviewAt <= now)
    .sort((a, b) => a[1].nextReviewAt - b[1].nextReviewAt)
    .map(([id]) => id);
}

// SRS review intervals in ms: Lv1=10m, Lv2=4h, Lv3=1d, Lv4=3d, Lv5=7d, Lv6=14d
export const SRS_INTERVALS_MS = [
  10 * 60 * 1000,
  4 * 60 * 60 * 1000,
  24 * 60 * 60 * 1000,
  3 * 24 * 60 * 60 * 1000,
  7 * 24 * 60 * 60 * 1000,
  14 * 24 * 60 * 60 * 1000,
];

export interface AutoStudySummary {
  chars: string[];
  activeGroupLabel: string;
  dueReviewCount: number;
  newCount: number;
  phaseTitle: string;
}

/**
 * Progressive Row-by-Row SRS Adaptive Selector:
 * - Starts beginners with ONLY 1 row (5 letters: あ い う え お) so it's never overwhelming!
 * - Unlocks the next row automatically once the current active row averages >= 55% mastery/learning.
 * - Automatically mixes due SRS reviews + fading/weak letters from earlier rows.
 */
export function getAutoStudySummary(kanaStats: Record<string, KanaStat>, now = Date.now()): AutoStudySummary {
  const orderedGroups = KANA_GROUPS.filter((g) => g.section !== 'similar');

  const dueReviews: string[] = [];
  const fadingChars: string[] = [];
  let activeGroup = orderedGroups[0];
  const activeChars: string[] = [];

  // Find first row not yet comfortably learned (avg progress < 55%)
  for (const g of orderedGroups) {
    const avgPct =
      g.chars.reduce((acc, ch) => acc + getKanaProgressPercent(kanaStats[ch]), 0) / g.chars.length;
    if (avgPct < 55) {
      activeGroup = g;
      break;
    }
    // Earlier already-learned rows: collect fading or SRS-due characters for review
    for (const ch of g.chars) {
      const st = kanaStats[ch];
      const status = getMasteryStatus(st, now);
      if (status === 'fading') {
        fadingChars.push(ch);
      } else if (st?.nextReviewAt && st.nextReviewAt <= now) {
        dueReviews.push(ch);
      }
    }
  }

  const picked = new Set<string>();

  // 1. Add active focus row first (5 chars)
  for (const ch of activeGroup.chars) {
    picked.add(ch);
    activeChars.push(ch);
  }

  // 2. Mix up to 5 due reviews / fading characters from earlier rows (true SRS!)
  let reviewAdded = 0;
  for (const ch of [...fadingChars, ...dueReviews]) {
    if (reviewAdded >= 5) break;
    if (!picked.has(ch)) {
      picked.add(ch);
      reviewAdded++;
    }
  }

  const newCount = activeGroup.chars.filter((ch) => !kanaStats[ch]?.history.length).length;
  const phaseTitle =
    activeGroup.script === 'hiragana'
      ? activeGroup.section === 'basic'
        ? 'Tahap 1 · Hiragana Dasar'
        : 'Tahap 2 · Hiragana Lanjutan (Dakuten & Yōon)'
      : activeGroup.section === 'basic'
      ? 'Tahap 3 · Katakana Dasar'
      : 'Tahap 4 · Katakana Lanjutan & Serapan';

  return {
    chars: Array.from(picked),
    activeGroupLabel: `${activeGroup.label} (${activeGroup.romajiPreview})`,
    dueReviewCount: reviewAdded,
    newCount,
    phaseTitle,
  };
}

export function selectAutoCharacters(kanaStats: Record<string, KanaStat>): string[] {
  return getAutoStudySummary(kanaStats).chars;
}

export function resolveSelectedCharacters(
  settings: AppSettings,
  progress: UserProgress
): string[] {
  if (settings.selectionMode === 'auto') {
    return selectAutoCharacters(progress.kanaStats);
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

  const masteredVocab = Object.values(progress.curriculum.vocabStatus).filter((v) => v === 'mastered').length;
  const masteredKanji = (progress.curriculum.kanjiMastered ?? []).length;
  check('lpk-vocab-50', masteredVocab >= 50);
  check('lpk-grammar-5', progress.curriculum.grammarCompleted.length >= 5);
  check('lpk-sentence-10', progress.curriculum.sentenceSolved.length >= 10);
  check('lpk-nikki-1', progress.curriculum.nikkiEntries.length >= 1);
  check('lpk-kanji-10', masteredKanji >= 10);
  check('lpk-kanji-50', masteredKanji >= 50);

  return newlyUnlocked;
}

export interface BadgeProgressInfo {
  current: number;
  target: number;
  remaining: number;
  unit: string;
  pct: number;
}

const HIRA_BASIC_IDS = HIRAGANA_ITEMS.filter((i) => i.category === 'basic').map((i) => i.id);
const HIRA_DAKUTEN_IDS = HIRAGANA_ITEMS.filter((i) => i.category === 'dakuten').map((i) => i.id);
const HIRA_YOON_IDS = HIRAGANA_ITEMS.filter((i) => i.category === 'yoon').map((i) => i.id);
const KATA_BASIC_IDS = KATAKANA_ITEMS.filter((i) => i.category === 'basic').map((i) => i.id);

export function getBadgeProgress(badgeId: string, progress: UserProgress): BadgeProgressInfo {
  const openStreak = computeStreaks(progress.dailyActivity, 'opened');
  const targetStreak = computeStreaks(progress.dailyActivity, 'targetMet');
  const doneStages = new Set<QuizStageId>(progress.completedStageIds);
  const masteredVocab = Object.values(progress.curriculum.vocabStatus).filter((v) => v === 'mastered').length;
  const masteredKanji = (progress.curriculum.kanjiMastered ?? []).length;

  const make = (rawCurrent: number, target: number, unit: string): BadgeProgressInfo => {
    const current = Math.max(0, Math.min(target, rawCurrent));
    const remaining = Math.max(0, target - current);
    const pct = target > 0 ? Math.round((current / target) * 100) : 0;
    return { current, target, remaining, unit, pct };
  };

  switch (badgeId) {
    case 'open-3':
      return make(openStreak.best, 3, 'hari lagi');
    case 'open-7':
      return make(openStreak.best, 7, 'hari lagi');
    case 'open-30':
      return make(openStreak.best, 30, 'hari lagi');
    case 'target-1':
      return make(targetStreak.total, 1, 'target harian lagi');
    case 'target-7':
      return make(targetStreak.best, 7, 'hari target lagi');
    case 'target-30':
      return make(targetStreak.best, 30, 'hari target lagi');
    case 'kana-first-row':
      return make(countMastered(progress.kanaStats, ['あ', 'い', 'う', 'え', 'お']), 5, 'huruf lagi');
    case 'kana-hiragana-basic':
      return make(countMastered(progress.kanaStats, HIRA_BASIC_IDS), HIRA_BASIC_IDS.length, 'huruf lagi');
    case 'kana-dakuten':
      return make(countMastered(progress.kanaStats, HIRA_DAKUTEN_IDS), HIRA_DAKUTEN_IDS.length, 'huruf lagi');
    case 'kana-yoon':
      return make(countMastered(progress.kanaStats, HIRA_YOON_IDS), HIRA_YOON_IDS.length, 'huruf lagi');
    case 'kana-katakana-start':
      return make(countMastered(progress.kanaStats, ['ア', 'イ', 'ウ', 'エ', 'オ']), 5, 'huruf lagi');
    case 'kana-katakana-basic':
      return make(countMastered(progress.kanaStats, KATA_BASIC_IDS), KATA_BASIC_IDS.length, 'huruf lagi');
    case 'kana-similar':
      return make(countMastered(progress.kanaStats, ['シ', 'ツ', 'ソ', 'ン', 'ノ']), 5, 'huruf lagi');
    case 'kana-all':
      return make(countMastered(progress.kanaStats), ALL_KANA_ITEMS.length, 'karakter lagi');
    case 'stage-explorer':
      return make(progress.totalCorrectAllTime, 5, 'jawaban benar lagi');
    case 'stage-word':
      return make(doneStages.has(5) ? 1 : 0, 1, 'kali Tahap 5 lagi');
    case 'stage-typist':
      return make(doneStages.has(6) ? 1 : 0, 1, 'kali Tahap 6 lagi');
    case 'stage-ears':
      return make(doneStages.has(7) ? 1 : 0, 1, 'kali Tahap 7 lagi');
    case 'stage-stroke':
      return make(doneStages.has(8) ? 1 : 0, 1, 'kali Tahap 8 lagi');
    case 'stage-draw':
      return make(doneStages.has(9) ? 1 : 0, 1, 'kali Tahap 9 lagi');
    case 'stage-perfect':
      return make(progress.perfectStages, 1, 'tahap tanpa salah lagi');
    case 'practice-first':
      return make(progress.totalStagesCompleted, 1, 'tahap lagi');
    case 'practice-all-stages':
      return make(doneStages.size, 9, 'tahap berbeda lagi');
    case 'practice-100-stages':
      return make(progress.totalStagesCompleted, 100, 'tahap lagi');
    case 'practice-1000-correct':
      return make(progress.totalCorrectAllTime, 1000, 'jawaban benar lagi');
    case 'lpk-vocab-50':
      return make(masteredVocab, 50, 'kosakata lagi');
    case 'lpk-grammar-5':
      return make(progress.curriculum.grammarCompleted.length, 5, 'bab lagi');
    case 'lpk-sentence-10':
      return make(progress.curriculum.sentenceSolved.length, 10, 'kalimat lagi');
    case 'lpk-nikki-1':
      return make(progress.curriculum.nikkiEntries.length, 1, 'catatan Nikki lagi');
    case 'lpk-kanji-10':
      return make(masteredKanji, 10, 'Kanji lagi');
    case 'lpk-kanji-50':
      return make(masteredKanji, 50, 'Kanji lagi');
    default:
      return make(0, 1, 'langkah lagi');
  }
}
