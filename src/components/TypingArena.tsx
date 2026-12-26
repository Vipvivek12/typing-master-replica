import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Pause,
  Play,
  RotateCcw,
  Star,
  Target,
  Volume2,
  VolumeX,
} from 'lucide-react';
import type { KeyStat, SoundTheme, SpeedUnit, WordBreakdownEntry } from '../types/typing';
import {
  calculateMetrics,
  calculateStars,
  formatDuration,
} from '../utils/metrics';
import { getSoundProfileLabel, playKeySound, playSuccessChime } from '../utils/sound';
import { VirtualKeyboard } from './VirtualKeyboard';

export interface TypingResultPayload {
  wpm: number;
  netWpm: number;
  kpm: number;
  accuracy: number;
  durationSec: number;
  characters: number;
  errors: number;
  keyStatsDelta: Record<string, KeyStat>;
  stars: 1 | 2 | 3;
  grossStrokes?: number;
  wordBreakdown?: WordBreakdownEntry[];
}

export interface TypingArenaProgressSnapshot {
  cursor: number;
  totalTyped: number;
  errorCount: number;
  elapsedMs: number;
  wrongIndices: number[];
}

interface TypingArenaProps {
  title: string;
  subtitle?: string;
  text: string;
  tip?: string;
  targetWpm?: number;
  targetAccuracy?: number;
  timeLimitSec?: number; // When provided, acts as a timed test
  speedUnit: SpeedUnit;
  soundTheme: SoundTheme;
  showKeyboard: boolean;
  showFingerHints: boolean;
  highlightErrors: boolean;
  initialProgress?: TypingArenaProgressSnapshot | null;
  onProgressChange?: (snapshot: TypingArenaProgressSnapshot) => void;
  onRestart?: () => void;
  onToggleSound?: () => void;
  onBack?: () => void;
  onComplete: (result: TypingResultPayload) => void;
  onPracticeProblemKeys?: (problemKeys: string[]) => void;
  nextLabel?: string;
  onNext?: () => void;
}

