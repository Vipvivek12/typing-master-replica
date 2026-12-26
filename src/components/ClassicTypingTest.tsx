import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowRightCircle,
  CheckCircle2,
  Info,
  Pencil,
  Plus,
  Printer,
  Target,
  Trash2,
  X,
} from 'lucide-react';
import { CLASSIC_TEST_PASSAGES } from '../data/tests';
import { PRIVACY_SECTIONS, SITE_BRAND, TERMS_SECTIONS } from '../data/legalContent';
import type {
  AppRoute,
  ClassicTestPassage,
  CustomTestDraft,
  KeyStat,
  NavTab,
  SavedCustomTest,
  SessionRecord,
  SoundTheme,
  TestPreset,
  TestReportData,
  UserSettings,
  WordBreakdownEntry,
} from '../types/typing';
import { formatDuration } from '../utils/metrics';
import {
  buildProblemKeysDrillText,
  formatProblemKeysLabel,
} from '../utils/problemKeysDrill';
import { playKeySound, playSuccessChime } from '../utils/sound';
import { createSessionId, normalizeCustomPassageText } from '../utils/storage';
import { CustomTestBuilder } from './CustomTestBuilder';
import { PrintableCertificate } from './PrintableCertificate';
import { PrintableResultsReport } from './PrintableResultsReport';
import { QuickSoundSwitcher } from './QuickSoundSwitcher';
import type { TypingResultPayload } from './TypingArena';

interface ClassicTypingTestProps {
  settings: UserSettings;
  sessions: SessionRecord[];
  testPreset?: TestPreset;
  customTests: SavedCustomTest[];
  customDraft: CustomTestDraft;
  onChangeCustomDraft: (next: CustomTestDraft) => void;
  onSaveNewCustomTest: (payload: {
    title: string;
    text: string;
    targetWpm: number;
    minAccuracy: number;
  }) => SavedCustomTest;
  onUpdateCustomTest: (
    id: string,
    payload: {
      title: string;
      text: string;
      targetWpm: number;
      minAccuracy: number;
    }
  ) => void;
  onDeleteCustomTest: (id: string) => void;
  onSelectTab: (tab: NavTab) => void;
  onNavigateRoute?: (route: AppRoute) => void;
  onSelectSoundTheme: (theme: SoundTheme) => void;
  onUpdateUserName: (name: string) => void;
  onSaveResult: (
    passageTitle: string,
    durationMin: number,
    result: TypingResultPayload,
    reportData: TestReportData
  ) => void;
}

type ClassicScreen = 'setup' | 'active' | 'results';
type ModalKind = 'results' | 'certificate' | 'assessment' | 'about' | null;
type AboutModalTab = 'about' | 'privacy' | 'terms' | 'contact';

interface WordToken {
  word: string;
  endsParagraph: boolean;
}

interface TypedWordEntry {
  expected: string;
  typed: string;
  isCorrect: boolean;
}

interface ClassicResultState {
  passage: ClassicTestPassage;
  durationMin: number;
  timeUsedSec: number;
  grossWpm: number;
  netWpm: number;
  kpm: number;
  accuracy: number;
  correctChars: number;
  totalTypedChars: number;
  errorCount: number;
  passed: boolean;
  keyStatsDelta: Record<string, KeyStat>;
  difficultKeys: Array<{
    key: string;
    errors: number;
    hits: number;
    errorPct: number;
  }>;
  reportData: TestReportData;
}

const DURATION_OPTIONS = [1, 2, 3, 5, 10, 15];

function tokenizePassage(text: string): WordToken[] {
  const paragraphs = text.split('\n');
  const tokens: WordToken[] = [];
  paragraphs.forEach((para) => {
    const words = para
      .trim()
      .split(/\s+/)
      .filter((w) => w.length > 0);
    words.forEach((word, idx) => {
      tokens.push({
        word,
        endsParagraph: idx === words.length - 1,
      });
    });
  });
  return tokens;
}

function DottedTLogo({ size = 34 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 40 40"
      fill="none"
      aria-hidden="true"
      className="shrink-0"
    >
      <circle
        cx="20"
        cy="20"
        r="17"
        stroke="#0078D7"
        strokeWidth="2.5"
        strokeDasharray="3 2.5"
        fill="#FFFFFF"
      />
      <circle cx="20" cy="20" r="13.5" fill="#E8F3FC" />
      <path
        d="M12.5 14H27.5M20 14V27.5"
        stroke="#005EA8"
        strokeWidth="3.2"
        strokeLinecap="round"
      />
      <circle cx="12.5" cy="14" r="1.4" fill="#0078D7" />
      <circle cx="27.5" cy="14" r="1.4" fill="#0078D7" />
      <circle cx="20" cy="27.5" r="1.4" fill="#0078D7" />
    </svg>
  );
}

function OvalCountdownPie({ progress }: { progress: number }) {
  // progress from 0 (start, full remaining) to 1 (elapsed)
  const clamped = Math.max(0, Math.min(1, progress));
  const cx = 64;
  const cy = 38;
  const rx = 52;
  const ry = 28;

  // Sweep angle in radians from -90deg clockwise
  const angleRad = -Math.PI / 2 + clamped * Math.PI * 2;
  const endX = cx + rx * Math.cos(angleRad);
  const endY = cy + ry * Math.sin(angleRad);
  const largeArc = clamped > 0.5 ? 1 : 0;

  return (
    <svg width="128" height="76" viewBox="0 0 128 76" className="mx-auto drop-shadow-xs">
      <ellipse
        cx={cx}
        cy={cy}
        rx={rx}
        ry={ry}
        fill="#FFFFFF"
        stroke="#2E9D44"
        strokeWidth="2.5"
      />
      {clamped >= 0.999 ? (
        <ellipse cx={cx} cy={cy} rx={rx - 1.5} ry={ry - 1.5} fill="#44B257" />
      ) : clamped > 0.005 ? (
        <path
          d={`M ${cx} ${cy} L ${cx} ${cy - ry} A ${rx} ${ry} 0 ${largeArc} 1 ${endX.toFixed(
            2
          )} ${endY.toFixed(2)} Z`}
          fill="#44B257"
        />
      ) : null}
      <ellipse
        cx={cx}
        cy={cy}
        rx={rx}
        ry={ry}
        fill="none"
        stroke="#2E9D44"
        strokeWidth="2.5"
      />
    </svg>
  );
}

