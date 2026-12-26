import type { TestReportData } from '../types/typing';

export type CertificateStatus = 'Passed' | 'Completed';

export interface CertificatePayload {
  v: 1;
  id: string;
  name: string;
  test: string;
  date: number;
  netWpm: number;
  grossWpm: number;
  accuracy: number;
  durationSec: number;
  status: CertificateStatus;
  sig: string;
}

export type CertificateVerificationResult =
  | { valid: true; payload: CertificatePayload }
  | { valid: false; reason: string };

const CERT_CHECKSUM_SECRET = 'TypeSprint::CertVerify::v1::2026::#1e3a8a::#d4af37';
const DEFAULT_VERIFY_ORIGIN = 'https://typesprint-app.netlify.app';

function fnv1a32(input: string, seed: number): number {
  let hash = seed >>> 0;
  for (let i = 0; i < input.length; i++) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193) >>> 0;
  }
  // Final avalanche mix
  hash ^= hash >>> 16;
  hash = Math.imul(hash, 0x85ebca6b) >>> 0;
  hash ^= hash >>> 13;
  hash = Math.imul(hash, 0xc2b2ae35) >>> 0;
  hash ^= hash >>> 16;
  return hash >>> 0;
}

function toBase64Url(input: string): string {
  const bytes = new TextEncoder().encode(input);
  let binary = '';
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function fromBase64Url(token: string): string | null {
  if (!/^[A-Za-z0-9\-_]+$/.test(token)) {
    return null;
  }
  try {
    const padded = token.replace(/-/g, '+').replace(/_/g, '/');
    const padLen = (4 - (padded.length % 4)) % 4;
    const binary = atob(padded + '='.repeat(padLen));
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
      bytes[i] = binary.charCodeAt(i);
    }
    return new TextDecoder().decode(bytes);
  } catch {
    return null;
  }
}

function constantTimeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) {
    diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return diff === 0;
}

export function generateCertificateId(report: TestReportData): string {
  const d = new Date(report.timestamp);
  const yyyy = String(d.getFullYear());
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  const seedInput = [
    report.id,
    report.timestamp,
    report.userName.trim() || 'Guest',
    report.testTitle,
    report.netWpm,
    report.accuracy,
  ].join('|');
  const hash = fnv1a32(seedInput, 0x811c9dc5);
  const suffix = hash.toString(36).toUpperCase().padStart(4, '0').slice(-4);
  return `TS-${yyyy}${mm}${dd}-${suffix}`;
}

export function computeCertificateChecksum(
  fields: Omit<CertificatePayload, 'sig'>
): string {
  const canonical = [
    `v=${fields.v}`,
    `id=${fields.id}`,
    `name=${fields.name}`,
    `test=${fields.test}`,
    `date=${fields.date}`,
    `net=${fields.netWpm}`,
    `gross=${fields.grossWpm}`,
    `acc=${fields.accuracy}`,
    `dur=${fields.durationSec}`,
    `status=${fields.status}`,
    `secret=${CERT_CHECKSUM_SECRET}`,
  ].join('|');

  const laneA = fnv1a32(canonical, 0x811c9dc5);
  const laneB = fnv1a32(canonical.split('').reverse().join(''), 0x9e3779b9);
  const laneC = fnv1a32(`${laneA.toString(16)}:${canonical}:${laneB.toString(16)}`, 0x243f6a88);

  return (
    laneA.toString(16).toUpperCase().padStart(8, '0') +
    laneB.toString(16).toUpperCase().padStart(8, '0') +
    laneC.toString(16).toUpperCase().padStart(8, '0')
  );
}

