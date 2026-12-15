import { useMemo, useState } from 'react';
import {
  BookOpen,
  CheckCircle2,
  ChevronRight,
  Play,
  Star,
  Target,
} from 'lucide-react';
import {
  TypingArena,
  type TypingArenaProgressSnapshot,
  type TypingResultPayload,
} from '../components/TypingArena';
import { LESSONS } from '../data/lessons';
import type {
  DrillProgressSnapshot,
  ExerciseCompletion,
  Lesson,
  StudyProgress,
  UserSettings,
} from '../types/typing';

interface CoursesPageProps {
  settings: UserSettings;
  completions: Record<string, ExerciseCompletion>;
  studyProgress: StudyProgress;
  onSelectDrill: (lessonId: string, drillIndex: number) => void;
  onSaveDrillProgress: (snapshot: DrillProgressSnapshot) => void;
  onClearDrillProgress: () => void;
  onToggleSound: () => void;
  onCompleteExercise: (
    lesson: Lesson,
    exerciseId: string,
    exerciseTitle: string,
    result: TypingResultPayload
  ) => void;
}

const CATEGORIES = [
  'All',
  'Home Row',
  'Top Row',
  'Bottom Row',
  'Shift & Punctuation',
  'Numbers & Symbols',
  'Speed Mastery',
] as const;

function StarStrip({ stars, size = 'sm' }: { stars: number; size?: 'sm' | 'md' }) {
  const iconClass = size === 'sm' ? 'h-3 w-3' : 'h-3.5 w-3.5';
  return (
    <span className="inline-flex items-center gap-0.5" aria-label={`${stars} of 3 stars`}>
      {[1, 2, 3].map((n) => (
        <Star
          key={n}
          className={`${iconClass} ${
            n <= stars ? 'fill-amber-400 text-amber-400' : 'text-slate-300'
          }`}
        />
      ))}
    </span>
  );
}

