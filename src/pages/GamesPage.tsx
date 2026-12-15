import { useCallback, useEffect, useRef, useState } from 'react';
import { Flame, Gamepad2, Heart, Play, RotateCcw, Sparkles, Trophy, Wind } from 'lucide-react';
import { GAME_WORD_BANKS } from '../data/tests';
import type { GameDifficulty, GameHighScores, SoundTheme } from '../types/typing';
import { playKeySound, playSuccessChime } from '../utils/sound';

interface GamesPageProps {
  soundTheme: SoundTheme;
  highScores: GameHighScores;
  onSaveGameScore: (
    game: 'bubbles' | 'wordRush',
    difficulty: GameDifficulty,
    score: number,
    accuracy: number,
    durationSec: number
  ) => void;
}

type GameMode = 'bubbles' | 'wordRush';

interface ActiveWord {
  id: number;
  word: string;
  x: number; // percentage 10..90
  baseX: number;
  y: number; // percentage 0..100
  speed: number;
  phaseOffset: number;
  colorClass: string;
}

interface BurstEffect {
  id: number;
  x: number;
  y: number;
  points: number;
  word: string;
  createdAt: number;
}

interface MutableGameState {
  phase: 'idle' | 'playing' | 'gameover';
  mode: GameMode;
  difficulty: GameDifficulty;
  words: ActiveWord[];
  bursts: BurstEffect[];
  typedBuffer: string;
  score: number;
  combo: number;
  lives: number;
  clearedCount: number;
  hits: number;
  misses: number;
  lastWord: string;
  spawnAccumulator: number;
  startTimeMs: number;
  isNewBest: boolean;
}

const DIFFICULTY_CONFIG: Record<
  GameDifficulty,
  {
    baseSpeed: number;
    speedPerLevel: number;
    spawnInterval: number;
    minInterval: number;
    minWords: number;
    maxWords: number;
    desc: string;
  }
> = {
  easy: {
    baseSpeed: 6.2,
    speedPerLevel: 0.7,
    spawnInterval: 1.55,
    minInterval: 0.95,
    minWords: 3,
    maxWords: 5,
    desc: '3–4 letter words • Gentle pace',
  },
  medium: {
    baseSpeed: 9.4,
    speedPerLevel: 0.95,
    spawnInterval: 1.25,
    minInterval: 0.72,
    minWords: 3,
    maxWords: 6,
    desc: '5–7 letter words • Moderate pace',
  },
  hard: {
    baseSpeed: 13.2,
    speedPerLevel: 1.2,
    spawnInterval: 0.95,
    minInterval: 0.55,
    minWords: 4,
    maxWords: 8,
    desc: '8–12 letter words • Rapid multi-word rush',
  },
};

const BUBBLE_COLORS = [
  'from-sky-400/95 to-blue-600/95 border-sky-200/60 shadow-sky-500/30',
  'from-emerald-400/95 to-teal-600/95 border-emerald-200/60 shadow-emerald-500/30',
  'from-amber-400/95 to-orange-500/95 border-amber-200/60 shadow-amber-500/30',
  'from-indigo-400/95 to-violet-600/95 border-indigo-200/60 shadow-indigo-500/30',
  'from-rose-400/95 to-pink-600/95 border-rose-200/60 shadow-rose-500/30',
];

const RUSH_COLORS = [
  'bg-slate-900/90 border-cyan-400/70 shadow-cyan-500/25',
  'bg-slate-900/90 border-emerald-400/70 shadow-emerald-500/25',
  'bg-slate-900/90 border-amber-400/70 shadow-amber-500/25',
  'bg-slate-900/90 border-fuchsia-400/70 shadow-fuchsia-500/25',
  'bg-slate-900/90 border-sky-400/70 shadow-sky-500/25',
];

const MAX_LIVES = 5;

