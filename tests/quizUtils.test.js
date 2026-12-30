import { describe, expect, it } from 'vitest';
import { QUESTION_BANK } from '../src/data/index.js';
import { MODULE_POOL_COUNTS } from '../src/data/bankStats.js';
import {
  DEFAULT_ENABLED_MODULES,
  DEFAULT_MODULE_WEIGHTS,
  EXAM_DIFFICULTY_TARGETS,
  EXAM_STRATIFIED_QUOTAS,
  MATS_MODULES,
  MODULE_PRESETS,
} from '../src/data/modules.js';
import {
  buildSpeedSprintQuestions,
  buildStratifiedExamQuestions,
  buildUniqueQuestionBank,
  computeAllocation,
  computeExamAnalytics,
  computeStreakStats,
  distributeEqually,
  ensureBalancedWeights,
  filterQuestionPool,
  formatExamResultsCsv,
  formatItemAnalysisCsv,
  formatSeconds,
  formatTime,
  getGradeInfo,
  normalizeWeightsTo100,
  rebalanceWeightsOnChange,
  rebalanceWeightsOnToggle,
  shuffleArray,
} from '../src/utils/quiz.js';
import {
  loadExamCuePreference,
  saveExamCuePreference,
  triggerUrgentCue,
  unlockExamCueAudio,
} from '../src/utils/examCue.js';
import {
  toggleIdInList,
  summarizeLocalExamHistory,
  updateSprintBest,
} from '../src/utils/localStudy.js';
import { getModuleTheme, MODULE_THEMES } from '../src/utils/moduleTheme.js';
import {
  loadPracticeSfxPreference,
  playCompleteSfx,
  playCorrectSfx,
  playWrongSfx,
} from '../src/utils/soundFx.js';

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

    it('produces identical breakdown when using precomputed poolCounts instead of questionBank', () => {
      for (const selectedDifficulty of ['ALL', 'Easy', 'Medium', 'Hard']) {
        for (const onlyAmendment2026 of [false, true]) {
          const fromBank = computeAllocation({
            moduleIds: MODULE_IDS,
            enabledModules: DEFAULT_ENABLED_MODULES,
            moduleWeights: DEFAULT_MODULE_WEIGHTS,
            selectedDifficulty,
            onlyAmendment2026,
            sessionSize: 50,
            questionBank: QUESTION_BANK,
          });
          const fromCounts = computeAllocation({
            moduleIds: MODULE_IDS,
            enabledModules: DEFAULT_ENABLED_MODULES,
            moduleWeights: DEFAULT_MODULE_WEIGHTS,
            selectedDifficulty,
            onlyAmendment2026,
            sessionSize: 50,
            poolCounts: MODULE_POOL_COUNTS,
          });
          expect(fromCounts).toEqual(fromBank);
        }
      }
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

  describe('rebalanceWeightsOnChange', () => {
    const sumActive = (enabled, weights) =>
      MODULE_IDS.filter((id) => enabled[id]).reduce((acc, id) => acc + weights[id], 0);

    it('keeps exact total 100% by scaling sibling active modules down when one increases', () => {
      const next = rebalanceWeightsOnChange(
        MODULE_IDS,
        DEFAULT_ENABLED_MODULES,
        DEFAULT_MODULE_WEIGHTS,
        'Part 1',
        40
      );
      expect(next['Part 1']).toBe(40);
      expect(sumActive(DEFAULT_ENABLED_MODULES, next)).toBe(100);
      expect(next['Vol. II']).toBeLessThan(DEFAULT_MODULE_WEIGHTS['Vol. II']);
    });

    it('clamps out-of-range inputs to [0, 100] and distributes remaining equally if others are 0', () => {
      const enabled = {
        ...Object.fromEntries(MODULE_IDS.map((id) => [id, false])),
        'Part 1': true,
        'Part 2': true,
        'Vol. I': true,
      };
      const weights = {
        ...Object.fromEntries(MODULE_IDS.map((id) => [id, 0])),
        'Part 1': 100,
      };
      const next = rebalanceWeightsOnChange(MODULE_IDS, enabled, weights, 'Part 1', 40);
      expect(next['Part 1']).toBe(40);
      expect(next['Part 2']).toBe(30);
      expect(next['Vol. I']).toBe(30);
      expect(sumActive(enabled, next)).toBe(100);

      const clamped = rebalanceWeightsOnChange(MODULE_IDS, enabled, next, 'Part 1', 150);
      expect(clamped['Part 1']).toBe(100);
      expect(clamped['Part 2']).toBe(0);
      expect(clamped['Vol. I']).toBe(0);
    });

    it('locks sole active module at 100%', () => {
      const soleEnabled = Object.fromEntries(MODULE_IDS.map((id) => [id, id === 'Vol. V']));
      const next = rebalanceWeightsOnChange(
        MODULE_IDS,
        soleEnabled,
        { ...DEFAULT_MODULE_WEIGHTS, 'Vol. V': 100 },
        'Vol. V',
        10
      );
      expect(next['Vol. V']).toBe(100);
    });
  });

  describe('rebalanceWeightsOnToggle', () => {
    const sumActive = (enabled, weights) =>
      MODULE_IDS.filter((id) => enabled[id]).reduce((acc, id) => acc + weights[id], 0);

    it('rescales remaining modules to 100% when one is disabled', () => {
      const nextEnabled = { ...DEFAULT_ENABLED_MODULES, 'Vol. II': false };
      const next = rebalanceWeightsOnToggle(
        MODULE_IDS,
        nextEnabled,
        DEFAULT_MODULE_WEIGHTS,
        'Vol. II'
      );
      expect(next['Vol. II']).toBe(0);
      expect(sumActive(nextEnabled, next)).toBe(100);
    });

    it('assigns balanced initial share and keeps 100% when a module is re-enabled', () => {
      const prevEnabled = { ...DEFAULT_ENABLED_MODULES, 'Part 1': false };
      const prevWeights = rebalanceWeightsOnToggle(
        MODULE_IDS,
        prevEnabled,
        DEFAULT_MODULE_WEIGHTS,
        'Part 1'
      );
      const reEnabled = { ...prevEnabled, 'Part 1': true };
      const next = rebalanceWeightsOnToggle(MODULE_IDS, reEnabled, prevWeights, 'Part 1');
      expect(next['Part 1']).toBeGreaterThan(0);
      expect(sumActive(reEnabled, next)).toBe(100);
    });

    it('handles single active and zero active modules safely', () => {
      const onlyOne = Object.fromEntries(MODULE_IDS.map((id) => [id, id === 'Part 2']));
      expect(rebalanceWeightsOnToggle(MODULE_IDS, onlyOne, DEFAULT_MODULE_WEIGHTS, 'Part 1')['Part 2']).toBe(100);

      const none = Object.fromEntries(MODULE_IDS.map((id) => [id, false]));
      const zeroed = rebalanceWeightsOnToggle(MODULE_IDS, none, DEFAULT_MODULE_WEIGHTS, 'Part 2');
      expect(Object.values(zeroed).every((v) => v === 0)).toBe(true);
    });
  });

  describe('ensureBalancedWeights', () => {
    it('normalizes unbalanced stored weights to exact 100% and zeroes disabled modules', () => {
      const enabled = { ...DEFAULT_ENABLED_MODULES, 'Part 1': false };
      const unbalanced = { ...DEFAULT_MODULE_WEIGHTS, 'Part 1': 50, 'Vol. II': 90 };
      const balanced = ensureBalancedWeights(MODULE_IDS, enabled, unbalanced);
      expect(balanced['Part 1']).toBe(0);
      const sum = MODULE_IDS.filter((id) => enabled[id]).reduce((acc, id) => acc + balanced[id], 0);
      expect(sum).toBe(100);
    });
  });

  describe('formatSeconds & computeExamAnalytics', () => {
    it('formats milliseconds to one-decimal seconds string', () => {
      expect(formatSeconds(7420)).toBe('7.4s');
      expect(formatSeconds(15000)).toBe('15.0s');
      expect(formatSeconds(-200)).toBe('0.0s');
    });

    it('computes tied weakest modules, timeouts, and avg response speed accurately', () => {
      const history = [
        { module: 'Part 1', isCorrect: true, timedOut: false, timeSpentMs: 4000 },
        { module: 'Vol. II', isCorrect: false, timedOut: false, timeSpentMs: 6000 },
        { module: 'Vol. III', isCorrect: false, timedOut: true, timeSpentMs: 15000 },
        { module: 'Vol. III', isCorrect: true, timedOut: false, timeSpentMs: 5000 },
      ];
      const analytics = computeExamAnalytics(history, MATS_MODULES, 75);
      expect(analytics.totalQuestions).toBe(4);
      expect(analytics.correctCount).toBe(2);
      expect(analytics.incorrectCount).toBe(2);
      expect(analytics.timedOutCount).toBe(1);
      expect(analytics.answeredCount).toBe(3);
      expect(analytics.scorePct).toBe(50);
      expect(analytics.passed).toBe(false);
      expect(analytics.avgTimeMs).toBe(7500);
      expect(analytics.avgAnsweredTimeMs).toBe(5000);
      expect(analytics.weakestModules.map((m) => m.id)).toEqual(['Vol. II', 'Vol. III']);
    });

    it('returns empty weakestModules when score is 100%', () => {
      const history = [{ module: 'Part 1', isCorrect: true, timedOut: false, timeSpentMs: 3000 }];
      const analytics = computeExamAnalytics(history, MATS_MODULES, 75);
      expect(analytics.weakestModules).toEqual([]);
      expect(analytics.passed).toBe(true);
    });
  });

  describe('buildStratifiedExamQuestions', () => {
    it('picks exact 50 unique questions matching per-module quotas 3/3/6/12/9/8/9', () => {
      const selected = buildStratifiedExamQuestions(QUESTION_BANK, EXAM_STRATIFIED_QUOTAS, 50);
      expect(selected).toHaveLength(50);

      const ids = new Set(selected.map((q) => q.id));
      expect(ids.size).toBe(50);

      const counts = {};
      for (const q of selected) {
        counts[q.module] = (counts[q.module] || 0) + 1;
      }
      expect(counts).toEqual({
        'Part 1': 3,
        'Part 2': 3,
        'Vol. I': 6,
        'Vol. II': 12,
        'Vol. III': 9,
        'Vol. IV': 8,
        'Vol. V': 9,
      });
    });

    it('balances BOTH module quotas (3/3/6/12/9/8/9) and difficulty targets (21/21/8)', () => {
      const selected = buildStratifiedExamQuestions(QUESTION_BANK, EXAM_STRATIFIED_QUOTAS, 50, {
        difficultyTargets: EXAM_DIFFICULTY_TARGETS,
      });
      expect(selected).toHaveLength(50);
      expect(new Set(selected.map((q) => q.id)).size).toBe(50);

      const modCounts = {};
      const diffCounts = {};
      for (const q of selected) {
        modCounts[q.module] = (modCounts[q.module] || 0) + 1;
        diffCounts[q.difficulty] = (diffCounts[q.difficulty] || 0) + 1;
      }
      expect(modCounts).toEqual(EXAM_STRATIFIED_QUOTAS);
      expect(diffCounts).toEqual(EXAM_DIFFICULTY_TARGETS);
    });

    it('minimizes overlap across 2 consecutive exams (90 unique, exact 10 repeats from Vol. II-V) and wraps cleanly', () => {
      const seen = [];
      const first = buildStratifiedExamQuestions(QUESTION_BANK, EXAM_STRATIFIED_QUOTAS, 50, {
        difficultyTargets: EXAM_DIFFICULTY_TARGETS,
        recentQuestionIds: seen,
      });
      const firstIds = new Set(first.map((q) => q.id));
      seen.push(...firstIds);

      const second = buildStratifiedExamQuestions(QUESTION_BANK, EXAM_STRATIFIED_QUOTAS, 50, {
        difficultyTargets: EXAM_DIFFICULTY_TARGETS,
        recentQuestionIds: seen,
      });
      const overlap = second.filter((q) => firstIds.has(q.id));
      // Vol. II (24 vs 20 pool -> 4), Vol. III (18 vs 16 -> 2), Vol. IV (16 vs 14 -> 2), Vol. V (18 vs 16 -> 2)
      expect(overlap).toHaveLength(10);

      const secondModCounts = {};
      for (const q of second) {
        secondModCounts[q.module] = (secondModCounts[q.module] || 0) + 1;
        seen.push(q.id);
      }
      expect(secondModCounts).toEqual(EXAM_STRATIFIED_QUOTAS);
      expect(new Set(seen).size).toBe(90);

      // 3rd attempt cleanly wraps around and still returns 50 unique stratified questions
      const third = buildStratifiedExamQuestions(QUESTION_BANK, EXAM_STRATIFIED_QUOTAS, 50, {
        difficultyTargets: EXAM_DIFFICULTY_TARGETS,
        recentQuestionIds: seen.slice(-50),
      });
      expect(third).toHaveLength(50);
      expect(new Set(third.map((q) => q.id)).size).toBe(50);
      const thirdModCounts = {};
      for (const q of third) thirdModCounts[q.module] = (thirdModCounts[q.module] || 0) + 1;
      expect(thirdModCounts).toEqual(EXAM_STRATIFIED_QUOTAS);
    });
  });

  describe('formatExamResultsCsv', () => {
    it('outputs UTF-8 BOM, Branch/Attempt/Tab Switches columns, RFC-4180 quoting, and formula neutralization', () => {
      const csv = formatExamResultsCsv(
        [
          {
            submittedAt: '2026-12-26T05:00:00.000Z',
            name: '=cmd|"/C calc"!A0',
            branch: '+JATSC',
            unit: 'TWR',
            attemptNumber: 2,
            score: 40,
            totalQuestions: 50,
            scorePct: 80,
            passed: true,
            timedOutCount: 1,
            tabSwitchCount: 3,
            elapsedSeconds: 310.4,
            avgTimeMs: 6200,
            weakestModules: [{ id: 'Vol. II', shortLabel: 'Vol. II' }],
            moduleBreakdown: [{ id: 'Part 1', correct: 5, total: 5 }],
          },
        ],
        MODULE_IDS
      );

      expect(csv.startsWith('\uFEFF')).toBe(true);
      expect(csv).toContain('Branch,Unit,Attempt #');
      expect(csv).toContain('Tab Switches');
      expect(csv).toContain(`"'=cmd|""/C calc""!A0"`);
      expect(csv).toContain("'+JATSC,TWR,2,40,50,80%,PASS,1,3,310.4,6.2,Vol. II,5/5,-");
    });
  });

  describe('computeExamAnalytics difficultyBreakdown', () => {
    it('groups accuracy and avg time per difficulty level in Easy/Medium/Hard order', () => {
      const history = [
        { module: 'Vol. II', difficulty: 'Hard', isCorrect: false, timedOut: false, timeSpentMs: 9000 },
        { module: 'Part 1', difficulty: 'Easy', isCorrect: true, timedOut: false, timeSpentMs: 3000 },
        { module: 'Vol. III', difficulty: 'Medium', isCorrect: true, timedOut: false, timeSpentMs: 5000 },
        { module: 'Vol. IV', difficulty: 'Hard', isCorrect: true, timedOut: false, timeSpentMs: 7000 },
      ];
      const analytics = computeExamAnalytics(history, MATS_MODULES, 75);
      expect(analytics.difficultyBreakdown).toEqual([
        { level: 'Easy', total: 1, correct: 1, wrong: 0, accuracyPct: 100, avgTimeMs: 3000 },
        { level: 'Medium', total: 1, correct: 1, wrong: 0, accuracyPct: 100, avgTimeMs: 5000 },
        { level: 'Hard', total: 2, correct: 1, wrong: 1, accuracyPct: 50, avgTimeMs: 8000 },
      ]);
    });
  });

  describe('formatItemAnalysisCsv', () => {
    it('outputs UTF-8 BOM, headers, RFC-4180 quoting, and formula neutralization', () => {
      const csv = formatItemAnalysisCsv([
        {
          id: 'MATS-V4-024',
          module: 'Vol. IV',
          reference: 'MATS Part 3 Vol. IV, 7.14.3.1',
          difficulty: 'Hard',
          attempts: 10,
          wrong: 7,
          errorRatePct: 70,
          question: '=SUM(A1:A2), "deviation" alert?',
          correctAnswer: '+3.0 NM lateral',
        },
      ]);
      expect(csv.startsWith('\uFEFF')).toBe(true);
      expect(csv).toContain(
        'Rank,Question ID,Module,MATS Reference,Difficulty,Attempts,Wrong,Error Rate %,Question,Correct Answer'
      );
      expect(csv).toContain(
        '1,MATS-V4-024,Vol. IV,"MATS Part 3 Vol. IV, 7.14.3.1",Hard,10,7,70%,"\'=SUM(A1:A2), ""deviation"" alert?",\'+3.0 NM lateral'
      );
    });
  });

  describe('MODULE_PRESETS invariant', () => {
    it('sums to exact 100% across enabled modules for every document and ATC unit preset', () => {
      const presetIds = MODULE_PRESETS.map((p) => p.id);
      expect(presetIds).toContain('TWR_FOCUS');
      expect(presetIds).toContain('APP_FOCUS');
      expect(presetIds).toContain('ACC_FOCUS');

      for (const preset of MODULE_PRESETS) {
        const sum = MODULE_IDS.filter((id) => preset.enabled[id]).reduce(
          (acc, id) => acc + (preset.weights[id] || 0),
          0
        );
        expect(sum, `Preset ${preset.id} must sum to 100%`).toBe(100);
      }
    });
  });

  describe('examCue utility', () => {
    it('defaults exam cue preference to false when unset', () => {
      expect(loadExamCuePreference()).toBe(false);
    });

    it('never throws when calling save, unlock, or triggerUrgentCue without Web Audio/vibrate', () => {
      expect(() => saveExamCuePreference(true)).not.toThrow();
      expect(() => unlockExamCueAudio()).not.toThrow();
      expect(() => triggerUrgentCue(3)).not.toThrow();
      expect(() => triggerUrgentCue(1)).not.toThrow();
    });
  });

  describe('localStudy utilities', () => {
    it('toggles, deduplicates, and ignores invalid IDs in toggleIdInList', () => {
      expect(toggleIdInList([], 'p1-verbs')).toEqual(['p1-verbs']);
      expect(toggleIdInList(['p1-verbs', 'p2-areas'], 'v5-app10')).toEqual([
        'v5-app10',
        'p1-verbs',
        'p2-areas',
      ]);
      expect(toggleIdInList(['p1-verbs', 'p2-areas', 'p1-verbs'], 'p1-verbs')).toEqual([
        'p2-areas',
      ]);
      expect(toggleIdInList(['p1-verbs'], '')).toEqual(['p1-verbs']);
    });

    it('summarizes empty local exam history safely', () => {
      expect(summarizeLocalExamHistory([])).toEqual({
        totalAttempts: 0,
        passCount: 0,
        passRatePct: 0,
        latestScorePct: null,
        previousScorePct: null,
        trendDeltaPct: null,
        bestScorePct: null,
        avgScorePct: 0,
        avgTimeMs: 0,
        recentTrend: [],
        topWeakModules: [],
      });
    });

    it('computes single-attempt and multi-attempt trend delta, chronological bars, and top weak modules', () => {
      const single = summarizeLocalExamHistory([
        {
          clientSubmissionId: 'a1',
          savedLocallyAt: '2026-12-28T10:00:00.000Z',
          unit: 'TWR',
          score: 40,
          totalQuestions: 50,
          avgTimeMs: 6000,
          moduleBreakdown: [{ id: 'Vol. III', shortLabel: 'Vol. III', wrong: 3, total: 9 }],
        },
      ]);
      expect(single.totalAttempts).toBe(1);
      expect(single.latestScorePct).toBe(80);
      expect(single.previousScorePct).toBeNull();
      expect(single.trendDeltaPct).toBeNull();
      expect(single.passCount).toBe(1);

      // Stored newest-first
      const multi = summarizeLocalExamHistory([
        {
          clientSubmissionId: 'a3',
          savedLocallyAt: '2026-12-29T12:00:00.000Z',
          unit: 'APP',
          score: 42,
          totalQuestions: 50,
          avgTimeMs: 5000,
          moduleBreakdown: [
            { id: 'Vol. II', shortLabel: 'Vol. II', wrong: 4, total: 12 },
            { id: 'Vol. IV', shortLabel: 'Vol. IV', wrong: 2, total: 8 },
          ],
        },
        {
          clientSubmissionId: 'a2',
          savedLocallyAt: '2026-12-28T12:00:00.000Z',
          unit: 'APP',
          score: 35,
          totalQuestions: 50,
          avgTimeMs: 7000,
          moduleBreakdown: [
            { id: 'Vol. II', shortLabel: 'Vol. II', wrong: 5, total: 12 },
            { id: 'Vol. V', shortLabel: 'Vol. V', wrong: 3, total: 9 },
          ],
        },
        {
          clientSubmissionId: 'a1',
          savedLocallyAt: '2026-12-27T12:00:00.000Z',
          unit: 'TWR',
          score: 31,
          totalQuestions: 50,
          avgTimeMs: 6000,
          moduleBreakdown: [{ id: 'Vol. III', shortLabel: 'Vol. III', wrong: 4, total: 9 }],
        },
      ]);

      expect(multi.totalAttempts).toBe(3);
      expect(multi.passCount).toBe(1);
      expect(multi.passRatePct).toBe(33);
      expect(multi.bestScorePct).toBe(84);
      expect(multi.latestScorePct).toBe(84);
      expect(multi.previousScorePct).toBe(70);
      expect(multi.trendDeltaPct).toBe(14);
      expect(multi.avgScorePct).toBe(72);
      expect(multi.avgTimeMs).toBe(6000);
      expect(multi.recentTrend.map((r) => r.label)).toEqual(['#1', '#2', '#3']);
      expect(multi.recentTrend.map((r) => r.scorePct)).toEqual([62, 70, 84]);
      expect(multi.topWeakModules.map((m) => [m.id, m.wrong])).toEqual([
        ['Vol. II', 9],
        ['Vol. III', 4],
        ['Vol. V', 3],
      ]);
    });
  });

  describe('getGradeInfo tiers, streaks, Speed Sprint, moduleTheme & soundFx', () => {
    it('returns ATC Proficiency tier metadata alongside existing label strings', () => {
      const senior = getGradeInfo(95);
      expect(senior.tierTitle).toBe('Senior Check Controller');
      expect(senior.passed).toBe(true);
      expect(senior.ringStart).toMatch(/^#[0-9a-f]{6}$/i);

      const proficient = getGradeInfo(75);
      expect(proficient.tierTitle).toBe('Cleared for Ops • Proficient');
      expect(proficient.passed).toBe(true);

      const review = getGradeInfo(60);
      expect(review.tierTitle).toBe('Sector Review Advised');
      expect(review.passed).toBe(false);

      const refresh = getGradeInfo(40);
      expect(refresh.tierTitle).toBe('MATS Brief Refresh');
      expect(refresh.passed).toBe(false);
    });

    it('computes currentStreak and bestStreak accurately including timeout resets', () => {
      expect(computeStreakStats([])).toEqual({ currentStreak: 0, bestStreak: 0 });
      expect(
        computeStreakStats([
          { isCorrect: true, timedOut: false },
          { isCorrect: true, timedOut: false },
          { isCorrect: true, timedOut: false },
        ])
      ).toEqual({ currentStreak: 3, bestStreak: 3 });

      expect(
        computeStreakStats([
          { isCorrect: true, timedOut: false },
          { isCorrect: true, timedOut: false },
          { isCorrect: true, timedOut: false },
          { isCorrect: false, timedOut: true },
          { isCorrect: true, timedOut: false },
          { isCorrect: true, timedOut: false },
        ])
      ).toEqual({ currentStreak: 2, bestStreak: 3 });
    });

    it('builds exact 10 unique Speed Sprint questions covering all 7 MATS modules', () => {
      const sprint = buildSpeedSprintQuestions(QUESTION_BANK, 10);
      expect(sprint).toHaveLength(10);
      expect(new Set(sprint.map((q) => q.id)).size).toBe(10);
      const coveredModules = new Set(sprint.map((q) => q.module));
      for (const modId of MODULE_IDS) {
        expect(coveredModules.has(modId)).toBe(true);
      }
    });

    it('tracks Speed Sprint personal best score and streak records cleanly', () => {
      const first = updateSprintBest(
        { bestScorePct: 0, bestStreak: 0, attempts: 0 },
        { scorePct: 70, bestStreak: 4 }
      );
      expect(first.next).toEqual({ bestScorePct: 70, bestStreak: 4, attempts: 1 });
      expect(first.isNewBestScore).toBe(true);
      expect(first.isNewBestStreak).toBe(true);

      const lower = updateSprintBest(first.next, { scorePct: 60, bestStreak: 2 });
      expect(lower.next).toEqual({ bestScorePct: 70, bestStreak: 4, attempts: 2 });
      expect(lower.isNewBestScore).toBe(false);
      expect(lower.isNewBestStreak).toBe(false);

      const higher = updateSprintBest(lower.next, { scorePct: 90, bestStreak: 7 });
      expect(higher.next).toEqual({ bestScorePct: 90, bestStreak: 7, attempts: 3 });
      expect(higher.isNewBestScore).toBe(true);
      expect(higher.isNewBestStreak).toBe(true);
    });

    it('assigns distinct color identities to all 7 MATS modules with safe fallback', () => {
      const keys = MODULE_IDS.map((id) => getModuleTheme(id).key);
      const hexes = MODULE_IDS.map((id) => getModuleTheme(id).hex);
      expect(new Set(keys).size).toBe(7);
      expect(new Set(hexes).size).toBe(7);
      expect(getModuleTheme('Unknown')).toBe(MODULE_THEMES['Vol. II']);
    });

    it('runs soundFx helpers safely in headless Node environment', () => {
      expect(loadPracticeSfxPreference()).toBe(true);
      expect(() => playCorrectSfx(1)).not.toThrow();
      expect(() => playCorrectSfx(5)).not.toThrow();
      expect(() => playWrongSfx()).not.toThrow();
      expect(() => playCompleteSfx(true)).not.toThrow();
      expect(() => playCompleteSfx(false)).not.toThrow();
    });
  });
});
