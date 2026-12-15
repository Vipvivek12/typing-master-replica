import { useMemo, useState } from 'react';
import { FileEdit, Play, Sparkles, Target } from 'lucide-react';
import { TypingArena, type TypingResultPayload } from '../components/TypingArena';
import type { KeyStat, UserSettings } from '../types/typing';
import { getProblemKeys } from '../utils/metrics';

interface CustomReviewPageProps {
  settings: UserSettings;
  keyStats: Record<string, KeyStat>;
  onToggleSound: () => void;
  onCompleteReview: (mode: 'review' | 'custom', title: string, result: TypingResultPayload) => void;
}

const SAMPLE_WORD_POOL = [
  'about', 'above', 'across', 'action', 'always', 'amazing', 'anchor', 'answer', 'around',
  'balance', 'because', 'become', 'before', 'behind', 'believe', 'beyond', 'bright', 'budget',
  'camera', 'candle', 'capable', 'carbon', 'careful', 'center', 'chance', 'change', 'circle',
  'classic', 'clever', 'climate', 'clouds', 'coffee', 'column', 'common', 'compare', 'complex',
  'create', 'credit', 'crystal', 'custom', 'danger', 'decide', 'deeply', 'deliver', 'design',
  'detail', 'develop', 'device', 'dialog', 'direct', 'discover', 'display', 'distance', 'double',
  'driver', 'dynamic', 'eager', 'earth', 'easily', 'economy', 'editor', 'effect', 'effort',
  'energy', 'engine', 'enough', 'ensure', 'entire', 'equal', 'escape', 'evening', 'every',
  'exact', 'example', 'except', 'expand', 'expect', 'expert', 'explain', 'explore', 'export',
  'express', 'extend', 'extra', 'fabric', 'factor', 'family', 'famous', 'faster', 'feature',
  'fellow', 'female', 'figure', 'filter', 'finger', 'finish', 'flight', 'flower', 'focus',
  'follow', 'forest', 'forget', 'formal', 'format', 'forward', 'freedom', 'friend', 'future',
  'galaxy', 'garden', 'gather', 'gentle', 'global', 'golden', 'govern', 'ground', 'growth',
  'guitar', 'hammer', 'handle', 'happen', 'harbor', 'health', 'height', 'helpful', 'hidden',
  'history', 'honest', 'horizon', 'humor', 'hungry', 'ideal', 'impact', 'import', 'improve',
  'income', 'index', 'indoor', 'inform', 'injury', 'inside', 'insist', 'inspire', 'instant',
  'invent', 'island', 'jacket', 'jigsaw', 'journal', 'journey', 'joyful', 'judge', 'jungle',
  'junior', 'kernel', 'kettle', 'keyboard', 'kindle', 'kingdom', 'kitchen', 'knight', 'known',
  'ladder', 'laptop', 'launch', 'leader', 'league', 'learn', 'legacy', 'legend', 'lemon',
  'length', 'lesson', 'letter', 'level', 'library', 'light', 'likely', 'liquid', 'listen',
  'little', 'lively', 'living', 'locate', 'locked', 'logic', 'lonely', 'loyal', 'lucky',
  'machine', 'magnet', 'mainly', 'major', 'manage', 'manner', 'manual', 'marble', 'margin',
  'market', 'master', 'matter', 'meadow', 'measure', 'medium', 'member', 'memory', 'mental',
  'method', 'middle', 'mighty', 'million', 'minute', 'mirror', 'mobile', 'modern', 'moment',
  'monkey', 'morning', 'motion', 'mountain', 'museum', 'music', 'mystery', 'narrow', 'nation',
  'native', 'nature', 'nearby', 'nearly', 'needle', 'network', 'neutral', 'nickel', 'nights',
  'nobody', 'normal', 'notice', 'notion', 'novel', 'number', 'object', 'obtain', 'office',
  'online', 'option', 'orange', 'origin', 'output', 'oxygen', 'packet', 'paddle', 'palace',
  'panel', 'paper', 'parade', 'parent', 'partly', 'pattern', 'pause', 'pencil', 'people',
  'pepper', 'perfect', 'period', 'permit', 'person', 'phrase', 'planet', 'player', 'please',
  'pocket', 'poetry', 'polish', 'portal', 'poster', 'powder', 'power', 'practice', 'praise',
  'prefer', 'pretty', 'price', 'pride', 'primary', 'prince', 'print', 'prism', 'private',
  'prize', 'problem', 'process', 'produce', 'profile', 'program', 'project', 'promise', 'proper',
  'protect', 'provide', 'public', 'puzzle', 'python', 'quality', 'quarter', 'queen', 'query',
  'question', 'quick', 'quiet', 'quilt', 'quote', 'rabbit', 'radar', 'radius', 'random',
  'range', 'rapid', 'rarely', 'rather', 'rating', 'reader', 'ready', 'really', 'reason',
  'recall', 'recent', 'record', 'reduce', 'reform', 'regard', 'region', 'regular', 'relate',
  'relax', 'release', 'relief', 'remain', 'remark', 'remote', 'remove', 'render', 'repair',
  'repeat', 'report', 'rescue', 'resist', 'resort', 'result', 'retail', 'retain', 'return',
  'reveal', 'review', 'reward', 'rhythm', 'ribbon', 'right', 'river', 'rocket', 'rolling',
  'rubber', 'runner', 'rustic', 'safety', 'salary', 'sample', 'saving', 'scale', 'scene',
  'school', 'science', 'screen', 'script', 'search', 'season', 'second', 'secret', 'sector',
  'secure', 'select', 'senior', 'series', 'server', 'session', 'settle', 'shadow', 'shape',
  'share', 'shelter', 'shield', 'shift', 'shine', 'signal', 'silent', 'silver', 'simple',
  'single', 'sister', 'sketch', 'skill', 'sleep', 'smooth', 'soccer', 'social', 'socket',
  'softly', 'solid', 'solve', 'source', 'speech', 'speed', 'sphere', 'spirit', 'splash',
  'spoken', 'spring', 'square', 'stable', 'stage', 'stand', 'start', 'state', 'status',
  'steady', 'steam', 'steel', 'stick', 'stone', 'store', 'storm', 'story', 'stream',
  'street', 'stress', 'strict', 'strike', 'string', 'strong', 'studio', 'study', 'style',
  'submit', 'subtle', 'sudden', 'summer', 'summit', 'supply', 'surely', 'survey', 'switch',
  'symbol', 'syntax', 'system', 'tablet', 'tackle', 'talent', 'target', 'taught', 'temple',
  'tender', 'tennis', 'thanks', 'theory', 'thread', 'thrive', 'throat', 'ticket', 'timber',
  'timing', 'tissue', 'together', 'tomorrow', 'tongue', 'topic', 'total', 'touch', 'toward',
  'tower', 'track', 'trade', 'traffic', 'train', 'travel', 'treat', 'trend', 'trial',
  'tribe', 'trick', 'triple', 'trophy', 'trust', 'truth', 'tunnel', 'twelve', 'twenty',
  'typing', 'ultra', 'unable', 'unique', 'united', 'unlock', 'update', 'upload', 'upper',
  'urban', 'urgent', 'useful', 'usual', 'valley', 'value', 'vanish', 'vector', 'velvet',
  'vendor', 'verify', 'version', 'vessel', 'victor', 'video', 'viewer', 'viking', 'violet',
  'virtual', 'vision', 'visual', 'vital', 'vivid', 'vocal', 'voice', 'volume', 'voyage',
  'waffle', 'waiter', 'wander', 'warmth', 'wealth', 'weapon', 'weekly', 'weight', 'welcome',
  'western', 'window', 'winner', 'winter', 'wisdom', 'within', 'wizard', 'wonder', 'wooden',
  'worker', 'world', 'worth', 'writer', 'yellow', 'yesterday', 'young', 'zealous', 'zenith',
  'zephyr', 'zigzag', 'zipper', 'zodiac', 'zombie',
];