export function TypingArena({
  title,
  subtitle,
  text,
  tip,
  targetWpm = 35,
  targetAccuracy = 94,
  timeLimitSec,
  speedUnit,
  soundTheme,
  showKeyboard,
  showFingerHints,
  highlightErrors,
  initialProgress,
  onProgressChange,
  onRestart,
  onToggleSound,
  onBack,
  onComplete,
  onPracticeProblemKeys,
  nextLabel,
  onNext,
}: TypingArenaProps) {
  const [cursor, setCursor] = useState(0);
  const [totalTyped, setTotalTyped] = useState(0);
  const [errorCount, setErrorCount] = useState(0);
  const [wrongIndices, setWrongIndices] = useState<Set<number>>(() => new Set());
  const [isPaused, setIsPaused] = useState(false);
  const [isFinished, setIsFinished] = useState(false);
  const [elapsedMs, setElapsedMs] = useState(0);
  const [pressedKey, setPressedKey] = useState<string | null>(null);
  const [lastErrorKey, setLastErrorKey] = useState<string | null>(null);
  const [resultSummary, setResultSummary] = useState<TypingResultPayload | null>(null);

  const startTimestampRef = useRef<number | null>(null);
  const accumulatedMsRef = useRef<number>(0);
  const lastKeyTimeRef = useRef<number | null>(null);
  const keyStatsDeltaRef = useRef<Record<string, KeyStat>>({});
  const containerRef = useRef<HTMLDivElement | null>(null);
  const activeCharRef = useRef<HTMLSpanElement | null>(null);
  const finishTriggeredRef = useRef(false);
  const initialProgressRef = useRef<TypingArenaProgressSnapshot | null | undefined>(initialProgress);
  initialProgressRef.current = initialProgress;

  const latestSnapshotRef = useRef<TypingArenaProgressSnapshot>({
    cursor: 0,
    totalTyped: 0,
    errorCount: 0,
    elapsedMs: 0,
    wrongIndices: [],
  });

  const applyInitialOrReset = useCallback(
    (allowResume: boolean) => {
      const saved = allowResume ? initialProgressRef.current : null;
      const canResume = Boolean(saved && saved.cursor > 0 && saved.cursor < text.length);

      const startCursor = canResume && saved ? saved.cursor : 0;
      const startTyped = canResume && saved ? saved.totalTyped : 0;
      const startErrors = canResume && saved ? saved.errorCount : 0;
      const startElapsed = canResume && saved ? saved.elapsedMs : 0;
      const startWrong = canResume && saved ? saved.wrongIndices : [];

      setCursor(startCursor);
      setTotalTyped(startTyped);
      setErrorCount(startErrors);
      setWrongIndices(new Set(startWrong));
      setIsPaused(false);
      setIsFinished(false);
      setElapsedMs(startElapsed);
      setPressedKey(null);
      setLastErrorKey(null);
      setResultSummary(null);
      startTimestampRef.current = null;
      accumulatedMsRef.current = startElapsed;
      lastKeyTimeRef.current = null;
      keyStatsDeltaRef.current = {};
      finishTriggeredRef.current = false;
      latestSnapshotRef.current = {
        cursor: startCursor,
        totalTyped: startTyped,
        errorCount: startErrors,
        elapsedMs: startElapsed,
        wrongIndices: startWrong,
      };
      containerRef.current?.focus();
    },
    [text.length]
  );

  const resetSession = useCallback(() => {
    applyInitialOrReset(false);
    onRestart?.();
  }, [applyInitialOrReset, onRestart]);

  // Initialize (with optional saved progress) when text or timeLimit changes
  useEffect(() => {
    applyInitialOrReset(true);
  }, [text, timeLimitSec, applyInitialOrReset]);

  // Persist mid-lesson progress on page refresh / close
  useEffect(() => {
    if (!onProgressChange) return;
    const handleBeforeUnload = () => {
      if (!finishTriggeredRef.current && latestSnapshotRef.current.totalTyped > 0) {
        onProgressChange(latestSnapshotRef.current);
      }
    };
    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => {
      window.removeEventListener('beforeunload', handleBeforeUnload);
    };
  }, [onProgressChange]);

  const finishSession = useCallback(
    (finalCursor: number, finalTyped: number, finalErrors: number, finalElapsedMs: number) => {
      if (finishTriggeredRef.current) return;
      finishTriggeredRef.current = true;
      setIsFinished(true);

      const metrics = calculateMetrics({
        totalTyped: finalTyped,
        correctChars: finalCursor,
        errorCount: finalErrors,
        elapsedMs: finalElapsedMs,
      });

      const stars = calculateStars(
        metrics.netWpm,
        metrics.accuracy,
        targetWpm,
        targetAccuracy
      );

      // Build word-level breakdown from typed portion of text
      const wordBreakdown: WordBreakdownEntry[] = [];
      let pos = 0;
      const typedSlice = text.slice(0, finalCursor);
      const wordMatches = typedSlice.matchAll(/\S+/g);
      for (const match of wordMatches) {
        const w = match[0];
        const start = match.index ?? pos;
        const end = start + w.length;
        let hadMistake = false;
        for (let idx = start; idx < end; idx++) {
          if (wrongIndices.has(idx)) {
            hadMistake = true;
            break;
          }
        }
        wordBreakdown.push({
          expected: w,
          typed: w,
          isCorrect: !hadMistake,
        });
        pos = end;
      }

      const payload: TypingResultPayload = {
        wpm: metrics.grossWpm,
        netWpm: metrics.netWpm,
        kpm: metrics.kpm,
        accuracy: metrics.accuracy,
        durationSec: Math.max(1, metrics.elapsedSec),
        characters: finalCursor,
        errors: finalErrors,
        keyStatsDelta: { ...keyStatsDeltaRef.current },
        stars,
        grossStrokes: finalTyped,
        wordBreakdown,
      };

      setResultSummary(payload);
      playSuccessChime(soundTheme);
      onComplete(payload);
    },
    [onComplete, soundTheme, targetAccuracy, targetWpm, text, wrongIndices]
  );

  // Live timer ticker
  useEffect(() => {
    if (isFinished || isPaused || startTimestampRef.current === null) return;

    const interval = window.setInterval(() => {
      if (startTimestampRef.current === null) return;
      const currentElapsed =
        accumulatedMsRef.current + (performance.now() - startTimestampRef.current);
      setElapsedMs(currentElapsed);

      if (timeLimitSec && currentElapsed >= timeLimitSec * 1000) {
        finishSession(cursor, totalTyped, errorCount, timeLimitSec * 1000);
      }
    }, 100);

    return () => window.clearInterval(interval);
  }, [cursor, errorCount, finishSession, isFinished, isPaused, timeLimitSec, totalTyped]);

  // Keep active character scrolled into view
  useEffect(() => {
    activeCharRef.current?.scrollIntoView({
      block: 'nearest',
      inline: 'nearest',
      behavior: 'smooth',
    });
  }, [cursor]);

  const togglePause = useCallback(() => {
    if (isFinished) return;
    if (isPaused) {
      if (accumulatedMsRef.current > 0) {
        startTimestampRef.current = performance.now();
        lastKeyTimeRef.current = performance.now();
      }
      setIsPaused(false);
      containerRef.current?.focus();
    } else {
      if (startTimestampRef.current !== null) {
        accumulatedMsRef.current += performance.now() - startTimestampRef.current;
        startTimestampRef.current = null;
      }
      setIsPaused(true);
    }
  }, [isFinished, isPaused]);

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent<HTMLDivElement>) => {
      if (isFinished) return;

      if (e.key === 'Escape') {
        e.preventDefault();
        togglePause();
        return;
      }

      if (isPaused) return;

      // Ignore pure modifier or navigation keys
      if (
        e.ctrlKey ||
        e.metaKey ||
        e.altKey ||
        ['Shift', 'CapsLock', 'Tab', 'ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(
          e.key
        )
      ) {
        if (e.key === 'Shift') {
          setPressedKey('Shift');
        }
        return;
      }

      e.preventDefault();

      // Allow Backspace? In Typing Master drill style, cursor only advances on correct key,
      // so backspace isn't needed, OR we just ignore backspace gracefully.
      if (e.key === 'Backspace') {
        setPressedKey('Backspace');
        return;
      }

      const typedChar = e.key === 'Enter' ? '\n' : e.key;
      if (typedChar.length !== 1) return;

      const now = performance.now();
      if (startTimestampRef.current === null) {
        startTimestampRef.current = now;
        lastKeyTimeRef.current = now;
      }

      const deltaMs =
        lastKeyTimeRef.current !== null ? Math.min(3000, now - lastKeyTimeRef.current) : 180;
      lastKeyTimeRef.current = now;

      const expectedChar = text[cursor];
      if (expectedChar === undefined) return;

      setPressedKey(typedChar);
      const nextTotalTyped = totalTyped + 1;
      setTotalTyped(nextTotalTyped);

      const statKey = expectedChar.toLowerCase();
      const prevKeyStat = keyStatsDeltaRef.current[statKey] ?? {
        hits: 0,
        errors: 0,
        totalTimeMs: 0,
      };

      if (typedChar === expectedChar) {
        playKeySound(soundTheme, false, typedChar === '\n' ? 'Enter' : typedChar);
        setLastErrorKey(null);
        keyStatsDeltaRef.current[statKey] = {
          hits: prevKeyStat.hits + 1,
          errors: prevKeyStat.errors,
          totalTimeMs: prevKeyStat.totalTimeMs + deltaMs,
        };

        const nextCursor = cursor + 1;
        setCursor(nextCursor);

        const currentElapsed =
          accumulatedMsRef.current + (now - (startTimestampRef.current ?? now));
        setElapsedMs(currentElapsed);

        if (nextCursor >= text.length) {
          finishSession(nextCursor, nextTotalTyped, errorCount, currentElapsed);
        } else {
          const snapshot: TypingArenaProgressSnapshot = {
            cursor: nextCursor,
            totalTyped: nextTotalTyped,
            errorCount,
            elapsedMs: currentElapsed,
            wrongIndices: Array.from(wrongIndices),
          };
          latestSnapshotRef.current = snapshot;
          onProgressChange?.(snapshot);
        }
      } else {
        playKeySound(soundTheme, true);
        setLastErrorKey(typedChar);
        const nextErrors = errorCount + 1;
        setErrorCount(nextErrors);
        const nextWrong = new Set(wrongIndices);
        nextWrong.add(cursor);
        setWrongIndices(nextWrong);
        keyStatsDeltaRef.current[statKey] = {
          hits: prevKeyStat.hits,
          errors: prevKeyStat.errors + 1,
          totalTimeMs: prevKeyStat.totalTimeMs,
        };
        const currentElapsed =
          accumulatedMsRef.current + (now - (startTimestampRef.current ?? now));
        const snapshot: TypingArenaProgressSnapshot = {
          cursor,
          totalTyped: nextTotalTyped,
          errorCount: nextErrors,
          elapsedMs: currentElapsed,
          wrongIndices: Array.from(nextWrong),
        };
        latestSnapshotRef.current = snapshot;
        onProgressChange?.(snapshot);
      }
    },
    [
      cursor,
      errorCount,
      finishSession,
      isFinished,
      isPaused,
      onProgressChange,
      soundTheme,
      text,
      togglePause,
      totalTyped,
      wrongIndices,
    ]
  );

  const handleKeyUp = useCallback(() => {
    setPressedKey(null);
    window.setTimeout(() => setLastErrorKey(null), 160);
  }, []);

  const liveMetrics = useMemo(
    () =>
      calculateMetrics({
        totalTyped,
        correctChars: cursor,
        errorCount,
        elapsedMs,
      }),
    [cursor, elapsedMs, errorCount, totalTyped]
  );

  const progressPct = text.length > 0 ? Math.round((cursor / text.length) * 100) : 0;
  const timeDisplay = timeLimitSec
    ? formatDuration(Math.max(0, timeLimitSec - liveMetrics.elapsedSec))
    : formatDuration(liveMetrics.elapsedSec);

  const sessionProblemKeys = useMemo(() => {
    return Object.entries(keyStatsDeltaRef.current)
      .filter(([k, v]) => k !== ' ' && k !== '\n' && k.trim().length > 0 && v.errors > 0)
      .sort((a, b) => b[1].errors - a[1].errors)
      .slice(0, 5);
  }, [resultSummary]);

  return (
    <div className="mx-auto flex w-full max-w-5xl flex-col gap-4">
      {/* Top Action & Title Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white px-5 py-3.5 shadow-xs">
        <div className="flex items-center gap-3">
          {onBack && (
            <button
              type="button"
              onClick={() => {
                if (!isFinished && latestSnapshotRef.current.totalTyped > 0) {
                  const activeElapsed =
                    startTimestampRef.current !== null
                      ? accumulatedMsRef.current +
                        (performance.now() - startTimestampRef.current)
                      : latestSnapshotRef.current.elapsedMs;
                  onProgressChange?.({
                    ...latestSnapshotRef.current,
                    elapsedMs: activeElapsed,
                  });
                }
                onBack();
              }}
              className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 text-slate-600 transition hover:bg-slate-100 hover:text-slate-900"
              title="Save progress and return to lessons"
            >
              <ArrowLeft className="h-4 w-4" />
            </button>
          )}
          <div>
            <h2 className="text-base font-bold text-slate-900 sm:text-lg">{title}</h2>
            {subtitle && <p className="text-xs text-slate-500">{subtitle}</p>}
          </div>
        </div>

        <div className="flex items-center gap-2">
          {onToggleSound && (
            <button
              type="button"
              onClick={onToggleSound}
              className="flex items-center gap-1.5 rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-100"
            >
              {soundTheme === 'off' ? (
                <VolumeX className="h-3.5 w-3.5 text-slate-400" />
              ) : (
                <Volume2 className="h-3.5 w-3.5 text-sky-600" />
              )}
              <span className="hidden sm:inline">
                {getSoundProfileLabel(soundTheme)}
              </span>
            </button>
          )}
          <button
            type="button"
            onClick={togglePause}
            disabled={isFinished}
            className="flex items-center gap-1.5 rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-100 disabled:opacity-40"
          >
            {isPaused ? <Play className="h-3.5 w-3.5" /> : <Pause className="h-3.5 w-3.5" />}
            <span>{isPaused ? 'Resume' : 'Pause'}</span>
          </button>
          <button
            type="button"
            onClick={resetSession}
            className="flex items-center gap-1.5 rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-100"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Restart</span>
          </button>
        </div>
      </div>

      {/* Live Metrics Strip */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="rounded-2xl border border-slate-200 bg-white px-4 py-3 shadow-xs">
          <div className="text-[11px] font-semibold tracking-wide text-slate-400 uppercase">
            {speedUnit === 'kpm' ? 'Speed (KPM)' : 'Net Speed'}
          </div>
          <div className="mt-0.5 flex items-baseline gap-1.5">
            <span className="text-2xl font-extrabold text-sky-600">
              {speedUnit === 'kpm' ? liveMetrics.kpm : liveMetrics.netWpm}
            </span>
            <span className="text-xs font-semibold text-slate-400">
              {speedUnit === 'kpm' ? 'KPM' : 'WPM'}
            </span>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white px-4 py-3 shadow-xs">
          <div className="text-[11px] font-semibold tracking-wide text-slate-400 uppercase">
            Accuracy
          </div>
          <div className="mt-0.5 flex items-baseline gap-1.5">
            <span
              className={`text-2xl font-extrabold ${
                liveMetrics.accuracy >= targetAccuracy ? 'text-emerald-600' : 'text-amber-600'
              }`}
            >
              {liveMetrics.accuracy}%
            </span>
            <span className="text-xs text-slate-400">Goal {targetAccuracy}%</span>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white px-4 py-3 shadow-xs">
          <div className="text-[11px] font-semibold tracking-wide text-slate-400 uppercase">
            {timeLimitSec ? 'Time Remaining' : 'Elapsed Time'}
          </div>
          <div className="mt-0.5 text-2xl font-extrabold text-slate-800">{timeDisplay}</div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white px-4 py-3 shadow-xs">
          <div className="flex items-center justify-between text-[11px] font-semibold tracking-wide text-slate-400 uppercase">
            <span>Progress</span>
            <span className="text-slate-600">{progressPct}%</span>
          </div>
          <div className="mt-2 h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
            <div
              className="h-full rounded-full bg-gradient-to-r from-sky-500 to-indigo-500 transition-all duration-150"
              style={{ width: `${progressPct}%` }}
            />
          </div>
          <div className="mt-1 text-[11px] text-slate-400">
            {errorCount} {errorCount === 1 ? 'error' : 'errors'}
          </div>
        </div>
      </div>

      {/* Optional Lesson Tip */}
      {tip && !isFinished && (
        <div className="rounded-xl border border-sky-200 bg-sky-50/70 px-4 py-2.5 text-xs font-medium text-sky-900">
          <span className="font-bold">Coach Tip: </span>
          {tip}
        </div>
      )}

      {/* Main Typing Area or Completion Card */}
      {!isFinished ? (
        <>
          <div
            ref={containerRef}
            tabIndex={0}
            onKeyDown={handleKeyDown}
            onKeyUp={handleKeyUp}
            className="relative min-h-[170px] max-h-[240px] overflow-y-auto rounded-2xl border-2 border-slate-200 bg-white p-6 shadow-sm outline-none transition focus:border-sky-400 focus:ring-4 focus:ring-sky-100"
          >
            {isPaused && (
              <div className="absolute inset-0 z-30 flex flex-col items-center justify-center rounded-2xl bg-slate-900/60 backdrop-blur-xs">
                <p className="text-lg font-bold text-white">Practice Paused</p>
                <p className="mt-1 text-xs text-slate-200">
                  Press Escape or click Resume to continue
                </p>
                <button
                  type="button"
                  onClick={togglePause}
                  className="mt-4 flex items-center gap-2 rounded-xl bg-sky-500 px-5 py-2 text-sm font-semibold text-white shadow-md hover:bg-sky-400"
                >
                  <Play className="h-4 w-4" />
                  Resume
                </button>
              </div>
            )}

            {startTimestampRef.current === null && !isPaused && (
              <div className="mb-3 inline-flex items-center gap-2 rounded-full bg-sky-50 px-3 py-1 text-xs font-semibold text-sky-700 ring-1 ring-sky-200">
                <span className="h-2 w-2 animate-ping rounded-full bg-sky-500" />
                {cursor > 0
                  ? `Resumed at ${progressPct}% — click here and continue typing`
                  : 'Click here and start typing — timer starts on your first keystroke'}
              </div>
            )}

            <div className="font-mono text-xl leading-relaxed tracking-wide break-words whitespace-pre-wrap sm:text-2xl">
              {text.split('').map((char, idx) => {
                const isDone = idx < cursor;
                const isCurrent = idx === cursor;
                const hadError = wrongIndices.has(idx);

                let charClass = 'text-slate-400';
                if (isDone) {
                  charClass =
                    hadError && highlightErrors
                      ? 'text-amber-700 bg-amber-100/70 rounded-xs'
                      : 'text-emerald-700';
                } else if (isCurrent) {
                  charClass =
                    highlightErrors && lastErrorKey
                      ? 'bg-rose-500 text-white rounded-xs px-0.5'
                      : 'bg-sky-500 text-white rounded-xs px-0.5';
                }

                return (
                  <span
                    key={idx}
                    ref={isCurrent ? activeCharRef : undefined}
                    className={`relative inline ${charClass}`}
                  >
                    {isCurrent && (
                      <span className="animate-caret absolute -bottom-0.5 left-0 right-0 h-0.5 rounded-full bg-sky-200" />
                    )}
                    {char === ' ' && isCurrent ? '·' : char}
                  </span>
                );
              })}
            </div>
          </div>

          {showKeyboard && (
            <VirtualKeyboard
              targetChar={text[cursor]}
              pressedKey={pressedKey}
              lastErrorKey={lastErrorKey}
              showFingerHints={showFingerHints}
            />
          )}
        </>
      ) : (
        resultSummary && (
          <div className="rounded-2xl border border-emerald-200 bg-white p-6 shadow-sm sm:p-8">
            <div className="flex flex-col items-center text-center">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-600">
                <CheckCircle2 className="h-8 w-8" />
              </div>
              <h3 className="mt-3 text-2xl font-extrabold text-slate-900">Exercise Complete!</h3>
              <p className="mt-1 text-sm text-slate-500">
                {resultSummary.accuracy >= targetAccuracy && resultSummary.netWpm >= targetWpm
                  ? 'Great job! You met both speed and accuracy targets.'
                  : 'Good session! Review any tricky keys below or retry to beat your score.'}
              </p>

              {/* Star Rating */}
              <div className="mt-4 flex items-center gap-1.5">
                {[1, 2, 3].map((starNum) => (
                  <Star
                    key={starNum}
                    className={`h-7 w-7 ${
                      starNum <= resultSummary.stars
                        ? 'fill-amber-400 text-amber-400'
                        : 'text-slate-200'
                    }`}
                  />
                ))}
              </div>

              {/* Result Metrics */}
              <div className="mt-6 grid w-full max-w-2xl grid-cols-2 gap-3 sm:grid-cols-4">
                <div className="rounded-xl bg-slate-50 p-3.5 ring-1 ring-slate-200">
                  <div className="text-xs font-medium text-slate-500">Net Speed</div>
                  <div className="mt-1 text-2xl font-extrabold text-sky-600">
                    {resultSummary.netWpm} <span className="text-xs font-semibold">WPM</span>
                  </div>
                </div>
                <div className="rounded-xl bg-slate-50 p-3.5 ring-1 ring-slate-200">
                  <div className="text-xs font-medium text-slate-500">Accuracy</div>
                  <div className="mt-1 text-2xl font-extrabold text-emerald-600">
                    {resultSummary.accuracy}%
                  </div>
                </div>
                <div className="rounded-xl bg-slate-50 p-3.5 ring-1 ring-slate-200">
                  <div className="text-xs font-medium text-slate-500">Keystrokes</div>
                  <div className="mt-1 text-2xl font-extrabold text-slate-800">
                    {resultSummary.kpm} <span className="text-xs font-semibold">KPM</span>
                  </div>
                </div>
                <div className="rounded-xl bg-slate-50 p-3.5 ring-1 ring-slate-200">
                  <div className="text-xs font-medium text-slate-500">Duration</div>
                  <div className="mt-1 text-2xl font-extrabold text-slate-800">
                    {formatDuration(resultSummary.durationSec)}
                  </div>
                </div>
              </div>

              {/* Problem Keys */}
              {sessionProblemKeys.length > 0 && (
                <div className="mt-6 w-full max-w-2xl rounded-xl border border-amber-200 bg-amber-50/60 p-4 text-left">
                  <div className="text-xs font-bold tracking-wide text-amber-900 uppercase">
                    Keys to Watch
                  </div>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {sessionProblemKeys.map(([key, stat]) => (
                      <div
                        key={key}
                        className="flex items-center gap-2 rounded-lg bg-white px-3 py-1.5 text-xs shadow-xs ring-1 ring-amber-200"
                      >
                        <kbd className="font-mono font-bold text-slate-900 uppercase">{key}</kbd>
                        <span className="text-rose-600 font-semibold">
                          {stat.errors} {stat.errors === 1 ? 'miss' : 'misses'}
                        </span>
                      </div>
                    ))}
                  </div>
                  {onPracticeProblemKeys && (
                    <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-amber-200/70 pt-3">
                      <span className="text-[11px] font-medium text-amber-800">
                        Launch a targeted 2-minute drill using these exact keys
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          onPracticeProblemKeys(sessionProblemKeys.map(([key]) => key))
                        }
                        className="inline-flex items-center gap-1.5 rounded-xl bg-amber-600 px-4 py-2 text-xs font-bold text-white shadow-xs transition hover:bg-amber-500"
                      >
                        <Target className="h-3.5 w-3.5" />
                        Practice Problem Keys
                      </button>
                    </div>
                  )}
                </div>
              )}

              {/* Action Buttons */}
              <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={resetSession}
                  className="flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
                >
                  <RotateCcw className="h-4 w-4" />
                  Retry Exercise
                </button>
                {onNext && (
                  <button
                    type="button"
                    onClick={onNext}
                    className="flex items-center gap-2 rounded-xl bg-sky-600 px-6 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-sky-500"
                  >
                    <span>{nextLabel ?? 'Next Exercise'}</span>
                    <ArrowRight className="h-4 w-4" />
                  </button>
                )}
              </div>
            </div>
          </div>
        )
      )}
    </div>
  );
}
