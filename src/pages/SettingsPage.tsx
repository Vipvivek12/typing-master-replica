import { useEffect, useState } from 'react';
import { Download, RotateCcw, Save, User, Volume2 } from 'lucide-react';
import type { AppState, SpeedUnit, UserSettings } from '../types/typing';
import { playKeySound, SOUND_PROFILES } from '../utils/sound';

interface SettingsPageProps {
  state: AppState;
  onUpdateSettings: (next: UserSettings) => void;
  onResetAll: () => void;
}

export function SettingsPage({
  state,
  onUpdateSettings,
  onResetAll,
}: SettingsPageProps) {
  const [draft, setDraft] = useState<UserSettings>(state.settings);
  const [savedBanner, setSavedBanner] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);

  // Keep draft soundTheme synced if changed via Quick Sound Switcher
  useEffect(() => {
    setDraft((prev) =>
      prev.soundTheme === state.settings.soundTheme
        ? prev
        : { ...prev, soundTheme: state.settings.soundTheme }
    );
  }, [state.settings.soundTheme]);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateSettings({
      ...draft,
      userName: draft.userName.trim() || 'Guest Typist',
    });
    setSavedBanner(true);
    window.setTimeout(() => setSavedBanner(false), 2200);
  };

  const handleExport = () => {
    const blob = new Blob([JSON.stringify(state, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `typing-master-progress-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <form
        onSubmit={handleSave}
        className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs"
      >
        <div className="flex items-center gap-2.5 border-b border-slate-100 pb-4">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-sky-50 text-sky-600">
            <User className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-lg font-extrabold text-slate-900">Profile & Training Preferences</h2>
            <p className="text-xs text-slate-500">
              Customize your speed targets, keyboard aids, and sound feedback
            </p>
          </div>
        </div>

        <div className="mt-5 grid gap-5 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-bold text-slate-600 uppercase">
              Display Name
            </label>
            <input
              type="text"
              value={draft.userName}
              onChange={(e) => setDraft({ ...draft, userName: e.target.value })}
              className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm font-medium text-slate-900 outline-none focus:border-sky-500 focus:ring-2 focus:ring-sky-100"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-600 uppercase">
              Speed Unit
            </label>
            <select
              value={draft.speedUnit}
              onChange={(e) => setDraft({ ...draft, speedUnit: e.target.value as SpeedUnit })}
              className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm font-medium text-slate-900 outline-none focus:border-sky-500"
            >
              <option value="wpm">Words Per Minute (WPM)</option>
              <option value="kpm">Keystrokes Per Minute (KPM)</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-600 uppercase">
              Target Speed ({draft.goalWpm} WPM)
            </label>
            <input
              type="range"
              min={20}
              max={120}
              step={5}
              value={draft.goalWpm}
              onChange={(e) => setDraft({ ...draft, goalWpm: Number(e.target.value) })}
              className="mt-3 w-full accent-sky-600"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-600 uppercase">
              Target Accuracy ({draft.goalAccuracy}%)
            </label>
            <input
              type="range"
              min={85}
              max={99}
              step={1}
              value={draft.goalAccuracy}
              onChange={(e) => setDraft({ ...draft, goalAccuracy: Number(e.target.value) })}
              className="mt-3 w-full accent-emerald-600"
            />
          </div>
        </div>

        {/* Sound Theme */}
        <div className="mt-6 border-t border-slate-100 pt-5">
          <div className="flex items-center justify-between">
            <label className="flex items-center gap-2 text-xs font-bold text-slate-600 uppercase">
              <Volume2 className="h-4 w-4 text-sky-600" />
              Keystroke Sound Profile
            </label>
            <button
              type="button"
              onClick={() => playKeySound(draft.soundTheme, false)}
              className="text-xs font-bold text-sky-600 hover:text-sky-700"
            >
              Test Sound
            </button>
          </div>
          <div className="mt-3 grid grid-cols-2 gap-2.5 sm:grid-cols-3">
            {SOUND_PROFILES.map((profile) => {
              const selected = draft.soundTheme === profile.id;
              return (
                <button
                  key={profile.id}
                  type="button"
                  onClick={() => {
                    setDraft({ ...draft, soundTheme: profile.id });
                    playKeySound(profile.id, false);
                  }}
                  className={`flex flex-col items-start rounded-xl border px-3 py-2.5 text-left transition ${
                    selected
                      ? 'border-sky-500 bg-sky-50 text-sky-800 ring-2 ring-sky-200'
                      : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  <span className="text-xs font-bold">{profile.label}</span>
                  <span className="mt-0.5 text-[10px] leading-tight text-slate-500">
                    {profile.description}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Visual Aid Toggles */}
        <div className="mt-6 space-y-3 border-t border-slate-100 pt-5">
          {[
            {
              key: 'showKeyboard' as const,
              label: 'Show On-Screen Keyboard',
              desc: 'Display live QWERTY keyboard beneath typing drills',
            },
            {
              key: 'showFingerHints' as const,
              label: 'Show Finger Zone Colors & Guide',
              desc: 'Highlight which finger should press the next character',
            },
            {
              key: 'highlightErrors' as const,
              label: 'Highlight Typing Mistakes',
              desc: 'Mark mistyped characters with visual indicators',
            },
          ].map((toggle) => (
            <label
              key={toggle.key}
              className="flex cursor-pointer items-center justify-between rounded-xl border border-slate-200 px-4 py-3 hover:bg-slate-50"
            >
              <div>
                <div className="text-sm font-bold text-slate-800">{toggle.label}</div>
                <div className="text-xs text-slate-500">{toggle.desc}</div>
              </div>
              <input
                type="checkbox"
                checked={draft[toggle.key]}
                onChange={(e) => setDraft({ ...draft, [toggle.key]: e.target.checked })}
                className="h-4 w-4 rounded accent-sky-600"
              />
            </label>
          ))}
        </div>

        <div className="mt-6 flex items-center justify-between border-t border-slate-100 pt-5">
          <span className="text-xs font-semibold text-emerald-600">
            {savedBanner ? '✓ Settings saved to local browser storage' : ''}
          </span>
          <button
            type="submit"
            className="inline-flex items-center gap-2 rounded-xl bg-sky-600 px-5 py-2.5 text-sm font-bold text-white shadow-sm hover:bg-sky-500"
          >
            <Save className="h-4 w-4" />
            Save Preferences
          </button>
        </div>
      </form>

      {/* Data Management */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
        <h3 className="text-base font-extrabold text-slate-900">Data & Progress</h3>
        <p className="mt-1 text-xs text-slate-500">
          All lessons, statistics, and high scores are saved automatically in your browser.
        </p>

        <div className="mt-4 flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={handleExport}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50"
          >
            <Download className="h-4 w-4" />
            Export Progress JSON
          </button>

          {!confirmReset ? (
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              className="inline-flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-4 py-2 text-xs font-bold text-rose-700 hover:bg-rose-100"
            >
              <RotateCcw className="h-4 w-4" />
              Reset All Progress
            </button>
          ) : (
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-rose-700">Confirm reset?</span>
              <button
                type="button"
                onClick={() => {
                  onResetAll();
                  setConfirmReset(false);
                }}
                className="rounded-lg bg-rose-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-rose-500"
              >
                Yes, Clear Everything
              </button>
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-bold text-slate-600 hover:bg-slate-50"
              >
                Cancel
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
