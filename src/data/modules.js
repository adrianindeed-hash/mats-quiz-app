// ============================================================================
// MATS MODULE METADATA (1ST EDITION, AUGUST 2026 AMENDMENT — EFF. 25-AUG-26)
// ============================================================================

export const MATS_METADATA = {
  title: 'Manual of Air Traffic Services (MATS) — ICAO English Question Bank',
  edition: '1st Edition, August 2026 Amendment',
  effectiveDate: '2026-08-25',
  effectiveLabel: '25-Aug-26',
  authority: 'AirNav Indonesia (Perum LPPNPI)',
  modulesCovered: ['Part 1', 'Part 2', 'Vol. I', 'Vol. II', 'Vol. III', 'Vol. IV', 'Vol. V'],
};

export const MATS_MODULES = [
  {
    id: 'Part 1',
    group: 'Foundations',
    partLabel: 'Part 1',
    shortLabel: 'Part 1',
    title: 'Introduction, Regulatory Framework & Document Control',
    defaultWeight: 10,
    sections: ['Sec. 1 Introduction & Conventions', 'Sec. 2 Document Control & SWORD'],
  },
  {
    id: 'Part 2',
    group: 'Foundations',
    partLabel: 'Part 2',
    shortLabel: 'Part 2',
    title: 'Definitions, Terms, Abbreviations & Codes',
    defaultWeight: 10,
    sections: ['Sec. 1 Definitions & Terms', 'Sec. 2 Abbreviations & Codes'],
  },
  {
    id: 'Vol. I',
    group: 'Part 3 — Air Traffic Management',
    partLabel: 'Part 3 • Vol. I',
    shortLabel: 'Vol. I',
    title: 'ATS Safety, Capacity & Flow Management',
    defaultWeight: 15,
    sections: ['Sec. 1 ATS SMS & Safety Reviews', 'Sec. 2 Capacity, ATFM & Combined Sectors'],
  },
  {
    id: 'Vol. II',
    group: 'Part 3 — Air Traffic Management',
    partLabel: 'Part 3 • Vol. II',
    shortLabel: 'Vol. II',
    title: 'ATS General Provisions & Separation',
    defaultWeight: 20,
    sections: ['Sec. 3 General, Airspace A–G & FPL', 'Sec. 4 Separation Minima'],
  },
  {
    id: 'Vol. III',
    group: 'Part 3 — Air Traffic Management',
    partLabel: 'Part 3 • Vol. III',
    shortLabel: 'Vol. III',
    title: 'Aerodrome Control Procedures',
    defaultWeight: 15,
    sections: ['Sec. 5 Vicinity & IAP Rules', 'Sec. 6 TWR, LVO & Light Signals'],
  },
  {
    id: 'Vol. IV',
    group: 'Part 3 — Air Traffic Management',
    partLabel: 'Part 3 • Vol. IV',
    shortLabel: 'Vol. IV',
    title: 'ATS Surveillance, FIS & Coordination',
    defaultWeight: 15,
    sections: ['Sec. 7 Surveillance, MSAW & Pos. Discrepancy', 'Sec. 8 FIS & Alerting', 'Sec. 9 Coordination'],
  },
  {
    id: 'Vol. V',
    group: 'Part 3 — Air Traffic Management',
    partLabel: 'Part 3 • Vol. V',
    shortLabel: 'Vol. V',
    title: 'Communications, Contingency & Appendices',
    defaultWeight: 15,
    sections: ['Sec. 10–11 Messages & Phraseology', 'Sec. 12–15 ADS-C/CPDLC/Emergencies', 'App. 1–10 Cruising Levels'],
  },
];

export const DEFAULT_ENABLED_MODULES = Object.fromEntries(MATS_MODULES.map((m) => [m.id, true]));

export const DEFAULT_MODULE_WEIGHTS = Object.fromEntries(
  MATS_MODULES.map((m) => [m.id, m.defaultWeight])
);