export function ClassicTypingTest({
  settings,
  sessions,
  testPreset = 'default',
  customTests,
  customDraft,
  onChangeCustomDraft,
  onSaveNewCustomTest,
  onUpdateCustomTest,
  onDeleteCustomTest,
  onSelectTab,
  onNavigateRoute,
  onSelectSoundTheme,
  onUpdateUserName,
  onSaveResult,
}: ClassicTypingTestProps) {
  const [screen, setScreen] = useState<ClassicScreen>('setup');
  const [selectedPassageId, setSelectedPassageId] = useState<string>(() =>
    testPreset === '10-minute' ? 'classic-bright-future' : 'classic-ssc-chsl'
  );
  const [editingCustomId, setEditingCustomId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [activePassageOverride, setActivePassageOverride] =
    useState<ClassicTestPassage | null>(null);
  const [builderError, setBuilderError] = useState<string | null>(null);
  const [durationMin, setDurationMin] = useState<number>(10);
  const [selectedCompletedId, setSelectedCompletedId] = useState<string | null>(null);
  const [activeModal, setActiveModal] = useState<ModalKind>(null);
  const [aboutTab, setAboutTab] = useState<AboutModalTab>('about');
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);

  // Sync preset selection when navigating between /typing-test, /ssc-chsl-typing-test, /10-minute-typing-test
  useEffect(() => {
    if (testPreset === 'ssc-chsl') {
      setSelectedPassageId('classic-ssc-chsl');
      setDurationMin(10);
      setEditingCustomId(null);
      setActivePassageOverride(null);
      setScreen('setup');
      setResultState(null);
    } else if (testPreset === '10-minute') {
      setSelectedPassageId('classic-bright-future');
      setDurationMin(10);
      setEditingCustomId(null);
      setActivePassageOverride(null);
      setScreen('setup');
      setResultState(null);
    }
  }, [testPreset]);

  // Active test state
  const [typedWords, setTypedWords] = useState<TypedWordEntry[]>([]);
  const [currentInput, setCurrentInput] = useState<string>('');
  const [elapsedMs, setElapsedMs] = useState<number>(0);
  const [totalTypedChars, setTotalTypedChars] = useState<number>(0);
  const [errorKeystrokes, setErrorKeystrokes] = useState<number>(0);
  const [resultState, setResultState] = useState<ClassicResultState | null>(null);

  const classicRootRef = useRef<HTMLDivElement | null>(null);
  const startTimestampRef = useRef<number | null>(null);
  const lastKeyTimeRef = useRef<number | null>(null);
  const keyStatsDeltaRef = useRef<Record<string, KeyStat>>({});
  const typingBoxRef = useRef<HTMLDivElement | null>(null);
  const activeRefWordRef = useRef<HTMLSpanElement | null>(null);
  const activeTypedCursorRef = useRef<HTMLSpanElement | null>(null);
  const finishLockRef = useRef<boolean>(false);

  const builtInPassages = useMemo(
    () => CLASSIC_TEST_PASSAGES.filter((p) => !p.isCustom),
    []
  );

  const customPassageMeta = useMemo(
    () => CLASSIC_TEST_PASSAGES.find((p) => p.isCustom),
    []
  );

  const selectedSavedCustom = useMemo(
    () => customTests.find((t) => t.id === selectedPassageId) ?? null,
    [customTests, selectedPassageId]
  );

  const editingCustomTest = useMemo(
    () => (editingCustomId ? customTests.find((t) => t.id === editingCustomId) ?? null : null),
    [customTests, editingCustomId]
  );

  const selectedPassage: ClassicTestPassage = useMemo(() => {
    if (selectedPassageId === 'classic-custom') {
      const normalized = normalizeCustomPassageText(customDraft.text);
      return {
        id: 'classic-custom',
        title: customDraft.title.trim() || 'Custom Text',
        passSummary: `Practice with your own custom text (Accuracy ${customDraft.minAccuracy}%) (Net Speed ${customDraft.targetWpm} wpm)`,
        passAccuracy: customDraft.minAccuracy,
        passNetWpm: customDraft.targetWpm,
        defaultDurationMin: customPassageMeta?.defaultDurationMin ?? 3,
        isCustom: true,
        text: normalized,
      };
    }

    if (selectedSavedCustom) {
      const words = selectedSavedCustom.text.trim()
        ? selectedSavedCustom.text.trim().split(/\s+/).length
        : 0;
      return {
        id: selectedSavedCustom.id,
        title: selectedSavedCustom.title,
        passSummary: `Custom test • ${words} words (Accuracy ${selectedSavedCustom.minAccuracy}%) (Net Speed ${selectedSavedCustom.targetWpm} wpm)`,
        passAccuracy: selectedSavedCustom.minAccuracy,
        passNetWpm: selectedSavedCustom.targetWpm,
        defaultDurationMin: 3,
        isCustom: true,
        text: selectedSavedCustom.text,
      };
    }

    return (
      builtInPassages.find((p) => p.id === selectedPassageId) ??
      builtInPassages[0]
    );
  }, [
    builtInPassages,
    customDraft.minAccuracy,
    customDraft.targetWpm,
    customDraft.text,
    customDraft.title,
    customPassageMeta?.defaultDurationMin,
    selectedPassageId,
    selectedSavedCustom,
  ]);

  const runningPassage =
    screen !== 'setup' && activePassageOverride ? activePassageOverride : selectedPassage;

  // Build repeating token list so user never runs out of text during long 10/15m tests
  const tokens = useMemo(() => {
    const base = tokenizePassage(runningPassage.text);
    if (base.length === 0) return [];
    const targetWords = Math.max(120, durationMin * 85);
    const expanded: WordToken[] = [];
    while (expanded.length < targetWords) {
      expanded.push(...base);
    }
    return expanded;
  }, [durationMin, runningPassage.text]);

  const completedTests = useMemo(
    () => sessions.filter((s) => s.mode === 'test'),
    [sessions]
  );

  const selectedCompletedSession = useMemo(() => {
    if (completedTests.length === 0) return null;
    return (
      completedTests.find((s) => s.id === selectedCompletedId) ?? completedTests[0]
    );
  }, [completedTests, selectedCompletedId]);

  const soundTheme: SoundTheme = settings.soundTheme;

  const finalizeActiveTest = useCallback(
    (
      finalTypedWords: TypedWordEntry[],
      finalInput: string,
      finalElapsedMs: number,
      finalTotalChars: number,
      finalErrorKeystrokes: number
    ) => {
      if (finishLockRef.current) return;
      finishLockRef.current = true;

      const safeMs = Math.max(1000, finalElapsedMs);
      const timeUsedSec = Math.max(1, Math.round(safeMs / 1000));
      const minutes = safeMs / 60000;

      // Count correct characters from completed correct words + matching prefix of current input
      let correctChars = 0;
      finalTypedWords.forEach((entry) => {
        if (entry.isCorrect) {
          correctChars += entry.expected.length + 1;
        } else {
          for (let i = 0; i < Math.min(entry.expected.length, entry.typed.length); i++) {
            if (entry.expected[i] === entry.typed[i]) correctChars++;
          }
        }
      });

      const currentExpected = tokens[finalTypedWords.length]?.word ?? '';
      for (let i = 0; i < Math.min(currentExpected.length, finalInput.length); i++) {
        if (currentExpected[i] === finalInput[i]) correctChars++;
      }

      const wordBreakdown: WordBreakdownEntry[] = [...finalTypedWords];
      if (finalInput.trim().length > 0 && currentExpected) {
        wordBreakdown.push({
          expected: currentExpected,
          typed: finalInput,
          isCorrect: finalInput === currentExpected,
        });
      }

      const wordErrorCount = wordBreakdown.filter((w) => !w.isCorrect).length;
      const typedCount = Math.max(finalTotalChars, 0);
      const grossWpm = typedCount > 0 ? Math.round(typedCount / 5 / minutes) : 0;
      const netWpm =
        typedCount > 0 ? Math.max(0, Math.round(correctChars / 5 / minutes)) : 0;
      const kpm = typedCount > 0 ? Math.round(typedCount / minutes) : 0;
      const accuracy =
        typedCount > 0
          ? Math.max(
              0,
              Math.min(
                100,
                Math.round(((typedCount - finalErrorKeystrokes) / typedCount) * 100)
              )
            )
          : 100;

      const passed =
        accuracy >= runningPassage.passAccuracy &&
        netWpm >= runningPassage.passNetWpm;

      const candidateName = settings.userName.trim() || 'Guest';
      const reportData: TestReportData = {
        id: createSessionId(),
        userName: candidateName,
        testTitle: runningPassage.title,
        timestamp: Date.now(),
        timeUsedSec,
        totalDurationSec: durationMin * 60,
        grossWpm,
        netWpm,
        accuracy,
        passed,
        passAccuracy: runningPassage.passAccuracy,
        passNetWpm: runningPassage.passNetWpm,
        grossStrokes: typedCount,
        wordErrorCount,
        wordBreakdown,
      };

      const deltaSnapshot = { ...keyStatsDeltaRef.current };
      const difficultKeys = Object.entries(deltaSnapshot)
        .filter(([k, stat]) => k !== ' ' && stat.errors > 0)
        .map(([key, stat]) => {
          const total = stat.hits + stat.errors;
          return {
            key,
            errors: stat.errors,
            hits: stat.hits,
            errorPct: total > 0 ? Math.round((stat.errors / total) * 100) : 100,
          };
        })
        .sort((a, b) => b.errorPct - a.errorPct || b.errors - a.errors)
        .slice(0, 12);

      playSuccessChime(soundTheme);
      setResultState({
        passage: runningPassage,
        durationMin,
        timeUsedSec,
        grossWpm,
        netWpm,
        kpm,
        accuracy,
        correctChars,
        totalTypedChars: typedCount,
        errorCount: finalErrorKeystrokes,
        passed,
        keyStatsDelta: deltaSnapshot,
        difficultKeys,
        reportData,
      });
      setScreen('results');
    },
    [durationMin, runningPassage, settings.userName, soundTheme, tokens]
  );

  const beginActiveSession = (overridePassage: ClassicTestPassage | null) => {
    setBuilderError(null);
    setActivePassageOverride(overridePassage);
    setTypedWords([]);
    setCurrentInput('');
    setElapsedMs(0);
    setTotalTypedChars(0);
    setErrorKeystrokes(0);
    setResultState(null);
    startTimestampRef.current = null;
    lastKeyTimeRef.current = null;
    keyStatsDeltaRef.current = {};
    finishLockRef.current = false;
    setScreen('active');
    window.setTimeout(() => typingBoxRef.current?.focus(), 40);
  };

  const handleStartTest = () => {
    if (selectedPassageId === 'classic-custom' && !normalizeCustomPassageText(customDraft.text)) {
      setBuilderError('Please paste or type a practice passage before starting.');
      return;
    }
    setEditingCustomId(null);
    beginActiveSession(null);
  };

  const handleStartCustomImmediately = (payload: {
    title: string;
    text: string;
    targetWpm: number;
    minAccuracy: number;
  }) => {
    const words = payload.text.trim().split(/\s+/).length;
    beginActiveSession({
      id: editingCustomId ?? 'classic-custom-immediate',
      title: payload.title,
      passSummary: `Custom test • ${words} words (Accuracy ${payload.minAccuracy}%) (Net Speed ${payload.targetWpm} wpm)`,
      passAccuracy: payload.minAccuracy,
      passNetWpm: payload.targetWpm,
      defaultDurationMin: durationMin,
      isCustom: true,
      text: payload.text,
    });
  };

  const handlePracticeProblemKeys = (keys: string[]) => {
    const drillText = buildProblemKeysDrillText(keys);
    const keysLabel = formatProblemKeysLabel(keys);
    const passAcc = resultState?.passage.passAccuracy ?? 94;
    const passWpm = resultState?.passage.passNetWpm ?? 30;
    setDurationMin(2);
    beginActiveSession({
      id: `classic-problem-keys-${Date.now()}`,
      title: `Problem Keys Drill (${keysLabel})`,
      passSummary: `Targeted 2-minute drill for problem keys: ${keysLabel}`,
      passAccuracy: passAcc,
      passNetWpm: passWpm,
      defaultDurationMin: 2,
      isCustom: true,
      text: drillText,
    });
  };

  // Timer loop during active test
  useEffect(() => {
    if (screen !== 'active') return;
    const limitMs = durationMin * 60 * 1000;

    const timer = window.setInterval(() => {
      if (startTimestampRef.current === null) return;
      const nowElapsed = performance.now() - startTimestampRef.current;
      setElapsedMs(nowElapsed);
      if (nowElapsed >= limitMs) {
        finalizeActiveTest(
          typedWords,
          currentInput,
          limitMs,
          totalTypedChars,
          errorKeystrokes
        );
      }
    }, 100);

    return () => window.clearInterval(timer);
  }, [
    currentInput,
    durationMin,
    errorKeystrokes,
    finalizeActiveTest,
    screen,
    totalTypedChars,
    typedWords,
  ]);

  // Sync fullscreen state with browser fullscreenchange (including Esc key exit)
  useEffect(() => {
    const handleFullscreenChange = () => {
      const active = document.fullscreenElement === classicRootRef.current;
      setIsFullscreen(active);
      if (screen === 'active') {
        window.setTimeout(() => typingBoxRef.current?.focus(), 40);
      }
    };
    document.addEventListener('fullscreenchange', handleFullscreenChange);
    return () => document.removeEventListener('fullscreenchange', handleFullscreenChange);
  }, [screen]);

  // Fallback Esc handler if CSS fullscreen fallback is active
  useEffect(() => {
    if (!isFullscreen) return;
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !document.fullscreenElement) {
        setIsFullscreen(false);
        if (screen === 'active') {
          window.setTimeout(() => typingBoxRef.current?.focus(), 40);
        }
      }
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [isFullscreen, screen]);

  const toggleFullscreen = useCallback(async () => {
    const el = classicRootRef.current;
    if (!el) return;

    if (document.fullscreenElement === el) {
      await document.exitFullscreen().catch(() => {});
      setIsFullscreen(false);
    } else if (isFullscreen) {
      setIsFullscreen(false);
    } else {
      try {
        await el.requestFullscreen();
        setIsFullscreen(true);
      } catch {
        setIsFullscreen(true);
      }
    }

    if (screen === 'active') {
      window.setTimeout(() => typingBoxRef.current?.focus(), 50);
    }
  }, [isFullscreen, screen]);

  // Keep active reference word & cursor scrolled in view
  useEffect(() => {
    if (screen !== 'active') return;
    activeRefWordRef.current?.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    activeTypedCursorRef.current?.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  }, [typedWords.length, currentInput.length, screen]);

  const handleTypingKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (screen !== 'active') return;

    if (
      e.ctrlKey ||
      e.metaKey ||
      e.altKey ||
      ['Shift', 'CapsLock', 'Tab', 'Escape', 'ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(
        e.key
      )
    ) {
      return;
    }

    e.preventDefault();
    const now = performance.now();
    if (startTimestampRef.current === null) {
      startTimestampRef.current = now;
      lastKeyTimeRef.current = now;
    }
    const deltaMs =
      lastKeyTimeRef.current !== null ? Math.min(3000, now - lastKeyTimeRef.current) : 180;
    lastKeyTimeRef.current = now;

    if (e.key === 'Backspace') {
      if (currentInput.length > 0) {
        setCurrentInput((prev) => prev.slice(0, -1));
      } else if (typedWords.length > 0) {
        const last = typedWords[typedWords.length - 1];
        setTypedWords((prev) => prev.slice(0, -1));
        setCurrentInput(last.typed);
      }
      return;
    }

    const currentIndex = typedWords.length;
    const targetWord = tokens[currentIndex]?.word ?? '';

    if (e.key === ' ' || e.key === 'Enter') {
      if (currentInput.length === 0) return;

      const isCorrect = currentInput === targetWord;
      const nextEntry: TypedWordEntry = {
        expected: targetWord,
        typed: currentInput,
        isCorrect,
      };
      const nextTypedWords = [...typedWords, nextEntry];
      const nextTotal = totalTypedChars + 1;

      playKeySound(soundTheme, !isCorrect, e.key === 'Enter' ? 'Enter' : ' ');
      setTypedWords(nextTypedWords);
      setCurrentInput('');
      setTotalTypedChars(nextTotal);

      if (nextTypedWords.length >= tokens.length) {
        const elapsedNow = startTimestampRef.current
          ? performance.now() - startTimestampRef.current
          : 1000;
        finalizeActiveTest(
          nextTypedWords,
          '',
          elapsedNow,
          nextTotal,
          errorKeystrokes
        );
      }
      return;
    }

    if (e.key.length !== 1) return;

    const charIdx = currentInput.length;
    const expectedChar = targetWord[charIdx];
    const isCharCorrect = expectedChar !== undefined && e.key === expectedChar;

    const statKey = (expectedChar ?? e.key).toLowerCase();
    const prevKeyStat = keyStatsDeltaRef.current[statKey] ?? {
      hits: 0,
      errors: 0,
      totalTimeMs: 0,
    };

      if (isCharCorrect) {
        playKeySound(soundTheme, false, e.key);
      keyStatsDeltaRef.current[statKey] = {
        hits: prevKeyStat.hits + 1,
        errors: prevKeyStat.errors,
        totalTimeMs: prevKeyStat.totalTimeMs + deltaMs,
      };
    } else {
      playKeySound(soundTheme, true);
      setErrorKeystrokes((err) => err + 1);
      keyStatsDeltaRef.current[statKey] = {
        hits: prevKeyStat.hits,
        errors: prevKeyStat.errors + 1,
        totalTimeMs: prevKeyStat.totalTimeMs,
      };
    }

    setTotalTypedChars((c) => c + 1);
    setCurrentInput((prev) => prev + e.key);
  };

  const handleSaveAndExitResults = () => {
    if (!resultState) {
      setScreen('setup');
      return;
    }

    onSaveResult(
      resultState.passage.title,
      resultState.durationMin,
      {
        wpm: resultState.grossWpm,
        netWpm: resultState.netWpm,
        kpm: resultState.kpm,
        accuracy: resultState.accuracy,
        durationSec: resultState.timeUsedSec,
        characters: resultState.correctChars,
        errors: resultState.errorCount,
        keyStatsDelta: resultState.keyStatsDelta,
        stars: resultState.passed ? 3 : 1,
        grossStrokes: resultState.totalTypedChars,
        wordBreakdown: resultState.reportData.wordBreakdown,
      },
      resultState.reportData
    );
    setResultState(null);
    setScreen('setup');
  };

  const totalLimitSec = durationMin * 60;
  const elapsedSec = Math.floor(elapsedMs / 1000);
  const remainingSec = Math.max(0, totalLimitSec - elapsedSec);
  const pieProgress = totalLimitSec > 0 ? Math.min(1, elapsedMs / (totalLimitSec * 1000)) : 0;

  const CLASSIC_MENU: Array<{
    label: string;
    active?: boolean;
    onClick: () => void;
  }> = [
    { label: 'STUDYING', onClick: () => onSelectTab('studying') },
    { label: 'TYPING METER', onClick: () => onSelectTab('statistics') },
    { label: 'CUSTOM REVIEW', onClick: () => onSelectTab('custom-review') },
    { label: 'TYPING TEST', active: true, onClick: () => setScreen('setup') },
    { label: 'GAMES', onClick: () => onSelectTab('games') },
    { label: 'STATISTICS', onClick: () => onSelectTab('statistics') },
    { label: 'SETTINGS', onClick: () => onSelectTab('settings') },
    {
      label: 'ABOUT',
      onClick: () => {
        setAboutTab('about');
        setActiveModal('about');
      },
    },
  ];

  // Helper to get TestReportData for full-page PrintableResultsReport / PrintableCertificate / Assessment
  const printableReport: TestReportData | null = useMemo(() => {
    if (screen === 'results' && resultState) {
      return resultState.reportData;
    }
    if (selectedCompletedSession) {
      if (selectedCompletedSession.reportData) {
        return {
          ...selectedCompletedSession.reportData,
          userName:
            selectedCompletedSession.reportData.userName.trim() ||
            settings.userName.trim() ||
            'Guest',
        };
      }
      const passed =
        selectedCompletedSession.accuracy >= 94 &&
        selectedCompletedSession.netWpm >= 30;
      const estimatedGrossStrokes = Math.max(
        selectedCompletedSession.characters,
        selectedCompletedSession.wpm *
          5 *
          Math.max(1, Math.round(selectedCompletedSession.durationSec / 60))
      );
      return {
        id: selectedCompletedSession.id,
        userName: settings.userName.trim() || 'Guest',
        testTitle: selectedCompletedSession.title,
        timestamp: selectedCompletedSession.timestamp,
        timeUsedSec: selectedCompletedSession.durationSec,
        totalDurationSec: Math.max(60, selectedCompletedSession.durationSec),
        grossWpm: selectedCompletedSession.wpm,
        netWpm: selectedCompletedSession.netWpm,
        accuracy: selectedCompletedSession.accuracy,
        passed,
        passAccuracy: 94,
        passNetWpm: 30,
        grossStrokes: estimatedGrossStrokes,
        wordErrorCount: selectedCompletedSession.errors,
        wordBreakdown: [],
      };
    }
    return null;
  }, [resultState, screen, selectedCompletedSession, settings.userName]);

  const printableTarget = printableReport
    ? {
        title: printableReport.testTitle,
        dateStr: new Date(printableReport.timestamp).toLocaleString(),
        timeUsed: formatDuration(printableReport.timeUsedSec),
        grossWpm: printableReport.grossWpm,
        netWpm: printableReport.netWpm,
        accuracy: printableReport.accuracy,
        passed: printableReport.passed,
        passAccuracy: printableReport.passAccuracy,
        passNetWpm: printableReport.passNetWpm,
        errors: printableReport.wordErrorCount,
      }
    : null;

  return (
    <div
      ref={classicRootRef}
      className={
        isFullscreen
          ? 'fixed inset-0 z-50 flex h-screen w-screen flex-col overflow-y-auto bg-[#EEF3F8] px-5 py-4 print:static print:h-auto print:w-auto print:overflow-visible print:bg-white print:p-0 sm:px-10 sm:py-6'
          : 'relative overflow-hidden rounded-2xl border border-[#CEDBE8] bg-[#EEF3F8] px-4 py-6 print:overflow-visible print:border-0 print:bg-white print:p-0 sm:px-8 sm:py-8'
      }
    >
      {/* Dedicated Full-Page Printable Results Report or Certificate */}
      {activeModal === 'results' && printableReport ? (
        <div className="relative z-20 -mx-4 -my-6 sm:-mx-8 sm:-my-8 print:m-0">
          <PrintableResultsReport
            report={printableReport}
            onClose={() => setActiveModal(null)}
          />
        </div>
      ) : activeModal === 'certificate' && printableReport ? (
        <div className="relative z-20 -mx-4 -my-6 sm:-mx-8 sm:-my-8 print:m-0">
          <PrintableCertificate
            report={printableReport}
            onClose={() => setActiveModal(null)}
          />
        </div>
      ) : (
        <>
      {/* Decorative Royal-Blue Corner Arcs */}
      <svg
        className="pointer-events-none absolute -top-10 -right-10 h-56 w-56 opacity-90"
        viewBox="0 0 200 200"
        fill="none"
        aria-hidden="true"
      >
        <path
          d="M 40 0 A 160 160 0 0 0 200 160"
          stroke="#0078D7"
          strokeWidth="16"
          fill="none"
        />
        <path
          d="M 90 0 A 110 110 0 0 0 200 110"
          stroke="#63ACE5"
          strokeWidth="6"
          fill="none"
        />
      </svg>
      <svg
        className="pointer-events-none absolute -bottom-12 -left-12 h-52 w-52 opacity-85"
        viewBox="0 0 200 200"
        fill="none"
        aria-hidden="true"
      >
        <path
          d="M 0 45 A 155 155 0 0 1 155 200"
          stroke="#0078D7"
          strokeWidth="14"
          fill="none"
        />
      </svg>

      {/* Top-Left Classic Header */}
      <div
        className={`relative z-20 mx-auto mb-3 flex w-full flex-wrap items-center justify-between gap-2.5 ${
          isFullscreen ? 'max-w-[1280px]' : 'max-w-[960px]'
        }`}
      >
        <div className="flex items-center gap-2.5">
          <DottedTLogo size={36} />
          <span className="text-xl font-extrabold italic tracking-tight text-[#0078D7] sm:text-2xl">
            TypeSprint
          </span>
        </div>

        <QuickSoundSwitcher
          soundTheme={settings.soundTheme}
          onSelectSoundTheme={onSelectSoundTheme}
          variant="classic"
        />
      </div>

      {/* Centered Desktop-Style White Window Card */}
      <div
        className={`relative z-10 mx-auto flex w-full flex-col overflow-hidden rounded-lg border border-[#B9CADC] bg-white shadow-[0_12px_32px_rgba(15,40,80,0.16)] md:flex-row ${
          isFullscreen ? 'max-w-[1280px] flex-1 min-h-0' : 'min-h-[560px] max-w-[960px]'
        }`}
      >
        {/* LEFT PANEL */}
        <div className="flex min-w-0 flex-1 flex-col justify-between bg-white p-6 sm:p-7">
          {screen === 'setup' && (
            <div className="flex h-full flex-col justify-between gap-4">
              <div>
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <h2 className="text-2xl font-normal tracking-tight text-[#1E293B]">
                    Typing Test
                  </h2>

                  {/* Candidate / User Name Input */}
                  <div className="flex items-center gap-2">
                    <label
                      htmlFor="classic-candidate-name"
                      className="text-xs font-bold text-[#1E3A5F]"
                    >
                      Candidate Name:
                    </label>
                    <input
                      id="classic-candidate-name"
                      type="text"
                      value={settings.userName}
                      onChange={(e) => onUpdateUserName(e.target.value)}
                      onBlur={() => {
                        if (!settings.userName.trim()) {
                          onUpdateUserName('Guest');
                        }
                      }}
                      placeholder="Guest"
                      className="w-40 rounded-xs border border-[#9BB8D8] bg-white px-2.5 py-1 text-xs font-semibold text-slate-900 outline-none focus:border-[#0078D7] focus:ring-1 focus:ring-[#0078D7]"
                    />
                  </div>
                </div>

                {/* Step 1: Test Text */}
                <div className="mt-4 flex items-start gap-4">
                  <span className="w-6 shrink-0 text-right text-3xl font-light leading-none text-[#7CB5EC] select-none">
                    1
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="mb-1.5 flex items-center justify-between gap-2">
                      <span className="text-sm font-bold text-[#1E293B]">Test Text</span>
                      <button
                        type="button"
                        onClick={() => {
                          setEditingCustomId(null);
                          setConfirmDeleteId(null);
                          setBuilderError(null);
                          setSelectedPassageId('classic-custom');
                          setDurationMin(customPassageMeta?.defaultDurationMin ?? 3);
                        }}
                        className="inline-flex items-center gap-1 rounded-xs border border-[#8DB6E8] bg-[#EEF6FF] px-2 py-0.5 text-[11px] font-bold text-[#0F62C5] transition hover:bg-[#DCEBFF]"
                      >
                        <Plus className="h-3 w-3" />
                        Create Custom Test
                      </button>
                    </div>
                    <div className="h-40 overflow-y-auto rounded-xs border border-[#9BB8D8] bg-white p-0.5 text-[13px]">
                      {builtInPassages.map((passage) => {
                        const isSelected = passage.id === selectedPassageId;
                        return (
                          <button
                            key={passage.id}
                            type="button"
                            onClick={() => {
                              setSelectedPassageId(passage.id);
                              setDurationMin(passage.defaultDurationMin);
                              setEditingCustomId(null);
                              setConfirmDeleteId(null);
                              setBuilderError(null);
                            }}
                            className={`block w-full truncate px-2.5 py-1 text-left transition-colors ${
                              isSelected
                                ? 'bg-[#0078D7] font-semibold text-white'
                                : 'text-slate-800 hover:bg-[#EAF3FC]'
                            }`}
                          >
                            {passage.title}
                          </button>
                        );
                      })}

                      {customTests.map((custom) => {
                        const isSelected = custom.id === selectedPassageId;
                        const isConfirmingDelete = confirmDeleteId === custom.id;
                        return (
                          <div
                            key={custom.id}
                            className={`flex items-center justify-between gap-1.5 px-2 py-1 transition-colors ${
                              isSelected
                                ? 'bg-[#0078D7] text-white'
                                : 'text-slate-800 hover:bg-[#EAF3FC]'
                            }`}
                          >
                            <button
                              type="button"
                              onClick={() => {
                                setSelectedPassageId(custom.id);
                                setEditingCustomId(null);
                                setConfirmDeleteId(null);
                                setBuilderError(null);
                              }}
                              title={custom.title}
                              className={`min-w-0 flex-1 truncate text-left ${
                                isSelected ? 'font-semibold text-white' : ''
                              }`}
                            >
                              [Custom] {custom.title}
                            </button>

                            {isSelected && (
                              <div className="flex shrink-0 items-center gap-1">
                                {isConfirmingDelete ? (
                                  <>
                                    <span className="text-[10px] font-semibold text-white/90">
                                      Delete?
                                    </span>
                                    <button
                                      type="button"
                                      onClick={() => {
                                        onDeleteCustomTest(custom.id);
                                        setConfirmDeleteId(null);
                                        if (editingCustomId === custom.id) {
                                          setEditingCustomId(null);
                                        }
                                        if (selectedPassageId === custom.id) {
                                          setSelectedPassageId(
                                            builtInPassages[0]?.id ?? 'classic-ssc-chsl'
                                          );
                                        }
                                      }}
                                      className="rounded-xs bg-rose-600 px-1.5 py-0.5 text-[10px] font-bold text-white hover:bg-rose-500"
                                    >
                                      Yes
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => setConfirmDeleteId(null)}
                                      className="rounded-xs bg-white/20 px-1.5 py-0.5 text-[10px] font-bold text-white hover:bg-white/30"
                                    >
                                      No
                                    </button>
                                  </>
                                ) : (
                                  <>
                                    <button
                                      type="button"
                                      onClick={() => {
                                        setConfirmDeleteId(null);
                                        setBuilderError(null);
                                        setEditingCustomId(custom.id);
                                      }}
                                      title="Edit custom test"
                                      className="inline-flex items-center gap-0.5 rounded-xs bg-white/20 px-1.5 py-0.5 text-[10px] font-bold text-white hover:bg-white/30"
                                    >
                                      <Pencil className="h-2.5 w-2.5" />
                                      Edit
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => setConfirmDeleteId(custom.id)}
                                      title="Delete custom test"
                                      className="inline-flex items-center gap-0.5 rounded-xs bg-white/20 px-1.5 py-0.5 text-[10px] font-bold text-white hover:bg-rose-500"
                                    >
                                      <Trash2 className="h-2.5 w-2.5" />
                                      Delete
                                    </button>
                                  </>
                                )}
                              </div>
                            )}
                          </div>
                        );
                      })}

                      <button
                        type="button"
                        onClick={() => {
                          setSelectedPassageId('classic-custom');
                          setDurationMin(customPassageMeta?.defaultDurationMin ?? 3);
                          setEditingCustomId(null);
                          setConfirmDeleteId(null);
                          setBuilderError(null);
                        }}
                        className={`block w-full truncate px-2.5 py-1 text-left transition-colors ${
                          selectedPassageId === 'classic-custom'
                            ? 'bg-[#0078D7] font-semibold text-white'
                            : 'text-slate-800 hover:bg-[#EAF3FC]'
                        }`}
                      >
                        Custom Text
                      </button>
                    </div>

                    {(selectedPassageId === 'classic-custom' || editingCustomTest !== null) && (
                      <CustomTestBuilder
                        variant="classic"
                        mode={editingCustomTest ? 'edit' : 'create'}
                        draft={customDraft}
                        editingTest={editingCustomTest}
                        externalError={builderError}
                        onChangeDraft={(next) => {
                          setBuilderError(null);
                          onChangeCustomDraft(next);
                        }}
                        onSaveNew={(payload) => {
                          const saved = onSaveNewCustomTest(payload);
                          setBuilderError(null);
                          setEditingCustomId(null);
                          setSelectedPassageId(saved.id);
                        }}
                        onSaveEdit={(id, payload) => {
                          onUpdateCustomTest(id, payload);
                          setBuilderError(null);
                          setEditingCustomId(null);
                          setSelectedPassageId(id);
                        }}
                        onStartImmediately={handleStartCustomImmediately}
                        onCancel={
                          editingCustomTest
                            ? () => {
                                setEditingCustomId(null);
                                setBuilderError(null);
                              }
                            : undefined
                        }
                      />
                    )}

                    <p className="mt-1.5 text-[11px] text-slate-500">
                      {selectedPassage.passSummary}
                    </p>
                  </div>
                </div>

                {/* Step 2: Duration */}
                <div className="mt-4 flex items-center gap-4">
                  <span className="w-6 shrink-0 text-right text-3xl font-light leading-none text-[#7CB5EC] select-none">
                    2
                  </span>
                  <div className="flex flex-wrap items-center gap-3">
                    <label
                      htmlFor="classic-duration-select"
                      className="text-sm font-bold text-[#1E293B]"
                    >
                      Duration
                    </label>
                    <select
                      id="classic-duration-select"
                      value={durationMin}
                      onChange={(e) => setDurationMin(Number(e.target.value))}
                      className="rounded-xs border border-[#9BB8D8] bg-white px-3 py-1 text-sm text-slate-800 outline-none focus:border-[#0078D7]"
                    >
                      {DURATION_OPTIONS.map((min) => (
                        <option key={min} value={min}>
                          {min} min.
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Step 3: Start Test */}
                <div className="mt-4 flex items-center gap-4">
                  <span className="w-6 shrink-0 text-right text-3xl font-light leading-none text-[#7CB5EC] select-none">
                    3
                  </span>
                  <button
                    type="button"
                    onClick={handleStartTest}
                    className="rounded-md bg-[#0F62C5] px-7 py-1.5 text-sm font-bold text-white shadow-xs transition hover:bg-[#0B52A8] active:translate-y-px"
                  >
                    Start test
                  </button>
                </div>
              </div>

              <div>
                {/* Thin Horizontal Blue Divider */}
                <hr className="my-3 border-t border-[#8DB6E8]" />

                {/* Bottom Completed Tests & 3 Action Buttons */}
                <div className="grid gap-4 sm:grid-cols-[1fr_210px]">
                  <div>
                    <div className="mb-1.5 text-sm font-bold text-[#1E293B]">
                      Completed Tests
                    </div>
                    <div className="h-28 overflow-y-auto rounded-xs border border-[#9BB8D8] bg-white p-0.5 text-xs">
                      {completedTests.length === 0 ? (
                        <div className="flex h-full items-center justify-center text-slate-400">
                          No completed tests yet
                        </div>
                      ) : (
                        completedTests.map((session) => {
                          const isSel = selectedCompletedSession?.id === session.id;
                          return (
                            <button
                              key={session.id}
                              type="button"
                              onClick={() => setSelectedCompletedId(session.id)}
                              className={`flex w-full items-center justify-between gap-2 px-2 py-1 text-left ${
                                isSel
                                  ? 'bg-[#0078D7] text-white'
                                  : 'text-slate-700 hover:bg-[#EAF3FC]'
                              }`}
                            >
                              <span className="truncate font-medium">
                                {new Date(session.timestamp).toLocaleDateString()} —{' '}
                                {session.title}
                              </span>
                              <span className="shrink-0 font-bold">
                                {session.netWpm} wpm ({session.accuracy}%)
                              </span>
                            </button>
                          );
                        })
                      )}
                    </div>
                  </div>

                  <div className="flex flex-col justify-end gap-2">
                    <button
                      type="button"
                      disabled={!selectedCompletedSession}
                      onClick={() => setActiveModal('results')}
                      className="rounded-full border border-[#8DB6E8] bg-white px-3.5 py-1.5 text-left text-xs font-semibold text-[#0F62C5] transition hover:bg-[#EEF6FF] disabled:cursor-not-allowed disabled:opacity-45"
                    >
                      ▸ View & Print Results
                    </button>
                    <button
                      type="button"
                      disabled={!selectedCompletedSession}
                      onClick={() => setActiveModal('certificate')}
                      className="rounded-full border border-[#8DB6E8] bg-white px-3.5 py-1.5 text-left text-xs font-semibold text-[#0F62C5] transition hover:bg-[#EEF6FF] disabled:cursor-not-allowed disabled:opacity-45"
                    >
                      ▸ View & Print Certificate
                    </button>
                    <button
                      type="button"
                      disabled={!selectedCompletedSession}
                      onClick={() => setActiveModal('assessment')}
                      className="rounded-full border border-[#8DB6E8] bg-white px-3.5 py-1.5 text-left text-xs font-semibold text-[#0F62C5] transition hover:bg-[#EEF6FF] disabled:cursor-not-allowed disabled:opacity-45"
                    >
                      ▸ View & Print Assessment Report
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {screen === 'active' && (
            <div className="flex h-full flex-col justify-between gap-4">
              {/* Top Reference Passage */}
              <div
                style={{ fontFamily: 'Georgia, Cambria, "Times New Roman", serif' }}
                className={`${
                  isFullscreen ? 'flex-1 min-h-[160px]' : 'h-[235px]'
                } overflow-y-auto rounded-xs border border-[#DCE6F2] bg-white p-4 text-[18px] leading-[1.75] text-[#222222]`}
              >
                {tokens.map((tok, idx) => {
                  const isTyped = idx < typedWords.length;
                  const isCurrent = idx === typedWords.length;
                  return (
                    <span key={idx}>
                      <span
                        ref={isCurrent ? activeRefWordRef : undefined}
                        className={
                          isTyped
                            ? 'text-[#5A7D2A]'
                            : isCurrent
                            ? 'border-b-2 border-[#3B5BDB] text-[#111827]'
                            : 'text-[#222222]'
                        }
                      >
                        {tok.word}
                      </span>
                      {tok.endsParagraph ? (
                        <>
                          <span className="ml-0.5 text-sm text-slate-400 select-none">↵</span>
                          <br />
                        </>
                      ) : (
                        ' '
                      )}
                    </span>
                  );
                })}
              </div>

              {/* Thin Horizontal Blue Separator */}
              <hr className="border-t border-[#7AA7E0]" />

              {/* Bottom Interactive Typing Area */}
              <div
                ref={typingBoxRef}
                tabIndex={0}
                onKeyDown={handleTypingKeyDown}
                style={{ fontFamily: 'Georgia, Cambria, "Times New Roman", serif' }}
                className={`relative ${
                  isFullscreen ? 'flex-1 min-h-[160px]' : 'h-[220px]'
                } cursor-text overflow-y-auto rounded-xs border border-[#B8CEE6] bg-white p-4 text-[18px] leading-[1.75] text-[#1E293B] outline-none focus:border-[#0078D7] focus:ring-2 focus:ring-[#DCE9F9]`}
              >
                {typedWords.length === 0 && currentInput.length === 0 && (
                  <span className="pointer-events-none text-sm italic text-slate-400">
                    Click here and start typing — timer starts on your first keystroke...{' '}
                  </span>
                )}

                {typedWords.map((entry, idx) => {
                  const endsParagraph = tokens[idx]?.endsParagraph;
                  return (
                    <span key={idx}>
                      <span
                        className={
                          entry.isCorrect
                            ? 'text-[#1E293B]'
                            : 'border-b-2 border-red-600 text-red-700'
                        }
                      >
                        {entry.typed}
                      </span>
                      {endsParagraph ? <br /> : ' '}
                    </span>
                  );
                })}

                {/* Current word being typed + blinking cursor */}
                <span className="text-[#1E293B]">{currentInput}</span>
                <span
                  ref={activeTypedCursorRef}
                  className="animate-caret inline-block h-[1.15em] w-[2px] translate-y-[2px] bg-[#0F62C5]"
                />
              </div>
            </div>
          )}

          {screen === 'results' && resultState && (
            <div className="flex h-full flex-col justify-between gap-3">
              <div>
                <h2 className="text-2xl font-normal tracking-tight text-[#1E293B]">
                  Typing Test Results
                </h2>

                {/* Pass / Not Passed Status */}
                <div className="mt-3 flex items-start gap-3">
                  {resultState.passed ? (
                    <div className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-emerald-100 text-emerald-600">
                      <CheckCircle2 className="h-5 w-5" />
                    </div>
                  ) : (
                    <div className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-xs bg-amber-100 text-amber-600">
                      <AlertTriangle className="h-5 w-5 fill-amber-400 text-amber-900" />
                    </div>
                  )}
                  <div>
                    <div className="text-base font-bold text-[#1E293B]">
                      {resultState.passed ? 'Test Passed!' : 'Test Not Passed'}
                    </div>
                    <div className="text-xs text-slate-600">
                      For more information please look at the details.
                    </div>
                  </div>
                </div>

                <hr className="my-3 border-t border-[#8DB6E8]" />

                {/* Metrics List */}
                <div className="grid max-w-sm grid-cols-[130px_1fr] gap-y-1.5 text-sm">
                  <span className="text-slate-600">Time Used</span>
                  <span className="font-bold text-slate-900">
                    {formatDuration(resultState.timeUsedSec)}
                  </span>

                  <span className="text-slate-600">Gross Speed</span>
                  <span className="font-bold text-slate-900">
                    {resultState.grossWpm} wpm
                  </span>

                  <span className="text-slate-600">Accuracy</span>
                  <span
                    className={`font-bold ${
                      resultState.accuracy >= resultState.passage.passAccuracy
                        ? 'text-emerald-700'
                        : 'text-rose-700'
                    }`}
                  >
                    {resultState.accuracy} %
                  </span>

                  <span className="text-slate-600">Net Speed</span>
                  <span
                    className={`font-bold ${
                      resultState.netWpm >= resultState.passage.passNetWpm
                        ? 'text-emerald-700'
                        : 'text-rose-700'
                    }`}
                  >
                    {resultState.netWpm} wpm
                  </span>
                </div>

                <hr className="my-3 border-t border-[#8DB6E8]" />

                {/* Your Difficult Keys Chart */}
                <div>
                  <div className="mb-1.5 text-sm font-bold text-[#1E293B]">
                    Your Difficult Keys
                  </div>
                  <div className="relative flex h-36 rounded-xs border border-[#9BB8D8] bg-white px-3 pt-2 pb-6">
                    {/* 3 Horizontal Green-Ruled Tiers */}
                    <div className="relative flex flex-1 flex-col justify-between border-b border-slate-400">
                      <div className="border-t border-dashed border-[#5CB85C]" />
                      <div className="border-t border-dashed border-[#5CB85C]" />
                      <div className="border-t border-dashed border-[#5CB85C]" />

                      {/* Bars along bottom axis */}
                      {resultState.difficultKeys.length === 0 ? (
                        <div className="absolute inset-0 flex items-center justify-center text-xs text-slate-400">
                          Great accuracy — no difficult keys recorded in this test!
                        </div>
                      ) : (
                        <div className="absolute inset-0 flex items-end gap-3 px-2">
                          {resultState.difficultKeys.map((dk) => {
                            const heightPct = Math.min(100, Math.max(18, dk.errorPct * 1.4));
                            const barColor =
                              heightPct >= 66
                                ? 'bg-[#D9534F]'
                                : heightPct >= 34
                                ? 'bg-[#F0AD4E]'
                                : 'bg-[#5CB85C]';
                            return (
                              <div
                                key={dk.key}
                                className="relative flex h-full w-6 flex-col items-center justify-end"
                                title={`Key "${dk.key.toUpperCase()}": ${dk.errors} errors (${dk.errorPct}%)`}
                              >
                                <div
                                  style={{ height: `${heightPct}%` }}
                                  className={`w-4 rounded-t-xs ${barColor}`}
                                />
                                <span className="absolute -bottom-5 font-mono text-[11px] font-bold text-slate-700 uppercase">
                                  {dk.key}
                                </span>
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </div>

                    {/* Right Axis Tier Labels */}
                    <div className="ml-3 flex w-20 flex-col justify-between text-right text-[11px] font-semibold">
                      <span className="text-[#C9302C]">Problematic</span>
                      <span className="text-[#D97706]">Difficult</span>
                      <span className="text-[#2E9D44]">OK</span>
                    </div>
                  </div>

                  {resultState.difficultKeys.length > 0 && (
                    <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2">
                      <span className="text-[11px] text-slate-600">
                        Problem keys:{' '}
                        <strong className="font-mono text-slate-800 uppercase">
                          {resultState.difficultKeys.map((dk) => dk.key).join(', ')}
                        </strong>
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          handlePracticeProblemKeys(
                            resultState.difficultKeys.map((dk) => dk.key)
                          )
                        }
                        className="inline-flex items-center gap-1.5 rounded-sm bg-[#0F62C5] px-3 py-1 text-xs font-bold text-white shadow-2xs transition hover:bg-[#0B52A8]"
                      >
                        <Target className="h-3.5 w-3.5" />
                        Practice Problem Keys
                      </button>
                    </div>
                  )}
                </div>
              </div>

              <div>
                <hr className="my-3 border-t border-[#8DB6E8]" />
                <button
                  type="button"
                  onClick={() => setActiveModal('results')}
                  className="rounded-full border border-[#8DB6E8] bg-white px-4 py-1.5 text-xs font-semibold text-[#0F62C5] hover:bg-[#EEF6FF]"
                >
                  ▸ View & Print Results
                </button>
              </div>
            </div>
          )}
        </div>

        {/* RIGHT SIDEBAR (width: 230px) */}
        <div
          className={`relative flex w-full shrink-0 flex-col justify-between border-t border-[#C8D6E5] p-5 md:w-[230px] md:border-t-0 md:border-l ${
            screen === 'setup' ? 'bg-[#F2F4F7]' : 'bg-[#DCE9F9]'
          }`}
        >
          {/* Top-right Blue Maximize/Restore & [x] Close Buttons */}
          <div className="absolute top-2.5 right-2.5 flex items-center gap-1.5">
            <button
              type="button"
              onClick={toggleFullscreen}
              title={isFullscreen ? 'Restore window size' : 'Maximize to fullscreen'}
              aria-label={isFullscreen ? 'Restore window size' : 'Maximize to fullscreen'}
              className="flex h-6 w-6 items-center justify-center rounded-xs bg-[#0078D7] text-white shadow-xs transition hover:bg-[#005EA8]"
            >
              {isFullscreen ? (
                <svg
                  width="12"
                  height="12"
                  viewBox="0 0 12 12"
                  fill="none"
                  aria-hidden="true"
                >
                  <rect
                    x="3.5"
                    y="1.5"
                    width="7"
                    height="7"
                    stroke="currentColor"
                    strokeWidth="1.4"
                  />
                  <rect
                    x="1.5"
                    y="3.5"
                    width="7"
                    height="7"
                    fill="#0078D7"
                    stroke="currentColor"
                    strokeWidth="1.4"
                  />
                </svg>
              ) : (
                <svg
                  width="12"
                  height="12"
                  viewBox="0 0 12 12"
                  fill="none"
                  aria-hidden="true"
                >
                  <rect
                    x="1.75"
                    y="1.75"
                    width="8.5"
                    height="8.5"
                    stroke="currentColor"
                    strokeWidth="1.5"
                  />
                  <line
                    x1="1.75"
                    y1="3.2"
                    x2="10.25"
                    y2="3.2"
                    stroke="currentColor"
                    strokeWidth="1.2"
                  />
                </svg>
              )}
            </button>
            <button
              type="button"
              onClick={() => {
                if (screen === 'setup') {
                  if (document.fullscreenElement === classicRootRef.current) {
                    document.exitFullscreen().catch(() => {});
                  }
                  setIsFullscreen(false);
                  onSelectTab('studying');
                } else {
                  setScreen('setup');
                }
              }}
              title={screen === 'setup' ? 'Close Typing Test' : 'Return to Test Setup'}
              className="flex h-6 w-6 items-center justify-center rounded-xs bg-[#0078D7] text-white shadow-xs transition hover:bg-[#005EA8]"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {screen === 'setup' && (
            <>
              <nav className="mt-7 flex flex-col gap-0.5">
                {CLASSIC_MENU.map((item) => (
                  <button
                    key={item.label}
                    type="button"
                    onClick={item.onClick}
                    className={`flex items-center justify-between rounded-sm px-3 py-2 text-left text-xs font-bold tracking-wide transition ${
                      item.active
                        ? 'bg-gradient-to-r from-[#DCEBFF] to-[#B7D7FB] text-[#0B4F9E] ring-1 ring-[#8DB6E8]'
                        : 'text-[#334155] hover:bg-[#E4E8EE]'
                    }`}
                  >
                    <span>{item.label}</span>
                    {item.active && (
                      <ArrowRightCircle className="h-4 w-4 text-[#0078D7]" />
                    )}
                  </button>
                ))}
              </nav>

              <div className="mt-6 flex items-center gap-2 border-t border-[#D6DCE5] pt-3">
                <DottedTLogo size={24} />
                <span className="text-xs font-extrabold italic text-[#0078D7]">
                  TypeSprint
                </span>
              </div>
            </>
          )}

          {screen === 'active' && (
            <>
              <div className="mt-8 text-center">
                <div className="text-xs font-bold tracking-wide text-[#1E3A5F] uppercase">
                  Time
                </div>
                <div className="mt-1 font-mono text-3xl font-extrabold text-[#0F294A]">
                  {formatDuration(remainingSec)}
                </div>

                <div className="mt-5">
                  <OvalCountdownPie progress={pieProgress} />
                </div>

                <div className="mt-3 text-[11px] font-medium text-[#335A8A]">
                  {elapsedMs === 0 ? 'Starts on first key' : 'Test in progress'}
                </div>
              </div>

              <div className="mt-6 flex flex-col gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    const finalElapsed = startTimestampRef.current
                      ? performance.now() - startTimestampRef.current
                      : 1000;
                    finalizeActiveTest(
                      typedWords,
                      currentInput,
                      finalElapsed,
                      totalTypedChars,
                      errorKeystrokes
                    );
                  }}
                  className="w-full rounded-md bg-[#0F62C5] py-2 text-sm font-bold text-white shadow-xs hover:bg-[#0B52A8]"
                >
                  Next
                </button>
                <button
                  type="button"
                  onClick={() => setScreen('setup')}
                  className="w-full rounded-md border border-[#0F62C5] bg-white py-2 text-sm font-bold text-[#0F62C5] hover:bg-[#F1F7FF]"
                >
                  Cancel
                </button>
              </div>
            </>
          )}

          {screen === 'results' && resultState && (
            <>
              <div className="mt-8 space-y-3 text-xs leading-relaxed text-[#1E3A5F]">
                <div className="flex items-center gap-1.5 text-sm font-bold text-[#0B4F9E]">
                  <Info className="h-4 w-4 text-[#0078D7]" />
                  <span>Comment</span>
                </div>

                {resultState.passed ? (
                  <p className="rounded-xs border border-[#A3D9A5] bg-[#EAF8EB] p-2.5 text-[#1E5E24]">
                    Congratulations! You met both the accuracy requirement (
                    {resultState.passage.passAccuracy}%) and net speed target (
                    {resultState.passage.passNetWpm} wpm).
                  </p>
                ) : (
                  <div className="space-y-2">
                    {resultState.accuracy < resultState.passage.passAccuracy && (
                      <p>
                        To pass this exam your accuracy should have been at least{' '}
                        <strong>{resultState.passage.passAccuracy}%</strong>.
                      </p>
                    )}
                    {resultState.netWpm < resultState.passage.passNetWpm && (
                      <p>
                        To pass this exam your typing speed should have been at least{' '}
                        <strong>{resultState.passage.passNetWpm} wpm (Net Speed)</strong>.
                      </p>
                    )}
                  </div>
                )}
              </div>

              <div className="mt-6 flex flex-col gap-2.5">
                <button
                  type="button"
                  onClick={handleSaveAndExitResults}
                  className="w-full rounded-md bg-[#0F62C5] py-2 text-sm font-bold text-white shadow-xs hover:bg-[#0B52A8]"
                >
                  OK
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setResultState(null);
                    setScreen('setup');
                  }}
                  className="w-full rounded-md border border-[#0F62C5] bg-white py-2 text-sm font-bold text-[#0F62C5] hover:bg-[#F1F7FF]"
                >
                  Cancel
                </button>
              </div>
            </>
          )}
        </div>
      </div>

      {/* Printable Modals & About Modal */}
      {activeModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs">
          <div className="w-full max-w-xl rounded-xl border border-[#B9CADC] bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <div className="flex items-center gap-2">
                <DottedTLogo size={28} />
                <h3 className="text-base font-bold text-[#0F294A]">
                  {activeModal === 'results' && 'Typing Test Results Report'}
                  {activeModal === 'certificate' && 'TypeSprint Certificate'}
                  {activeModal === 'assessment' && 'Detailed Assessment Report'}
                  {activeModal === 'about' && 'About TypeSprint'}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setActiveModal(null)}
                className="rounded-md p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {activeModal === 'about' ? (
              <div className="mt-4 space-y-4">
                <div className="flex flex-wrap gap-1.5 border-b border-slate-200 pb-2.5">
                  {(
                    [
                      { id: 'about', label: 'About' },
                      { id: 'privacy', label: 'Privacy Policy' },
                      { id: 'terms', label: 'Terms of Use' },
                      { id: 'contact', label: 'Contact Us' },
                    ] as const
                  ).map((tab) => (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setAboutTab(tab.id)}
                      className={`rounded-md px-3 py-1.5 text-xs font-bold transition ${
                        aboutTab === tab.id
                          ? 'bg-[#0078D7] text-white'
                          : 'bg-slate-100 text-slate-600 hover:bg-slate-200 hover:text-slate-900'
                      }`}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>

                {aboutTab === 'about' && (
                  <div className="space-y-2 text-sm text-slate-600">
                    <p>
                      <strong>TypeSprint</strong> combines a classic TypingMaster 12 assessment
                      interface with modern touch-typing lessons, arcade speed games, custom
                      weak-key drills, and live analytics.
                    </p>
                    <p className="text-xs text-slate-500">
                      Candidate: {settings.userName} • Speed Goal: {settings.goalWpm} WPM
                    </p>
                  </div>
                )}

                {aboutTab === 'privacy' && (
                  <div className="max-h-72 space-y-3 overflow-y-auto pr-1 text-xs leading-relaxed text-slate-600">
                    {PRIVACY_SECTIONS.map((sec) => (
                      <div key={sec.heading}>
                        <div className="font-bold text-slate-800">{sec.heading}</div>
                        <p className="mt-0.5">{sec.body}</p>
                      </div>
                    ))}
                    {onNavigateRoute && (
                      <button
                        type="button"
                        onClick={() => {
                          setActiveModal(null);
                          onNavigateRoute('privacy-policy');
                        }}
                        className="mt-2 inline-block font-bold text-[#0078D7] hover:underline"
                      >
                        Open full Privacy Policy page →
                      </button>
                    )}
                  </div>
                )}

                {aboutTab === 'terms' && (
                  <div className="max-h-72 space-y-3 overflow-y-auto pr-1 text-xs leading-relaxed text-slate-600">
                    {TERMS_SECTIONS.map((sec) => (
                      <div key={sec.heading}>
                        <div className="font-bold text-slate-800">{sec.heading}</div>
                        <p className="mt-0.5">{sec.body}</p>
                      </div>
                    ))}
                    {onNavigateRoute && (
                      <button
                        type="button"
                        onClick={() => {
                          setActiveModal(null);
                          onNavigateRoute('terms-of-use');
                        }}
                        className="mt-2 inline-block font-bold text-[#0078D7] hover:underline"
                      >
                        Open full Terms of Use page →
                      </button>
                    )}
                  </div>
                )}

                {aboutTab === 'contact' && (
                  <div className="space-y-3 text-xs leading-relaxed text-slate-600">
                    <p>
                      Need help with TypeSprint, want to report an issue, or suggest a new exam
                      practice passage? Reach out anytime.
                    </p>
                    <div className="rounded-lg border border-slate-200 bg-slate-50 p-3">
                      <div className="font-bold text-slate-800">Support Email</div>
                      <a
                        href={`mailto:${SITE_BRAND.supportEmail}`}
                        className="mt-0.5 inline-block font-semibold text-[#0078D7] hover:underline"
                      >
                        {SITE_BRAND.supportEmail}
                      </a>
                    </div>
                    {onNavigateRoute && (
                      <button
                        type="button"
                        onClick={() => {
                          setActiveModal(null);
                          onNavigateRoute('contact');
                        }}
                        className="inline-block font-bold text-[#0078D7] hover:underline"
                      >
                        Open Contact Us form →
                      </button>
                    )}
                  </div>
                )}
              </div>
            ) : printableTarget ? (
              <div className="mt-4 space-y-4">
                {activeModal === 'certificate' ? (
                  <div className="rounded-xl border-4 border-double border-amber-300 bg-gradient-to-br from-amber-50/60 via-white to-sky-50/70 p-6 text-center">
                    <div className="text-xs font-bold tracking-[0.2em] text-amber-700 uppercase">
                      Certificate of Typing Proficiency
                    </div>
                    <div className="mt-2 text-2xl font-extrabold text-slate-900">
                      {settings.userName}
                    </div>
                    <p className="mt-2 text-sm text-slate-600">
                      Completed <strong>{printableTarget.title}</strong> with a Net Speed of{' '}
                      <strong className="text-[#0078D7]">{printableTarget.netWpm} WPM</strong> and{' '}
                      <strong className="text-emerald-700">{printableTarget.accuracy}%</strong>{' '}
                      accuracy.
                    </p>
                    <div className="mt-3 text-xs text-slate-400">
                      Issued {printableTarget.dateStr}
                    </div>
                  </div>
                ) : (
                  <div className="space-y-3 text-sm">
                    <div className="rounded-lg bg-slate-50 p-3 ring-1 ring-slate-200">
                      <div className="text-xs font-bold text-slate-400 uppercase">
                        Candidate & Test
                      </div>
                      <div className="mt-1 font-bold text-slate-900">
                        {settings.userName} — {printableTarget.title}
                      </div>
                      <div className="text-xs text-slate-500">{printableTarget.dateStr}</div>
                    </div>

                    <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                      <div className="rounded-lg border border-slate-200 p-2.5">
                        <div className="text-[11px] text-slate-500">Time Used</div>
                        <div className="font-bold text-slate-900">
                          {printableTarget.timeUsed}
                        </div>
                      </div>
                      <div className="rounded-lg border border-slate-200 p-2.5">
                        <div className="text-[11px] text-slate-500">Gross Speed</div>
                        <div className="font-bold text-slate-900">
                          {printableTarget.grossWpm} wpm
                        </div>
                      </div>
                      <div className="rounded-lg border border-slate-200 p-2.5">
                        <div className="text-[11px] text-slate-500">Accuracy</div>
                        <div className="font-bold text-emerald-700">
                          {printableTarget.accuracy}%
                        </div>
                      </div>
                      <div className="rounded-lg border border-slate-200 p-2.5">
                        <div className="text-[11px] text-slate-500">Net Speed</div>
                        <div className="font-bold text-[#0078D7]">
                          {printableTarget.netWpm} wpm
                        </div>
                      </div>
                    </div>

                    {activeModal === 'assessment' && (
                      <div className="rounded-lg border border-sky-200 bg-sky-50/60 p-3 text-xs text-slate-700">
                        <strong>Assessment Verdict:</strong>{' '}
                        {printableTarget.passed
                          ? 'Passed exam thresholds cleanly. Maintain steady posture and rhythmic pacing.'
                          : `Below target pass thresholds (${printableTarget.passAccuracy}% accuracy, ${printableTarget.passNetWpm} wpm net speed). Total errors: ${printableTarget.errors}. Recommended: practice weak keys in Custom Review.`}
                      </div>
                    )}
                  </div>
                )}
              </div>
            ) : null}

            <div className="mt-6 flex justify-end gap-2 border-t border-slate-200 pt-3">
              {activeModal !== 'about' && (
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="inline-flex items-center gap-1.5 rounded-md bg-[#0F62C5] px-4 py-1.5 text-xs font-bold text-white hover:bg-[#0B52A8]"
                >
                  <Printer className="h-3.5 w-3.5" />
                  Print
                </button>
              )}
              <button
                type="button"
                onClick={() => setActiveModal(null)}
                className="rounded-md border border-slate-300 bg-white px-4 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-50"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
        </>
      )}
    </div>
  );
}
