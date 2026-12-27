import { describe, expect, it } from 'vitest';
import {
  attachAttemptNumbers,
  buildStoredRecord,
  computeAggregateStats,
  isValidBlobPathname,
  summarizeRecord,
  validateBatchPathnames,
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

  describe('validateBatchPathnames', () => {
    it('deduplicates valid pathnames and rejects empty or invalid lists', () => {
      const p1 = 'exam-results/2026-12-26T05-00-00-000Z_1111.json';
      const p2 = 'exam-results/2026-12-26T05-00-01-000Z_2222.json';
      const ok = validateBatchPathnames({ pathnames: [p1, p2, p1] });
      expect(ok.ok).toBe(true);
      expect(ok.pathnames).toEqual([p1, p2]);

      expect(validateBatchPathnames(null).ok).toBe(false);
      expect(validateBatchPathnames({ pathnames: [] }).ok).toBe(false);
      expect(validateBatchPathnames({ pathnames: ['bad/path.json'] }).ok).toBe(false);
      expect(validateBatchPathnames({ pathnames: [p1, 'exam-results/../hack.json'] }).ok).toBe(
        false
      );
    });
  });

  describe('validateExamSubmission', () => {
    const validPayload = {
      name: '  Capt. Budi Santoso  ',
      branch: '  JATSC  ',
      unit: 'app',
      totalQuestions: 50,
      score: 40,
      timedOutCount: 2,
      tabSwitchCount: 3,
      elapsedSeconds: 312.46,
      avgTimeMs: 6250,
      avgAnsweredTimeMs: 5880,
      clientSubmissionId: '11111111-2222-4333-8444-555555555555',
      clientCompletedAt: new Date().toISOString(),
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
        },
      ],
    };

    it('sanitizes and validates a well-formed exam submission including branch, tabSwitchCount, and client IDs', () => {
      const result = validateExamSubmission(validPayload);
      expect(result.ok).toBe(true);
      expect(result.data.name).toBe('Capt. Budi Santoso');
      expect(result.data.branch).toBe('JATSC');
      expect(result.data.unit).toBe('APP');
      expect(result.data.tabSwitchCount).toBe(3);
      expect(result.data.clientSubmissionId).toBe('11111111-2222-4333-8444-555555555555');
      expect(result.data.clientCompletedAt).toBeTruthy();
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

    it('clamps oversized fields and drops invalid clientSubmissionId or stale clientCompletedAt', () => {
      const result = validateExamSubmission({
        ...validPayload,
        name: 'X'.repeat(120),
        branch: 'B'.repeat(90),
        tabSwitchCount: 5000,
        avgTimeMs: 999999,
        timedOutCount: 999,
        clientSubmissionId: 'not-a-uuid',
        clientCompletedAt: '2020-01-01T00:00:00.000Z',
      });
      expect(result.ok).toBe(true);
      expect(result.data.name.length).toBe(80);
      expect(result.data.branch.length).toBe(60);
      expect(result.data.tabSwitchCount).toBe(999);
      expect(result.data.avgTimeMs).toBe(15000);
      expect(result.data.timedOutCount).toBe(50);
      expect(result.data.clientSubmissionId).toBeNull();
      expect(result.data.clientCompletedAt).toBeNull();
    });
  });

  describe('buildStoredRecord & summarizeRecord', () => {
    it('uses clientSubmissionId + clientCompletedAt deterministically for idempotent retries and builds questionOutcomes', () => {
      const ts = new Date().toISOString();
      const validated = validateExamSubmission({
        name: 'Rina Wijaya',
        branch: 'MATSC',
        unit: 'TWR',
        totalQuestions: 50,
        score: 38,
        timedOutCount: 1,
        tabSwitchCount: 2,
        elapsedSeconds: 290,
        avgTimeMs: 5800,
        avgAnsweredTimeMs: 5600,
        clientSubmissionId: 'aaaaaaaa-bbbb-4ccc-8ddd-eeeeeeeeeeee',
        clientCompletedAt: ts,
        moduleBreakdown: [],
        weakestModules: [],
        answers: [
          { questionId: 'Q1', module: 'Part 1', isCorrect: true, timedOut: false, timeSpentMs: 4000 },
          { questionId: 'Q2', module: 'Vol. II', isCorrect: false, timedOut: true, timeSpentMs: 15000 },
        ],
      }).data;

      const first = buildStoredRecord(validated);
      const retry = buildStoredRecord(validated);
      expect(first.pathname).toBe(retry.pathname);
      expect(isValidBlobPathname(first.pathname)).toBe(true);
      expect(first.record.scorePct).toBe(76);
      expect(first.record.passed).toBe(true);
      expect(first.record.branch).toBe('MATSC');
      expect(first.record.tabSwitchCount).toBe(2);

      const summary = summarizeRecord(first.record, first.pathname);
      expect(summary.pathname).toBe(first.pathname);
      expect(summary.branch).toBe('MATSC');
      expect(summary.tabSwitchCount).toBe(2);
      expect(summary.questionOutcomes).toEqual({ Q1: 1, Q2: 0 });
      expect(summary.answerCount).toBe(2);
      expect('answers' in summary).toBe(false);
    });
  });

  describe('attachAttemptNumbers', () => {
    it('numbers attempts chronologically per normalized name+unit and returns newest-first', () => {
      const records = [
        {
          id: 'r2',
          pathname: 'exam-results/r2.json',
          name: '  budi   santoso ',
          unit: 'APP',
          submittedAt: '2026-12-26T02:00:00.000Z',
        },
        {
          id: 'r1',
          pathname: 'exam-results/r1.json',
          name: 'Budi Santoso',
          unit: 'APP',
          submittedAt: '2026-12-26T01:00:00.000Z',
        },
        {
          id: 'r3',
          pathname: 'exam-results/r3.json',
          name: 'Budi Santoso',
          unit: 'TWR',
          submittedAt: '2026-12-26T03:00:00.000Z',
        },
      ];

      const numbered = attachAttemptNumbers(records);
      expect(numbered.map((r) => r.id)).toEqual(['r3', 'r2', 'r1']);
      expect(numbered[0]).toMatchObject({ id: 'r3', attemptNumber: 1, isFirstAttempt: true });
      expect(numbered[1]).toMatchObject({ id: 'r2', attemptNumber: 2, isFirstAttempt: false });
      expect(numbered[2]).toMatchObject({ id: 'r1', attemptNumber: 1, isFirstAttempt: true });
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
