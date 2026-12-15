import type { SoundTheme } from '../types/typing';

export interface SoundProfileMeta {
  id: SoundTheme;
  label: string;
  description: string;
}

export const SOUND_PROFILES: SoundProfileMeta[] = [
  {
    id: 'cherry-mx-blue',
    label: 'Cherry MX Blue',
    description: 'Crisp double-clicky mechanical switch',
  },
  {
    id: 'cherry-mx-brown',
    label: 'Cherry MX Brown',
    description: 'Subtle tactile mechanical bump',
  },
  {
    id: 'cherry-mx-red',
    label: 'Cherry MX Red',
    description: 'Smooth, clean linear mechanical press',
  },
  {
    id: 'creamy-thock',
    label: 'Creamy Thock',
    description: 'Deep, warm custom mechanical thock',
  },
  {
    id: 'bubble-pop',
    label: 'Bubble Pop',
    description: 'Clean, playful soft pop sound',
  },
  {
    id: 'vintage-typewriter',
    label: 'Vintage Typewriter',
    description: 'Sharp classic metallic key strike',
  },
  {
    id: 'laptop-scissor',
    label: 'Laptop Scissor',
    description: 'Short, quiet, snappy chiclet tap',
  },
  {
    id: 'soft-membrane',
    label: 'Soft Membrane',
    description: 'Gentle cushioned office keyboard tap',
  },
  {
    id: 'water-drop',
    label: 'Water Drop',
    description: 'Light resonant droplet sound',
  },
  {
    id: 'retro-8bit',
    label: 'Retro 8-Bit',
    description: 'Crisp arcade key tap',
  },
  {
    id: 'off',
    label: 'Muted',
    description: 'Silent typing mode',
  },
];

export function getSoundProfileLabel(theme: SoundTheme): string {
  return SOUND_PROFILES.find((p) => p.id === theme)?.label ?? 'Creamy Thock';
}

export function normalizeSoundTheme(raw: unknown): SoundTheme {
  if (raw === 'mechanical') return 'cherry-mx-brown';
  if (raw === 'soft') return 'soft-membrane';
  if (typeof raw === 'string' && SOUND_PROFILES.some((p) => p.id === raw)) {
    return raw as SoundTheme;
  }
  return 'creamy-thock';
}

