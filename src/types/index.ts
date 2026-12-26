export type KanaScript = 'hiragana' | 'katakana';
export type KanaCategory = 'basic' | 'dakuten' | 'yoon' | 'extended';

export interface KanaItem {
  id: string;
  kana: string;
  romaji: string;
  acceptedRomaji: string[];
  script: KanaScript;
  category: KanaCategory;
  groupId: string;
  /** Optional unambiguous string fed to Japanese TTS so particles like は/へ/を pronounce clearly */
  ttsText?: string;
}

export interface KanaGroupDef {
  id: string;
  script: KanaScript;
  section: 'basic' | 'advanced' | 'similar';
  label: string;
  romajiPreview: string;
  chars: string[];
}

export type QuizStageId = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9;

export interface QuizStageDef {
  id: QuizStageId;
  name: string;
  shortName: string;
  description: string;
  icon: string;
}

export type MasteryStatus = 'unseen' | 'learning' | 'mastered' | 'fading';

export interface KanaStat {
  /** Up to 10 most recent answers, index 0 = newest */
  history: boolean[];
  totalCorrect: number;
  totalWrong: number;
  lastAnsweredAt: number;
  masteredAt?: number;
  /** Spaced Repetition (SRS) level 0..5 */
  srsLevel?: number;
  /** Timestamp when next SRS review is due */
  nextReviewAt?: number;
}

export interface SrsRecord {
  level: number; // 0..5
  nextReviewAt: number;
  lastReviewedAt: number;
  correct: number;
  wrong: number;
}

export interface DailyActivity {
  opened: boolean;
  correct: number;
  targetMet: boolean;
  stagesCompleted: number;
}

export interface CustomGroup {
  id: string;
  name: string;
  chars: string[];
}

export type AccentColor = 'emerald' | 'sky' | 'crimson' | 'amber' | 'teal';
export type JapaneseFont = 'noto-sans' | 'noto-serif' | 'zen-maru';
export type ThemeMode = 'dark' | 'light';

export interface AppSettings {
  theme: ThemeMode;
  accent: AccentColor;
  font: JapaneseFont;
  dailyTarget: number;
  /** Master sound switch — controls automatic & quiz audio pronunciation */
  soundEnabled: boolean;
  /** Subtle WebAudio UI chimes for correct/wrong/badge */
  sfxEnabled: boolean;
  voiceGender: 'female' | 'male';
  femaleVoiceName: string;
  maleVoiceName: string;
  voiceRate: number;
  playAnswerAudio: boolean;
  showFirstAppearanceHint: boolean;
  firstAppearancePromptAnswered: boolean;
  autoSubmitTyping: boolean;
  threeOptionMc: boolean;
  allowNewInListeningDrawing: boolean;
  hideKatakanaWordMeaning: boolean;
  retryEnabled: boolean;
  retryCount: number;
  timerEnabled: boolean;
  timerSeconds: number;
  stageLength: number;
  selectionMode: 'auto' | 'manual';
  selectedGroupIds: string[];
  selectedCustomGroupIds: string[];
  enabledStages: QuizStageId[];
  showRomajiInCurriculum: boolean;
}

export interface ProgressSnapshot {
  date: string; // YYYY-MM-DD
  masteredCount: number;
}

export interface NikkiEntry {
  id: string;
  date: string;
  title: string;
  japanese: string;
  translation: string;
  promptId?: string;
}

export interface CurriculumProgress {
  vocabStatus: Record<string, 'new' | 'learning' | 'mastered'>;
  vocabSrs: Record<string, SrsRecord>;
  grammarCompleted: string[];
  sentenceSolved: string[];
  kaiwaCompleted: string[];
  kanjiMastered: string[];
  kanjiSrs: Record<string, SrsRecord>;
  conjugationSolved: string[];
  mockTestBestPct: number;
  mockTestAttempts: number;
  nikkiEntries: NikkiEntry[];
}

export interface BadgeDef {
  id: string;
  category: 'open_streak' | 'target_streak' | 'kana' | 'stage' | 'practice' | 'curriculum';
  name: string;
  description: string;
  icon: string;
}

export interface UserProgress {
  kanaStats: Record<string, KanaStat>;
  dailyActivity: Record<string, DailyActivity>;
  progressHistory: ProgressSnapshot[];
  customGroups: CustomGroup[];
  unlockedBadges: Record<string, number>; // badgeId -> timestamp
  totalStagesCompleted: number;
  completedStageIds: QuizStageId[];
  totalCorrectAllTime: number;
  bestCombo: number;
  perfectStages: number;
  curriculum: CurriculumProgress;
  welcomeDismissed: boolean;
  onboardingSeen: boolean;
}

export type AppRoute =
  | 'home'
  | 'quiz'
  | 'kana-table'
  | 'statistics'
  | 'settings'
  | 'roadmap'
  | 'vocab'
  | 'grammar'
  | 'kanji'
  | 'conjugation'
  | 'mock-test'
  | 'practice'
  | 'translate';

export interface ActiveQuizConfig {
  chars: string[];
  stages: QuizStageId[];
  startStage: QuizStageId;
  label?: string;
  focusMistakes?: boolean;
}