function pickNonRepeatingWord(
  diff: GameDifficulty,
  activeWords: ActiveWord[],
  lastWord: string
): string {
  const bank = GAME_WORD_BANKS[diff];
  const activeSet = new Set(activeWords.map((w) => w.word));
  const candidates = bank.filter((w) => !activeSet.has(w) && w !== lastWord);
  const pool = candidates.length > 0 ? candidates : bank.filter((w) => w !== lastWord);
  const chosenPool = pool.length > 0 ? pool : bank;
  return chosenPool[Math.floor(Math.random() * chosenPool.length)];
}

function createSpawnedWord(
  id: number,
  mode: GameMode,
  diff: GameDifficulty,
  level: number,
  activeWords: ActiveWord[],
  lastWord: string,
  initialYOverride?: number
): ActiveWord {
  const word = pickNonRepeatingWord(diff, activeWords, lastWord);
  const cfg = DIFFICULTY_CONFIG[diff];
  const speed = cfg.baseSpeed + (level - 1) * cfg.speedPerLevel + Math.random() * 1.8;
  const palette = mode === 'bubbles' ? BUBBLE_COLORS : RUSH_COLORS;
  const colorClass = palette[Math.floor(Math.random() * palette.length)];

  // Pick an X position spaced away from nearby recent words
  let baseX = 14 + Math.random() * 72;
  for (let attempt = 0; attempt < 5; attempt++) {
    const candidateX = 14 + Math.random() * 72;
    const tooClose = activeWords.some(
      (w) =>
        Math.abs(w.x - candidateX) < 15 &&
        (mode === 'bubbles' ? w.y > 68 : w.y < 32)
    );
    if (!tooClose) {
      baseX = candidateX;
      break;
    }
  }

  return {
    id,
    word,
    x: baseX,
    baseX,
    y: initialYOverride ?? (mode === 'bubbles' ? 93 : 7),
    speed,
    phaseOffset: Math.random() * Math.PI * 2,
    colorClass,
  };
}

