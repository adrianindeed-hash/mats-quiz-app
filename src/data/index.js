import { PART1_QUESTIONS } from './part1.js';
import { PART2_QUESTIONS } from './part2.js';
import { VOL1_QUESTIONS } from './part3Vol1.js';
import { VOL2_QUESTIONS } from './part3Vol2.js';
import { VOL3_QUESTIONS } from './part3Vol3.js';
import { VOL4_QUESTIONS } from './part3Vol4.js';
import { VOL5_QUESTIONS } from './part3Vol5.js';
import { MATS_MODULES } from './modules.js';
import { buildUniqueQuestionBank } from '../utils/quiz.js';

const RAW_QUESTIONS = [
  ...PART1_QUESTIONS,
  ...PART2_QUESTIONS,
  ...VOL1_QUESTIONS,
  ...VOL2_QUESTIONS,
  ...VOL3_QUESTIONS,
  ...VOL4_QUESTIONS,
  ...VOL5_QUESTIONS,
];

export const QUESTION_BANK = buildUniqueQuestionBank(RAW_QUESTIONS);

// Precomputed module counts for O(1) lookup (avoids per-render .filter() calls)
export const MODULE_COUNTS = Object.fromEntries(MATS_MODULES.map((m) => [m.id, 0]));
export const MODULE_AMENDMENT_COUNTS = Object.fromEntries(MATS_MODULES.map((m) => [m.id, 0]));
let amendmentTotal = 0;

for (const q of QUESTION_BANK) {
  if (q.module in MODULE_COUNTS) {
    MODULE_COUNTS[q.module] += 1;
    if (q.isAmendment2026) {
      MODULE_AMENDMENT_COUNTS[q.module] += 1;
    }
  }
  if (q.isAmendment2026) {
    amendmentTotal += 1;
  }
}

export const AMENDMENT_2026_COUNT = amendmentTotal;
