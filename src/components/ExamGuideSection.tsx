import { ArrowRight, BookOpen, CheckCircle2, Clock, Gauge, Target } from 'lucide-react';
import type { AppRoute, TestPreset } from '../types/typing';

interface ExamGuideSectionProps {
  preset: TestPreset;
  onNavigateRoute: (route: AppRoute) => void;
}

export function ExamGuideSection({ preset, onNavigateRoute }: ExamGuideSectionProps) {
  if (preset === 'default') return null;

  const isSsc = preset === 'ssc-chsl';

  return (
    <section
      aria-label={isSsc ? 'SSC CHSL Typing Test Guide' : '10-Minute Typing Test Guide'}
      className="mx-auto mt-6 max-w-5xl rounded-2xl border border-slate-200 bg-white p-6 shadow-xs print:hidden"
    >
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-100 pb-4">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-sky-50 px-3 py-1 text-[11px] font-bold tracking-wide text-sky-700 uppercase ring-1 ring-sky-200">
            <Target className="h-3.5 w-3.5" />
            {isSsc ? 'SSC CHSL Skill Test Guide' : '10-Minute Endurance Guide'}
          </span>
          <h2 className="mt-2 text-lg font-extrabold text-slate-900 sm:text-xl">
            {isSsc
              ? 'SSC CHSL Typing Test Rules, Speed & Accuracy Benchmarks'
              : '10-Minute Typing Test — Speed Calculation & Endurance Tips'}
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            {isSsc
              ? 'Prepare under exam-like conditions with a 10-minute English passage calibrated for the 35 WPM net speed and 95% accuracy benchmark.'
              : 'Build consistent 10-minute typing stamina while tracking gross WPM, net WPM, error hits, and word-by-word accuracy.'}
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() =>
              onNavigateRoute(isSsc ? '10-minute-typing-test' : 'ssc-chsl-typing-test')
            }
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs font-bold text-slate-700 transition hover:bg-slate-100"
          >
            {isSsc ? 'Try 10-Min Endurance Test' : 'Try SSC CHSL Test'}
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => onNavigateRoute('studying')}
            className="inline-flex items-center gap-1.5 rounded-xl bg-sky-600 px-3.5 py-2 text-xs font-bold text-white transition hover:bg-sky-500"
          >
            <BookOpen className="h-3.5 w-3.5" />
            Practice Lessons
          </button>
        </div>
      </div>

      {/* Key Rules & Benchmarks */}
      <div className="mt-5 grid gap-3 sm:grid-cols-3">
        <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4">
          <div className="flex items-center gap-2 text-xs font-bold text-sky-700 uppercase">
            <Gauge className="h-4 w-4" />
            Net Speed Target
          </div>
          <div className="mt-1.5 text-xl font-extrabold text-slate-900">
            {isSsc ? '35 WPM (English)' : '35+ WPM Net'}
          </div>
          <p className="mt-1 text-xs leading-relaxed text-slate-600">
            {isSsc
              ? 'Standard SSC CHSL English typing requires 35 WPM (roughly 1,750 keystrokes in 10 minutes or 10,500 KDPH).'
              : 'Net WPM deducts uncorrected errors from your gross speed using the standard 5-keystrokes-per-word formula.'}
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4">
          <div className="flex items-center gap-2 text-xs font-bold text-emerald-700 uppercase">
            <CheckCircle2 className="h-4 w-4" />
            Accuracy Rule
          </div>
          <div className="mt-1.5 text-xl font-extrabold text-slate-900">95% Minimum</div>
          <p className="mt-1 text-xs leading-relaxed text-slate-600">
            {isSsc
              ? 'Aim for 95%+ accuracy (under 5% error rate) so error penalties never pull your net speed below 35 WPM.'
              : 'Keeping accuracy at or above 95% prevents heavy error-hit deductions (5 strokes per word error) on your final report.'}
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4">
          <div className="flex items-center gap-2 text-xs font-bold text-indigo-700 uppercase">
            <Clock className="h-4 w-4" />
            10-Minute Pacing
          </div>
          <div className="mt-1.5 text-xl font-extrabold text-slate-900">Steady Rhythm</div>
          <p className="mt-1 text-xs leading-relaxed text-slate-600">
            Start at a comfortable 85% pace for the first two minutes to lock in accuracy, then settle into smooth, uninterrupted flow.
          </p>
        </div>
      </div>

      {/* Practice Tips */}
      <div className="mt-5 rounded-xl border border-sky-100 bg-sky-50/50 p-4">
        <h3 className="text-xs font-extrabold tracking-wide text-slate-800 uppercase">
          Practical Tips to Pass Consistently
        </h3>
        <ul className="mt-2 grid gap-2 text-xs leading-relaxed text-slate-700 sm:grid-cols-2">
          <li className="flex items-start gap-2">
            <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-sky-600" />
            <span>
              <strong>Read 1–2 words ahead:</strong> Keep your eyes on the reference passage rather than your fingers or keyboard.
            </span>
          </li>
          <li className="flex items-start gap-2">
            <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-sky-600" />
            <span>
              <strong>Avoid panic-backspacing:</strong> Fix obvious single-letter typos immediately, but keep moving smoothly if a word is already submitted.
            </span>
          </li>
          <li className="flex items-start gap-2">
            <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-sky-600" />
            <span>
              <strong>Review difficult keys:</strong> After finishing, check your difficult keys list and drill them inside Custom Review.
            </span>
          </li>
          <li className="flex items-start gap-2">
            <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-sky-600" />
            <span>
              <strong>Print your exam report:</strong> Use Results or Certificate mode after each 10-minute session to verify word-by-word error hits.
            </span>
          </li>
        </ul>
      </div>
    </section>
  );
}
