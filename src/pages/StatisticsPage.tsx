import { useMemo } from 'react';
import { Activity, Award, Clock, Keyboard, TrendingUp } from 'lucide-react';
import { VirtualKeyboard } from '../components/VirtualKeyboard';
import { LESSONS } from '../data/lessons';
import type { ExerciseCompletion, KeyStat, SessionRecord, UserSettings } from '../types/typing';
import { formatDuration, getProblemKeys } from '../utils/metrics';

interface StatisticsPageProps {
  settings: UserSettings;
  completions: Record<string, ExerciseCompletion>;
  keyStats: Record<string, KeyStat>;
  sessions: SessionRecord[];
}

export function StatisticsPage({
  settings,
  completions,
  keyStats,
  sessions,
}: StatisticsPageProps) {
  const totalExercises = LESSONS.reduce((sum, l) => sum + l.exercises.length, 0);
  const completedCount = Object.keys(completions).length;

  const typingSessions = useMemo(
    () => sessions.filter((s) => s.mode !== 'game'),
    [sessions]
  );

  const avgWpm = useMemo(() => {
    if (typingSessions.length === 0) return 0;
    return Math.round(
      typingSessions.reduce((sum, s) => sum + s.netWpm, 0) / typingSessions.length
    );
  }, [typingSessions]);

  const peakWpm = useMemo(() => {
    if (typingSessions.length === 0) return 0;
    return Math.max(...typingSessions.map((s) => s.netWpm));
  }, [typingSessions]);

  const avgAccuracy = useMemo(() => {
    if (typingSessions.length === 0) return 100;
    return Math.round(
      typingSessions.reduce((sum, s) => sum + s.accuracy, 0) / typingSessions.length
    );
  }, [typingSessions]);

  const totalPracticeSec = useMemo(
    () => sessions.reduce((sum, s) => sum + s.durationSec, 0),
    [sessions]
  );

  const problemKeys = useMemo(() => getProblemKeys(keyStats, 8), [keyStats]);

  // Last 14 typing sessions in chronological order for trend chart
  const chartSessions = useMemo(
    () => [...typingSessions].slice(0, 14).reverse(),
    [typingSessions]
  );

  const chartSvg = useMemo(() => {
    if (chartSessions.length < 2) return null;
    const width = 640;
    const height = 190;
    const padX = 28;
    const padY = 24;
    const maxWpm = Math.max(settings.goalWpm + 10, ...chartSessions.map((s) => s.netWpm), 40);

    const points = chartSessions.map((s, idx) => {
      const x =
        padX + (idx / Math.max(1, chartSessions.length - 1)) * (width - padX * 2);
      const y =
        height - padY - (s.netWpm / maxWpm) * (height - padY * 2);
      return { x, y, wpm: s.netWpm, accuracy: s.accuracy, title: s.title };
    });

    const polyline = points.map((p) => `${p.x},${p.y}`).join(' ');
    const areaPath = `M ${points[0].x},${height - padY} L ${points
      .map((p) => `${p.x},${p.y}`)
      .join(' L ')} L ${points[points.length - 1].x},${height - padY} Z`;

    const goalY =
      height - padY - (settings.goalWpm / maxWpm) * (height - padY * 2);

    return { width, height, points, polyline, areaPath, goalY };
  }, [chartSessions, settings.goalWpm]);

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      {/* KPI Summary Cards */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between text-xs font-bold text-slate-400 uppercase">
            <span>Average Speed</span>
            <TrendingUp className="h-4 w-4 text-sky-500" />
          </div>
          <div className="mt-2 flex items-baseline gap-1.5">
            <span className="text-3xl font-extrabold text-slate-900">{avgWpm}</span>
            <span className="text-xs font-semibold text-slate-500">WPM</span>
          </div>
          <div className="mt-1 text-xs text-slate-500">Peak: {peakWpm} WPM</div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between text-xs font-bold text-slate-400 uppercase">
            <span>Avg Accuracy</span>
            <Activity className="h-4 w-4 text-emerald-500" />
          </div>
          <div className="mt-2 text-3xl font-extrabold text-emerald-600">{avgAccuracy}%</div>
          <div className="mt-1 text-xs text-slate-500">Goal: {settings.goalAccuracy}%</div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between text-xs font-bold text-slate-400 uppercase">
            <span>Course Progress</span>
            <Award className="h-4 w-4 text-amber-500" />
          </div>
          <div className="mt-2 text-3xl font-extrabold text-slate-900">
            {completedCount}
            <span className="text-lg font-semibold text-slate-400">/{totalExercises}</span>
          </div>
          <div className="mt-1 text-xs text-slate-500">Exercises completed</div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between text-xs font-bold text-slate-400 uppercase">
            <span>Practice Time</span>
            <Clock className="h-4 w-4 text-indigo-500" />
          </div>
          <div className="mt-2 text-3xl font-extrabold text-slate-900">
            {formatDuration(totalPracticeSec)}
          </div>
          <div className="mt-1 text-xs text-slate-500">{sessions.length} total sessions</div>
        </div>
      </div>

      {/* WPM Trend Chart */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-lg font-extrabold text-slate-900">Speed Progression (Net WPM)</h2>
            <p className="text-xs text-slate-500">
              Your recent typing sessions compared against your {settings.goalWpm} WPM goal line
            </p>
          </div>
          <div className="flex items-center gap-4 text-xs">
            <span className="flex items-center gap-1.5 font-semibold text-sky-600">
              <span className="h-2.5 w-2.5 rounded-full bg-sky-500" />
              Net WPM
            </span>
            <span className="flex items-center gap-1.5 font-semibold text-amber-600">
              <span className="h-0.5 w-4 border-t-2 border-dashed border-amber-500" />
              Goal ({settings.goalWpm})
            </span>
          </div>
        </div>

        {chartSvg ? (
          <div className="mt-4 overflow-x-auto">
            <svg
              viewBox={`0 0 ${chartSvg.width} ${chartSvg.height}`}
              className="h-48 w-full min-w-[440px]"
            >
              <defs>
                <linearGradient id="wpmFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#0ea5e9" stopOpacity="0.25" />
                  <stop offset="100%" stopColor="#0ea5e9" stopOpacity="0.02" />
                </linearGradient>
              </defs>

              {/* Goal Line */}
              <line
                x1={24}
                x2={chartSvg.width - 24}
                y1={chartSvg.goalY}
                y2={chartSvg.goalY}
                stroke="#f59e0b"
                strokeWidth="1.5"
                strokeDasharray="6 4"
              />

              <path d={chartSvg.areaPath} fill="url(#wpmFill)" />
              <polyline
                fill="none"
                stroke="#0284c7"
                strokeWidth="3"
                strokeLinecap="round"
                strokeLinejoin="round"
                points={chartSvg.polyline}
              />

              {chartSvg.points.map((pt, i) => (
                <g key={i}>
                  <circle cx={pt.x} cy={pt.y} r="4.5" fill="#fff" stroke="#0284c7" strokeWidth="2.5" />
                  <text
                    x={pt.x}
                    y={pt.y - 10}
                    textAnchor="middle"
                    className="fill-slate-700 text-[10px] font-bold"
                  >
                    {pt.wpm}
                  </text>
                </g>
              ))}
            </svg>
          </div>
        ) : (
          <div className="mt-4 flex h-36 items-center justify-center rounded-xl border border-dashed border-slate-200 bg-slate-50 text-sm text-slate-400">
            Complete at least 2 typing exercises or tests to visualize your WPM trend chart.
          </div>
        )}
      </div>

      {/* Keyboard Error Heatmap */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Keyboard className="h-5 w-5 text-sky-600" />
            <div>
              <h2 className="text-lg font-extrabold text-slate-900">Key Accuracy Heatmap</h2>
              <p className="text-xs text-slate-500">
                Green (&lt;8% errors), Amber (8–19% errors), Rose (20%+ errors)
              </p>
            </div>
          </div>

          {problemKeys.length > 0 && (
            <div className="flex flex-wrap gap-1.5">
              {problemKeys.slice(0, 4).map((pk) => (
                <span
                  key={pk.key}
                  className="rounded-lg bg-rose-50 px-2.5 py-1 text-xs font-bold text-rose-700 ring-1 ring-rose-200"
                >
                  {pk.key.toUpperCase()}: {pk.errorRate}% err
                </span>
              ))}
            </div>
          )}
        </div>

        <VirtualKeyboard showFingerHints={false} heatmapStats={keyStats} />
      </div>

      {/* Recent Sessions History */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
        <h2 className="text-lg font-extrabold text-slate-900">Recent Sessions</h2>
        {sessions.length === 0 ? (
          <p className="mt-3 text-sm text-slate-400">
            No sessions recorded yet. Start a lesson, speed test, or game to see your log here.
          </p>
        ) : (
          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 text-xs font-bold text-slate-400 uppercase">
                  <th className="pb-2.5">Activity</th>
                  <th className="pb-2.5">Mode</th>
                  <th className="pb-2.5">Net WPM / Score</th>
                  <th className="pb-2.5">Accuracy</th>
                  <th className="pb-2.5">Duration</th>
                  <th className="pb-2.5">When</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {sessions.slice(0, 15).map((s) => (
                  <tr key={s.id} className="hover:bg-slate-50/70">
                    <td className="py-2.5 font-semibold text-slate-800">{s.title}</td>
                    <td className="py-2.5">
                      <span className="rounded-md bg-slate-100 px-2 py-0.5 text-xs font-semibold text-slate-600 capitalize">
                        {s.mode}
                      </span>
                    </td>
                    <td className="py-2.5 font-bold text-sky-600">
                      {s.mode === 'game' ? `${s.characters} pts` : `${s.netWpm} WPM`}
                    </td>
                    <td className="py-2.5 font-semibold text-emerald-600">{s.accuracy}%</td>
                    <td className="py-2.5 text-slate-500">{formatDuration(s.durationSec)}</td>
                    <td className="py-2.5 text-xs text-slate-400">
                      {new Date(s.timestamp).toLocaleDateString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
