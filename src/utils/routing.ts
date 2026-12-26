import type { AppRoute, LegalRoute, NavTab, TestPreset } from '../types/typing';

export interface RouteMeta {
  path: string;
  documentTitle: string;
  headerTitle: string;
  headerDesc: string;
  metaDescription: string;
}

export const ROUTE_META: Record<AppRoute, RouteMeta> = {
  studying: {
    path: '/studying',
    documentTitle: 'TypeSprint — Free Online Typing Test, Touch Typing Lessons & Exam Practice',
    headerTitle: 'Studying — Touch Typing Course',
    headerDesc: 'Structured 12-lesson curriculum from Home Row to Speed Mastery',
    metaDescription:
      'Learn touch typing step by step with TypeSprint. Complete 12 structured lessons with finger zone guides, live WPM feedback, and accuracy drills.',
  },
  'typing-test': {
    path: '/typing-test',
    documentTitle: 'Online Typing Speed Test (Classic & Modern) — TypeSprint',
    headerTitle: 'Typing Speed Test',
    headerDesc: 'Timed speed & accuracy assessments with printable certificate',
    metaDescription:
      'Take a free online typing speed test in Classic or Modern mode. Measure gross WPM, net WPM, accuracy, and print official TypeSprint certificates.',
  },
  'ssc-chsl-typing-test': {
    path: '/ssc-chsl-typing-test',
    documentTitle: 'SSC CHSL Typing Test English Practice (10 Min, 35 WPM) — TypeSprint',
    headerTitle: 'SSC CHSL Typing Test Practice',
    headerDesc: '10-minute exam simulation with 35 WPM net speed & 95% accuracy benchmark',
    metaDescription:
      'Practice the 10-minute SSC CHSL English typing test online with TypeSprint. Track 35 WPM net speed, 95% accuracy, error hits, and printable exam reports.',
  },
  '10-minute-typing-test': {
    path: '/10-minute-typing-test',
    documentTitle: '10-Minute Typing Test Free Online Practice — TypeSprint',
    headerTitle: '10-Minute Typing Test',
    headerDesc: 'Full 10-minute endurance typing assessment with detailed word breakdown',
    metaDescription:
      'Test your typing stamina and accuracy with a free 10-minute online typing test on TypeSprint. Get net WPM, error hits, and a printable certificate.',
  },
  verify: {
    path: '/verify',
    documentTitle: 'Verify Certificate — TypeSprint',
    headerTitle: 'Certificate Verification',
    headerDesc: 'Verify the authenticity and tamper-proof checksum of a TypeSprint certificate',
    metaDescription:
      'Verify an official TypeSprint typing proficiency certificate using its QR code or verification link.',
  },
  games: {
    path: '/games',
    documentTitle: 'Free Typing Games — Bubble Pop & Word Rush — TypeSprint',
    headerTitle: 'Typing Games',
    headerDesc: 'Sharpen reflexes and burst speed with interactive arcade drills',
    metaDescription:
      'Improve your typing reflexes and burst speed with Bubble Pop and Word Rush arcade typing games on TypeSprint.',
  },
  'custom-review': {
    path: '/custom-review',
    documentTitle: 'Custom Review & Weak Keys Practice — TypeSprint',
    headerTitle: 'Custom Review & Practice',
    headerDesc: 'Target your trickiest keys or practice with your own custom text',
    metaDescription:
      'Practice weak keys identified from your typing history or paste custom passages for targeted touch typing training on TypeSprint.',
  },
  statistics: {
    path: '/statistics',
    documentTitle: 'Typing Progress, Speed Charts & Key Heatmap — TypeSprint',
    headerTitle: 'Progress & Statistics',
    headerDesc: 'Track WPM growth, key accuracy heatmaps, and session history',
    metaDescription:
      'Analyze your typing speed trends, keystroke accuracy heatmap, and complete session history in TypeSprint.',
  },
  settings: {
    path: '/settings',
    documentTitle: 'Settings, Sound Themes & Profile — TypeSprint',
    headerTitle: 'Settings & Profile',
    headerDesc: 'Configure speed units, audio feedback, visual guides, and data',
    metaDescription:
      'Customize TypeSprint keyboard sound profiles, WPM/KPM units, visual guides, and export or reset local progress.',
  },
  'privacy-policy': {
    path: '/privacy-policy',
    documentTitle: 'Privacy Policy — TypeSprint',
    headerTitle: 'Privacy Policy',
    headerDesc: 'How TypeSprint handles local browser storage, cookies, and advertising',
    metaDescription:
      'Read the TypeSprint Privacy Policy covering local browser storage, third-party advertising cookies, Google AdSense disclosures, and user data control.',
  },
  'terms-of-use': {
    path: '/terms-of-use',
    documentTitle: 'Terms of Use — TypeSprint',
    headerTitle: 'Terms of Use',
    headerDesc: 'Guidelines, educational disclaimer, and acceptable use for TypeSprint',
    metaDescription:
      'Review the TypeSprint Terms of Use, educational practice guidelines, and exam simulation disclaimers.',
  },
  contact: {
    path: '/contact',
    documentTitle: 'Contact Us — TypeSprint',
    headerTitle: 'Contact Us',
    headerDesc: 'Get in touch with the TypeSprint team for feedback or support',
    metaDescription:
      'Contact TypeSprint for support, bug reports, exam passage suggestions, or partnership inquiries.',
  },
};

const PATH_TO_ROUTE: Record<string, AppRoute> = {
  '/': 'studying',
  '/studying': 'studying',
  '/typing-test': 'typing-test',
  '/ssc-chsl-typing-test': 'ssc-chsl-typing-test',
  '/10-minute-typing-test': '10-minute-typing-test',
  '/verify': 'verify',
  '/games': 'games',
  '/custom-review': 'custom-review',
  '/statistics': 'statistics',
  '/settings': 'settings',
  '/privacy-policy': 'privacy-policy',
  '/terms-of-use': 'terms-of-use',
  '/contact': 'contact',
};

export function normalizePathname(pathname: string): string {
  if (!pathname || pathname === '/') return '/';
  const trimmed = pathname.replace(/\/+$/, '').toLowerCase();
  return trimmed || '/';
}

export function parseRouteFromLocation(pathname = window.location.pathname): AppRoute {
  const normalized = normalizePathname(pathname);
  return PATH_TO_ROUTE[normalized] ?? 'studying';
}

export function getPathForRoute(route: AppRoute): string {
  return ROUTE_META[route].path;
}

export function isLegalRoute(route: AppRoute): route is LegalRoute {
  return route === 'privacy-policy' || route === 'terms-of-use' || route === 'contact';
}

export function getActiveTabForRoute(route: AppRoute): NavTab | null {
  if (isLegalRoute(route) || route === 'verify') return null;
  if (route === 'ssc-chsl-typing-test' || route === '10-minute-typing-test') {
    return 'typing-test';
  }
  return route;
}

export function getTestPresetForRoute(route: AppRoute): TestPreset {
  if (route === 'ssc-chsl-typing-test') return 'ssc-chsl';
  if (route === '10-minute-typing-test') return '10-minute';
  return 'default';
}
