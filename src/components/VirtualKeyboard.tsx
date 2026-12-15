import { KEYBOARD_ROWS, resolveTargetKey } from '../data/keyboardLayout';
import type { KeyStat } from '../types/typing';
import { FINGER_COLORS, FINGER_LABELS } from '../utils/metrics';

interface VirtualKeyboardProps {
  targetChar?: string;
  pressedKey?: string | null;
  lastErrorKey?: string | null;
  showFingerHints?: boolean;
  heatmapStats?: Record<string, KeyStat>;
}

export function VirtualKeyboard({
  targetChar,
  pressedKey,
  lastErrorKey,
  showFingerHints = true,
  heatmapStats,
}: VirtualKeyboardProps) {
  const targetInfo = targetChar !== undefined ? resolveTargetKey(targetChar) : null;
  const normalizedPressed = pressedKey?.toLowerCase();

  const getHeatmapStyle = (keyId: string): string | null => {
    if (!heatmapStats || keyId.length > 1) return null;
    const stat = heatmapStats[keyId] ?? heatmapStats[keyId.toUpperCase()];
    if (!stat || stat.hits + stat.errors < 3) return null;
    const total = stat.hits + stat.errors;
    const errorRate = stat.errors / total;
    if (errorRate >= 0.2) return 'bg-rose-100 border-rose-400 text-rose-900';
    if (errorRate >= 0.08) return 'bg-amber-100 border-amber-400 text-amber-900';
    return 'bg-emerald-100 border-emerald-400 text-emerald-900';
  };

  return (
    <div className="select-none rounded-2xl border border-slate-200 bg-slate-100/90 p-3 shadow-inner sm:p-4">
      {/* Finger Guide Banner */}
      {showFingerHints && targetInfo && (
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2 rounded-xl bg-white px-3.5 py-2 text-xs shadow-xs ring-1 ring-slate-200/80">
          <div className="flex items-center gap-2">
            <span
              className={`h-2.5 w-2.5 rounded-full ${FINGER_COLORS[targetInfo.finger].dot}`}
            />
            <span className="font-medium text-slate-600">Recommended finger:</span>
            <span className="font-bold text-slate-900">{FINGER_LABELS[targetInfo.finger]}</span>
            {targetInfo.needsShift && (
              <span className="rounded-md bg-indigo-50 px-2 py-0.5 font-semibold text-indigo-700 ring-1 ring-indigo-200">
                + Hold {targetInfo.needsShift === 'ShiftLeft' ? 'Left Shift' : 'Right Shift'}
              </span>
            )}
          </div>
          <div className="flex items-center gap-1.5 text-slate-500">
            <span>Next key:</span>
            <kbd className="rounded-md border border-slate-300 bg-slate-50 px-2 py-0.5 font-mono text-xs font-bold text-slate-900">
              {targetChar === ' ' ? 'Space' : targetChar === '\n' ? 'Enter' : targetChar}
            </kbd>
          </div>
        </div>
      )}

      {/* Keyboard Rows */}
      <div className="flex flex-col gap-1.5">
        {KEYBOARD_ROWS.map((row, rowIdx) => (
          <div key={rowIdx} className="flex w-full gap-1.5">
            {row.map((key) => {
              const isTargetBase = targetInfo?.keyId === key.id;
              const isTargetShift = targetInfo?.needsShift === key.id;
              const isTarget = isTargetBase || isTargetShift;

              const isPressed =
                normalizedPressed === key.id.toLowerCase() ||
                (key.id === ' ' && pressedKey === ' ') ||
                (key.id.startsWith('Shift') && pressedKey === 'Shift');

              const isErrorKey =
                lastErrorKey &&
                (lastErrorKey.toLowerCase() === key.id.toLowerCase() ||
                  (key.id === ' ' && lastErrorKey === ' '));

              const fingerPalette = FINGER_COLORS[key.finger];
              const heatmapClass = getHeatmapStyle(key.id);

              let colorClasses =
                'bg-white border-slate-300 text-slate-700 shadow-[0_2px_0_0_#cbd5e1]';

              if (heatmapClass) {
                colorClasses = `${heatmapClass} shadow-[0_2px_0_0_#cbd5e1]`;
              } else if (showFingerHints && !key.isModifier) {
                colorClasses = `${fingerPalette.bg} ${fingerPalette.border} ${fingerPalette.text} shadow-[0_2px_0_0_#cbd5e1]`;
              } else if (key.isModifier) {
                colorClasses =
                  'bg-slate-200/80 border-slate-300 text-slate-600 shadow-[0_2px_0_0_#94a3b8]';
              }

              if (isTarget) {
                colorClasses = `${fingerPalette.activeBg} ring-2 ring-sky-400/70 shadow-[0_2px_0_0_rgba(15,23,42,0.25)] scale-[1.03] z-10`;
              }

              if (isErrorKey) {
                colorClasses =
                  'bg-rose-600 border-rose-700 text-white ring-2 ring-rose-300 animate-key-pop z-20';
              } else if (isPressed) {
                colorClasses =
                  'bg-slate-800 border-slate-900 text-white translate-y-[1px] shadow-none z-20';
              }

              const stat =
                heatmapStats && key.id.length === 1
                  ? heatmapStats[key.id] ?? heatmapStats[key.id.toUpperCase()]
                  : undefined;
              const statErrorPct =
                stat && stat.hits + stat.errors >= 3
                  ? Math.round((stat.errors / (stat.hits + stat.errors)) * 100)
                  : null;

              return (
                <div
                  key={key.id}
                  style={{ flexGrow: key.width ?? 1, flexBasis: 0 }}
                  className={`relative flex h-10 flex-col items-center justify-center rounded-lg border text-xs font-semibold transition-all duration-75 sm:h-11 ${colorClasses}`}
                >
                  {key.shiftLabel && (
                    <span className="text-[9px] leading-none opacity-65">{key.shiftLabel}</span>
                  )}
                  <span
                    className={`${
                      key.isModifier ? 'text-[10px] sm:text-[11px]' : 'font-mono text-xs sm:text-sm'
                    } leading-tight`}
                  >
                    {key.label}
                  </span>

                  {/* Tactile home-row bump under F & J */}
                  {key.isHomeBump && (
                    <span
                      className={`mt-0.5 h-0.5 w-3 rounded-full ${
                        isTarget ? 'bg-white/90' : 'bg-slate-500/60'
                      }`}
                    />
                  )}

                  {/* Optional Heatmap error % */}
                  {statErrorPct !== null && (
                    <span className="absolute right-1 bottom-0.5 text-[8px] font-bold opacity-75">
                      {statErrorPct}%
                    </span>
                  )}
                </div>
              );
            })}
          </div>
        ))}
      </div>
    </div>
  );
}
