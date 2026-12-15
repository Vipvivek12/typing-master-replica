import type { FingerId, KeyStat } from '../types/typing';

export interface TypingMetricsInput {
  totalTyped: number;
  correctChars: number;
  errorCount: number;
  elapsedMs: number;
}

export interface TypingMetrics {
  grossWpm: number;
  netWpm: number;
  kpm: number;
  accuracy: number;
  elapsedSec: number;
}

export function calculateMetrics({
  totalTyped,
  correctChars,
  errorCount,
  elapsedMs,
}: TypingMetricsInput): TypingMetrics {
  const safeMs = Math.max(elapsedMs, 500);
  const minutes = safeMs / 60000;
  const elapsedSec = Math.round(elapsedMs / 1000);

  if (totalTyped === 0) {
    return { grossWpm: 0, netWpm: 0, kpm: 0, accuracy: 100, elapsedSec };
  }

  const grossWpm = Math.round(totalTyped / 5 / minutes);
  const netWpm = Math.max(0, Math.round(correctChars / 5 / minutes));
  const kpm = Math.round(totalTyped / minutes);
  const accuracy = Math.max(
    0,
    Math.min(100, Math.round(((totalTyped - errorCount) / totalTyped) * 100))
  );

  return { grossWpm, netWpm, kpm, accuracy, elapsedSec };
}

export function calculateStars(
  wpm: number,
  accuracy: number,
  targetWpm: number,
  targetAccuracy: number
): 1 | 2 | 3 {
  if (wpm >= targetWpm + 8 && accuracy >= Math.max(targetAccuracy, 96)) {
    return 3;
  }
  if (wpm >= targetWpm && accuracy >= targetAccuracy) {
    return 2;
  }
  return 1;
}

export function getProblemKeys(
  keyStats: Record<string, KeyStat>,
  limit = 8
): Array<{ key: string; errorRate: number; avgMs: number; hits: number; errors: number }> {
  return Object.entries(keyStats)
    .filter(([key, stat]) => key !== ' ' && stat.hits + stat.errors >= 4)
    .map(([key, stat]) => {
      const total = stat.hits + stat.errors;
      return {
        key,
        errorRate: Math.round((stat.errors / total) * 100),
        avgMs: stat.hits > 0 ? Math.round(stat.totalTimeMs / stat.hits) : 0,
        hits: stat.hits,
        errors: stat.errors,
      };
    })
    .sort((a, b) => b.errorRate - a.errorRate || b.avgMs - a.avgMs)
    .slice(0, limit);
}

// Note: above filter had stat.key !== ' ' which doesn't exist on KeyStat, let's fix cleanly!
export const FINGER_LABELS: Record<FingerId, string> = {
  'left-pinky': 'Left Pinky',
  'left-ring': 'Left Ring',
  'left-middle': 'Left Middle',
  'left-index': 'Left Index',
  thumb: 'Thumb (Space)',
  'right-index': 'Right Index',
  'right-middle': 'Right Middle',
  'right-ring': 'Right Ring',
  'right-pinky': 'Right Pinky',
};

export const FINGER_COLORS: Record<
  FingerId,
  { bg: string; border: string; text: string; activeBg: string; dot: string }
> = {
  'left-pinky': {
    bg: 'bg-rose-50',
    border: 'border-rose-200',
    text: 'text-rose-700',
    activeBg: 'bg-rose-500 text-white border-rose-600',
    dot: 'bg-rose-500',
  },
  'left-ring': {
    bg: 'bg-amber-50',
    border: 'border-amber-200',
    text: 'text-amber-700',
    activeBg: 'bg-amber-500 text-white border-amber-600',
    dot: 'bg-amber-500',
  },
  'left-middle': {
    bg: 'bg-emerald-50',
    border: 'border-emerald-200',
    text: 'text-emerald-700',
    activeBg: 'bg-emerald-500 text-white border-emerald-600',
    dot: 'bg-emerald-500',
  },
  'left-index': {
    bg: 'bg-sky-50',
    border: 'border-sky-200',
    text: 'text-sky-700',
    activeBg: 'bg-sky-500 text-white border-sky-600',
    dot: 'bg-sky-500',
  },
  thumb: {
    bg: 'bg-slate-100',
    border: 'border-slate-300',
    text: 'text-slate-700',
    activeBg: 'bg-slate-700 text-white border-slate-800',
    dot: 'bg-slate-600',
  },
  'right-index': {
    bg: 'bg-indigo-50',
    border: 'border-indigo-200',
    text: 'text-indigo-700',
    activeBg: 'bg-indigo-500 text-white border-indigo-600',
    dot: 'bg-indigo-500',
  },
  'right-middle': {
    bg: 'bg-teal-50',
    border: 'border-teal-200',
    text: 'text-teal-700',
    activeBg: 'bg-teal-500 text-white border-teal-600',
    dot: 'bg-teal-500',
  },
  'right-ring': {
    bg: 'bg-orange-50',
    border: 'border-orange-200',
    text: 'text-orange-700',
    activeBg: 'bg-orange-500 text-white border-orange-600',
    dot: 'bg-orange-500',
  },
  'right-pinky': {
    bg: 'bg-fuchsia-50',
    border: 'border-fuchsia-200',
    text: 'text-fuchsia-700',
    activeBg: 'bg-fuchsia-500 text-white border-fuchsia-600',
    dot: 'bg-fuchsia-500',
  },
};

export function formatDuration(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}
