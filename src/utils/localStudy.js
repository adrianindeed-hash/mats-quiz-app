// Pure local-only study & progress helpers (never transmitted to any backend)

export const BRIEF_BOOKMARKS_KEY = 'ats-sword:brief-bookmarks:v1';
export const QUESTION_BOOKMARKS_KEY = 'ats-sword:question-bookmarks:v1';
export const LOCAL_EXAM_HISTORY_KEY = 'ats-sword:local-exam-history:v1';
export const LOCAL_EXAM_HISTORY_LIMIT = 20;
export const SPRINT_BEST_KEY = 'ats-sword:sprint-best:v1';

export function toggleIdInList(list, id) {
  if (typeof id !== 'string' || !id.trim()) {
    return Array.isArray(list) ? [...list] : [];
  }
  const cleanId = id.trim();
  const base = Array.isArray(list) ? list.filter((item) => typeof item === 'string' && item.trim()) : [];
  const deduped = [];
  const seen = new Set();
  for (const item of base) {
    if (!seen.has(item)) {
      seen.add(item);
      deduped.push(item);
    }
  }
  if (seen.has(cleanId)) {
    return deduped.filter((item) => item !== cleanId);
  }
  return [cleanId, ...deduped];
}

export function loadIdList(storageKey, validRe) {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return [];
    const raw = window.localStorage.getItem(storageKey);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    const seen = new Set();
    const valid = [];
    for (const item of parsed) {
      if (typeof item !== 'string') continue;
      if (validRe && !validRe.test(item)) continue;
      if (!seen.has(item)) {
        seen.add(item);
        valid.push(item);
      }
    }
    return valid;
  } catch {
    return [];
  }
}

export function saveIdList(storageKey, list) {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return;
    window.localStorage.setItem(storageKey, JSON.stringify(Array.isArray(list) ? list : []));
  } catch {
    // ignore storage quota errors
  }
}

export function loadLocalExamHistory() {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return [];
    const raw = window.localStorage.getItem(LOCAL_EXAM_HISTORY_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.slice(0, LOCAL_EXAM_HISTORY_LIMIT) : [];
  } catch {
    return [];
  }
}

export function saveLocalExamHistory(list) {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return;
    const trimmed = Array.isArray(list) ? list.slice(0, LOCAL_EXAM_HISTORY_LIMIT) : [];
    window.localStorage.setItem(LOCAL_EXAM_HISTORY_KEY, JSON.stringify(trimmed));
  } catch {
    // ignore storage quota errors
  }
}

export function clearLocalExamHistory() {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return;
    window.localStorage.removeItem(LOCAL_EXAM_HISTORY_KEY);
  } catch {
    // ignore storage errors
  }
}

function normalizeScorePct(record) {
  if (typeof record?.scorePct === 'number' && Number.isFinite(record.scorePct)) {
    return Math.round(record.scorePct);
  }
  const total = Number(record?.totalQuestions) || 0;
  const score = Number(record?.score) || 0;
  return total > 0 ? Math.round((score / total) * 100) : 0;
}

function formatShortDate(iso) {
  if (!iso || typeof iso !== 'string') return '—';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '—';
  try {
    return d.toLocaleDateString('id-ID', { day: '2-digit', month: 'short' });
  } catch {
    return iso.slice(5, 10);
  }
}

