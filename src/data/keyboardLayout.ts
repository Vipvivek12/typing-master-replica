import type { FingerId } from '../types/typing';

export interface KeyCap {
  id: string;
  label: string;
  shiftLabel?: string;
  finger: FingerId;
  width?: number; // Flex weight / relative units (standard key = 1)
  isHomeBump?: boolean;
  isModifier?: boolean;
}

export const KEYBOARD_ROWS: KeyCap[][] = [
  [
    { id: '`', label: '`', shiftLabel: '~', finger: 'left-pinky' },
    { id: '1', label: '1', shiftLabel: '!', finger: 'left-pinky' },
    { id: '2', label: '2', shiftLabel: '@', finger: 'left-ring' },
    { id: '3', label: '3', shiftLabel: '#', finger: 'left-middle' },
    { id: '4', label: '4', shiftLabel: '$', finger: 'left-index' },
    { id: '5', label: '5', shiftLabel: '%', finger: 'left-index' },
    { id: '6', label: '6', shiftLabel: '^', finger: 'right-index' },
    { id: '7', label: '7', shiftLabel: '&', finger: 'right-index' },
    { id: '8', label: '8', shiftLabel: '*', finger: 'right-middle' },
    { id: '9', label: '9', shiftLabel: '(', finger: 'right-ring' },
    { id: '0', label: '0', shiftLabel: ')', finger: 'right-pinky' },
    { id: '-', label: '-', shiftLabel: '_', finger: 'right-pinky' },
    { id: '=', label: '=', shiftLabel: '+', finger: 'right-pinky' },
    { id: 'Backspace', label: 'Backspace', finger: 'right-pinky', width: 2, isModifier: true },
  ],
  [
    { id: 'Tab', label: 'Tab', finger: 'left-pinky', width: 1.5, isModifier: true },
    { id: 'q', label: 'Q', finger: 'left-pinky' },
    { id: 'w', label: 'W', finger: 'left-ring' },
    { id: 'e', label: 'E', finger: 'left-middle' },
    { id: 'r', label: 'R', finger: 'left-index' },
    { id: 't', label: 'T', finger: 'left-index' },
    { id: 'y', label: 'Y', finger: 'right-index' },
    { id: 'u', label: 'U', finger: 'right-index' },
    { id: 'i', label: 'I', finger: 'right-middle' },
    { id: 'o', label: 'O', finger: 'right-ring' },
    { id: 'p', label: 'P', finger: 'right-pinky' },
    { id: '[', label: '[', shiftLabel: '{', finger: 'right-pinky' },
    { id: ']', label: ']', shiftLabel: '}', finger: 'right-pinky' },
    { id: '\\', label: '\\', shiftLabel: '|', finger: 'right-pinky', width: 1.5 },
  ],
  [
    { id: 'CapsLock', label: 'Caps', finger: 'left-pinky', width: 1.75, isModifier: true },
    { id: 'a', label: 'A', finger: 'left-pinky' },
    { id: 's', label: 'S', finger: 'left-ring' },
    { id: 'd', label: 'D', finger: 'left-middle' },
    { id: 'f', label: 'F', finger: 'left-index', isHomeBump: true },
    { id: 'g', label: 'G', finger: 'left-index' },
    { id: 'h', label: 'H', finger: 'right-index' },
    { id: 'j', label: 'J', finger: 'right-index', isHomeBump: true },
    { id: 'k', label: 'K', finger: 'right-middle' },
    { id: 'l', label: 'L', finger: 'right-ring' },
    { id: ';', label: ';', shiftLabel: ':', finger: 'right-pinky' },
    { id: "'", label: "'", shiftLabel: '"', finger: 'right-pinky' },
    { id: 'Enter', label: 'Enter', finger: 'right-pinky', width: 2.25, isModifier: true },
  ],
  [
    { id: 'ShiftLeft', label: 'Shift', finger: 'left-pinky', width: 2.25, isModifier: true },
    { id: 'z', label: 'Z', finger: 'left-pinky' },
    { id: 'x', label: 'X', finger: 'left-ring' },
    { id: 'c', label: 'C', finger: 'left-middle' },
    { id: 'v', label: 'V', finger: 'left-index' },
    { id: 'b', label: 'B', finger: 'left-index' },
    { id: 'n', label: 'N', finger: 'right-index' },
    { id: 'm', label: 'M', finger: 'right-index' },
    { id: ',', label: ',', shiftLabel: '<', finger: 'right-middle' },
    { id: '.', label: '.', shiftLabel: '>', finger: 'right-ring' },
    { id: '/', label: '/', shiftLabel: '?', finger: 'right-pinky' },
    { id: 'ShiftRight', label: 'Shift', finger: 'right-pinky', width: 2.75, isModifier: true },
  ],
  [
    { id: 'ControlLeft', label: 'Ctrl', finger: 'left-pinky', width: 1.5, isModifier: true },
    { id: 'AltLeft', label: 'Alt', finger: 'thumb', width: 1.25, isModifier: true },
    { id: ' ', label: 'Space', finger: 'thumb', width: 6.5 },
    { id: 'AltRight', label: 'Alt', finger: 'thumb', width: 1.25, isModifier: true },
    { id: 'ControlRight', label: 'Ctrl', finger: 'right-pinky', width: 1.5, isModifier: true },
  ],
];

const SHIFT_CHAR_MAP: Record<string, { baseId: string; shiftSide: 'ShiftLeft' | 'ShiftRight' }> = {};

const LEFT_HAND_FINGERS = new Set<FingerId>([
  'left-pinky',
  'left-ring',
  'left-middle',
  'left-index',
]);

for (const row of KEYBOARD_ROWS) {
  for (const key of row) {
    if (key.isModifier) continue;
    const shiftSide: 'ShiftLeft' | 'ShiftRight' = LEFT_HAND_FINGERS.has(key.finger)
      ? 'ShiftRight'
      : 'ShiftLeft';
    if (key.shiftLabel) {
      SHIFT_CHAR_MAP[key.shiftLabel] = { baseId: key.id, shiftSide };
    }
    if (key.id.length === 1 && key.id >= 'a' && key.id <= 'z') {
      SHIFT_CHAR_MAP[key.id.toUpperCase()] = { baseId: key.id, shiftSide };
    }
  }
}

export function resolveTargetKey(char: string): {
  keyId: string;
  needsShift: 'ShiftLeft' | 'ShiftRight' | null;
  finger: FingerId;
} {
  if (char === '\n') {
    return { keyId: 'Enter', needsShift: null, finger: 'right-pinky' };
  }
  const shifted = SHIFT_CHAR_MAP[char];
  if (shifted) {
    const cap = findKeyCap(shifted.baseId);
    return {
      keyId: shifted.baseId,
      needsShift: shifted.shiftSide,
      finger: cap?.finger ?? 'left-index',
    };
  }
  const cap = findKeyCap(char);
  return {
    keyId: cap?.id ?? char,
    needsShift: null,
    finger: cap?.finger ?? 'thumb',
  };
}

export function findKeyCap(id: string): KeyCap | undefined {
  for (const row of KEYBOARD_ROWS) {
    for (const key of row) {
      if (key.id === id) return key;
    }
  }
  return undefined;
}
