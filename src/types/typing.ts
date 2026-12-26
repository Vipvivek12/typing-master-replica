export type NavTab =
  | 'studying'
  | 'typing-test'
  | 'games'
  | 'custom-review'
  | 'statistics'
  | 'settings';

export type LegalRoute = 'privacy-policy' | 'terms-of-use' | 'contact';

export type AppRoute =
  | NavTab
  | 'ssc-chsl-typing-test'
  | '10-minute-typing-test'
  | 'verify'
  | LegalRoute;

export type TestPreset = 'default' | 'ssc-chsl' | '10-minute';

export type FingerId =
  | 'left-pinky'
  | 'left-ring'
  | 'left-middle'
  | 'left-index'
  | 'thumb'
  | 'right-index'
  | 'right-middle'
  | 'right-ring'
  | 'right-pinky';

export type SpeedUnit = 'wpm' | 'kpm';
export type SoundTheme =
  | 'cherry-mx-blue'
  | 'cherry-mx-brown'
  | 'cherry-mx-red'
  | 'creamy-thock'
  | 'bubble-pop'
  | 'vintage-typewriter'
  | 'laptop-scissor'
  | 'soft-membrane'
  | 'water-drop'
  | 'retro-8bit'
  | 'off';

export interface Exercise {
  id: string;
  title: string;
  type: 'drill' | 'words' | 'sentences';
  text: string;
  targetWpm: number;
  targetAccuracy: number;
  tip?: string;
}

export interface Lesson {
  id: string;
  number: number;
  title: string;
  subtitle: string;
  category: 'Home Row' | 'Top Row' | 'Bottom Row' | 'Shift & Punctuation' | 'Numbers & Symbols' | 'Speed Mastery';
  focusKeys: string[];
  exercises: Exercise[];
}

export interface TestPassage {
  id: string;
  title: string;
  category: 'General' | 'Technology' | 'Science' | 'Literature';
  difficulty: 'Standard' | 'Advanced';
  text: string;
}

export interface ClassicTestPassage {
  id: string;
  title: string;
  passSummary: string;
  passAccuracy: number;
  passNetWpm: number;
  defaultDurationMin: number;
  isCustom?: boolean;
  text: string;
}

export interface SavedCustomTest {
  id: string;
  title: string;
  text: string;
  targetWpm: number;
  minAccuracy: number;
  createdAt: number;
}

export interface CustomTestDraft {
  title: string;
  text: string;
  targetWpm: number;
  minAccuracy: number;
}

export interface KeyStat {
  hits: number;
  errors: number;
  totalTimeMs: number;
}

export interface WordBreakdownEntry {
  expected: string;
  typed: string;
  isCorrect: boolean;
}

export interface TestReportData {
  id: string;
  userName: string;
  testTitle: string;
  timestamp: number;
  timeUsedSec: number;
  totalDurationSec: number;
  grossWpm: number;
  netWpm: number;
  accuracy: number;
  passed: boolean;
  passAccuracy: number;
  passNetWpm: number;
  grossStrokes: number;
  wordErrorCount: number;
  wordBreakdown: WordBreakdownEntry[];
}

export interface SessionRecord {
  id: string;
  timestamp: number;
  mode: 'lesson' | 'test' | 'review' | 'custom' | 'game';
  title: string;
  wpm: number;
  netWpm: number;
  kpm: number;
  accuracy: number;
  durationSec: number;
  characters: number;
  errors: number;
  exerciseId?: string;
  lessonId?: string;
  reportData?: TestReportData;
}

export interface ExerciseCompletion {
  bestWpm: number;
  bestAccuracy: number;
  completedAt: number;
  attempts: number;
  stars: 1 | 2 | 3;
}

export interface LessonCompletion {
  completed: boolean;
  bestWpm: number;
  bestAccuracy: number;
  stars: 1 | 2 | 3;
  completedDrills: number;
  totalDrills: number;
  updatedAt: number;
}

export interface DrillProgressSnapshot {
  lessonId: string;
  drillIndex: number;
  exerciseId: string;
  cursor: number;
  totalTyped: number;
  errorCount: number;
  elapsedMs: number;
  wrongIndices: number[];
  updatedAt: number;
}

export interface StudyProgress {
  lastLessonId: string | null;
  lastDrillIndex: number;
  inProgressDrill: DrillProgressSnapshot | null;
  lessonCompletions: Record<string, LessonCompletion>;
}

export type GameDifficulty = 'easy' | 'medium' | 'hard';

export type GameScoresByDifficulty = Record<GameDifficulty, number>;

export interface GameHighScores {
  bubbles: GameScoresByDifficulty;
  wordRush: GameScoresByDifficulty;
}

export interface UserSettings {
  userName: string;
  goalWpm: number;
  goalAccuracy: number;
  speedUnit: SpeedUnit;
  soundTheme: SoundTheme;
  showKeyboard: boolean;
  showFingerHints: boolean;
  highlightErrors: boolean;
}

export interface AppState {
  settings: UserSettings;
  completions: Record<string, ExerciseCompletion>;
  studyProgress: StudyProgress;
  keyStats: Record<string, KeyStat>;
  sessions: SessionRecord[];
  gameHighScores: GameHighScores;
}
