import { useEffect, useRef, useState } from 'react';
import { Check, ChevronDown, Volume2, VolumeX } from 'lucide-react';
import type { SoundTheme } from '../types/typing';
import { getSoundProfileLabel, playKeySound, SOUND_PROFILES } from '../utils/sound';

interface QuickSoundSwitcherProps {
  soundTheme: SoundTheme;
  onSelectSoundTheme: (theme: SoundTheme) => void;
  variant?: 'modern' | 'classic';
}

export function QuickSoundSwitcher({
  soundTheme,
  onSelectSoundTheme,
  variant = 'modern',
}: QuickSoundSwitcherProps) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!open) return;
    const handleClickOutside = (e: MouseEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleEsc);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleEsc);
    };
  }, [open]);

  const activeLabel = getSoundProfileLabel(soundTheme);
  const isMuted = soundTheme === 'off';

  return (
    <div ref={rootRef} className="relative inline-block">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-label="Keystroke sound switcher"
        className={
          variant === 'classic'
            ? 'inline-flex items-center gap-1.5 rounded-md border border-[#9BB8D8] bg-white px-2.5 py-1 text-xs font-bold text-[#0F294A] shadow-2xs transition hover:bg-[#EAF3FC]'
            : 'inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 shadow-2xs transition hover:border-sky-300 hover:bg-sky-50/60'
        }
      >
        {isMuted ? (
          <VolumeX className="h-3.5 w-3.5 text-slate-400" />
        ) : (
          <Volume2
            className={`h-3.5 w-3.5 ${
              variant === 'classic' ? 'text-[#0078D7]' : 'text-sky-600'
            }`}
          />
        )}
        <span className="max-w-[130px] truncate">{activeLabel}</span>
        <ChevronDown className="h-3.5 w-3.5 opacity-60" />
      </button>

      {open && (
        <div
          className={`absolute z-50 mt-1.5 w-64 rounded-xl border border-slate-200 bg-white p-1.5 shadow-xl ${
            variant === 'classic' ? 'left-0' : 'right-0'
          }`}
        >
          <div className="px-2.5 py-1.5 text-[10px] font-bold tracking-wider text-slate-400 uppercase">
            Keystroke Sound Profile
          </div>
          <div className="max-h-80 space-y-0.5 overflow-y-auto">
            {SOUND_PROFILES.map((profile) => {
              const selected = profile.id === soundTheme;
              return (
                <button
                  key={profile.id}
                  type="button"
                  onClick={() => {
                    onSelectSoundTheme(profile.id);
                    playKeySound(profile.id, false);
                    setOpen(false);
                  }}
                  className={`flex w-full items-center justify-between gap-2 rounded-lg px-2.5 py-1.5 text-left transition ${
                    selected
                      ? 'bg-sky-50 text-sky-900 ring-1 ring-sky-200'
                      : 'text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  <div className="min-w-0">
                    <div className="truncate text-xs font-bold">{profile.label}</div>
                    <div className="truncate text-[10px] text-slate-400">
                      {profile.description}
                    </div>
                  </div>
                  {selected && <Check className="h-3.5 w-3.5 shrink-0 text-sky-600" />}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
