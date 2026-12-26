import crypto from 'node:crypto';

export const VALID_UNITS = new Set(['TWR', 'APP', 'ACC']);
export const MAX_PAYLOAD_BYTES = 65536;
export const BLOB_PREFIX = 'exam-results/';

const KNOWN_MODULES = ['Part 1', 'Part 2', 'Vol. I', 'Vol. II', 'Vol. III', 'Vol. IV', 'Vol. V'];
const SAFE_PATHNAME_RE = /^exam-results\/[A-Za-z0-9._-]+\.json$/;

function clampNumber(value, min, max, fallback = 0) {
  const num = Number(value);
  if (!Number.isFinite(num)) return fallback;
  return Math.min(max, Math.max(min, num));
}

function clampInt(value, min, max, fallback = 0) {
  return Math.round(clampNumber(value, min, max, fallback));
}

function safeText(value, maxLen) {
  if (typeof value !== 'string') return '';
  return value.trim().slice(0, maxLen);
}

export function verifyAdminAuth(authHeader, expectedKey) {
  if (typeof authHeader !== 'string' || typeof expectedKey !== 'string') return false;
  const trimmedKey = expectedKey.trim();
  if (!trimmedKey) return false;

  const match = /^Bearer\s+(.+)$/i.exec(authHeader.trim());
  if (!match) return false;
  const supplied = match[1].trim();
  if (!supplied) return false;

  const suppliedHash = crypto.createHash('sha256').update(supplied, 'utf8').digest();
  const expectedHash = crypto.createHash('sha256').update(trimmedKey, 'utf8').digest();
  return crypto.timingSafeEqual(suppliedHash, expectedHash);
}

export function isValidBlobPathname(pathname) {
  if (typeof pathname !== 'string') return false;
  if (pathname.includes('..')) return false;
  return SAFE_PATHNAME_RE.test(pathname);
}

export function validateExamSubmission(raw) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    return { ok: false, error: 'Request body must be a JSON object.' };
  }

  const name = safeText(raw.name, 80);
  if (name.length < 2) {
    return { ok: false, error: 'Participant name must be between 2 and 80 characters.' };
  }

  const unit = safeText(raw.unit, 10).toUpperCase();
  if (!VALID_UNITS.has(unit)) {
    return { ok: false, error: 'Unit must be one of TWR, APP, or ACC.' };
  }

  const totalQuestions = clampInt(raw.totalQuestions, 0, 200, 0);
  if (totalQuestions < 1 || totalQuestions > 200) {
    return { ok: false, error: 'totalQuestions must be an integer between 1 and 200.' };
  }

  const rawScore = Number(raw.score);
  if (!Number.isFinite(rawScore) || !Number.isInteger(rawScore) || rawScore < 0 || rawScore > totalQuestions) {
    return { ok: false, error: 'score must be an integer between 0 and totalQuestions.' };
  }
  const score = rawScore;

  const timedOutCount = clampInt(raw.timedOutCount, 0, totalQuestions, 0);
  const elapsedSeconds = Number(clampNumber(raw.elapsedSeconds, 0, 3600, 0).toFixed(1));
  const avgTimeMs = clampInt(raw.avgTimeMs, 0, 15000, 0);
  const avgAnsweredTimeMs = clampInt(raw.avgAnsweredTimeMs, 0, 15000, 0);

  const moduleBreakdown = [];
  if (Array.isArray(raw.moduleBreakdown)) {
    for (const item of raw.moduleBreakdown.slice(0, 7)) {
      if (!item || typeof item !== 'object') continue;
      const id = safeText(item.id, 20);
      if (!id) continue;
      const total = clampInt(item.total, 0, 200, 0);
      const correct = clampInt(item.correct, 0, total, 0);
      const wrong = clampInt(item.wrong, 0, total, Math.max(0, total - correct));
      moduleBreakdown.push({
        id,
        shortLabel: safeText(item.shortLabel, 20) || id,
        total,
        correct,
        wrong,
        accuracyPct: total > 0 ? Math.round((correct / total) * 100) : 0,
        errorRatePct: total > 0 ? Math.round((wrong / total) * 100) : 0,
        avgTimeMs: clampInt(item.avgTimeMs, 0, 15000, 0),
      });
    }
  }

  const weakestModules = [];
  if (Array.isArray(raw.weakestModules)) {
    for (const item of raw.weakestModules.slice(0, 7)) {
      if (!item || typeof item !== 'object') continue;
      const id = safeText(item.id, 20);
      if (!id) continue;
      weakestModules.push({
        id,
        shortLabel: safeText(item.shortLabel, 20) || id,
        wrong: clampInt(item.wrong, 0, 200, 0),
        total: clampInt(item.total, 0, 200, 0),
        errorRatePct: clampInt(item.errorRatePct, 0, 100, 0),
      });
    }
  }

  const answers = [];
  if (Array.isArray(raw.answers)) {
    for (const a of raw.answers.slice(0, 50)) {
      if (!a || typeof a !== 'object') continue;
      answers.push({
        questionId: safeText(a.questionId, 40),
        module: safeText(a.module, 20),
        category: safeText(a.category, 80),
        reference: safeText(a.reference, 80),
        difficulty: safeText(a.difficulty, 16),
        question: safeText(a.question, 400),
        selectedText: a.selectedText === null || a.selectedText === undefined ? null : safeText(String(a.selectedText), 240),
        correctText: safeText(a.correctText, 240),
        isCorrect: Boolean(a.isCorrect),
        timedOut: Boolean(a.timedOut),
        timeSpentMs: clampInt(a.timeSpentMs, 0, 15000, 0),
        explanation: safeText(a.explanation, 500),
      });
    }
  }

  return {
    ok: true,
    data: {
      name,
      unit,
      totalQuestions,
      score,
      timedOutCount,
      elapsedSeconds,
      avgTimeMs,
      avgAnsweredTimeMs,
      moduleBreakdown,
      weakestModules,
      answers,
    },
  };
}

