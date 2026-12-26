import { describe, expect, it } from 'vitest';
import {
  buildStoredRecord,
  computeAggregateStats,
  isValidBlobPathname,
  summarizeRecord,
  validateExamSubmission,
  verifyAdminAuth,
} from '../lib/examServer.js';

describe('Exam Server Helpers (lib/examServer.js)', () => {
  describe('verifyAdminAuth', () => {
    it('accepts exact Bearer token match and rejects invalid or missing tokens', () => {
      const secret = 'TEST-KEY-9876-XYZ';
      expect(verifyAdminAuth(`Bearer ${secret}`, secret)).toBe(true);
      expect(verifyAdminAuth(`bearer   ${secret}  `, secret)).toBe(true);
      expect(verifyAdminAuth(`Bearer ${secret}-wrong`, secret)).toBe(false);
      expect(verifyAdminAuth('Bearer short', secret)).toBe(false);
      expect(verifyAdminAuth(secret, secret)).toBe(false);
      expect(verifyAdminAuth('', secret)).toBe(false);
      expect(verifyAdminAuth(`Bearer ${secret}`, '')).toBe(false);
      expect(verifyAdminAuth(null, secret)).toBe(false);
    });
  });

  describe('isValidBlobPathname', () => {
    it('allows only safe exam-results/*.json pathnames and rejects traversal', () => {
      expect(isValidBlobPathname('exam-results/2026-12-26T05-00-00-000Z_abc-123.json')).toBe(true);
      expect(isValidBlobPathname('exam-results/../secret.json')).toBe(false);
      expect(isValidBlobPathname('exam-results/nested/file.json')).toBe(false);
      expect(isValidBlobPathname('other-prefix/file.json')).toBe(false);
      expect(isValidBlobPathname('exam-results/file.txt')).toBe(false);
      expect(isValidBlobPathname('')).toBe(false);
    });
  });

  describe('validateExamSubmission', () => {
    const validPayload = {
      name: '  Capt. Budi Santoso  ',
      unit: 'app',
      totalQuestions: 50,
      score: 40,
      timedOutCount: 2,
      elapsedSeconds: 312.46,
      avgTimeMs: 6250,
      avgAnsweredTimeMs: 5880,
      moduleBreakdown: [
        { id: 'Vol. II', shortLabel: 'Vol. II', total: 10, correct: 6, wrong: 4, avgTimeMs: 7100 },
      ],
      weakestModules: [
        { id: 'Vol. II', shortLabel: 'Vol. II', wrong: 4, total: 10, errorRatePct: 40 },
      ],
      answers: [
        {
          questionId: 'MATS-V2-001',
          module: 'Vol. II',
          category: 'Area Control',
          reference: 'MATS Part 3 Vol. II, 3.1.5.1',
          difficulty: 'Easy',
          question: 'Sample question?',
          selectedText: null,
          correctText: 'Correct answer',
          isCorrect: false,
          timedOut: true,
          timeSpentMs: 15000,
          explanation: 'Rationale text.',
        },
      ],
    };

    it('sanitizes and validates a well-formed exam submission', () => {
      const result = validateExamSubmission(validPayload);
      expect(result.ok).toBe(true);
      expect(result.data.name).toBe('Capt. Budi Santoso');
      expect(result.data.unit).toBe('APP');
      expect(result.data.elapsedSeconds).toBe(312.5);
      expect(result.data.answers[0].selectedText).toBeNull();
      expect(result.data.answers[0].timedOut).toBe(true);
    });

    it('rejects missing/short name, invalid unit, or out-of-range score/total', () => {
      expect(validateExamSubmission(null).ok).toBe(false);
      expect(validateExamSubmission({ ...validPayload, name: 'A' }).ok).toBe(false);
      expect(validateExamSubmission({ ...validPayload, unit: 'FIS' }).ok).toBe(false);
      expect(validateExamSubmission({ ...validPayload, totalQuestions: 0 }).ok).toBe(false);
      expect(validateExamSubmission({ ...validPayload, score: 51 }).ok).toBe(false);
      expect(validateExamSubmission({ ...validPayload, score: -1 }).ok).toBe(false);
      expect(validateExamSubmission({ ...validPayload, score: 10.5 }).ok).toBe(false);
    });

    it('clamps oversized timing and text fields safely', () => {
      const result = validateExamSubmission({
        ...validPayload,
        name: 'X'.repeat(120),
        avgTimeMs: 999999,
        timedOutCount: 999,
      });
      expect(result.ok).toBe(true);
      expect(result.data.name.length).toBe(80);
      expect(result.data.avgTimeMs).toBe(15000);
      expect(result.data.timedOutCount).toBe(50);
    });
  });

  describe('buildStoredRecord & summarizeRecord', () => {
    it('builds valid pathname and strips answers array in summary', () => {
      const validated = validateExamSubmission({
        name: 'Rina Wijaya',
        unit: 'TWR',
        totalQuestions: 50,
        score: 38,
        timedOutCount: 1,
        elapsedSeconds: 290,
        avgTimeMs: 5800,
        avgAnsweredTimeMs: 5600,
        moduleBreakdown: [],
        weakestModules: [],
        answers: [{ questionId: 'Q1', module: 'Part 1', isCorrect: true, timedOut: false, timeSpentMs: 4000 }],
      }).data;

      const { pathname, record } = buildStoredRecord(validated);
      expect(isValidBlobPathname(pathname)).toBe(true);
      expect(record.scorePct).toBe(76);
      expect(record.passed).toBe(true);

      const summary = summarizeRecord(record, pathname);
      expect(summary.pathname).toBe(pathname);
      expect(summary.answerCount).toBe(1);
      expect('answers' in summary).toBe(false);
    });
  });

  describe('computeAggregateStats', () => {
    it('handles empty list safely', () => {
      const empty = computeAggregateStats([]);
      expect(empty.totalSubmissions).toBe(0);
      expect(empty.avgScorePct).toBe(0);
      expect(empty.byUnit.TWR.count).toBe(0);
      expect(empty.moduleErrors.length).toBe(7);
    });

    it('aggregates scores, unit comparisons, and module error rankings', () => {
      const agg = computeAggregateStats([
        {
          unit: 'TWR',
          scorePct: 80,
          passed: true,
          avgTimeMs: 5000,
          moduleBreakdown: [
            { id: 'Part 1', total: 5, correct: 4, wrong: 1 },
            { id: 'Vol. III', total: 10, correct: 5, wrong: 5 },
          ],
        },
        {
          unit: 'ACC',
          scorePct: 60,
          passed: false,
          avgTimeMs: 9000,
          moduleBreakdown: [
            { id: 'Vol. III', total: 10, correct: 7, wrong: 3 },
            { id: 'Vol. II', total: 10, correct: 6, wrong: 4 },
          ],
        },
      ]);

      expect(agg.totalSubmissions).toBe(2);
      expect(agg.avgScorePct).toBe(70);
      expect(agg.passRatePct).toBe(50);
      expect(agg.avgResponseTimeMs).toBe(7000);
      expect(agg.byUnit.TWR.avgScorePct).toBe(80);
      expect(agg.byUnit.ACC.avgScorePct).toBe(60);
      expect(agg.byUnit.APP.count).toBe(0);
      expect(agg.moduleErrors[0].id).toBe('Vol. III');
      expect(agg.moduleErrors[0].wrong).toBe(8);
    });
  });
});