function buildDrillTextForKeys(keys: string[]): string {
  const cleanKeys = keys.map((k) => k.toLowerCase()).filter((k) => k.length === 1);
  if (cleanKeys.length === 0) {
    return 'practice steady touch typing with balanced rhythm and high accuracy';
  }

  const matched = SAMPLE_WORD_POOL.filter((word) =>
    cleanKeys.some((k) => word.includes(k))
  );

  const selected: string[] = [];
  const pool = matched.length >= 6 ? matched : SAMPLE_WORD_POOL;

  for (let i = 0; i < 18; i++) {
    selected.push(pool[(i * 7 + cleanKeys.length) % pool.length]);
  }

  const prefixDrill = cleanKeys
    .slice(0, 4)
    .map((k) => `${k}${k} ${k}a ${k}s ${k}e`)
    .join(' ');

  return `${prefixDrill} ${selected.join(' ')}`.trim();
}

export function CustomReviewPage({
  settings,
  keyStats,
  onToggleSound,
  onCompleteReview,
}: CustomReviewPageProps) {
  const problemKeys = useMemo(() => getProblemKeys(keyStats, 6), [keyStats]);

  const [manualKeys, setManualKeys] = useState<string[]>(['q', 'p', 'z', 'x']);
  const [customText, setCustomText] = useState(
    'Typing your own notes, code snippets, or favorite quotes is a great way to build real-world fluency.'
  );
  const [activeSession, setActiveSession] = useState<{
    mode: 'review' | 'custom';
    title: string;
    text: string;
  } | null>(null);

  const toggleManualKey = (k: string) => {
    setManualKeys((prev) =>
      prev.includes(k) ? prev.filter((item) => item !== k) : [...prev, k].slice(0, 8)
    );
  };

  if (activeSession) {
    return (
      <TypingArena
        title={activeSession.title}
        subtitle={
          activeSession.mode === 'review'
            ? 'Adaptive Weak-Key Review'
            : 'Custom Passage Practice'
        }
        text={activeSession.text}
        targetWpm={settings.goalWpm}
        targetAccuracy={settings.goalAccuracy}
        speedUnit={settings.speedUnit}
        soundTheme={settings.soundTheme}
        showKeyboard={settings.showKeyboard}
        showFingerHints={settings.showFingerHints}
        highlightErrors={settings.highlightErrors}
        onToggleSound={onToggleSound}
        onBack={() => setActiveSession(null)}
        onComplete={(res) => onCompleteReview(activeSession.mode, activeSession.title, res)}
        nextLabel="Back to Review Setup"
        onNext={() => setActiveSession(null)}
      />
    );
  }

  const effectiveReviewKeys =
    problemKeys.length > 0 ? problemKeys.map((p) => p.key) : manualKeys;

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      {/* Weak-Key Smart Review Card */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-3 py-1 text-xs font-bold text-amber-800 ring-1 ring-amber-200">
              <Sparkles className="h-3.5 w-3.5" />
              <span>Personalized Key Trainer</span>
            </div>
            <h2 className="mt-2 text-xl font-extrabold text-slate-900">
              Targeted Problem-Key Review
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              {problemKeys.length > 0
                ? 'Based on your typing history, these keys need extra muscle-memory reinforcement.'
                : 'Complete a few lessons to auto-detect weak keys, or select keys manually below.'}
            </p>
          </div>

          <button
            type="button"
            onClick={() =>
              setActiveSession({
                mode: 'review',
                title: `Key Review (${effectiveReviewKeys.join(', ').toUpperCase()})`,
                text: buildDrillTextForKeys(effectiveReviewKeys),
              })
            }
            className="inline-flex items-center gap-2 rounded-xl bg-sky-600 px-5 py-2.5 text-sm font-bold text-white shadow-sm hover:bg-sky-500"
          >
            <Play className="h-4 w-4 fill-current" />
            Start Smart Drill
          </button>
        </div>

        {problemKeys.length > 0 ? (
          <div className="mt-5 grid gap-2.5 sm:grid-cols-3 md:grid-cols-6">
            {problemKeys.map((pk) => (
              <div
                key={pk.key}
                className="flex flex-col items-center rounded-xl border border-amber-200 bg-amber-50/50 p-3 text-center"
              >
                <kbd className="flex h-9 w-9 items-center justify-center rounded-lg border border-amber-300 bg-white font-mono text-base font-extrabold text-slate-900 uppercase shadow-xs">
                  {pk.key}
                </kbd>
                <span className="mt-2 text-xs font-bold text-rose-600">
                  {pk.errorRate}% error
                </span>
                <span className="text-[11px] text-slate-500">{pk.avgMs}ms avg</span>
              </div>
            ))}
          </div>
        ) : (
          <div className="mt-5">
            <div className="mb-2 flex items-center gap-2 text-xs font-bold text-slate-500 uppercase">
              <Target className="h-3.5 w-3.5" />
              Pick Keys to Drill ({manualKeys.length}/8 selected)
            </div>
            <div className="flex flex-wrap gap-1.5">
              {'abcdefghijklmnopqrstuvwxyz'.split('').map((letter) => {
                const active = manualKeys.includes(letter);
                return (
                  <button
                    key={letter}
                    type="button"
                    onClick={() => toggleManualKey(letter)}
                    className={`h-9 w-9 rounded-lg font-mono text-sm font-bold uppercase transition ${
                      active
                        ? 'bg-sky-600 text-white shadow-xs'
                        : 'border border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
                    }`}
                  >
                    {letter}
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* Custom Text Practice Card */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
        <div className="flex items-center gap-2 text-slate-900">
          <FileEdit className="h-5 w-5 text-indigo-600" />
          <h2 className="text-lg font-extrabold">Custom Text Practice</h2>
        </div>
        <p className="mt-1 text-sm text-slate-500">
          Paste any paragraph, essay, or code snippet below to practice typing your own content.
        </p>

        <textarea
          value={customText}
          onChange={(e) => setCustomText(e.target.value)}
          rows={5}
          placeholder="Paste or type your custom practice text here..."
          className="mt-4 w-full rounded-xl border border-slate-300 bg-slate-50/60 p-4 font-mono text-sm text-slate-800 outline-none transition focus:border-sky-500 focus:bg-white focus:ring-2 focus:ring-sky-100"
        />

        <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
          <span className="text-xs text-slate-400">
            {customText.trim().length} characters
          </span>
          <button
            type="button"
            disabled={customText.trim().length < 5}
            onClick={() =>
              setActiveSession({
                mode: 'custom',
                title: 'Custom Text Practice',
                text: customText.trim().replace(/\r\n/g, '\n'),
              })
            }
            className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-indigo-500 disabled:opacity-40"
          >
            <Play className="h-4 w-4 fill-current" />
            Practice Custom Text
          </button>
        </div>
      </div>
    </div>
  );
}
