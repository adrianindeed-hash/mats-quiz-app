// Precomputed metadata counts matching src/data/index.js (verified by tests/questionBank.test.js).
// Kept separate from QUESTION_BANK so initial page load skips downloading the 234 kB question bank.

export const BANK_TOTAL_COUNT = 300;

export const MODULE_COUNTS = {
  'Part 1': 30,
  'Part 2': 40,
  'Vol. I': 35,
  'Vol. II': 55,
  'Vol. III': 45,
  'Vol. IV': 45,
  'Vol. V': 50,
};

export const MODULE_AMENDMENT_COUNTS = {
  'Part 1': 14,
  'Part 2': 6,
  'Vol. I': 13,
  'Vol. II': 18,
  'Vol. III': 8,
  'Vol. IV': 8,
  'Vol. V': 7,
};

export const AMENDMENT_2026_COUNT = 74;

export const MODULE_POOL_COUNTS = {
  'Part 1': {
    ALL: { all: 30, amdt: 14 },
    Easy: { all: 11, amdt: 3 },
    Medium: { all: 11, amdt: 5 },
    Hard: { all: 8, amdt: 6 },
  },
  'Part 2': {
    ALL: { all: 40, amdt: 6 },
    Easy: { all: 15, amdt: 1 },
    Medium: { all: 17, amdt: 3 },
    Hard: { all: 8, amdt: 2 },
  },
  'Vol. I': {
    ALL: { all: 35, amdt: 13 },
    Easy: { all: 10, amdt: 1 },
    Medium: { all: 16, amdt: 6 },
    Hard: { all: 9, amdt: 6 },
  },
  'Vol. II': {
    ALL: { all: 55, amdt: 18 },
    Easy: { all: 17, amdt: 9 },
    Medium: { all: 25, amdt: 8 },
    Hard: { all: 13, amdt: 1 },
  },
  'Vol. III': {
    ALL: { all: 45, amdt: 8 },
    Easy: { all: 13, amdt: 2 },
    Medium: { all: 20, amdt: 4 },
    Hard: { all: 12, amdt: 2 },
  },
  'Vol. IV': {
    ALL: { all: 45, amdt: 8 },
    Easy: { all: 12, amdt: 2 },
    Medium: { all: 20, amdt: 3 },
    Hard: { all: 13, amdt: 3 },
  },
  'Vol. V': {
    ALL: { all: 50, amdt: 7 },
    Easy: { all: 16, amdt: 3 },
    Medium: { all: 19, amdt: 1 },
    Hard: { all: 15, amdt: 3 },
  },
};
