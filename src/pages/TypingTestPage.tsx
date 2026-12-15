import { useEffect, useMemo, useState } from 'react';
import { Award, Clock, FileText, Monitor, Play, Printer, Sparkles, User } from 'lucide-react';
import { ClassicTypingTest } from '../components/ClassicTypingTest';
import { ExamGuideSection } from '../components/ExamGuideSection';
import { PrintableCertificate } from '../components/PrintableCertificate';
import { PrintableResultsReport } from '../components/PrintableResultsReport';
import { TypingArena, type TypingResultPayload } from '../components/TypingArena';
import { TEST_PASSAGES } from '../data/tests';
import type {
  AppRoute,
  NavTab,
  SessionRecord,
  SoundTheme,
  TestPassage,
  TestPreset,
  TestReportData,
  UserSettings,
} from '../types/typing';
import { createSessionId } from '../utils/storage';

interface TypingTestPageProps {
  settings: UserSettings;
  sessions: SessionRecord[];
  testPreset?: TestPreset;
  onSelectTab: (tab: NavTab) => void;
  onNavigateRoute: (route: AppRoute) => void;
  onToggleSound: () => void;
  onSelectSoundTheme: (theme: SoundTheme) => void;
  onUpdateUserName: (name: string) => void;
  onCompleteTest: (
    passage: TestPassage,
    durationLabel: string,
    result: TypingResultPayload,
    reportData?: TestReportData
  ) => void;
  onSaveClassicTest: (
    passageTitle: string,
    durationMin: number,
    result: TypingResultPayload,
    reportData?: TestReportData
  ) => void;
}

type TestThemeMode = 'classic' | 'modern';

const DURATION_OPTIONS = [
  { label: '1 Minute', seconds: 60 },
  { label: '2 Minutes', seconds: 120 },
  { label: '5 Minutes', seconds: 300 },
  { label: '10 Minutes', seconds: 600 },
  { label: 'Full Passage', seconds: 0 },
];