export function CoursesPage({
  settings,
  completions,
  studyProgress,
  onSelectDrill,
  onSaveDrillProgress,
  onClearDrillProgress,
  onToggleSound,
  onCompleteExercise,
}: CoursesPageProps) {
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [activeSelection, setActiveSelection] = useState<{
    lessonId: string;
    exerciseIdx: number;
  } | null>(null);

  const openDrill = (lessonId: string, exerciseIdx: number) => {
    onSelectDrill(lessonId, exerciseIdx);
    setActiveSelection({ lessonId, exerciseIdx });
  };

  // Resolve exact resume target: prioritize saved lastLessonId/lastDrillIndex, else next uncompleted
  const resumeTarget = useMemo(() => {
    if (studyProgress.lastLessonId) {
      const savedLesson = LESSONS.find((l) => l.id === studyProgress.lastLessonId);
      if (savedLesson) {
        const clampedIdx = Math.max(
          0,
          Math.min(savedLesson.exercises.length - 1, studyProgress.lastDrillIndex)
        );
        return { lesson: savedLesson, exerciseIdx: clampedIdx };
      }
    }

    for (const lesson of LESSONS) {
      for (let i = 0; i < lesson.exercises.length; i++) {
        if (!completions[lesson.exercises[i].id]) {
          return { lesson, exerciseIdx: i };
        }
      }
    }
    return { lesson: LESSONS[0], exerciseIdx: 0 };
  }, [completions, studyProgress.lastDrillIndex, studyProgress.lastLessonId]);

  const hasSavedHistory =
    Boolean(studyProgress.lastLessonId) || Object.keys(completions).length > 0;

  const resumeDrill = resumeTarget.lesson.exercises[resumeTarget.exerciseIdx];
  const resumeMidProgressPct = useMemo(() => {
    const snap = studyProgress.inProgressDrill;
    if (!snap || snap.exerciseId !== resumeDrill.id || snap.cursor <= 0) return null;
    return Math.min(99, Math.round((snap.cursor / resumeDrill.text.length) * 100));
  }, [resumeDrill.id, resumeDrill.text.length, studyProgress.inProgressDrill]);

  const filteredLessons = useMemo(() => {
    if (selectedCategory === 'All') return LESSONS;
    return LESSONS.filter((l) => l.category === selectedCategory);
  }, [selectedCategory]);

  if (activeSelection) {
    const lessonIndex = LESSONS.findIndex((l) => l.id === activeSelection.lessonId);
    const lesson = LESSONS[lessonIndex] ?? LESSONS[0];
    const exercise = lesson.exercises[activeSelection.exerciseIdx] ?? lesson.exercises[0];

    const hasNextExercise = activeSelection.exerciseIdx < lesson.exercises.length - 1;
    const hasNextLesson = lessonIndex < LESSONS.length - 1;

    const handleNext = () => {
      if (hasNextExercise) {
        openDrill(lesson.id, activeSelection.exerciseIdx + 1);
      } else if (hasNextLesson) {
        openDrill(LESSONS[lessonIndex + 1].id, 0);
      } else {
        setActiveSelection(null);
      }
    };

    const nextLabel = hasNextExercise
      ? 'Next Exercise'
      : hasNextLesson
      ? `Next: Lesson ${LESSONS[lessonIndex + 1].number}`
      : 'Back to Course Map';

    const savedSnapshot: TypingArenaProgressSnapshot | null =
      studyProgress.inProgressDrill &&
      studyProgress.inProgressDrill.exerciseId === exercise.id
        ? {
            cursor: studyProgress.inProgressDrill.cursor,
            totalTyped: studyProgress.inProgressDrill.totalTyped,
            errorCount: studyProgress.inProgressDrill.errorCount,
            elapsedMs: studyProgress.inProgressDrill.elapsedMs,
            wrongIndices: studyProgress.inProgressDrill.wrongIndices,
          }
        : null;

    return (
      <div className="space-y-4">
        {/* Exercise Step Pills */}
        <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-2 rounded-2xl border border-slate-200 bg-white px-4 py-2.5 shadow-xs">
          <div className="flex items-center gap-2 text-xs font-semibold text-slate-500">
            <span className="rounded-md bg-sky-100 px-2 py-0.5 text-sky-800">
              Lesson {lesson.number}
            </span>
            <span className="text-slate-700">{lesson.title}</span>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {lesson.exercises.map((ex, idx) => {
              const isCurrent = idx === activeSelection.exerciseIdx;
              const comp = completions[ex.id];
              return (
                <button
                  key={ex.id}
                  type="button"
                  onClick={() => openDrill(lesson.id, idx)}
                  className={`flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-semibold transition ${
                    isCurrent
                      ? 'bg-sky-600 text-white'
                      : comp
                      ? 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200 hover:bg-emerald-100'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  {comp && <CheckCircle2 className="h-3 w-3" />}
                  <span>
                    {idx + 1}. {ex.title}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        <TypingArena
          key={exercise.id}
          title={`${lesson.number}.${activeSelection.exerciseIdx + 1} ${exercise.title}`}
          subtitle={`${lesson.category} • Target: ${exercise.targetWpm} WPM & ${exercise.targetAccuracy}% accuracy`}
          text={exercise.text}
          tip={exercise.tip}
          targetWpm={exercise.targetWpm}
          targetAccuracy={exercise.targetAccuracy}
          speedUnit={settings.speedUnit}
          soundTheme={settings.soundTheme}
          showKeyboard={settings.showKeyboard}
          showFingerHints={settings.showFingerHints}
          highlightErrors={settings.highlightErrors}
          initialProgress={savedSnapshot}
          onProgressChange={(snap) =>
            onSaveDrillProgress({
              lessonId: lesson.id,
              drillIndex: activeSelection.exerciseIdx,
              exerciseId: exercise.id,
              ...snap,
              updatedAt: Date.now(),
            })
          }
          onRestart={onClearDrillProgress}
          onToggleSound={onToggleSound}
          onBack={() => setActiveSelection(null)}
          onComplete={(res) => onCompleteExercise(lesson, exercise.id, exercise.title, res)}
          nextLabel={nextLabel}
          onNext={handleNext}
        />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      {/* Hero / Continue Where You Left Off Banner */}
      <div className="flex flex-col justify-between gap-5 rounded-2xl bg-gradient-to-br from-slate-900 via-slate-800 to-sky-900 p-6 text-white shadow-md sm:flex-row sm:items-center">
        <div>
          <div className="inline-flex items-center gap-1.5 rounded-full bg-sky-500/20 px-3 py-1 text-xs font-semibold text-sky-300 ring-1 ring-sky-400/30">
            <BookOpen className="h-3.5 w-3.5" />
            <span>
              {hasSavedHistory ? 'Continue Where You Left Off' : 'Touch Typing Curriculum'}
            </span>
          </div>
          <h2 className="mt-2.5 text-2xl font-extrabold tracking-tight">
            {hasSavedHistory
              ? `Lesson ${resumeTarget.lesson.number}: ${resumeTarget.lesson.title}`
              : 'Start Your Touch Typing Journey'}
          </h2>
          <p className="mt-1 max-w-2xl text-sm text-slate-300">
            {hasSavedHistory ? (
              <>
                Drill {resumeTarget.exerciseIdx + 1}:{' '}
                <strong className="text-white">{resumeDrill.title}</strong>
                {resumeMidProgressPct !== null
                  ? ` • ${resumeMidProgressPct}% completed (saved automatically)`
                  : ` — ${resumeTarget.lesson.subtitle}`}
              </>
            ) : (
              `${resumeTarget.lesson.subtitle}. Build muscle memory step-by-step with automatic progress saving and star ratings.`
            )}
          </p>
        </div>

        <button
          type="button"
          onClick={() => openDrill(resumeTarget.lesson.id, resumeTarget.exerciseIdx)}
          className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-sky-500 px-5 py-3 text-sm font-bold text-white shadow-lg shadow-sky-950/40 transition hover:bg-sky-400"
        >
          <Play className="h-4 w-4 fill-current" />
          <span>
            {hasSavedHistory
              ? `Continue Lesson ${resumeTarget.lesson.number} — ${resumeTarget.lesson.title}`
              : `Start Lesson 1 — ${LESSONS[0].title}`}
          </span>
        </button>
      </div>

      {/* Category Filter Tabs */}
      <div className="flex flex-wrap gap-2">
        {CATEGORIES.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setSelectedCategory(cat)}
            className={`rounded-xl px-3.5 py-1.5 text-xs font-semibold transition ${
              selectedCategory === cat
                ? 'bg-slate-900 text-white shadow-xs'
                : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-100'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Lessons Grid */}
      <div className="grid gap-4 md:grid-cols-2">
        {filteredLessons.map((lesson) => {
          const completedCount = lesson.exercises.filter((e) => completions[e.id]).length;
          const allDone = completedCount === lesson.exercises.length;
          const lessonComp = studyProgress.lessonCompletions[lesson.id];
          const totalStars = lesson.exercises.reduce(
            (sum, ex) => sum + (completions[ex.id]?.stars ?? 0),
            0
          );
          const avgLessonStars =
            completedCount > 0
              ? lessonComp?.stars ?? Math.max(1, Math.round(totalStars / completedCount))
              : 0;
          const isLastActiveLesson = studyProgress.lastLessonId === lesson.id;

          return (
            <div
              key={lesson.id}
              className={`flex flex-col justify-between rounded-2xl border bg-white p-5 shadow-xs transition hover:shadow-md ${
                allDone
                  ? 'border-emerald-300'
                  : isLastActiveLesson
                  ? 'border-sky-300 ring-1 ring-sky-200'
                  : 'border-slate-200'
              }`}
            >
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div
                      className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-sm font-extrabold ${
                        allDone
                          ? 'bg-emerald-100 text-emerald-700'
                          : 'bg-sky-50 text-sky-700 ring-1 ring-sky-200'
                      }`}
                    >
                      {allDone ? <CheckCircle2 className="h-5 w-5" /> : lesson.number}
                    </div>
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-[11px] font-bold tracking-wide text-sky-600 uppercase">
                          {lesson.category}
                        </span>
                        {allDone && (
                          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-700 ring-1 ring-emerald-200">
                            <CheckCircle2 className="h-2.5 w-2.5" />
                            Completed
                          </span>
                        )}
                        {!allDone && isLastActiveLesson && (
                          <span className="rounded-full bg-sky-50 px-2 py-0.5 text-[10px] font-bold text-sky-700 ring-1 ring-sky-200">
                            Last Active
                          </span>
                        )}
                      </div>
                      <h3 className="text-base font-bold text-slate-900">{lesson.title}</h3>
                    </div>
                  </div>

                  {completedCount > 0 && (
                    <div className="flex flex-col items-end gap-0.5 rounded-lg bg-amber-50 px-2.5 py-1 text-xs font-bold text-amber-800 ring-1 ring-amber-200">
                      <StarStrip stars={avgLessonStars} size="md" />
                      <span className="text-[10px] font-semibold text-amber-700">
                        {totalStars}/{lesson.exercises.length * 3} stars
                      </span>
                    </div>
                  )}
                </div>

                <p className="mt-2 text-xs text-slate-500">{lesson.subtitle}</p>

                {/* Focus Keys */}
                <div className="mt-3 flex flex-wrap items-center gap-1.5">
                  <span className="text-[11px] font-semibold text-slate-400">Keys:</span>
                  {lesson.focusKeys.map((k) => (
                    <kbd
                      key={k}
                      className="rounded-md border border-slate-200 bg-slate-50 px-1.5 py-0.5 font-mono text-[11px] font-bold text-slate-700"
                    >
                      {k === 'ShiftLeft'
                        ? 'L-Shift'
                        : k === 'ShiftRight'
                        ? 'R-Shift'
                        : k.toUpperCase()}
                    </kbd>
                  ))}
                </div>

                {/* Exercise / Drill Rows */}
                <div className="mt-4 space-y-1.5">
                  {lesson.exercises.map((ex, idx) => {
                    const comp = completions[ex.id];
                    const inProg =
                      studyProgress.inProgressDrill?.exerciseId === ex.id &&
                      studyProgress.inProgressDrill.cursor > 0
                        ? Math.min(
                            99,
                            Math.round(
                              (studyProgress.inProgressDrill.cursor / ex.text.length) * 100
                            )
                          )
                        : null;

                    return (
                      <button
                        key={ex.id}
                        type="button"
                        onClick={() => openDrill(lesson.id, idx)}
                        className={`group flex w-full items-center justify-between gap-2 rounded-xl border px-3 py-2 text-left transition ${
                          inProg !== null
                            ? 'border-sky-200 bg-sky-50/70 hover:bg-sky-50'
                            : 'border-slate-100 bg-slate-50/70 hover:border-sky-200 hover:bg-sky-50/60'
                        }`}
                      >
                        <div className="flex min-w-0 items-center gap-2.5">
                          <span
                            className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[11px] font-bold ${
                              comp
                                ? 'bg-emerald-500 text-white'
                                : inProg !== null
                                ? 'bg-sky-500 text-white'
                                : 'bg-slate-200 text-slate-600 group-hover:bg-sky-500 group-hover:text-white'
                            }`}
                          >
                            {comp ? '✓' : idx + 1}
                          </span>
                          <span className="truncate text-xs font-semibold text-slate-800">
                            {ex.title}
                          </span>
                          {inProg !== null && (
                            <span className="shrink-0 rounded-full bg-sky-100 px-2 py-0.5 text-[10px] font-bold text-sky-700">
                              Resume {inProg}%
                            </span>
                          )}
                        </div>

                        <div className="flex shrink-0 items-center gap-2">
                          {comp ? (
                            <div className="flex items-center gap-2">
                              <span className="text-[11px] font-semibold text-emerald-700">
                                {comp.bestWpm} WPM • {comp.bestAccuracy}%
                              </span>
                              <StarStrip stars={comp.stars} size="sm" />
                            </div>
                          ) : (
                            <span className="flex items-center gap-1 text-[11px] text-slate-400">
                              <Target className="h-3 w-3" />
                              {ex.targetWpm} WPM
                            </span>
                          )}
                          <ChevronRight className="h-3.5 w-3.5 text-slate-400 group-hover:text-sky-600" />
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 text-[11px] text-slate-500">
                <span>
                  {completedCount} of {lesson.exercises.length} drills completed
                  {lessonComp && lessonComp.bestWpm > 0
                    ? ` • Best: ${lessonComp.bestWpm} WPM`
                    : ''}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    if (
                      studyProgress.inProgressDrill &&
                      studyProgress.inProgressDrill.lessonId === lesson.id
                    ) {
                      openDrill(lesson.id, studyProgress.inProgressDrill.drillIndex);
                    } else {
                      const nextIdx = lesson.exercises.findIndex((e) => !completions[e.id]);
                      openDrill(lesson.id, nextIdx >= 0 ? nextIdx : 0);
                    }
                  }}
                  className="font-bold text-sky-600 hover:text-sky-700"
                >
                  {studyProgress.inProgressDrill?.lessonId === lesson.id
                    ? `Resume Lesson ${lesson.number} →`
                    : completedCount > 0 && !allDone
                    ? 'Continue Lesson →'
                    : completedCount > 0
                    ? 'Practice Again →'
                    : 'Start Lesson →'}
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
