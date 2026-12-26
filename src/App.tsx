import { useCallback, useEffect, useMemo, useState } from 'react';
import { QuickSoundSwitcher } from './components/QuickSoundSwitcher';
import { Sidebar } from './components/Sidebar';
import type { TypingResultPayload } from './components/TypingArena';
import { LESSONS } from './data/lessons';
import { CoursesPage } from './pages/CoursesPage';
import { CustomReviewPage } from './pages/CustomReviewPage';
import { GamesPage } from './pages/GamesPage';
import { LegalPages } from './pages/LegalPages';
import { SettingsPage } from './pages/SettingsPage';
import { StatisticsPage } from './pages/StatisticsPage';
import { TypingTestPage } from './pages/TypingTestPage';
import { VerifyCertificatePage } from './pages/VerifyCertificatePage';
import type {
  AppRoute,
  AppState,
  DrillProgressSnapshot,
  GameDifficulty,
  Lesson,
  NavTab,
  SoundTheme,
  TestPassage,
  TestReportData,
  UserSettings,
} from './types/typing';
import {
  getActiveTabForRoute,
  getPathForRoute,
  getTestPresetForRoute,
  isLegalRoute,
  parseRouteFromLocation,
  ROUTE_META,
} from './utils/routing';
import {
  addSession,
  createSessionId,
  INITIAL_STATE,
  loadAppState,
  mergeKeyStats,
  saveAppState,
} from './utils/storage';
import { SOUND_PROFILES } from './utils/sound';