export function buildCertificatePayload(report: TestReportData): CertificatePayload {
  const core: Omit<CertificatePayload, 'sig'> = {
    v: 1,
    id: generateCertificateId(report),
    name: report.userName.trim() || 'Guest',
    test: report.testTitle.trim() || 'Typing Test',
    date: Math.round(report.timestamp),
    netWpm: Math.max(0, Math.round(report.netWpm)),
    grossWpm: Math.max(0, Math.round(report.grossWpm)),
    accuracy: Math.max(0, Math.min(100, Math.round(report.accuracy))),
    durationSec: Math.max(1, Math.round(report.timeUsedSec)),
    status: report.passed ? 'Passed' : 'Completed',
  };

  return {
    ...core,
    sig: computeCertificateChecksum(core),
  };
}

export function encodeCertificateToken(payload: CertificatePayload): string {
  return toBase64Url(JSON.stringify(payload));
}

export function buildCertificateVerifyUrl(report: TestReportData): string {
  const payload = buildCertificatePayload(report);
  const token = encodeCertificateToken(payload);
  const origin =
    typeof window !== 'undefined' &&
    window.location.origin &&
    window.location.origin !== 'null'
      ? window.location.origin
      : DEFAULT_VERIFY_ORIGIN;
  return `${origin}/verify?cert=${encodeURIComponent(token)}`;
}

export function verifyCertificateToken(token: string | null): CertificateVerificationResult {
  if (!token || !token.trim()) {
    return {
      valid: false,
      reason: 'No certificate verification token was provided in the URL (?cert=...).',
    };
  }

  const decodedJson = fromBase64Url(token.trim());
  if (!decodedJson) {
    return {
      valid: false,
      reason: 'Certificate token is malformed or contains invalid characters.',
    };
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(decodedJson);
  } catch {
    return {
      valid: false,
      reason: 'Certificate payload could not be parsed as valid JSON.',
    };
  }

  if (!parsed || typeof parsed !== 'object') {
    return { valid: false, reason: 'Certificate payload has an invalid structure.' };
  }

  const raw = parsed as Record<string, unknown>;
  if (
    raw.v !== 1 ||
    typeof raw.id !== 'string' ||
    !/^TS-\d{8}-[0-9A-Z]{4}$/.test(raw.id) ||
    typeof raw.name !== 'string' ||
    raw.name.trim().length === 0 ||
    typeof raw.test !== 'string' ||
    raw.test.trim().length === 0 ||
    typeof raw.date !== 'number' ||
    !Number.isFinite(raw.date) ||
    raw.date <= 0 ||
    typeof raw.netWpm !== 'number' ||
    !Number.isFinite(raw.netWpm) ||
    raw.netWpm < 0 ||
    typeof raw.grossWpm !== 'number' ||
    !Number.isFinite(raw.grossWpm) ||
    raw.grossWpm < 0 ||
    typeof raw.accuracy !== 'number' ||
    !Number.isFinite(raw.accuracy) ||
    raw.accuracy < 0 ||
    raw.accuracy > 100 ||
    typeof raw.durationSec !== 'number' ||
    !Number.isFinite(raw.durationSec) ||
    raw.durationSec <= 0 ||
    (raw.status !== 'Passed' && raw.status !== 'Completed') ||
    typeof raw.sig !== 'string' ||
    !/^[0-9A-F]{24}$/.test(raw.sig)
  ) {
    return {
      valid: false,
      reason: 'Certificate fields are incomplete, out of range, or improperly formatted.',
    };
  }

  const core: Omit<CertificatePayload, 'sig'> = {
    v: 1,
    id: raw.id,
    name: raw.name,
    test: raw.test,
    date: raw.date,
    netWpm: raw.netWpm,
    grossWpm: raw.grossWpm,
    accuracy: raw.accuracy,
    durationSec: raw.durationSec,
    status: raw.status,
  };

  const expectedSig = computeCertificateChecksum(core);
  if (!constantTimeEqual(raw.sig, expectedSig)) {
    return {
      valid: false,
      reason:
        'Checksum mismatch: this certificate data appears to have been altered or forged.',
    };
  }

  return {
    valid: true,
    payload: {
      ...core,
      sig: raw.sig,
    },
  };
}