export const MODULE_PRESETS = [
  {
    id: 'ALL',
    group: 'document',
    label: 'All MATS (7)',
    enabled: {
      'Part 1': true,
      'Part 2': true,
      'Vol. I': true,
      'Vol. II': true,
      'Vol. III': true,
      'Vol. IV': true,
      'Vol. V': true,
    },
    weights: {
      'Part 1': 10,
      'Part 2': 10,
      'Vol. I': 15,
      'Vol. II': 20,
      'Vol. III': 15,
      'Vol. IV': 15,
      'Vol. V': 15,
    },
  },
  {
    id: 'PART3',
    group: 'document',
    label: 'Part 3 Only (Vol. I–V)',
    enabled: {
      'Part 1': false,
      'Part 2': false,
      'Vol. I': true,
      'Vol. II': true,
      'Vol. III': true,
      'Vol. IV': true,
      'Vol. V': true,
    },
    weights: {
      'Part 1': 0,
      'Part 2': 0,
      'Vol. I': 15,
      'Vol. II': 25,
      'Vol. III': 20,
      'Vol. IV': 20,
      'Vol. V': 20,
    },
  },
  {
    id: 'CORE_OPS',
    group: 'document',
    label: 'Ops Core (Vol. II–V)',
    enabled: {
      'Part 1': false,
      'Part 2': false,
      'Vol. I': false,
      'Vol. II': true,
      'Vol. III': true,
      'Vol. IV': true,
      'Vol. V': true,
    },
    weights: {
      'Part 1': 0,
      'Part 2': 0,
      'Vol. I': 0,
      'Vol. II': 30,
      'Vol. III': 25,
      'Vol. IV': 25,
      'Vol. V': 20,
    },
  },
  {
    id: 'TWR_FOCUS',
    group: 'unit',
    label: 'TWR Focus',
    enabled: {
      'Part 1': true,
      'Part 2': true,
      'Vol. I': true,
      'Vol. II': true,
      'Vol. III': true,
      'Vol. IV': true,
      'Vol. V': true,
    },
    weights: {
      'Part 1': 5,
      'Part 2': 15,
      'Vol. I': 5,
      'Vol. II': 15,
      'Vol. III': 35,
      'Vol. IV': 10,
      'Vol. V': 15,
    },
  },
  {
    id: 'APP_FOCUS',
    group: 'unit',
    label: 'APP Focus',
    enabled: {
      'Part 1': true,
      'Part 2': true,
      'Vol. I': true,
      'Vol. II': true,
      'Vol. III': true,
      'Vol. IV': true,
      'Vol. V': true,
    },
    weights: {
      'Part 1': 5,
      'Part 2': 10,
      'Vol. I': 5,
      'Vol. II': 20,
      'Vol. III': 20,
      'Vol. IV': 30,
      'Vol. V': 10,
    },
  },
  {
    id: 'ACC_FOCUS',
    group: 'unit',
    label: 'ACC Focus',
    enabled: {
      'Part 1': true,
      'Part 2': true,
      'Vol. I': true,
      'Vol. II': true,
      'Vol. III': true,
      'Vol. IV': true,
      'Vol. V': true,
    },
    weights: {
      'Part 1': 5,
      'Part 2': 10,
      'Vol. I': 15,
      'Vol. II': 25,
      'Vol. III': 5,
      'Vol. IV': 20,
      'Vol. V': 20,
    },
  },
];

export const DIFFICULTY_LEVELS = [
  { id: 'ALL', label: 'All Levels' },
  { id: 'Easy', label: 'Easy (Foundational)' },
  { id: 'Medium', label: 'Medium (Procedural)' },
  { id: 'Hard', label: 'Hard (Operational)' },
];

export const SESSION_SIZE_OPTIONS = [10, 20, 30, 50, 100];

export const ATS_UNITS = [
  { id: 'TWR', label: 'TWR', fullName: 'Aerodrome Control Tower' },
  { id: 'APP', label: 'APP', fullName: 'Approach Control' },
  { id: 'ACC', label: 'ACC', fullName: 'Area Control Centre' },
];

export const EXAM_CONFIG = {
  totalQuestions: 50,
  secondsPerQuestion: 15,
  passingScorePct: 75,
};

export const EXAM_STRATIFIED_QUOTAS = {
  'Part 1': 3,
  'Part 2': 3,
  'Vol. I': 6,
  'Vol. II': 12,
  'Vol. III': 9,
  'Vol. IV': 8,
  'Vol. V': 9,
};

export const EXAM_DIFFICULTY_TARGETS = {
  Easy: 21,
  Medium: 21,
  Hard: 8,
};

export const SPRINT_CONFIG = {
  totalQuestions: 10,
  secondsPerQuestion: 15,
};