export function App() {
  const [state, setState] = useState<AppState>(() => loadAppState());
  const [activeRoute, setActiveRoute] = useState<AppRoute>(() =>
    parseRouteFromLocation()
  );

  useEffect(() => {
    saveAppState(state);
  }, [state]);

  useEffect(() => {
    const handlePopState = () => {
      setActiveRoute(parseRouteFromLocation());
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  useEffect(() => {
    const meta = ROUTE_META[activeRoute];
    document.title = meta.documentTitle;
    const descEl = document.querySelector('meta[name="description"]');
    if (descEl) {
      descEl.setAttribute('content', meta.metaDescription);
    }
  }, [activeRoute]);

  const navigateTo = useCallback((route: AppRoute) => {
    const targetPath = getPathForRoute(route);
    if (window.location.pathname !== targetPath) {
      window.history.pushState({ route }, '', targetPath);
    }
    setActiveRoute(route);
  }, []);

  const handleSelectTab = useCallback(
    (tab: NavTab) => {
      navigateTo(tab);
    },
    [navigateTo]
  );

  const totalExercises = useMemo(
    () => LESSONS.reduce((sum, l) => sum + l.exercises.length, 0),
    []
  );

  const completedExercises = Object.keys(state.completions).length;

  const avgWpm = useMemo(() => {
    const typingSessions = state.sessions.filter((s) => s.mode !== 'game');
    if (typingSessions.length === 0) return 0;
    return Math.round(
      typingSessions.reduce((sum, s) => sum + s.netWpm, 0) / typingSessions.length
    );
  }, [state.sessions]);

  const handleToggleSound = useCallback(() => {
    setState((prev) => {
      const order = SOUND_PROFILES.map((p) => p.id);
      const nextTheme =
        order[(order.indexOf(prev.settings.soundTheme) + 1) % order.length];
      return {
        ...prev,
        settings: { ...prev.settings, soundTheme: nextTheme },
      };
    });
  }, []);

  const handleSelectSoundTheme = useCallback((soundTheme: SoundTheme) => {
    setState((prev) => ({
      ...prev,
      settings: { ...prev.settings, soundTheme },
    }));
  }, []);

  const handleSelectDrill = useCallback((lessonId: string, drillIndex: number) => {
    setState((prev) => {
      const lesson = LESSONS.find((l) => l.id === lessonId);
      const targetExerciseId = lesson?.exercises[drillIndex]?.id;
      const keepInProgress =
        prev.studyProgress.inProgressDrill &&
        prev.studyProgress.inProgressDrill.exerciseId === targetExerciseId
          ? prev.studyProgress.inProgressDrill
          : prev.studyProgress.inProgressDrill;
      return {
        ...prev,
        studyProgress: {
          ...prev.studyProgress,
          lastLessonId: lessonId,
          lastDrillIndex: drillIndex,
          inProgressDrill: keepInProgress,
        },
      };
    });
  }, []);

  const handleSaveDrillProgress = useCallback((snapshot: DrillProgressSnapshot) => {
    setState((prev) => ({
      ...prev,
      studyProgress: {
        ...prev.studyProgress,
        lastLessonId: snapshot.lessonId,
        lastDrillIndex: snapshot.drillIndex,
        inProgressDrill: snapshot,
      },
    }));
  }, []);

  const handleClearDrillProgress = useCallback(() => {
    setState((prev) => ({
      ...prev,
      studyProgress: {
        ...prev.studyProgress,
        inProgressDrill: null,
      },
    }));
  }, []);

  const handleCompleteExercise = useCallback(
    (
      lesson: Lesson,
      exerciseId: string,
      exerciseTitle: string,
      result: TypingResultPayload
    ) => {
      setState((prev) => {
        const existing = prev.completions[exerciseId];
        const nextComp = {
          bestWpm: Math.max(existing?.bestWpm ?? 0, result.netWpm),
          bestAccuracy: Math.max(existing?.bestAccuracy ?? 0, result.accuracy),
          completedAt: Date.now(),
          attempts: (existing?.attempts ?? 0) + 1,
          stars: Math.max(existing?.stars ?? 1, result.stars) as 1 | 2 | 3,
        };

        const nextCompletions = { ...prev.completions, [exerciseId]: nextComp };

        // Compute per-lesson completion summary & average stars
        const completedInLesson = lesson.exercises
          .map((ex) => nextCompletions[ex.id])
          .filter(Boolean);
        const completedDrills = completedInLesson.length;
        const totalDrills = lesson.exercises.length;
        const lessonBestWpm = completedInLesson.reduce(
          (max, c) => Math.max(max, c.bestWpm),
          0
        );
        const lessonBestAcc = completedInLesson.reduce(
          (max, c) => Math.max(max, c.bestAccuracy),
          0
        );
        const avgStars =
          completedDrills > 0
            ? Math.max(
                1,
                Math.min(
                  3,
                  Math.round(
                    completedInLesson.reduce((s, c) => s + c.stars, 0) / completedDrills
                  )
                )
              )
            : 1;

        // Point lastLessonId / lastDrillIndex to next drill so "Continue" advances smoothly
        const lessonIdx = LESSONS.findIndex((l) => l.id === lesson.id);
        const drillIdx = lesson.exercises.findIndex((e) => e.id === exerciseId);
        let nextLessonId = lesson.id;
        let nextDrillIndex = Math.max(0, drillIdx);
        if (drillIdx >= 0 && drillIdx < lesson.exercises.length - 1) {
          nextDrillIndex = drillIdx + 1;
        } else if (lessonIdx >= 0 && lessonIdx < LESSONS.length - 1) {
          nextLessonId = LESSONS[lessonIdx + 1].id;
          nextDrillIndex = 0;
        }

        const shouldClearSnapshot =
          prev.studyProgress.inProgressDrill?.exerciseId === exerciseId;

        return {
          ...prev,
          completions: nextCompletions,
          studyProgress: {
            ...prev.studyProgress,
            lastLessonId: nextLessonId,
            lastDrillIndex: nextDrillIndex,
            inProgressDrill: shouldClearSnapshot ? null : prev.studyProgress.inProgressDrill,
            lessonCompletions: {
              ...prev.studyProgress.lessonCompletions,
              [lesson.id]: {
                completed: completedDrills === totalDrills,
                bestWpm: lessonBestWpm,
                bestAccuracy: lessonBestAcc,
                stars: avgStars as 1 | 2 | 3,
                completedDrills,
                totalDrills,
                updatedAt: Date.now(),
              },
            },
          },
          keyStats: mergeKeyStats(prev.keyStats, result.keyStatsDelta),
          sessions: addSession(prev.sessions, {
            id: createSessionId(),
            timestamp: Date.now(),
            mode: 'lesson',
            title: `L${lesson.number}: ${exerciseTitle}`,
            wpm: result.wpm,
            netWpm: result.netWpm,
            kpm: result.kpm,
            accuracy: result.accuracy,
            durationSec: result.durationSec,
            characters: result.characters,
            errors: result.errors,
            exerciseId,
            lessonId: lesson.id,
          }),
        };
      });
    },
    []
  );

  const handleCompleteTest = useCallback(
    (
      passage: TestPassage,
      durationLabel: string,
      result: TypingResultPayload,
      reportData?: TestReportData
    ) => {
      setState((prev) => ({
        ...prev,
        keyStats: mergeKeyStats(prev.keyStats, result.keyStatsDelta),
        sessions: addSession(prev.sessions, {
          id: reportData?.id ?? createSessionId(),
          timestamp: reportData?.timestamp ?? Date.now(),
          mode: 'test',
          title: `${passage.title} (${durationLabel})`,
          wpm: result.wpm,
          netWpm: result.netWpm,
          kpm: result.kpm,
          accuracy: result.accuracy,
          durationSec: result.durationSec,
          characters: result.characters,
          errors: result.errors,
          reportData,
        }),
      }));
    },
    []
  );

  const handleSaveClassicTest = useCallback(
    (
      passageTitle: string,
      durationMin: number,
      result: TypingResultPayload,
      reportData?: TestReportData
    ) => {
      setState((prev) => ({
        ...prev,
        keyStats: mergeKeyStats(prev.keyStats, result.keyStatsDelta),
        sessions: addSession(prev.sessions, {
          id: reportData?.id ?? createSessionId(),
          timestamp: reportData?.timestamp ?? Date.now(),
          mode: 'test',
          title: `${passageTitle} (${durationMin} min.)`,
          wpm: result.wpm,
          netWpm: result.netWpm,
          kpm: result.kpm,
          accuracy: result.accuracy,
          durationSec: result.durationSec,
          characters: result.characters,
          errors: result.errors,
          reportData,
        }),
      }));
    },
    []
  );

  const handleUpdateUserName = useCallback((userName: string) => {
    setState((prev) => ({
      ...prev,
      settings: {
        ...prev.settings,
        userName,
      },
    }));
  }, []);

  const handleCompleteReview = useCallback(
    (mode: 'review' | 'custom', title: string, result: TypingResultPayload) => {
      setState((prev) => ({
        ...prev,
        keyStats: mergeKeyStats(prev.keyStats, result.keyStatsDelta),
        sessions: addSession(prev.sessions, {
          id: createSessionId(),
          timestamp: Date.now(),
          mode,
          title,
          wpm: result.wpm,
          netWpm: result.netWpm,
          kpm: result.kpm,
          accuracy: result.accuracy,
          durationSec: result.durationSec,
          characters: result.characters,
          errors: result.errors,
        }),
      }));
    },
    []
  );

  const handleSaveGameScore = useCallback(
    (
      game: 'bubbles' | 'wordRush',
      difficulty: GameDifficulty,
      score: number,
      accuracy: number,
      durationSec: number
    ) => {
      setState((prev) => ({
        ...prev,
        gameHighScores: {
          ...prev.gameHighScores,
          [game]: {
            ...prev.gameHighScores[game],
            [difficulty]: Math.max(prev.gameHighScores[game][difficulty], score),
          },
        },
        sessions: addSession(prev.sessions, {
          id: createSessionId(),
          timestamp: Date.now(),
          mode: 'game',
          title: `${game === 'bubbles' ? 'Bubble Pop' : 'Word Rush'} (${difficulty})`,
          wpm: 0,
          netWpm: 0,
          kpm: 0,
          accuracy,
          durationSec,
          characters: score,
          errors: 0,
        }),
      }));
    },
    []
  );

  const handleUpdateSettings = useCallback((nextSettings: UserSettings) => {
    setState((prev) => ({ ...prev, settings: nextSettings }));
  }, []);

  const handleResetAll = useCallback(() => {
    setState(INITIAL_STATE);
  }, []);

  const headerInfo = ROUTE_META[activeRoute];
  const activeTab = getActiveTabForRoute(activeRoute);
  const testPreset = getTestPresetForRoute(activeRoute);

  return (
    <div className="flex min-h-screen flex-col bg-slate-50 lg:flex-row">
      <Sidebar
        activeTab={activeTab}
        onSelectTab={handleSelectTab}
        settings={state.settings}
        completedExercises={completedExercises}
        totalExercises={totalExercises}
        avgWpm={avgWpm}
      />

      <main className="flex flex-1 flex-col overflow-y-auto print:overflow-visible print:bg-white">
        <header className="border-b border-slate-200 bg-white px-6 py-4 print:hidden">
          <div className="mx-auto flex max-w-6xl items-center justify-between gap-4">
            <div>
              <h1 className="text-lg font-extrabold text-slate-900 sm:text-xl">
                {headerInfo.headerTitle}
              </h1>
              <p className="text-xs text-slate-500">{headerInfo.headerDesc}</p>
            </div>
            <div className="flex flex-wrap items-center gap-2.5">
              <QuickSoundSwitcher
                soundTheme={state.settings.soundTheme}
                onSelectSoundTheme={handleSelectSoundTheme}
              />
              <div className="hidden rounded-lg bg-sky-50 px-3 py-1.5 text-xs font-bold text-sky-700 ring-1 ring-sky-200 sm:block">
                TypeSprint
              </div>
            </div>
          </div>
        </header>

        <div className="flex-1 p-4 sm:p-6 lg:p-8 print:p-0">
          {activeRoute === 'studying' && (
            <CoursesPage
              settings={state.settings}
              completions={state.completions}
              studyProgress={state.studyProgress}
              onSelectDrill={handleSelectDrill}
              onSaveDrillProgress={handleSaveDrillProgress}
              onClearDrillProgress={handleClearDrillProgress}
              onToggleSound={handleToggleSound}
              onCompleteExercise={handleCompleteExercise}
            />
          )}

          {(activeRoute === 'typing-test' ||
            activeRoute === 'ssc-chsl-typing-test' ||
            activeRoute === '10-minute-typing-test') && (
            <TypingTestPage
              settings={state.settings}
              sessions={state.sessions}
              testPreset={testPreset}
              onSelectTab={handleSelectTab}
              onNavigateRoute={navigateTo}
              onToggleSound={handleToggleSound}
              onSelectSoundTheme={handleSelectSoundTheme}
              onUpdateUserName={handleUpdateUserName}
              onCompleteTest={handleCompleteTest}
              onSaveClassicTest={handleSaveClassicTest}
            />
          )}

          {activeRoute === 'games' && (
            <GamesPage
              soundTheme={state.settings.soundTheme}
              highScores={state.gameHighScores}
              onSaveGameScore={handleSaveGameScore}
            />
          )}

          {activeRoute === 'custom-review' && (
            <CustomReviewPage
              settings={state.settings}
              keyStats={state.keyStats}
              onToggleSound={handleToggleSound}
              onCompleteReview={handleCompleteReview}
            />
          )}

          {activeRoute === 'statistics' && (
            <StatisticsPage
              settings={state.settings}
              completions={state.completions}
              keyStats={state.keyStats}
              sessions={state.sessions}
            />
          )}

          {activeRoute === 'settings' && (
            <SettingsPage
              state={state}
              onUpdateSettings={handleUpdateSettings}
              onResetAll={handleResetAll}
            />
          )}

          {activeRoute === 'verify' && (
            <VerifyCertificatePage onNavigateRoute={navigateTo} />
          )}

          {isLegalRoute(activeRoute) && (
            <LegalPages route={activeRoute} onNavigateRoute={navigateTo} />
          )}
        </div>

        <footer className="border-t border-slate-200 bg-white px-6 py-4 text-xs text-slate-500 print:hidden">
          <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-3 sm:flex-row">
            <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1">
              <span className="font-bold text-slate-700">
                © {new Date().getFullYear()} TypeSprint
              </span>
              <a
                href="/typing-test"
                onClick={(e) => {
                  e.preventDefault();
                  navigateTo('typing-test');
                }}
                className="hover:text-sky-700 hover:underline"
              >
                Typing Test
              </a>
              <a
                href="/ssc-chsl-typing-test"
                onClick={(e) => {
                  e.preventDefault();
                  navigateTo('ssc-chsl-typing-test');
                }}
                className="hover:text-sky-700 hover:underline"
              >
                SSC CHSL Test
              </a>
              <a
                href="/10-minute-typing-test"
                onClick={(e) => {
                  e.preventDefault();
                  navigateTo('10-minute-typing-test');
                }}
                className="hover:text-sky-700 hover:underline"
              >
                10-Minute Test
              </a>
            </div>

            <nav aria-label="Footer legal links" className="flex flex-wrap items-center gap-4">
              <a
                href="/privacy-policy"
                onClick={(e) => {
                  e.preventDefault();
                  navigateTo('privacy-policy');
                }}
                className={`font-medium hover:text-sky-700 hover:underline ${
                  activeRoute === 'privacy-policy' ? 'font-bold text-sky-700' : ''
                }`}
              >
                Privacy Policy
              </a>
              <a
                href="/terms-of-use"
                onClick={(e) => {
                  e.preventDefault();
                  navigateTo('terms-of-use');
                }}
                className={`font-medium hover:text-sky-700 hover:underline ${
                  activeRoute === 'terms-of-use' ? 'font-bold text-sky-700' : ''
                }`}
              >
                Terms of Use
              </a>
              <a
                href="/contact"
                onClick={(e) => {
                  e.preventDefault();
                  navigateTo('contact');
                }}
                className={`font-medium hover:text-sky-700 hover:underline ${
                  activeRoute === 'contact' ? 'font-bold text-sky-700' : ''
                }`}
              >
                Contact Us
              </a>
            </nav>
          </div>
        </footer>
      </main>
    </div>
  );
}

export default App;