export function TypingTestPage({
  settings,
  sessions,
  testPreset = 'default',
  onSelectTab,
  onNavigateRoute,
  onToggleSound,
  onSelectSoundTheme,
  onUpdateUserName,
  onCompleteTest,
  onSaveClassicTest,
}: TypingTestPageProps) {
  const [themeMode, setThemeMode] = useState<TestThemeMode>('classic');
  const [selectedPassageId, setSelectedPassageId] = useState(TEST_PASSAGES[0].id);
  const [selectedDurationSec, setSelectedDurationSec] = useState(() =>
    testPreset === 'ssc-chsl' || testPreset === '10-minute' ? 600 : 60
  );
  const [isTesting, setIsTesting] = useState(false);
  const [lastResult, setLastResult] = useState<TypingResultPayload | null>(null);
  const [lastReport, setLastReport] = useState<TestReportData | null>(null);
  const [modernPrintView, setModernPrintView] = useState<'results' | 'certificate' | null>(null);

  useEffect(() => {
    if (testPreset === 'ssc-chsl' || testPreset === '10-minute') {
      setSelectedDurationSec(600);
      setIsTesting(false);
      setLastResult(null);
      setLastReport(null);
    }
  }, [testPreset]);

  const selectedPassage = useMemo(
    () => TEST_PASSAGES.find((p) => p.id === selectedPassageId) ?? TEST_PASSAGES[0],
    [selectedPassageId]
  );

  // Repeat passage text for longer timed tests so user never runs out of words
  const effectiveText = useMemo(() => {
    if (selectedDurationSec >= 600) {
      return Array.from({ length: 6 }, () => selectedPassage.text).join(' ');
    }
    if (selectedDurationSec >= 300) {
      return `${selectedPassage.text} ${selectedPassage.text} ${selectedPassage.text}`;
    }
    if (selectedDurationSec >= 120) {
      return `${selectedPassage.text} ${selectedPassage.text}`;
    }
    return selectedPassage.text;
  }, [selectedDurationSec, selectedPassage]);

  const durationLabel =
    DURATION_OPTIONS.find((d) => d.seconds === selectedDurationSec)?.label ?? '1 Minute';

  const getRankLabel = (wpm: number, acc: number) => {
    if (wpm >= 70 && acc >= 96) return 'Master Typist';
    if (wpm >= 50 && acc >= 94) return 'Touch Typing Pro';
    if (wpm >= 35 && acc >= 90) return 'Fluent Typist';
    return 'Developing Typist';
  };

  const themeSwitcher = (
    <div className="mx-auto mb-5 flex max-w-5xl flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white px-4 py-2.5 shadow-xs print:hidden">
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-xs font-bold text-slate-500 uppercase">Test Mode:</span>
        {(
          [
            { route: 'typing-test' as AppRoute, preset: 'default' as TestPreset, label: 'All Tests' },
            {
              route: 'ssc-chsl-typing-test' as AppRoute,
              preset: 'ssc-chsl' as TestPreset,
              label: 'SSC CHSL (35 WPM)',
            },
            {
              route: '10-minute-typing-test' as AppRoute,
              preset: '10-minute' as TestPreset,
              label: '10-Minute Test',
            },
          ] as const
        ).map((item) => (
          <button
            key={item.route}
            type="button"
            onClick={() => onNavigateRoute(item.route)}
            className={`rounded-lg px-2.5 py-1 text-xs font-bold transition ${
              testPreset === item.preset
                ? 'bg-sky-50 text-sky-700 ring-1 ring-sky-200'
                : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>
      <div className="inline-flex rounded-xl bg-slate-100 p-1">
        <button
          type="button"
          onClick={() => {
            setThemeMode('classic');
            setIsTesting(false);
          }}
          className={`flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-bold transition ${
            themeMode === 'classic'
              ? 'bg-[#0078D7] text-white shadow-xs'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <Monitor className="h-3.5 w-3.5" />
          TypingMaster 12 Classic
        </button>
        <button
          type="button"
          onClick={() => setThemeMode('modern')}
          className={`flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-bold transition ${
            themeMode === 'modern'
              ? 'bg-slate-900 text-white shadow-xs'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <Sparkles className="h-3.5 w-3.5" />
          Modern Theme
        </button>
      </div>
    </div>
  );

  if (themeMode === 'classic') {
    return (
      <div>
        {themeSwitcher}
        <ClassicTypingTest
          settings={settings}
          sessions={sessions}
          testPreset={testPreset}
          onSelectTab={onSelectTab}
          onNavigateRoute={onNavigateRoute}
          onSelectSoundTheme={onSelectSoundTheme}
          onUpdateUserName={onUpdateUserName}
          onSaveResult={onSaveClassicTest}
        />
        <ExamGuideSection preset={testPreset} onNavigateRoute={onNavigateRoute} />
      </div>
    );
  }

  if (modernPrintView === 'results' && lastReport) {
    return (
      <PrintableResultsReport
        report={lastReport}
        onClose={() => setModernPrintView(null)}
      />
    );
  }

  if (modernPrintView === 'certificate' && lastReport) {
    return (
      <PrintableCertificate
        report={lastReport}
        onClose={() => setModernPrintView(null)}
      />
    );
  }

  if (isTesting) {
    return (
      <div className="space-y-5">
        {themeSwitcher}
        <TypingArena
          title={`Speed Test: ${selectedPassage.title}`}
          subtitle={`${selectedPassage.category} • ${durationLabel}`}
          text={effectiveText}
          targetWpm={settings.goalWpm}
          targetAccuracy={settings.goalAccuracy}
          timeLimitSec={selectedDurationSec > 0 ? selectedDurationSec : undefined}
          speedUnit={settings.speedUnit}
          soundTheme={settings.soundTheme}
          showKeyboard={settings.showKeyboard}
          showFingerHints={false}
          highlightErrors={settings.highlightErrors}
          onToggleSound={onToggleSound}
          onBack={() => {
            setIsTesting(false);
            setLastResult(null);
            setLastReport(null);
          }}
          onComplete={(res) => {
            const wordBreakdown = res.wordBreakdown ?? [];
            const wordErrorCount = wordBreakdown.filter((w) => !w.isCorrect).length;
            const passed =
              res.accuracy >= settings.goalAccuracy && res.netWpm >= settings.goalWpm;
            const reportData: TestReportData = {
              id: createSessionId(),
              userName: settings.userName.trim() || 'Guest',
              testTitle: selectedPassage.title,
              timestamp: Date.now(),
              timeUsedSec: res.durationSec,
              totalDurationSec:
                selectedDurationSec > 0 ? selectedDurationSec : res.durationSec,
              grossWpm: res.wpm,
              netWpm: res.netWpm,
              accuracy: res.accuracy,
              passed,
              passAccuracy: settings.goalAccuracy,
              passNetWpm: settings.goalWpm,
              grossStrokes: res.grossStrokes ?? res.characters,
              wordErrorCount,
              wordBreakdown,
            };
            setLastResult(res);
            setLastReport(reportData);
            onCompleteTest(selectedPassage, durationLabel, res, reportData);
          }}
          nextLabel="Back to Test Setup"
          onNext={() => {
            setIsTesting(false);
            setLastResult(null);
            setLastReport(null);
          }}
        />

        {/* Certificate Preview Card after completing test */}
        {lastResult && (
          <div className="mx-auto max-w-3xl rounded-2xl border-4 border-double border-amber-300 bg-gradient-to-br from-amber-50/70 via-white to-sky-50/70 p-6 shadow-md sm:p-8">
            <div className="flex flex-col items-center text-center">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-amber-100 text-amber-600">
                <Award className="h-7 w-7" />
              </div>
              <div className="mt-2 text-xs font-bold tracking-[0.2em] text-amber-700 uppercase">
                TypeSprint Certificate
              </div>
              <h3 className="mt-2 text-2xl font-extrabold text-slate-900">
                {settings.userName.trim() || 'Guest'}
              </h3>
              <p className="mt-1 text-sm text-slate-600">
                Achieved <span className="font-bold text-sky-700">{lastResult.netWpm} WPM</span>{' '}
                net speed with{' '}
                <span className="font-bold text-emerald-700">{lastResult.accuracy}%</span> accuracy
                on “{selectedPassage.title}”
              </p>

              <div className="mt-4 inline-flex items-center gap-2 rounded-full bg-slate-900 px-4 py-1 text-xs font-bold text-amber-300">
                Rank: {getRankLabel(lastResult.netWpm, lastResult.accuracy)}
              </div>

              <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={() => setModernPrintView('results')}
                  className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2 text-xs font-bold text-slate-700 shadow-xs hover:bg-slate-50"
                >
                  <FileText className="h-4 w-4" />
                  View & Print Results
                </button>
                <button
                  type="button"
                  onClick={() => setModernPrintView('certificate')}
                  className="inline-flex items-center gap-2 rounded-xl bg-sky-600 px-4 py-2 text-xs font-bold text-white shadow-xs hover:bg-sky-500"
                >
                  <Printer className="h-4 w-4" />
                  View & Print Certificate
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      {themeSwitcher}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
        <h2 className="text-xl font-extrabold text-slate-900">Typing Speed Test</h2>
        <p className="mt-1 text-sm text-slate-500">
          Measure your real-world WPM and accuracy with timed passages and earn a printable diploma.
        </p>

        {/* Candidate / User Name */}
        <div className="mt-5 max-w-sm">
          <label
            htmlFor="modern-candidate-name"
            className="flex items-center gap-2 text-xs font-bold tracking-wide text-slate-500 uppercase"
          >
            <User className="h-3.5 w-3.5" />
            Candidate / User Name
          </label>
          <input
            id="modern-candidate-name"
            type="text"
            value={settings.userName}
            onChange={(e) => onUpdateUserName(e.target.value)}
            onBlur={() => {
              if (!settings.userName.trim()) {
                onUpdateUserName('Guest');
              }
            }}
            placeholder="Guest"
            className="mt-2 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm font-semibold text-slate-900 outline-none focus:border-sky-500 focus:ring-2 focus:ring-sky-100"
          />
        </div>

        {/* Duration Selector */}
        <div className="mt-6">
          <label className="flex items-center gap-2 text-xs font-bold tracking-wide text-slate-500 uppercase">
            <Clock className="h-3.5 w-3.5" />
            Select Test Duration
          </label>
          <div className="mt-2.5 grid grid-cols-2 gap-2.5 sm:grid-cols-5">
            {DURATION_OPTIONS.map((opt) => (
              <button
                key={opt.label}
                type="button"
                onClick={() => setSelectedDurationSec(opt.seconds)}
                className={`rounded-xl border px-4 py-3 text-sm font-bold transition ${
                  selectedDurationSec === opt.seconds
                    ? 'border-sky-500 bg-sky-50 text-sky-700 ring-2 ring-sky-200'
                    : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        {/* Passage Selector */}
        <div className="mt-6">
          <label className="flex items-center gap-2 text-xs font-bold tracking-wide text-slate-500 uppercase">
            <FileText className="h-3.5 w-3.5" />
            Choose Test Passage
          </label>
          <div className="mt-2.5 grid gap-3 sm:grid-cols-2">
            {TEST_PASSAGES.map((passage) => {
              const isSelected = passage.id === selectedPassageId;
              return (
                <button
                  key={passage.id}
                  type="button"
                  onClick={() => setSelectedPassageId(passage.id)}
                  className={`flex flex-col rounded-2xl border p-4 text-left transition ${
                    isSelected
                      ? 'border-sky-500 bg-sky-50/70 ring-2 ring-sky-200'
                      : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-bold text-slate-600">
                      {passage.category}
                    </span>
                    <span className="text-[11px] font-semibold text-slate-400">
                      {passage.difficulty}
                    </span>
                  </div>
                  <h3 className="mt-2 text-sm font-bold text-slate-900">{passage.title}</h3>
                  <p className="mt-1 line-clamp-2 text-xs text-slate-500">{passage.text}</p>
                </button>
              );
            })}
          </div>
        </div>

        <div className="mt-6 flex justify-end border-t border-slate-100 pt-5">
          <button
            type="button"
            onClick={() => {
              setLastResult(null);
              setIsTesting(true);
            }}
            className="inline-flex items-center gap-2 rounded-xl bg-sky-600 px-6 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-sky-500"
          >
            <Play className="h-4 w-4 fill-current" />
            Start {durationLabel} Test
          </button>
        </div>
      </div>
      <ExamGuideSection preset={testPreset} onNavigateRoute={onNavigateRoute} />
    </div>
  );
}
