import { describe, expect, it } from 'vitest';
import { QUESTION_BANK } from '../src/data/index.js';
import { DEFAULT_ENABLED_MODULES, DEFAULT_MODULE_WEIGHTS, MATS_MODULES } from '../src/data/modules.js';
import {
  buildUniqueQuestionBank,
  computeAllocation,
  distributeEqually,
  filterQuestionPool,
  formatTime,
  getGradeInfo,
  normalizeWeightsTo100,
  shuffleArray,
} from '../src/utils/quiz.js';

const MODULE_IDS = MATS_MODULES.map((m) => m.id);

describe('Quiz utility functions', () => {
  describe('buildUniqueQuestionBank', () => {
    it('deduplicates by id and normalized question text', () => {
      const sample = [
        { id: '1', question: 'What is ATFM?' },
        { id: '1', question: 'Different text same id' },
        { id: '2', question: '  what   is ATFM? ' },
        { id: '3', question: 'What is RVSM?' },
      ];
      const unique = buildUniqueQuestionBank(sample);
      expect(unique.map((q) => q.id)).toEqual(['1', '3']);
    });
  });

  describe('shuffleArray', () => {
    it('returns a new array with the same elements without mutating input', () => {
      const original = [1, 2, 3, 4, 5, 6, 7, 8];
      const snapshot = [...original];
      const shuffled = shuffleArray(original);

      expect(original).toEqual(snapshot);
      expect(shuffled).not.toBe(original);
      expect([...shuffled].sort((a, b) => a - b)).toEqual(snapshot);
    });
  });

  describe('formatTime', () => {
    it('formats seconds into MM:SS and clamps negative/invalid values', () => {
      expect(formatTime(0)).toBe('00:00');
      expect(formatTime(5)).toBe('00:05');
      expect(formatTime(65)).toBe('01:05');
      expect(formatTime(3605)).toBe('60:05');
      expect(formatTime(-12)).toBe('00:00');
      expect(formatTime(undefined)).toBe('00:00');
    });
  });

  describe('distributeEqually', () => {
    it('splits 100% across active modules with remainder distributed cleanly', () => {
      const enabled = {
        'Part 1': true,
        'Part 2': true,
        'Vol. I': true,
        'Vol. II': false,
        'Vol. III': false,
        'Vol. IV': false,
        'Vol. V': false,
      };
      const result = distributeEqually(MODULE_IDS, enabled, DEFAULT_MODULE_WEIGHTS);
      expect(result['Part 1']).toBe(34);
      expect(result['Part 2']).toBe(33);
      expect(result['Vol. I']).toBe(33);
      expect(result['Part 1'] + result['Part 2'] + result['Vol. I']).toBe(100);
      // Disabled modules retain previous weights
      expect(result['Vol. II']).toBe(DEFAULT_MODULE_WEIGHTS['Vol. II']);
    });

    it('returns a shallow copy unchanged when no modules are active', () => {
      const noneEnabled = Object.fromEntries(MODULE_IDS.map((id) => [id, false]));
      const result = distributeEqually(MODULE_IDS, noneEnabled, DEFAULT_MODULE_WEIGHTS);
      expect(result).toEqual(DEFAULT_MODULE_WEIGHTS);
      expect(result).not.toBe(DEFAULT_MODULE_WEIGHTS);
    });
  });

  describe('normalizeWeightsTo100', () => {
    it('normalizes positive arbitrary weights to sum to 100', () => {
      const enabled = {
        'Part 1': true,
        'Part 2': true,
        'Vol. I': true,
        'Vol. II': false,
        'Vol. III': false,
        'Vol. IV': false,
        'Vol. V': false,
      };
      const weights = {
        ...DEFAULT_MODULE_WEIGHTS,
        'Part 1': 1,
        'Part 2': 1,
        'Vol. I': 2,
      };
      const normalized = normalizeWeightsTo100(MODULE_IDS, enabled, weights);
      expect(normalized['Part 1'] + normalized['Part 2'] + normalized['Vol. I']).toBe(100);
      expect(normalized['Part 1']).toBe(25);
      expect(normalized['Part 2']).toBe(25);
      expect(normalized['Vol. I']).toBe(50);
    });

    it('falls back to equal distribution when all active weights are zero', () => {
      const enabled = {
        'Part 1': true,
        'Part 2': true,
        'Vol. I': false,
        'Vol. II': false,
        'Vol. III': false,
        'Vol. IV': false,
        'Vol. V': false,
      };
      const zeroWeights = Object.fromEntries(MODULE_IDS.map((id) => [id, 0]));
      const normalized = normalizeWeightsTo100(MODULE_IDS, enabled, zeroWeights);
      expect(normalized['Part 1']).toBe(50);
      expect(normalized['Part 2']).toBe(50);
    });
  });

  describe('computeAllocation', () => {
    it('allocates exact requested session size across default 7-module mix', () => {
      const result = computeAllocation({
        moduleIds: MODULE_IDS,
        enabledModules: DEFAULT_ENABLED_MODULES,
        moduleWeights: DEFAULT_MODULE_WEIGHTS,
        selectedDifficulty: 'ALL',
        onlyAmendment2026: false,
        sessionSize: 50,
        questionBank: QUESTION_BANK,
      });

      expect(result.activeModules).toHaveLength(7);
      expect(result.rawTotalWeight).toBe(100);
      expect(result.totalPlanned).toBe(50);
      for (const id of MODULE_IDS) {
        expect(result.breakdown[id].plannedCount).toBeGreaterThan(0);
        expect(result.breakdown[id].plannedCount).toBeLessThanOrEqual(
          result.breakdown[id].availablePool
        );
      }
    });

    it('handles single-module selection capped at available pool size', () => {
      const singleEnabled = Object.fromEntries(MODULE_IDS.map((id) => [id, id === 'Part 1']));
      const part1Pool = filterQuestionPool(QUESTION_BANK, 'Part 1', 'ALL', false).length;

      const result = computeAllocation({
        moduleIds: MODULE_IDS,
        enabledModules: singleEnabled,
        moduleWeights: { ...DEFAULT_MODULE_WEIGHTS, 'Part 1': 100 },
        selectedDifficulty: 'ALL',
        onlyAmendment2026: false,
        sessionSize: 50,
        questionBank: QUESTION_BANK,
      });

      expect(result.activeModules).toEqual(['Part 1']);
      expect(result.totalPlanned).toBe(Math.min(50, part1Pool));
      expect(result.breakdown['Part 1'].plannedCount).toBe(part1Pool);
    });

    it('tops up from other active modules when one module pool is starved', () => {
      const mockBank = [
        { module: 'Part 1', difficulty: 'Easy', isAmendment2026: false },
        ...Array.from({ length: 12 }, () => ({
          module: 'Vol. II',
          difficulty: 'Easy',
          isAmendment2026: false,
        })),
      ];
      const enabled = Object.fromEntries(
        MODULE_IDS.map((id) => [id, id === 'Part 1' || id === 'Vol. II'])
      );
      const weights = {
        ...DEFAULT_MODULE_WEIGHTS,
        'Part 1': 50,
        'Vol. II': 50,
      };

      const result = computeAllocation({
        moduleIds: MODULE_IDS,
        enabledModules: enabled,
        moduleWeights: weights,
        selectedDifficulty: 'ALL',
        onlyAmendment2026: false,
        sessionSize: 10,
        questionBank: mockBank,
      });

      expect(result.breakdown['Part 1'].plannedCount).toBe(1);
      expect(result.breakdown['Vol. II'].plannedCount).toBe(9);
      expect(result.totalPlanned).toBe(10);
    });

    it('returns zero planned when total active weight is zero', () => {
      const zeroWeights = Object.fromEntries(MODULE_IDS.map((id) => [id, 0]));
      const result = computeAllocation({
        moduleIds: MODULE_IDS,
        enabledModules: DEFAULT_ENABLED_MODULES,
        moduleWeights: zeroWeights,
        selectedDifficulty: 'ALL',
        onlyAmendment2026: false,
        sessionSize: 20,
        questionBank: QUESTION_BANK,
      });

      expect(result.rawTotalWeight).toBe(0);
      expect(result.totalPlanned).toBe(0);
      expect(Object.keys(result.breakdown)).toHaveLength(0);
    });

    it('filters accurately when onlyAmendment2026 is enabled', () => {
      const expectedTotal = QUESTION_BANK.filter((q) => q.isAmendment2026 === true).length;
      const result = computeAllocation({
        moduleIds: MODULE_IDS,
        enabledModules: DEFAULT_ENABLED_MODULES,
        moduleWeights: DEFAULT_MODULE_WEIGHTS,
        selectedDifficulty: 'ALL',
        onlyAmendment2026: true,
        sessionSize: 100,
        questionBank: QUESTION_BANK,
      });

      const availableSum = Object.values(result.breakdown).reduce(
        (sum, b) => sum + b.availablePool,
        0
      );
      expect(availableSum).toBe(expectedTotal);
      expect(result.totalPlanned).toBe(Math.min(100, expectedTotal));
    });
  });

  describe('getGradeInfo', () => {
    it('returns expected grade labels across score thresholds', () => {
      expect(getGradeInfo(95).label).toContain('Distinction');
      expect(getGradeInfo(75).label).toContain('Competent');
      expect(getGradeInfo(60).label).toContain('Marginal');
      expect(getGradeInfo(40).label).toContain('Below Passing');
    });
  });
});
