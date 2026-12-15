import {
  BarChart3,
  BookOpen,
  Gamepad2,
  Gauge,
  Keyboard,
  Settings,
  Sparkles,
  Trophy,
} from 'lucide-react';
import type { NavTab, UserSettings } from '../types/typing';

interface SidebarProps {
  activeTab: NavTab;
  onSelectTab: (tab: NavTab) => void;
  settings: UserSettings;
  completedExercises: number;
  totalExercises: number;
  avgWpm: number;
}

const NAV_ITEMS: Array<{
  id: NavTab;
  label: string;
  sublabel: string;
  icon: typeof BookOpen;
}> = [
  { id: 'studying', label: 'Studying', sublabel: '12 Touch Typing Lessons', icon: BookOpen },
  { id: 'typing-test', label: 'Typing Test', sublabel: 'Timed Speed & Certificate', icon: Gauge },
  { id: 'games', label: 'Games', sublabel: 'Bubbles & Word Rush', icon: Gamepad2 },
  { id: 'custom-review', label: 'Custom Review', sublabel: 'Weak Keys & Custom Text', icon: Sparkles },
  { id: 'statistics', label: 'Statistics', sublabel: 'Charts & Key Heatmap', icon: BarChart3 },
  { id: 'settings', label: 'Settings', sublabel: 'Profile & Preferences', icon: Settings },
];

export function Sidebar({
  activeTab,
  onSelectTab,
  settings,
  completedExercises,
  totalExercises,
  avgWpm,
}: SidebarProps) {
  const progressPct =
    totalExercises > 0 ? Math.round((completedExercises / totalExercises) * 100) : 0;

  return (
    <aside className="flex w-full flex-col justify-between border-b border-slate-200 bg-slate-900 text-slate-100 print:hidden lg:min-h-screen lg:w-68 lg:shrink-0 lg:border-r lg:border-b-0">
      <div>
        {/* Brand Header */}
        <div className="flex items-center gap-3 border-b border-slate-800 px-5 py-4">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-sky-400 to-indigo-600 shadow-md shadow-sky-900/40">
            <Keyboard className="h-5 w-5 text-white" />
          </div>
          <div>
            <h1 className="text-base font-bold tracking-tight text-white">Typing Master Replica</h1>
            <p className="text-xs font-medium text-sky-400">Touch Typing Studio</p>
          </div>
        </div>

        {/* Navigation Links */}
        <nav className="grid grid-cols-2 gap-1.5 p-3 sm:grid-cols-3 lg:grid-cols-1">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectTab(item.id)}
                className={`group flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-left transition-all ${
                  isActive
                    ? 'bg-sky-500/15 text-white ring-1 ring-sky-400/40'
                    : 'text-slate-300 hover:bg-slate-800/80 hover:text-white'
                }`}
              >
                <div
                  className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg transition-colors ${
                    isActive
                      ? 'bg-sky-500 text-white shadow-sm shadow-sky-500/30'
                      : 'bg-slate-800 text-slate-400 group-hover:bg-slate-700 group-hover:text-slate-200'
                  }`}
                >
                  <Icon className="h-4 w-4" />
                </div>
                <div className="min-w-0">
                  <div className="truncate text-sm font-semibold">{item.label}</div>
                  <div className="hidden truncate text-[11px] text-slate-400 lg:block">
                    {item.sublabel}
                  </div>
                </div>
              </button>
            );
          })}
        </nav>
      </div>

      {/* User Profile & Course Summary Card */}
      <div className="hidden border-t border-slate-800 p-4 lg:block">
        <div className="rounded-xl bg-slate-800/70 p-3.5 ring-1 ring-slate-700/70">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-sky-500/20 text-xs font-bold text-sky-300 ring-1 ring-sky-400/30">
                {settings.userName.slice(0, 2).toUpperCase()}
              </div>
              <div className="min-w-0">
                <div className="truncate text-xs font-semibold text-white">
                  {settings.userName}
                </div>
                <div className="text-[11px] text-slate-400">Goal: {settings.goalWpm} WPM</div>
              </div>
            </div>
            <div className="flex items-center gap-1 rounded-md bg-slate-900/70 px-2 py-1 text-xs font-semibold text-amber-300">
              <Trophy className="h-3.5 w-3.5" />
              <span>{avgWpm > 0 ? `${avgWpm}` : '--'}</span>
            </div>
          </div>

          <div className="mt-3">
            <div className="mb-1 flex items-center justify-between text-[11px] text-slate-400">
              <span>Course Progress</span>
              <span className="font-semibold text-slate-200">
                {completedExercises}/{totalExercises} ({progressPct}%)
              </span>
            </div>
            <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-700">
              <div
                className="h-full rounded-full bg-gradient-to-r from-sky-400 to-emerald-400 transition-all duration-300"
                style={{ width: `${progressPct}%` }}
              />
            </div>
          </div>
        </div>
      </div>
    </aside>
  );
}