export function summarizeLocalExamHistory(records, passingScorePct = 75) {
  const list = Array.isArray(records) ? records : [];
  if (list.length === 0) {
    return {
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
    };
  }

  let passCount = 0;
  let scorePctSum = 0;
  let bestScorePct = 0;
  let avgTimeSum = 0;
  const modStats = new Map();

  for (const rec of list) {
    const pct = normalizeScorePct(rec);
    const passed = typeof rec?.passed === 'boolean' ? rec.passed : pct >= passingScorePct;
    if (passed) passCount += 1;
    scorePctSum += pct;
    if (pct > bestScorePct) bestScorePct = pct;
    avgTimeSum += Math.max(0, Number(rec?.avgTimeMs) || 0);

    for (const m of rec?.moduleBreakdown || []) {
      if (!m || !m.id) continue;
      const prev = modStats.get(m.id) || {
        id: m.id,
        shortLabel: m.shortLabel || m.id,
        wrong: 0,
        total: 0,
      };
      prev.wrong += Math.max(0, Number(m.wrong) || 0);
      prev.total += Math.max(0, Number(m.total) || 0);
      modStats.set(m.id, prev);
    }
  }

  const latestScorePct = normalizeScorePct(list[0]);
  const previousScorePct = list.length >= 2 ? normalizeScorePct(list[1]) : null;
  const trendDeltaPct = previousScorePct !== null ? latestScorePct - previousScorePct : null;

  // List is stored newest-first; take up to 10 most recent and order oldest -> newest for chart
  const recentChrono = list.slice(0, 10).reverse();
  const baseAttemptNumber = Math.max(0, list.length - recentChrono.length);
  const recentTrend = recentChrono.map((rec, idx) => {
    const pct = normalizeScorePct(rec);
    const passed = typeof rec?.passed === 'boolean' ? rec.passed : pct >= passingScorePct;
    const ts = rec?.savedLocallyAt || rec?.clientCompletedAt || rec?.submittedAt || '';
    return {
      id: rec?.clientSubmissionId || `${ts}-${idx}`,
      label: `#${baseAttemptNumber + idx + 1}`,
      scorePct: pct,
      passed,
      unit: rec?.unit || '—',
      dateLabel: formatShortDate(ts),
    };
  });

  const topWeakModules = Array.from(modStats.values())
    .filter((m) => m.wrong > 0 && m.total > 0)
    .sort((a, b) => b.wrong - a.wrong || a.id.localeCompare(b.id))
    .slice(0, 3)
    .map((m) => ({
      ...m,
      accuracyPct: Math.round(((m.total - m.wrong) / m.total) * 100),
    }));

  return {
    totalAttempts: list.length,
    passCount,
    passRatePct: Math.round((passCount / list.length) * 100),
    latestScorePct,
    previousScorePct,
    trendDeltaPct,
    bestScorePct,
    avgScorePct: Math.round(scorePctSum / list.length),
    avgTimeMs: Math.round(avgTimeSum / list.length),
    recentTrend,
    topWeakModules,
  };
}

export function loadSprintBest() {
  const defaults = { bestScorePct: 0, bestStreak: 0, attempts: 0 };
  try {
    if (typeof window === 'undefined' || !window.localStorage) return defaults;
    const raw = window.localStorage.getItem(SPRINT_BEST_KEY);
    if (!raw) return defaults;
    const parsed = JSON.parse(raw);
    return {
      bestScorePct: Math.max(0, Math.min(100, Math.round(Number(parsed?.bestScorePct) || 0))),
      bestStreak: Math.max(0, Math.round(Number(parsed?.bestStreak) || 0)),
      attempts: Math.max(0, Math.round(Number(parsed?.attempts) || 0)),
    };
  } catch {
    return defaults;
  }
}

export function saveSprintBest(record) {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return;
    window.localStorage.setItem(
      SPRINT_BEST_KEY,
      JSON.stringify({
        bestScorePct: Math.max(0, Math.min(100, Math.round(Number(record?.bestScorePct) || 0))),
        bestStreak: Math.max(0, Math.round(Number(record?.bestStreak) || 0)),
        attempts: Math.max(0, Math.round(Number(record?.attempts) || 0)),
      })
    );
  } catch {
    // ignore storage quota errors
  }
}

export function updateSprintBest(prev, { scorePct = 0, bestStreak = 0 } = {}) {
  const prevAttempts = Math.max(0, Math.round(Number(prev?.attempts) || 0));
  const prevScore = Math.max(0, Math.min(100, Math.round(Number(prev?.bestScorePct) || 0)));
  const prevStreak = Math.max(0, Math.round(Number(prev?.bestStreak) || 0));
  const safeScore = Math.max(0, Math.min(100, Math.round(Number(scorePct) || 0)));
  const safeStreak = Math.max(0, Math.round(Number(bestStreak) || 0));

  const isNewBestScore = prevAttempts === 0 ? safeScore > 0 : safeScore > prevScore;
  const isNewBestStreak = prevAttempts === 0 ? safeStreak > 0 : safeStreak > prevStreak;

  return {
    next: {
      bestScorePct: Math.max(prevScore, safeScore),
      bestStreak: Math.max(prevStreak, safeStreak),
      attempts: prevAttempts + 1,
    },
    isNewBestScore,
    isNewBestStreak,
  };
}