let audioCtx: AudioContext | null = null;
let whiteNoiseBuffer: AudioBuffer | null = null;
let pinkNoiseBuffer: AudioBuffer | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (!audioCtx) {
    const AudioContextClass =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (AudioContextClass) {
      audioCtx = new AudioContextClass();
    }
  }
  if (audioCtx && audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

function getNoiseBuffer(ctx: AudioContext, type: 'white' | 'pink'): AudioBuffer {
  if (type === 'white' && whiteNoiseBuffer) return whiteNoiseBuffer;
  if (type === 'pink' && pinkNoiseBuffer) return pinkNoiseBuffer;

  const length = Math.floor(ctx.sampleRate * 0.15);
  const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
  const data = buffer.getChannelData(0);

  if (type === 'white') {
    for (let i = 0; i < length; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    whiteNoiseBuffer = buffer;
    return buffer;
  }

  // Paul Kellet's refined pink noise approximation
  let b0 = 0;
  let b1 = 0;
  let b2 = 0;
  let b3 = 0;
  let b4 = 0;
  let b5 = 0;
  let b6 = 0;
  for (let i = 0; i < length; i++) {
    const white = Math.random() * 2 - 1;
    b0 = 0.99886 * b0 + white * 0.0555179;
    b1 = 0.99332 * b1 + white * 0.0750759;
    b2 = 0.969 * b2 + white * 0.153852;
    b3 = 0.8665 * b3 + white * 0.3104856;
    b4 = 0.55 * b4 + white * 0.5329522;
    b5 = -0.7616 * b5 - white * 0.016898;
    data[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.11;
    b6 = white * 0.115926;
  }
  pinkNoiseBuffer = buffer;
  return buffer;
}

function playFilteredNoise(
  ctx: AudioContext,
  startTime: number,
  duration: number,
  noiseType: 'white' | 'pink',
  filterType: BiquadFilterType,
  freq: number,
  q: number,
  gainPeak: number
): void {
  const src = ctx.createBufferSource();
  src.buffer = getNoiseBuffer(ctx, noiseType);

  const filter = ctx.createBiquadFilter();
  filter.type = filterType;
  filter.frequency.setValueAtTime(freq, startTime);
  filter.Q.setValueAtTime(q, startTime);

  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.0001, startTime);
  gain.gain.linearRampToValueAtTime(gainPeak, startTime + 0.002);
  gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

  src.connect(filter);
  filter.connect(gain);
  gain.connect(ctx.destination);
  src.start(startTime);
  src.stop(startTime + duration + 0.01);
}

function playPitchEnvelope(
  ctx: AudioContext,
  startTime: number,
  duration: number,
  wave: OscillatorType,
  startFreq: number,
  endFreq: number,
  gainPeak: number,
  lowpassFreq?: number
): void {
  const osc = ctx.createOscillator();
  osc.type = wave;
  osc.frequency.setValueAtTime(startFreq, startTime);
  osc.frequency.exponentialRampToValueAtTime(Math.max(25, endFreq), startTime + duration);

  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.0001, startTime);
  gain.gain.linearRampToValueAtTime(gainPeak, startTime + 0.0025);
  gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

  if (lowpassFreq) {
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(lowpassFreq, startTime);
    osc.connect(lp);
    lp.connect(gain);
  } else {
    osc.connect(gain);
  }

  gain.connect(ctx.destination);
  osc.start(startTime);
  osc.stop(startTime + duration + 0.01);
}

export function playKeySound(
  theme: SoundTheme,
  isError = false,
  key?: string
): void {
  if (theme === 'off') return;
  const ctx = getAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime;

  // Subtle muted woody error thud on mistypes
  if (isError) {
    playFilteredNoise(ctx, now, 0.055, 'pink', 'lowpass', 520, 1.0, 0.14);
    playPitchEnvelope(ctx, now, 0.075, 'triangle', 145, 72, 0.085, 420);
    return;
  }

  const isBigKey = key === ' ' || key === 'Enter';
  const pitchJitter = 0.96 + Math.random() * 0.08;
  const pScale = (isBigKey ? 0.72 : 1.0) * pitchJitter;
  const fScale = isBigKey ? 0.78 : 1.0;
  const dScale = isBigKey ? 1.2 : 1.0;

  switch (theme) {
    case 'cherry-mx-blue': {
      // Crisp initial click jacket + delayed tactile snap + housing thump
      playFilteredNoise(ctx, now, 0.015 * dScale, 'white', 'bandpass', 3400 * fScale, 2.4, 0.2);
      playFilteredNoise(
        ctx,
        now + 0.013,
        0.013 * dScale,
        'white',
        'bandpass',
        4500 * fScale,
        3.0,
        0.16
      );
      playPitchEnvelope(ctx, now, 0.036 * dScale, 'triangle', 320 * pScale, 125 * pScale, 0.085, 1600);
      break;
    }

    case 'cherry-mx-brown': {
      // Subtle tactile bump + warm mechanical housing resonance
      playFilteredNoise(ctx, now, 0.018 * dScale, 'white', 'bandpass', 1750 * fScale, 1.8, 0.12);
      playFilteredNoise(ctx, now, 0.038 * dScale, 'pink', 'lowpass', 1100 * fScale, 0.9, 0.16);
      playPitchEnvelope(ctx, now, 0.042 * dScale, 'triangle', 260 * pScale, 100 * pScale, 0.08, 1200);
      break;
    }

    case 'cherry-mx-red': {
      // Smooth clean linear bottom-out
      playFilteredNoise(ctx, now, 0.022 * dScale, 'pink', 'bandpass', 1200 * fScale, 1.1, 0.11);
      playPitchEnvelope(ctx, now, 0.04 * dScale, 'sine', 230 * pScale, 92 * pScale, 0.09, 950);
      break;
    }

    case 'creamy-thock': {
      // Deep, warm custom mechanical thock
      playFilteredNoise(ctx, now, 0.048 * dScale, 'pink', 'lowpass', 640 * fScale, 1.3, 0.24);
      playPitchEnvelope(ctx, now, 0.062 * dScale, 'sine', 185 * pScale, 58 * pScale, 0.14, 700);
      playFilteredNoise(ctx, now, 0.016 * dScale, 'white', 'bandpass', 1350 * fScale, 1.5, 0.05);
      break;
    }

    case 'bubble-pop': {
      // Playful upward hollow pop
      playPitchEnvelope(ctx, now, 0.038 * dScale, 'sine', 310 * pScale, 760 * pScale, 0.1);
      playFilteredNoise(ctx, now, 0.012 * dScale, 'white', 'bandpass', 2200 * fScale, 2.5, 0.06);
      break;
    }

    case 'vintage-typewriter': {
      // Sharp metallic striker + mechanical clack
      playFilteredNoise(ctx, now, 0.024 * dScale, 'white', 'bandpass', 2900 * fScale, 2.2, 0.22);
      playPitchEnvelope(ctx, now, 0.045 * dScale, 'triangle', 1950 * pScale, 950 * pScale, 0.055);
      playPitchEnvelope(ctx, now, 0.055 * dScale, 'triangle', 220 * pScale, 72 * pScale, 0.11, 1400);
      break;
    }

    case 'laptop-scissor': {
      // Ultra-short snappy chiclet tap
      playFilteredNoise(ctx, now, 0.011 * dScale, 'white', 'highpass', 2100 * fScale, 1.2, 0.09);
      playPitchEnvelope(ctx, now, 0.02 * dScale, 'triangle', 460 * pScale, 195 * pScale, 0.055, 1800);
      break;
    }

    case 'soft-membrane': {
      // Gentle cushioned office tap
      playFilteredNoise(ctx, now, 0.028 * dScale, 'pink', 'lowpass', 850 * fScale, 0.8, 0.14);
      playPitchEnvelope(ctx, now, 0.034 * dScale, 'sine', 195 * pScale, 92 * pScale, 0.065, 750);
      break;
    }

    case 'water-drop': {
      // Resonant droplet sweep
      playPitchEnvelope(ctx, now, 0.055 * dScale, 'sine', 520 * pScale, 1280 * pScale, 0.09);
      playFilteredNoise(ctx, now, 0.014 * dScale, 'white', 'bandpass', 1900 * fScale, 3.0, 0.035);
      break;
    }

    case 'retro-8bit': {
      // Crisp filtered arcade blip
      playPitchEnvelope(ctx, now, 0.03 * dScale, 'square', 680 * pScale, 320 * pScale, 0.055, 2400);
      break;
    }
  }
}

export function playSuccessChime(theme: SoundTheme): void {
  if (theme === 'off') return;
  const ctx = getAudioContext();
  if (!ctx) return;

  const notes = [523.25, 659.25, 783.99];
  notes.forEach((freq, idx) => {
    const start = ctx.currentTime + idx * 0.08;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, start);
    gain.gain.setValueAtTime(0.05, start);
    gain.gain.exponentialRampToValueAtTime(0.001, start + 0.22);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(start);
    osc.stop(start + 0.24);
  });
}