export function GamesPage({ soundTheme, highScores, onSaveGameScore }: GamesPageProps) {
  const [selectedGame, setSelectedGame] = useState<GameMode>('bubbles');
  const [difficulty, setDifficulty] = useState<GameDifficulty>('easy');

  // Render snapshot synced from mutable gameRef
  const [uiState, setUiState] = useState<{
    phase: 'idle' | 'playing' | 'gameover';
    words: ActiveWord[];
    bursts: BurstEffect[];
    typedBuffer: string;
    score: number;
    combo: number;
    lives: number;
    clearedCount: number;
    accuracy: number;
    isNewBest: boolean;
  }>({
    phase: 'idle',
    words: [],
    bursts: [],
    typedBuffer: '',
    score: 0,
    combo: 0,
    lives: MAX_LIVES,
    clearedCount: 0,
    accuracy: 100,
    isNewBest: false,
  });

  const nextIdRef = useRef(1);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const soundThemeRef = useRef(soundTheme);
  soundThemeRef.current = soundTheme;

  const highScoresRef = useRef(highScores);
  highScoresRef.current = highScores;

  const onSaveGameScoreRef = useRef(onSaveGameScore);
  onSaveGameScoreRef.current = onSaveGameScore;

  const gameRef = useRef<MutableGameState>({
    phase: 'idle',
    mode: 'bubbles',
    difficulty: 'easy',
    words: [],
    bursts: [],
    typedBuffer: '',
    score: 0,
    combo: 0,
    lives: MAX_LIVES,
    clearedCount: 0,
    hits: 0,
    misses: 0,
    lastWord: '',
    spawnAccumulator: 0,
    startTimeMs: Date.now(),
    isNewBest: false,
  });

  const syncUiFromRef = useCallback(() => {
    const g = gameRef.current;
    const totalKeys = g.hits + g.misses;
    const accuracy = totalKeys > 0 ? Math.round((g.hits / totalKeys) * 100) : 100;
    setUiState({
      phase: g.phase,
      words: [...g.words],
      bursts: [...g.bursts],
      typedBuffer: g.typedBuffer,
      score: g.score,
      combo: g.combo,
      lives: g.lives,
      clearedCount: g.clearedCount,
      accuracy,
      isNewBest: g.isNewBest,
    });
  }, []);

  const triggerGameOver = useCallback(() => {
    const g = gameRef.current;
    if (g.phase !== 'playing') return;
    g.phase = 'gameover';

    const totalKeys = g.hits + g.misses;
    const accuracy = totalKeys > 0 ? Math.round((g.hits / totalKeys) * 100) : 100;
    const durationSec = Math.max(1, Math.round((Date.now() - g.startTimeMs) / 1000));
    const currentBest = highScoresRef.current[g.mode][g.difficulty];
    g.isNewBest = g.score > 0 && g.score > currentBest;

    onSaveGameScoreRef.current(g.mode, g.difficulty, g.score, accuracy, durationSec);
    syncUiFromRef();
  }, [syncUiFromRef]);

  const startGame = useCallback(
    (modeOverride?: GameMode, diffOverride?: GameDifficulty) => {
      const mode = modeOverride ?? selectedGame;
      const diff = diffOverride ?? difficulty;

      const initialWords: ActiveWord[] = [];
      let lastWord = '';
      const staggerOffsets = mode === 'bubbles' ? [92, 81, 70] : [7, 17, 27];
      for (let i = 0; i < 3; i++) {
        const w = createSpawnedWord(
          nextIdRef.current++,
          mode,
          diff,
          1,
          initialWords,
          lastWord,
          staggerOffsets[i]
        );
        initialWords.push(w);
        lastWord = w.word;
      }

      gameRef.current = {
        phase: 'playing',
        mode,
        difficulty: diff,
        words: initialWords,
        bursts: [],
        typedBuffer: '',
        score: 0,
        combo: 0,
        lives: MAX_LIVES,
        clearedCount: 0,
        hits: 0,
        misses: 0,
        lastWord,
        spawnAccumulator: 0,
        startTimeMs: Date.now(),
        isNewBest: false,
      };

      syncUiFromRef();
      window.setTimeout(() => inputRef.current?.focus(), 30);
    },
    [difficulty, selectedGame, syncUiFromRef]
  );

  // Single continuous requestAnimationFrame loop driven entirely by gameRef
  useEffect(() => {
    let frameId = 0;
    let lastTick = performance.now();

    const tick = (now: number) => {
      const g = gameRef.current;
      const dt = Math.min(0.08, Math.max(0.001, (now - lastTick) / 1000));
      lastTick = now;

      if (g.phase === 'playing') {
        const cfg = DIFFICULTY_CONFIG[g.difficulty];
        const level = Math.floor(g.clearedCount / 10) + 1;
        const effectiveInterval = Math.max(
          cfg.minInterval,
          cfg.spawnInterval - (level - 1) * 0.08
        );

        g.spawnAccumulator += dt;

        // Move active words and detect boundary misses
        let lostLives = 0;
        const nextWords: ActiveWord[] = [];

        for (const item of g.words) {
          if (g.mode === 'bubbles') {
            const nextY = item.y - item.speed * dt;
            const swayX =
              item.baseX + Math.sin(now * 0.0022 + item.phaseOffset) * 2.4;
            if (nextY <= 5) {
              lostLives++;
            } else {
              nextWords.push({
                ...item,
                x: Math.max(8, Math.min(92, swayX)),
                y: nextY,
              });
            }
          } else {
            // Word Rush: drops top -> bottom toward 85% danger line
            const nextY = item.y + item.speed * dt;
            if (nextY >= 84) {
              lostLives++;
            } else {
              nextWords.push({
                ...item,
                y: nextY,
              });
            }
          }
        }

        g.words = nextWords;

        if (lostLives > 0) {
          playKeySound(soundThemeRef.current, true);
          g.lives = Math.max(0, g.lives - lostLives);
          g.combo = 0;
          if (
            g.typedBuffer &&
            !g.words.some((w) => w.word.startsWith(g.typedBuffer))
          ) {
            g.typedBuffer = '';
          }
          if (g.lives <= 0) {
            triggerGameOver();
            frameId = requestAnimationFrame(tick);
            return;
          }
        }

        // Continuous multi-word spawning
        const needsMinRefill =
          g.words.length < cfg.minWords && g.spawnAccumulator >= 0.48;
        const regularSpawnDue =
          g.spawnAccumulator >= effectiveInterval && g.words.length < cfg.maxWords;

        if (needsMinRefill || regularSpawnDue) {
          g.spawnAccumulator = 0;
          const spawned = createSpawnedWord(
            nextIdRef.current++,
            g.mode,
            g.difficulty,
            level,
            g.words,
            g.lastWord
          );
          g.lastWord = spawned.word;
          g.words.push(spawned);
        }

        // Expire completed burst animations
        const nowMs = Date.now();
        if (g.bursts.length > 0) {
          g.bursts = g.bursts.filter((b) => nowMs - b.createdAt < 550);
        }

        syncUiFromRef();
      }

      frameId = requestAnimationFrame(tick);
    };

    frameId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frameId);
  }, [syncUiFromRef, triggerGameOver]);

  const clearMatchedWord = useCallback(
    (matched: ActiveWord) => {
      const g = gameRef.current;
      playSuccessChime(soundThemeRef.current);
      const nextCombo = g.combo + 1;
      const multiplier = 1 + Math.floor((nextCombo - 1) / 4);
      const points = matched.word.length * 10 * multiplier;

      g.score += points;
      g.combo = nextCombo;
      g.clearedCount += 1;
      g.typedBuffer = '';
      g.words = g.words.filter((w) => w.id !== matched.id);
      g.bursts.push({
        id: nextIdRef.current++,
        x: matched.x,
        y: matched.y,
        points,
        word: matched.word,
        createdAt: Date.now(),
      });

      syncUiFromRef();
    },
    [syncUiFromRef]
  );

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const g = gameRef.current;
    if (g.phase !== 'playing') return;

    const raw = e.target.value;
    // Handle Space/Enter commit if user pressed space
    if (raw.endsWith(' ')) {
      const trimmed = raw.trim().toLowerCase();
      const exact = g.words.find((w) => w.word === trimmed);
      if (exact) {
        g.hits += 1;
        clearMatchedWord(exact);
        return;
      }
      g.typedBuffer = trimmed;
      syncUiFromRef();
      return;
    }

    const nextVal = raw.toLowerCase().replace(/[^a-z]/g, '');

    if (nextVal.length < g.typedBuffer.length) {
      g.typedBuffer = nextVal;
      syncUiFromRef();
      return;
    }

    if (nextVal.length === 0) {
      g.typedBuffer = '';
      syncUiFromRef();
      return;
    }

    const exactMatch = g.words.find((w) => w.word === nextVal);
    if (exactMatch) {
      g.hits += 1;
      clearMatchedWord(exactMatch);
      return;
    }

    const prefixMatches = g.words.filter((w) => w.word.startsWith(nextVal));
    if (prefixMatches.length > 0) {
      playKeySound(soundThemeRef.current, false);
      g.hits += 1;
      g.typedBuffer = nextVal;
      syncUiFromRef();
      return;
    }

    // If single last typed letter starts a fresh word, pivot smoothly
    const lastChar = nextVal.slice(-1);
    const freshStart = g.words.find((w) => w.word.startsWith(lastChar));
    playKeySound(soundThemeRef.current, true);
    g.misses += 1;
    g.combo = 0;
    if (freshStart && g.typedBuffer.length > 0) {
      g.typedBuffer = lastChar;
    }
    syncUiFromRef();
  };

  const handleInputKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    const g = gameRef.current;
    if (g.phase !== 'playing') return;

    if (e.key === 'Enter') {
      e.preventDefault();
      const exact = g.words.find((w) => w.word === g.typedBuffer.trim());
      if (exact) {
        g.hits += 1;
        clearMatchedWord(exact);
      }
    } else if (e.key === 'Escape') {
      e.preventDefault();
      g.typedBuffer = '';
      syncUiFromRef();
    }
  };

  const handleSelectGame = (mode: GameMode) => {
    setSelectedGame(mode);
    gameRef.current.phase = 'idle';
    gameRef.current.mode = mode;
    gameRef.current.words = [];
    gameRef.current.bursts = [];
    gameRef.current.typedBuffer = '';
    gameRef.current.score = 0;
    gameRef.current.combo = 0;
    gameRef.current.lives = MAX_LIVES;
    gameRef.current.clearedCount = 0;
    gameRef.current.isNewBest = false;
    syncUiFromRef();
  };

  const handleSelectDifficulty = (diff: GameDifficulty) => {
    setDifficulty(diff);
    startGame(selectedGame, diff);
  };

  const level = Math.floor(uiState.clearedCount / 10) + 1;
  const activeBest = Math.max(
    highScores[selectedGame][difficulty],
    uiState.score
  );
  const storedBest = highScores[selectedGame][difficulty];

  return (
    <div className="mx-auto max-w-5xl space-y-5">
      {/* Game Selector & Always-Clickable Difficulty Controls */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => handleSelectGame('bubbles')}
            className={`flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-bold transition ${
              selectedGame === 'bubbles'
                ? 'bg-sky-600 text-white shadow-xs'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
          >
            <Gamepad2 className="h-4 w-4" />
            Bubble Pop
          </button>
          <button
            type="button"
            onClick={() => handleSelectGame('wordRush')}
            className={`flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-bold transition ${
              selectedGame === 'wordRush'
                ? 'bg-indigo-600 text-white shadow-xs'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
          >
            <Wind className="h-4 w-4" />
            Word Rush
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {(['easy', 'medium', 'hard'] as const).map((diff) => (
            <button
              key={diff}
              type="button"
              onClick={() => handleSelectDifficulty(diff)}
              className={`rounded-lg px-3.5 py-1.5 text-xs font-bold capitalize transition ${
                difficulty === diff
                  ? 'bg-slate-900 text-white shadow-xs'
                  : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-100'
              }`}
            >
              {diff}
            </button>
          ))}

          <div className="ml-1 flex items-center gap-1.5 rounded-xl bg-amber-50 px-3 py-1.5 text-xs font-bold text-amber-800 ring-1 ring-amber-200">
            <Trophy className="h-3.5 w-3.5 text-amber-500" />
            <span>
              Best ({difficulty}): {uiState.phase === 'playing' ? activeBest : storedBest}
            </span>
          </div>
        </div>
      </div>

      {/* HUD */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="rounded-xl border border-slate-200 bg-white px-4 py-2.5">
          <div className="text-[11px] font-bold text-slate-400 uppercase">Score</div>
          <div className="text-2xl font-extrabold text-sky-600">{uiState.score}</div>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white px-4 py-2.5">
          <div className="flex items-center justify-between text-[11px] font-bold text-slate-400 uppercase">
            <span>Level</span>
            <span className="text-[10px] font-semibold text-slate-400">
              {uiState.clearedCount % 10}/10 next
            </span>
          </div>
          <div className="text-2xl font-extrabold text-slate-800">{level}</div>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white px-4 py-2.5">
          <div className="text-[11px] font-bold text-slate-400 uppercase">Combo</div>
          <div className="flex items-center gap-1 text-2xl font-extrabold text-amber-500">
            <Flame className="h-5 w-5" />
            {uiState.combo}x
          </div>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white px-4 py-2.5">
          <div className="text-[11px] font-bold text-slate-400 uppercase">Lives</div>
          <div className="mt-1 flex items-center gap-1">
            {Array.from({ length: MAX_LIVES }).map((_, i) => (
              <Heart
                key={i}
                className={`h-5 w-5 transition-transform ${
                  i < uiState.lives ? 'fill-rose-500 text-rose-500' : 'text-slate-200'
                }`}
              />
            ))}
          </div>
        </div>
      </div>

      {/* Interactive Game Arena */}
      <div
        onClick={() => inputRef.current?.focus()}
        className={`relative h-[450px] w-full cursor-text overflow-hidden rounded-2xl border-2 shadow-inner ${
          selectedGame === 'bubbles'
            ? 'border-sky-300/60 bg-gradient-to-b from-slate-950 via-sky-950 to-blue-900'
            : 'border-indigo-300/60 bg-gradient-to-b from-slate-950 via-indigo-950 to-slate-900'
        }`}
      >
        {/* Top / Bottom Danger Zone Guides */}
        {selectedGame === 'bubbles' ? (
          <div className="pointer-events-none absolute top-0 right-0 left-0 h-8 border-b border-dashed border-rose-400/50 bg-gradient-to-b from-rose-500/20 to-transparent" />
        ) : (
          <div className="pointer-events-none absolute right-0 bottom-16 left-0 flex items-center justify-end border-t-2 border-dashed border-rose-500/80 bg-gradient-to-b from-rose-500/15 to-transparent px-4 py-0.5">
            <span className="text-[10px] font-bold tracking-widest text-rose-400 uppercase">
              Danger Line
            </span>
          </div>
        )}

        {/* Active Words / Bubbles */}
        {uiState.phase === 'playing' &&
          uiState.words.map((item) => {
            const isMatchedPrefix =
              uiState.typedBuffer.length > 0 && item.word.startsWith(uiState.typedBuffer);

            if (selectedGame === 'bubbles') {
              return (
                <div
                  key={item.id}
                  style={{
                    left: `${item.x}%`,
                    top: `${item.y}%`,
                    transform: 'translate(-50%, -50%)',
                  }}
                  className={`absolute flex items-center justify-center rounded-full border-2 bg-gradient-to-br px-4 py-2 font-mono text-sm font-bold text-white shadow-lg transition-transform duration-75 ${
                    item.colorClass
                  } ${
                    isMatchedPrefix
                      ? 'z-20 scale-115 ring-4 ring-amber-300/80'
                      : 'z-10'
                  }`}
                >
                  {/* Glossy Bubble Specular Highlight */}
                  <span className="pointer-events-none absolute top-1 left-3 h-1.5 w-4 rounded-full bg-white/45 blur-[0.5px]" />
                  {isMatchedPrefix ? (
                    <>
                      <span className="text-amber-200 underline decoration-2">
                        {uiState.typedBuffer}
                      </span>
                      <span>{item.word.slice(uiState.typedBuffer.length)}</span>
                    </>
                  ) : (
                    item.word
                  )}
                </div>
              );
            }

            // Word Rush falling pods
            return (
              <div
                key={item.id}
                style={{
                  left: `${item.x}%`,
                  top: `${item.y}%`,
                  transform: 'translate(-50%, -50%)',
                }}
                className={`absolute flex items-center justify-center rounded-lg border-2 px-3.5 py-1.5 font-mono text-sm font-bold text-white shadow-lg backdrop-blur-xs transition-transform duration-75 ${
                  item.colorClass
                } ${
                  isMatchedPrefix
                    ? 'z-20 scale-115 ring-3 ring-amber-300'
                    : 'z-10'
                }`}
              >
                {isMatchedPrefix ? (
                  <>
                    <span className="text-amber-300 underline decoration-2">
                      {uiState.typedBuffer}
                    </span>
                    <span className="text-slate-100">
                      {item.word.slice(uiState.typedBuffer.length)}
                    </span>
                  </>
                ) : (
                  item.word
                )}
              </div>
            );
          })}

        {/* Burst Particle Effects */}
        {uiState.bursts.map((burst) => (
          <div
            key={burst.id}
            style={{
              left: `${burst.x}%`,
              top: `${burst.y}%`,
              transform: 'translate(-50%, -50%)',
            }}
            className="pointer-events-none absolute z-30 flex flex-col items-center"
          >
            <div className="h-12 w-12 animate-ping rounded-full border-2 border-amber-300/80 bg-sky-400/20" />
            <span className="-mt-9 flex items-center gap-1 rounded-full bg-amber-400 px-2.5 py-0.5 text-xs font-extrabold text-slate-950 shadow-md">
              <Sparkles className="h-3 w-3" />+{burst.points}
            </span>
          </div>
        ))}

        {/* Active Typing Input Bar */}
        {uiState.phase === 'playing' && (
          <div className="absolute right-0 bottom-3 left-0 z-30 flex justify-center px-4">
            <div className="flex w-full max-w-sm items-center gap-2 rounded-xl border border-sky-400/50 bg-slate-950/90 px-4 py-2 shadow-xl backdrop-blur-xs">
              <span className="text-[11px] font-bold tracking-wider text-sky-400 uppercase">
                Type
              </span>
              <input
                ref={inputRef}
                type="text"
                value={uiState.typedBuffer}
                onChange={handleInputChange}
                onKeyDown={handleInputKeyDown}
                placeholder="Type any word..."
                autoFocus
                spellCheck={false}
                autoComplete="off"
                className="w-full bg-transparent font-mono text-base font-bold text-white placeholder-slate-500 outline-none"
              />
              {uiState.typedBuffer && (
                <button
                  type="button"
                  onClick={() => {
                    gameRef.current.typedBuffer = '';
                    syncUiFromRef();
                    inputRef.current?.focus();
                  }}
                  className="text-[11px] font-semibold text-slate-400 hover:text-white"
                >
                  Esc
                </button>
              )}
            </div>
          </div>
        )}

        {/* Start or Game Over Overlay */}
        {uiState.phase !== 'playing' && (
          <div className="absolute inset-0 z-40 flex flex-col items-center justify-center bg-slate-950/80 p-6 text-center backdrop-blur-xs">
            {uiState.phase === 'gameover' ? (
              <>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold tracking-widest text-rose-400 uppercase">
                    Game Over
                  </span>
                  {uiState.isNewBest && (
                    <span className="rounded-full bg-amber-400 px-2.5 py-0.5 text-[11px] font-extrabold text-slate-950">
                      New Best!
                    </span>
                  )}
                </div>
                <h3 className="mt-1 text-3xl font-extrabold text-white">
                  Final Score: {uiState.score}
                </h3>
                <p className="mt-1.5 text-sm text-slate-300">
                  Words cleared: <strong className="text-white">{uiState.clearedCount}</strong> •
                  Level <strong className="text-white">{level}</strong> • Accuracy{' '}
                  <strong className="text-emerald-400">{uiState.accuracy}%</strong>
                </p>
                <p className="mt-1 text-xs text-slate-400">
                  {selectedGame === 'bubbles' ? 'Bubble Pop' : 'Word Rush'} ({difficulty}) • Best:{' '}
                  {Math.max(storedBest, uiState.score)}
                </p>
                <button
                  type="button"
                  onClick={() => startGame()}
                  className="mt-5 inline-flex items-center gap-2 rounded-xl bg-sky-500 px-6 py-3 text-sm font-bold text-white shadow-lg hover:bg-sky-400"
                >
                  <RotateCcw className="h-4 w-4" />
                  Play Again
                </button>
              </>
            ) : (
              <>
                <h3 className="text-2xl font-extrabold text-white">
                  {selectedGame === 'bubbles' ? 'Bubble Pop' : 'Word Rush'}
                </h3>
                <p className="mt-2 max-w-md text-sm text-slate-300">
                  {selectedGame === 'bubbles'
                    ? 'Glowing bubbles float upward from the bottom. Type each word completely before it escapes the top!'
                    : 'Words drop from top to bottom toward the danger line. Type them fast to trigger bursts and build combos!'}
                </p>
                <div className="mt-3 rounded-full bg-slate-800/90 px-3.5 py-1 text-xs font-semibold text-sky-300 ring-1 ring-slate-700">
                  {DIFFICULTY_CONFIG[difficulty].desc}
                </div>
                <button
                  type="button"
                  onClick={() => startGame()}
                  className="mt-6 inline-flex items-center gap-2 rounded-xl bg-sky-500 px-6 py-3 text-sm font-bold text-white shadow-lg hover:bg-sky-400"
                >
                  <Play className="h-4 w-4 fill-current" />
                  Start Game ({difficulty})
                </button>
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
