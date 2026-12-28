// Precomputed metadata counts matching src/data/index.js (verified by tests/questionBank.test.js).
// Kept separate from QUESTION_BANK so initial page load skips downloading the question bank chunk.

export const BANK_TOTAL_COUNT = 100;

export const MODULE_COUNTS = {
  'Part 1': 10,
  'Part 2': 12,
  'Vol. I': 12,
  'Vol. II': 20,
  'Vol. III': 16,
  'Vol. IV': 14,
  'Vol. V': 16,
};

export const MODULE_AMENDMENT_COUNTS = {
  'Part 1': 4,
  'Part 2': 1,
  'Vol. I': 5,
  'Vol. II': 8,
  'Vol. III': 5,
  'Vol. IV': 4,
  'Vol. V': 3,
};

export const AMENDMENT_2026_COUNT = 30;

export const MODULE_POOL_COUNTS = {
  'Part 1': {
    ALL: { all: 10, amdt: 4 },
    Easy: { all: 4, amdt: 1 },
    Medium: { all: 4, amdt: 2 },
    Hard: { all: 2, amdt: 1 },
  },
  'Part 2': {
    ALL: { all: 12, amdt: 1 },
    Easy: { all: 6, amdt: 1 },
    Medium: { all: 4, amdt: 0 },
    Hard: { all: 2, amdt: 0 },
  },
  'Vol. I': {
    ALL: { all: 12, amdt: 5 },
    Easy: { all: 4, amdt: 1 },
    Medium: { all: 6, amdt: 2 },
    Hard: { all: 2, amdt: 2 },
  },
  'Vol. II': {
    ALL: { all: 20, amdt: 8 },
    Easy: { all: 8, amdt: 4 },
    Medium: { all: 8, amdt: 4 },
    Hard: { all: 4, amdt: 0 },
  },
  'Vol. III': {
    ALL: { all: 16, amdt: 5 },
    Easy: { all: 7, amdt: 1 },
    Medium: { all: 7, amdt: 3 },
    Hard: { all: 2, amdt: 1 },
  },
  'Vol. IV': {
    ALL: { all: 14, amdt: 4 },
    Easy: { all: 6, amdt: 1 },
    Medium: { all: 6, amdt: 1 },
    Hard: { all: 2, amdt: 2 },
  },
  'Vol. V': {
    ALL: { all: 16, amdt: 3 },
    Easy: { all: 7, amdt: 3 },
    Medium: { all: 7, amdt: 0 },
    Hard: { all: 2, amdt: 0 },
  },
};