export function buildStoredRecord(validated) {
  const id = crypto.randomUUID();
  const submittedAt = new Date().toISOString();
  const scorePct =
    validated.totalQuestions > 0
      ? Math.round((validated.score / validated.totalQuestions) * 100)
      : 0;
  const passed = scorePct >= 75;
  const stamp = submittedAt.replace(/[:.]/g, '-');
  const pathname = `${BLOB_PREFIX}${stamp}_${id}.json`;

  return {
    pathname,
    record: {
      id,
      submittedAt,
      edition: 'August 2026 Amendment',
      name: validated.name,
      unit: validated.unit,
      score: validated.score,
      totalQuestions: validated.totalQuestions,
      scorePct,
      passed,
      timedOutCount: validated.timedOutCount,
      elapsedSeconds: validated.elapsedSeconds,
      avgTimeMs: validated.avgTimeMs,
      avgAnsweredTimeMs: validated.avgAnsweredTimeMs,
      moduleBreakdown: validated.moduleBreakdown,
      weakestModules: validated.weakestModules,
      answers: validated.answers,
    },
  };
}

export function summarizeRecord(record, pathname) {
  return {
    id: record.id,
    pathname,
    submittedAt: record.submittedAt,
    edition: record.edition || 'August 2026 Amendment',
    name: record.name,
    unit: record.unit,
    score: record.score,
    totalQuestions: record.totalQuestions,
    scorePct: record.scorePct,
    passed: Boolean(record.passed),
    timedOutCount: record.timedOutCount || 0,
    elapsedSeconds: record.elapsedSeconds || 0,
    avgTimeMs: record.avgTimeMs || 0,
    avgAnsweredTimeMs: record.avgAnsweredTimeMs || 0,
    moduleBreakdown: Array.isArray(record.moduleBreakdown) ? record.moduleBreakdown : [],
    weakestModules: Array.isArray(record.weakestModules) ? record.weakestModules : [],
    answerCount: Array.isArray(record.answers) ? record.answers.length : record.answerCount || 0,
  };
}

export function computeAggregateStats(records) {
  const list = Array.isArray(records) ? records : [];
  const totalSubmissions = list.length;

  let scorePctSum = 0;
  let passedCount = 0;
  let responseTimeSum = 0;

  const byUnitAcc = {
    TWR: { count: 0, scorePctSum: 0, passedCount: 0, responseTimeSum: 0 },
    APP: { count: 0, scorePctSum: 0, passedCount: 0, responseTimeSum: 0 },
    ACC: { count: 0, scorePctSum: 0, passedCount: 0, responseTimeSum: 0 },
  };

  const moduleErrorMap = new Map(
    KNOWN_MODULES.map((id) => [id, { id, shortLabel: id, total: 0, wrong: 0, correct: 0 }])
  );

  for (const r of list) {
    const pct = Number(r.scorePct) || 0;
    const avgMs = Number(r.avgTimeMs) || 0;
    const isPass = Boolean(r.passed);

    scorePctSum += pct;
    if (isPass) passedCount += 1;
    responseTimeSum += avgMs;

    if (byUnitAcc[r.unit]) {
      byUnitAcc[r.unit].count += 1;
      byUnitAcc[r.unit].scorePctSum += pct;
      if (isPass) byUnitAcc[r.unit].passedCount += 1;
      byUnitAcc[r.unit].responseTimeSum += avgMs;
    }

    for (const m of r.moduleBreakdown || []) {
      const entry = moduleErrorMap.get(m.id) || {
        id: m.id,
        shortLabel: m.shortLabel || m.id,
        total: 0,
        wrong: 0,
        correct: 0,
      };
      entry.total += Number(m.total) || 0;
      entry.wrong += Number(m.wrong) || 0;
      entry.correct += Number(m.correct) || 0;
      moduleErrorMap.set(m.id, entry);
    }
  }

  const byUnit = {};
  for (const unit of ['TWR', 'APP', 'ACC']) {
    const acc = byUnitAcc[unit];
    byUnit[unit] = {
      count: acc.count,
      avgScorePct: acc.count > 0 ? Math.round(acc.scorePctSum / acc.count) : 0,
      passRatePct: acc.count > 0 ? Math.round((acc.passedCount / acc.count) * 100) : 0,
      avgResponseTimeMs: acc.count > 0 ? Math.round(acc.responseTimeSum / acc.count) : 0,
    };
  }

  const moduleErrors = Array.from(moduleErrorMap.values())
    .map((m) => ({
      ...m,
      errorRatePct: m.total > 0 ? Math.round((m.wrong / m.total) * 100) : 0,
      accuracyPct: m.total > 0 ? Math.round((m.correct / m.total) * 100) : 0,
    }))
    .sort((a, b) => b.wrong - a.wrong || b.errorRatePct - a.errorRatePct);

  return {
    totalSubmissions,
    avgScorePct: totalSubmissions > 0 ? Math.round(scorePctSum / totalSubmissions) : 0,
    passRatePct: totalSubmissions > 0 ? Math.round((passedCount / totalSubmissions) * 100) : 0,
    avgResponseTimeMs: totalSubmissions > 0 ? Math.round(responseTimeSum / totalSubmissions) : 0,
    byUnit,
    moduleErrors,
  };
}
