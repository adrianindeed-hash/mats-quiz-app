import { describe, expect, it } from 'vitest';
import {
  attachAttemptNumbers,
  buildStoredRecord,
  computeAggregateStats,
  isAllowedSubmissionOrigin,
  isValidBlobPathname,
  summarizeRecord,
  validateBatchPathnames,
  validateExamSubmission,
  verifyAdminAuth,
} from '../lib/examServer.js';
import {
  LIST_CACHE_TAG,
  getCachedList,
  getCachedSummary,
  invalidateAfterDelete,
  invalidateAfterWrite,
  listCacheKey,
  setCachedList,
  setCachedSummary,
  summaryCacheKey,
} from '../lib/examCache.js';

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

  describe('isAllowedSubmissionOrigin', () => {
    it('allows same-origin requests, sec-fetch-site same-origin/none, and headerless callers', () => {
      expect(
        isAllowedSubmissionOrigin({
          headers: new Headers({
            origin: 'https://mats-quiz-app.vercel.app',
            host: 'mats-quiz-app.vercel.app',
            'sec-fetch-site': 'same-origin',
          }),
        }).ok
      ).toBe(true);

      expect(
        isAllowedSubmissionOrigin({
          headers: {
            Origin: 'https://mats-quiz-app.vercel.app',
            'X-Forwarded-Host': 'mats-quiz-app.vercel.app, proxy.internal',
            'Sec-Fetch-Site': 'none',
          },
        }).ok
      ).toBe(true);

      expect(isAllowedSubmissionOrigin({ headers: new Headers() }).ok).toBe(true);
    });

    it('rejects cross-site, mismatched origin host, and malformed origin headers', () => {
      expect(
        isAllowedSubmissionOrigin({
          headers: new Headers({ 'sec-fetch-site': 'cross-site' }),
        }).ok
      ).toBe(false);

      expect(
        isAllowedSubmissionOrigin({
          headers: new Headers({
            origin: 'https://evil.example',
            host: 'mats-quiz-app.vercel.app',
          }),
        }).ok
      ).toBe(false);

      expect(
        isAllowedSubmissionOrigin({
          headers: new Headers({
            origin: 'not-a-valid-url',
            host: 'mats-quiz-app.vercel.app',
          }),
        }).ok
      ).toBe(false);
    });
  });

  describe('examCache (lib/examCache.js)', () => {
    function createMockCache() {
      const store = new Map();
      const tagMap = new Map();
      return {
        store,
        expiredTags: [],
        async get(key) {
          return store.has(key) ? store.get(key) : null;
        },
        async set(key, value, opts) {
          store.set(key, value);
          for (const tag of opts?.tags || []) {
            if (!tagMap.has(tag)) tagMap.set(tag, new Set());
            tagMap.get(tag).add(key);
          }
        },
        async delete(key) {
          store.delete(key);
        },
        async expireTag(tag) {
          this.expiredTags.push(tag);
          const keys = tagMap.get(tag);
          if (keys) {
            for (const k of keys) store.delete(k);
            tagMap.delete(tag);
          }
        },
      };
    }

    it('round-trips cached lists and summaries and invalidates on write/delete', async () => {
      const mock = createMockCache();
      const pathname = 'exam-results/2026-12-28T00-00-00-000Z_abc.json';
      const summary = { id: 'abc', pathname, score: 45 };
      const listPayload = { records: [summary], summary: {}, totalListed: 1, hasMore: false };

      expect(await getCachedList(200, mock)).toBeNull();
      expect(await setCachedList(200, listPayload, mock)).toBe(true);
      expect(await getCachedList(200, mock)).toEqual(listPayload);

      expect(await getCachedSummary(pathname, mock)).toBeNull();
      expect(await setCachedSummary(pathname, summary, mock)).toBe(true);
      expect(await getCachedSummary(pathname, mock)).toEqual(summary);

      const p2 = 'exam-results/2026-12-28T00-01-00-000Z_def.json';
      const s2 = { id: 'def', pathname: p2, score: 39 };
      await invalidateAfterWrite({ pathname: p2, summary: s2 }, mock);
      expect(mock.expiredTags).toContain(LIST_CACHE_TAG);
      expect(mock.store.has(listCacheKey(200))).toBe(false);
      expect(await getCachedSummary(p2, mock)).toEqual(s2);

      await invalidateAfterDelete([pathname, p2], mock);
      expect(mock.store.has(summaryCacheKey(pathname))).toBe(false);
      expect(mock.store.has(summaryCacheKey(p2))).toBe(false);
      expect(mock.expiredTags.length).toBe(2);
    });

    it('degrades gracefully when cache throws errors', async () => {
      const broken = {
        async get() {
          throw new Error('cache down');
        },
        async set() {
          throw new Error('cache down');
        },
        async delete() {
          throw new Error('cache down');
        },
        async expireTag() {
          throw new Error('cache down');
        },
      };

      expect(await getCachedList(200, broken)).toBeNull();
      expect(await setCachedList(200, { records: [] }, broken)).toBe(false);
      expect(await getCachedSummary('exam-results/a.json', broken)).toBeNull();
      expect(await setCachedSummary('exam-results/a.json', { id: 'a' }, broken)).toBe(false);
      await expect(
        invalidateAfterWrite({ pathname: 'exam-results/a.json', summary: { id: 'a' } }, broken)
      ).resolves.toBeUndefined();
      await expect(invalidateAfterDelete(['exam-results/a.json'], broken)).resolves.toBeUndefined();
    });
  });
});
