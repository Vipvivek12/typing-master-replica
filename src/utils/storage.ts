import type {
  AppState,
  KeyStat,
  SessionRecord,
  StudyProgress,
  UserSettings,
} from '../types/typing';
import { normalizeSoundTheme } from './sound';

const STORAGE_KEY = 'typing_master_replica_state_v1';

export const DEFAULT_STUDY_PROGRESS: StudyProgress = {
  lastLessonId: null,
  lastDrillIndex: 0,
  inProgressDrill: null,
  lessonCompletions: {},
};

export const DEFAULT_SETTINGS: UserSettings = {
  userName: 'Guest',
  goalWpm: 45,
  goalAccuracy: 94,
  speedUnit: 'wpm',
  soundTheme: 'creamy-thock',
  showKeyboard: true,
  showFingerHints: true,
  highlightErrors: true,
};

export const INITIAL_STATE: AppState = {
  settings: DEFAULT_SETTINGS,
  completions: {},
  studyProgress: DEFAULT_STUDY_PROGRESS,
  keyStats: {},
  sessions: [],
  gameHighScores: {
    bubbles: { easy: 0, medium: 0, hard: 0 },
    wordRush: { easy: 0, medium: 0, hard: 0 },
  },
};

function normalizeGameScores(
  raw: unknown
): { easy: number; medium: number; hard: number } {
  if (typeof raw === 'number') {
    return { easy: raw, medium: 0, hard: 0 };
  }
  if (raw && typeof raw === 'object') {
    const obj = raw as Record<string, unknown>;
    return {
      easy: typeof obj.easy === 'number' ? obj.easy : 0,
      medium: typeof obj.medium === 'number' ? obj.medium : 0,
      hard: typeof obj.hard === 'number' ? obj.hard : 0,
    };
  }
  return { easy: 0, medium: 0, hard: 0 };
}

export function loadAppState(): AppState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return INITIAL_STATE;
    const parsed = JSON.parse(raw) as Partial<AppState>;
    const savedName = parsed.settings?.userName?.trim();
    return {
      settings: {
        ...DEFAULT_SETTINGS,
        ...(parsed.settings ?? {}),
        userName: savedName ? savedName : 'Guest',
        soundTheme: normalizeSoundTheme(parsed.settings?.soundTheme),
      },
      completions: parsed.completions ?? {},
      studyProgress: {
        lastLessonId: parsed.studyProgress?.lastLessonId ?? null,
        lastDrillIndex: parsed.studyProgress?.lastDrillIndex ?? 0,
        inProgressDrill: parsed.studyProgress?.inProgressDrill ?? null,
        lessonCompletions: parsed.studyProgress?.lessonCompletions ?? {},
      },
      keyStats: parsed.keyStats ?? {},
      sessions: Array.isArray(parsed.sessions) ? parsed.sessions : [],
      gameHighScores: {
        bubbles: normalizeGameScores(parsed.gameHighScores?.bubbles),
        wordRush: normalizeGameScores(parsed.gameHighScores?.wordRush),
      },
    };
  } catch {
    return INITIAL_STATE;
  }
}

export function saveAppState(state: AppState): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors
  }
}

export function mergeKeyStats(
  existing: Record<string, KeyStat>,
  delta: Record<string, KeyStat>
): Record<string, KeyStat> {
  const next = { ...existing };
  for (const [key, stat] of Object.entries(delta)) {
    const prev = next[key] ?? { hits: 0, errors: 0, totalTimeMs: 0 };
    next[key] = {
      hits: prev.hits + stat.hits,
      errors: prev.errors + stat.errors,
      totalTimeMs: prev.totalTimeMs + stat.totalTimeMs,
    };
  }
  return next;
}

export function createSessionId(): string {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

export function addSession(sessions: SessionRecord[], session: SessionRecord): SessionRecord[] {
  return [session, ...sessions].slice(0, 100);
}
