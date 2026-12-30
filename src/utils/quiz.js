// Pure quiz utilities and psychometric/allocation helpers

export function buildUniqueQuestionBank(items) {
  const seenIds = new Set();
  const seenTexts = new Set();
  const unique = [];

  for (const item of items) {
    const normText = item.question.trim().toLowerCase().replace(/\s+/g, ' ');
    if (!seenIds.has(item.id) && !seenTexts.has(normText)) {
      seenIds.add(item.id);
      seenTexts.add(normText);
      unique.push(item);
    }
  }
  return unique;
}

export function shuffleArray(arr) {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function formatTime(secs) {
  const safeSecs = Math.max(0, Math.floor(secs || 0));
  const m = Math.floor(safeSecs / 60)
    .toString()
    .padStart(2, '0');
  const s = (safeSecs % 60).toString().padStart(2, '0');
  return `${m}:${s}`;
}

export function distributeEqually(moduleIds, enabledModules, currentWeights) {
  const active = moduleIds.filter((id) => enabledModules[id]);
  if (active.length === 0) return { ...currentWeights };
  const base = Math.floor(100 / active.length);
  const rem = 100 - base * active.length;
  const updated = { ...currentWeights };
  active.forEach((id, idx) => {
    updated[id] = base + (idx < rem ? 1 : 0);
  });
  return updated;
}

export function normalizeWeightsTo100(moduleIds, enabledModules, currentWeights) {
  const active = moduleIds.filter((id) => enabledModules[id]);
  if (active.length === 0) return { ...currentWeights };
  const sum = active.reduce((acc, id) => acc + (currentWeights[id] || 0), 0);
  if (sum === 0) {
    return distributeEqually(moduleIds, enabledModules, currentWeights);
  }
  const updated = { ...currentWeights };
  let allocated = 0;
  active.forEach((id, idx) => {
    if (idx === active.length - 1) {
      updated[id] = Math.max(0, 100 - allocated);
    } else {
      const pct = Math.round(((currentWeights[id] || 0) / sum) * 100);
      updated[id] = pct;
      allocated += pct;
    }
  });
  return updated;
}

export function filterQuestionPool(
  questionBank,
  moduleId,
  selectedDifficulty,
  onlyAmendment2026
) {
  return questionBank.filter(
    (q) =>
      q.module === moduleId &&
      (selectedDifficulty === 'ALL' || q.difficulty === selectedDifficulty) &&
      (!onlyAmendment2026 || q.isAmendment2026 === true)
  );
}

export function computeAllocation({
  moduleIds,
  enabledModules,
  moduleWeights,
  selectedDifficulty = 'ALL',
  onlyAmendment2026 = false,
  sessionSize,
  questionBank,
  poolCounts,
}) {
  const activeModules = moduleIds.filter((id) => enabledModules[id]);
  const rawTotalWeight = activeModules.reduce((acc, id) => acc + (moduleWeights[id] || 0), 0);

  const breakdown = {};
  let totalPlanned = 0;

  if (activeModules.length > 0 && rawTotalWeight > 0) {
    const rawQuotas = activeModules.map((id) => {
      const poolCount = Array.isArray(questionBank)
        ? filterQuestionPool(questionBank, id, selectedDifficulty, onlyAmendment2026).length
        : poolCounts?.[id]?.[selectedDifficulty]?.[onlyAmendment2026 ? 'amdt' : 'all'] ?? 0;
      const normalizedRatio = (moduleWeights[id] || 0) / rawTotalWeight;
      const exact = normalizedRatio * sessionSize;
      const floored = Math.min(poolCount, Math.floor(exact));
      return {
        id,
        poolCount,
        normalizedPct: Math.round(normalizedRatio * 100),
        floored,
        remainder: exact - Math.floor(exact),
      };
    });

    const assigned = rawQuotas.reduce((s, r) => s + r.floored, 0);
    let remaining = Math.max(0, sessionSize - assigned);

    // Largest-remainder allocation where pool capacity allows
    const sortedByRem = [...rawQuotas].sort((a, b) => b.remainder - a.remainder);
    for (const item of sortedByRem) {
      if (remaining <= 0) break;
      if (item.floored < item.poolCount) {
        item.floored += 1;
        remaining -= 1;
      }
    }

    // Capacity top-up from other active modules if a module pool ran dry
    if (remaining > 0) {
      for (const item of rawQuotas) {
        while (remaining > 0 && item.floored < item.poolCount) {
          item.floored += 1;
          remaining -= 1;
        }
      }
    }

    for (const r of rawQuotas) {
      breakdown[r.id] = {
        normalizedPct: r.normalizedPct,
        plannedCount: r.floored,
        availablePool: r.poolCount,
      };
      totalPlanned += r.floored;
    }
  }

  return {
    activeModules,
    rawTotalWeight,
    breakdown,
    totalPlanned,
  };
}

export function getGradeInfo(scorePercentage) {
  if (scorePercentage >= 90) {
    return {
      label: 'Distinction (Rating Check Ready)',
      color: 'text-emerald-700 dark:text-emerald-400 radar:text-emerald-300',
      tierTitle: 'Senior Check Controller',
      passed: true,
      ringStart: '#10b981',
      ringEnd: '#06b6d4',
      tierBadgeClass:
        'bg-gradient-to-r from-emerald-500 via-teal-500 to-cyan-500 text-white shadow-md shadow-emerald-500/25',
    };
  }
  if (scorePercentage >= 75) {
    return {
      label: 'Competent (Meets Evaluation Standard)',
      color: 'text-sky-700 dark:text-sky-400 radar:text-cyan-300',
      tierTitle: 'Cleared for Ops • Proficient',
      passed: true,
      ringStart: '#0ea5e9',
      ringEnd: '#6366f1',
      tierBadgeClass:
        'bg-gradient-to-r from-sky-500 via-blue-500 to-indigo-500 text-white shadow-md shadow-sky-500/25',
    };
  }
  if (scorePercentage >= 60) {
    return {
      label: 'Marginal (Further Procedural Review Advised)',
      color: 'text-amber-700 dark:text-amber-400 radar:text-amber-300',
      tierTitle: 'Sector Review Advised',
      passed: false,
      ringStart: '#f59e0b',
      ringEnd: '#f97316',
      tierBadgeClass:
        'bg-gradient-to-r from-amber-500 to-orange-500 text-white shadow-md shadow-amber-500/25',
    };
  }
  return {
    label: 'Below Passing Standard (<75%)',
    color: 'text-rose-700 dark:text-rose-400 radar:text-rose-300',
    tierTitle: 'MATS Brief Refresh',
    passed: false,
    ringStart: '#f43f5e',
    ringEnd: '#ec4899',
    tierBadgeClass:
      'bg-gradient-to-r from-rose-500 to-pink-500 text-white shadow-md shadow-rose-500/25',
  };
}

export function getDifficultyBadgeClass(diff) {
  if (diff === 'Easy') {
    return 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-500/15 dark:text-emerald-300 dark:border-emerald-500/30';
  }
  if (diff === 'Medium') {
    return 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-500/15 dark:text-amber-300 dark:border-amber-500/30';
  }
  return 'bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-500/15 dark:text-rose-300 dark:border-rose-500/30';
}

export function exportQuestionBankJson(questionBank, metadata) {
  const payload = {
    metadata: {
      title: metadata.title,
      edition: metadata.edition,
      effective_date: metadata.effectiveDate,
      modules_covered: metadata.modulesCovered,
      total_unique_questions: questionBank.length,
      exported_at: new Date().toISOString(),
    },
    questions: questionBank.map((q) => ({
      id: q.id,
      module: q.module,
      volume: q.volume,
      category: q.category,
      reference: q.reference,
      difficulty: q.difficulty,
      is_amendment_2026: Boolean(q.isAmendment2026),
      question: q.question,
      options: q.options.map((o) => o.text),
      correct_answer: q.options.find((o) => o.isCorrect)?.text || '',
      explanation: q.explanation,
    })),
  };

  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `MATS_Aug2026_ICAO_QuestionBank_${questionBank.length}Q.json`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

// Distribute an exact integer total across items proportionally to given weights (largest remainder)
function allocateIntegerShares(ids, weightsById, total) {
  const safeTotal = Math.max(0, Math.round(total));
  if (ids.length === 0) return {};

  const weightSum = ids.reduce((acc, id) => acc + Math.max(0, Number(weightsById[id]) || 0), 0);
  const result = {};

  if (weightSum <= 0) {
    const base = Math.floor(safeTotal / ids.length);
    const rem = safeTotal - base * ids.length;
    ids.forEach((id, idx) => {
      result[id] = base + (idx < rem ? 1 : 0);
    });
    return result;
  }

  const raw = ids.map((id, idx) => {
    const exact = (Math.max(0, Number(weightsById[id]) || 0) / weightSum) * safeTotal;
    const floored = Math.floor(exact);
    return { id, idx, floored, remainder: exact - floored };
  });

  let remaining = safeTotal - raw.reduce((s, r) => s + r.floored, 0);
  const sorted = [...raw].sort((a, b) => b.remainder - a.remainder || a.idx - b.idx);
  for (let i = 0; i < sorted.length && remaining > 0; i++) {
    sorted[i].floored += 1;
    remaining -= 1;
  }

  for (const r of raw) {
    result[r.id] = r.floored;
  }
  return result;
}

export function rebalanceWeightsOnChange(
  moduleIds,
  enabledModules,
  currentWeights,
  changedId,
  requestedValue
) {
  const updated = {};
  const active = moduleIds.filter((id) => enabledModules[id]);

  for (const id of moduleIds) {
    updated[id] = enabledModules[id] ? Math.max(0, Math.round(Number(currentWeights[id]) || 0)) : 0;
  }

  if (active.length === 0) return updated;
  if (!enabledModules[changedId]) return ensureBalancedWeights(moduleIds, enabledModules, updated);
  if (active.length === 1) {
    updated[active[0]] = 100;
    return updated;
  }

  const parsed = Number(requestedValue);
  const target = Number.isFinite(parsed) ? Math.max(0, Math.min(100, Math.round(parsed))) : 0;
  const others = active.filter((id) => id !== changedId);
  const remaining = 100 - target;

  updated[changedId] = target;
  const distributed = allocateIntegerShares(others, updated, remaining);
  for (const id of others) {
    updated[id] = distributed[id];
  }
  return updated;
}

export function rebalanceWeightsOnToggle(moduleIds, nextEnabledModules, currentWeights, toggledId) {
  const updated = {};
  const active = moduleIds.filter((id) => nextEnabledModules[id]);

  for (const id of moduleIds) {
    updated[id] = nextEnabledModules[id]
      ? Math.max(0, Math.round(Number(currentWeights[id]) || 0))
      : 0;
  }

  if (active.length === 0) return updated;
  if (active.length === 1) {
    updated[active[0]] = 100;
    return updated;
  }

  if (nextEnabledModules[toggledId]) {
    // Turned ON: give it an initial balanced share and scale existing active modules to fit
    const others = active.filter((id) => id !== toggledId);
    const initialShare = Math.max(1, Math.min(99, Math.round(100 / active.length)));
    updated[toggledId] = initialShare;
    const distributed = allocateIntegerShares(others, updated, 100 - initialShare);
    for (const id of others) {
      updated[id] = distributed[id];
    }
    return updated;
  }

  // Turned OFF: rescale remaining active modules to exact sum 100
  const distributed = allocateIntegerShares(active, updated, 100);
  for (const id of active) {
    updated[id] = distributed[id];
  }
  return updated;
}

export function ensureBalancedWeights(moduleIds, enabledModules, weights) {
  const updated = {};
  const active = moduleIds.filter((id) => enabledModules[id]);

  for (const id of moduleIds) {
    updated[id] = enabledModules[id] ? Math.max(0, Math.round(Number(weights[id]) || 0)) : 0;
  }

  if (active.length === 0) return updated;
  const sum = active.reduce((acc, id) => acc + updated[id], 0);
  if (sum === 100) return updated;

  const distributed = allocateIntegerShares(active, updated, 100);
  for (const id of active) {
    updated[id] = distributed[id];
  }
  return updated;
}

export function formatSeconds(ms) {
  const safeMs = Math.max(0, Number(ms) || 0);
  return `${(safeMs / 1000).toFixed(1)}s`;
}

export function computeExamAnalytics(answerHistory, modules = [], passingScorePct = 75) {
  const list = Array.isArray(answerHistory) ? answerHistory : [];
  const totalQuestions = list.length;

  let correctCount = 0;
  let timedOutCount = 0;
  let totalTimeMs = 0;
  let answeredTimeMs = 0;
  let answeredCount = 0;

  const moduleMap = new Map();
  const diffOrder = ['Easy', 'Medium', 'Hard'];
  const diffMap = new Map(
    diffOrder.map((level) => [level, { level, total: 0, correct: 0, wrong: 0, timeMs: 0 }])
  );

  for (const r of list) {
    const timeMs = Math.max(0, Number(r.timeSpentMs) || 0);
    totalTimeMs += timeMs;

    if (r.isCorrect) correctCount += 1;
    if (r.timedOut) {
      timedOutCount += 1;
    } else {
      answeredCount += 1;
      answeredTimeMs += timeMs;
    }

    const entry = moduleMap.get(r.module) || {
      total: 0,
      correct: 0,
      wrong: 0,
      timeMs: 0,
    };
    entry.total += 1;
    if (r.isCorrect) entry.correct += 1;
    else entry.wrong += 1;
    entry.timeMs += timeMs;
    moduleMap.set(r.module, entry);

    if (r.difficulty && diffMap.has(r.difficulty)) {
      const dEntry = diffMap.get(r.difficulty);
      dEntry.total += 1;
      if (r.isCorrect) dEntry.correct += 1;
      else dEntry.wrong += 1;
      dEntry.timeMs += timeMs;
    }
  }

  const incorrectCount = totalQuestions - correctCount;
  const scorePct = totalQuestions > 0 ? Math.round((correctCount / totalQuestions) * 100) : 0;
  const passed = scorePct >= passingScorePct;
  const avgTimeMs = totalQuestions > 0 ? Math.round(totalTimeMs / totalQuestions) : 0;
  const avgAnsweredTimeMs = answeredCount > 0 ? Math.round(answeredTimeMs / answeredCount) : 0;

  const orderedIds =
    modules.length > 0
      ? modules.map((m) => m.id).filter((id) => moduleMap.has(id))
      : Array.from(moduleMap.keys());
  // Include any module present in answerHistory not listed in modules fallback
  for (const id of moduleMap.keys()) {
    if (!orderedIds.includes(id)) orderedIds.push(id);
  }

  const metaById = new Map(modules.map((m) => [m.id, m]));
  const moduleBreakdown = orderedIds.map((id) => {
    const stats = moduleMap.get(id);
    const meta = metaById.get(id);
    return {
      id,
      shortLabel: meta?.shortLabel || id,
      title: meta?.title || id,
      total: stats.total,
      correct: stats.correct,
      wrong: stats.wrong,
      accuracyPct: stats.total > 0 ? Math.round((stats.correct / stats.total) * 100) : 0,
      errorRatePct: stats.total > 0 ? Math.round((stats.wrong / stats.total) * 100) : 0,
      avgTimeMs: stats.total > 0 ? Math.round(stats.timeMs / stats.total) : 0,
    };
  });

  const difficultyBreakdown = diffOrder
    .map((level) => diffMap.get(level))
    .filter((d) => d.total > 0)
    .map((d) => ({
      level: d.level,
      total: d.total,
      correct: d.correct,
      wrong: d.wrong,
      accuracyPct: Math.round((d.correct / d.total) * 100),
      avgTimeMs: Math.round(d.timeMs / d.total),
    }));

  let maxWrong = 0;
  for (const m of moduleBreakdown) {
    if (m.wrong > maxWrong) maxWrong = m.wrong;
  }
  const weakestModules =
    maxWrong > 0 ? moduleBreakdown.filter((m) => m.wrong === maxWrong) : [];

  return {
    totalQuestions,
    correctCount,
    incorrectCount,
    timedOutCount,
    answeredCount,
    scorePct,
    passed,
    totalTimeMs,
    avgTimeMs,
    avgAnsweredTimeMs,
    moduleBreakdown,
    difficultyBreakdown,
    weakestModules,
  };
}

function escapeCsvCell(value, { neutralizeFormula = false } = {}) {
  let str = value === null || value === undefined ? '' : String(value);
  if (neutralizeFormula && /^[=+\-@\t\r]/.test(str)) {
    str = `'${str}`;
  }
  if (/[",\r\n]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function buildStratifiedExamQuestions(
  questionBank,
  quotas = {},
  targetTotal = 50,
  options = {}
) {
  const safeBank = Array.isArray(questionBank) ? questionBank : [];
  const safeTarget = Math.max(0, Math.round(Number(targetTotal) || 0));
  if (safeTarget === 0 || safeBank.length === 0) return [];

  const { difficultyTargets = null, recentQuestionIds = [] } = options || {};
  const recentSet = new Set(Array.isArray(recentQuestionIds) ? recentQuestionIds : []);

  // Build normalized positive quotas
  const moduleEntries = Object.entries(quotas)
    .map(([moduleId, rawQuota]) => [moduleId, Math.max(0, Math.round(Number(rawQuota) || 0))])
    .filter(([, quota]) => quota > 0);

  const chosen = [];
  const usedIds = new Set();

  // Simple module-only stratified mode when no difficultyTargets provided
  if (!difficultyTargets || typeof difficultyTargets !== 'object') {
    for (const [moduleId, quota] of moduleEntries) {
      const candidates = safeBank.filter((q) => q.module === moduleId && !usedIds.has(q.id));
      const fresh = shuffleArray(candidates.filter((q) => !recentSet.has(q.id)));
      const recent = shuffleArray(candidates.filter((q) => recentSet.has(q.id)));
      const ordered = fresh.concat(recent);
      for (const item of ordered.slice(0, quota)) {
        chosen.push(item);
        usedIds.add(item.id);
      }
    }
  } else {
    // Double-stratified mode: balance BOTH module quotas AND global difficulty targets,
    // prioritizing unseen ("fresh") questions before recently completed ones.
    const diffKeys = Object.keys(difficultyTargets).filter(
      (k) => Math.round(Number(difficultyTargets[k]) || 0) > 0
    );
    const diffLeft = {};
    for (const key of diffKeys) {
      diffLeft[key] = Math.max(0, Math.round(Number(difficultyTargets[key]) || 0));
    }

    // Partition each module pool by difficulty -> { fresh, recent } (shuffled once)
    const poolsByModule = new Map();
    for (const [moduleId, quota] of moduleEntries) {
      const modItems = safeBank.filter((q) => q.module === moduleId);
      const buckets = {};
      for (const key of diffKeys) {
        const items = modItems.filter((q) => q.difficulty === key);
        buckets[key] = {
          fresh: shuffleArray(items.filter((q) => !recentSet.has(q.id))),
          recent: shuffleArray(items.filter((q) => recentSet.has(q.id))),
        };
      }
      const otherItems = modItems.filter((q) => !diffKeys.includes(q.difficulty));
      poolsByModule.set(moduleId, {
        quota,
        availableCount: modItems.length,
        buckets,
        otherFresh: shuffleArray(otherItems.filter((q) => !recentSet.has(q.id))),
        otherRecent: shuffleArray(otherItems.filter((q) => recentSet.has(q.id))),
      });
    }

    // Process most-constrained modules first (smallest total pool relative to quota)
    const orderedModules = [...moduleEntries].sort((a, b) => {
      const poolA = poolsByModule.get(a[0]);
      const poolB = poolsByModule.get(b[0]);
      const slackA = poolA.availableCount - poolA.quota;
      const slackB = poolB.availableCount - poolB.quota;
      if (slackA !== slackB) return slackA - slackB;
      return b[1] - a[1];
    });

    const pickFreshFromBucket = (bucket) => {
      while (bucket && bucket.fresh.length > 0) {
        const item = bucket.fresh.pop();
        if (!usedIds.has(item.id)) return item;
      }
      return null;
    };

    const pickFromModuleWithPriority = (pool, preferredKeys, { freshOnly = false } = {}) => {
      for (const key of preferredKeys) {
        const item = pickFreshFromBucket(pool.buckets[key]);
        if (item) return item;
      }
      while (pool.otherFresh.length > 0) {
        const item = pool.otherFresh.pop();
        if (!usedIds.has(item.id)) return item;
      }
      if (freshOnly) return null;
      for (const key of preferredKeys) {
        const b = pool.buckets[key];
        while (b && b.recent.length > 0) {
          const item = b.recent.pop();
          if (!usedIds.has(item.id)) return item;
        }
      }
      while (pool.otherRecent.length > 0) {
        const item = pool.otherRecent.pop();
        if (!usedIds.has(item.id)) return item;
      }
      return null;
    };

    for (const [moduleId, quota] of orderedModules) {
      const pool = poolsByModule.get(moduleId);
      const subTargets = allocateIntegerShares(diffKeys, diffLeft, quota);
      let pickedForModule = 0;

      // Pass 1: fresh items matching exact proportional difficulty sub-targets
      for (const key of diffKeys) {
        const want = subTargets[key] || 0;
        for (let i = 0; i < want && pickedForModule < quota; i++) {
          const item = pickFreshFromBucket(pool.buckets[key]);
          if (item) {
            chosen.push(item);
            usedIds.add(item.id);
            diffLeft[key] = Math.max(0, (diffLeft[key] || 0) - 1);
            pickedForModule += 1;
          }
        }
      }

      // Pass 2: if a target difficulty bucket ran out of fresh items, pick any fresh item
      // in this module (preferring difficulties with largest remaining diffLeft budget)
      while (pickedForModule < quota) {
        const rankedKeys = [...diffKeys].sort((a, b) => (diffLeft[b] || 0) - (diffLeft[a] || 0));
        const item = pickFromModuleWithPriority(pool, rankedKeys, { freshOnly: true });
        if (!item) break;
        chosen.push(item);
        usedIds.add(item.id);
        if (diffLeft[item.difficulty] > 0) {
          diffLeft[item.difficulty] -= 1;
        }
        pickedForModule += 1;
      }

      // Pass 3: only if this module has zero fresh items remaining, fall back to recent items
      // prioritizing the difficulties with largest remaining diffLeft budget
      while (pickedForModule < quota) {
        const rankedKeys = [...diffKeys].sort((a, b) => (diffLeft[b] || 0) - (diffLeft[a] || 0));
        const item = pickFromModuleWithPriority(pool, rankedKeys, { freshOnly: false });
        if (!item) break;
        chosen.push(item);
        usedIds.add(item.id);
        if (diffLeft[item.difficulty] > 0) {
          diffLeft[item.difficulty] -= 1;
        }
        pickedForModule += 1;
      }
    }
  }

  // Top up from unused questions if any module pool ran short (fresh before recent)
  if (chosen.length < safeTarget) {
    const remaining = safeBank.filter((q) => !usedIds.has(q.id));
    const extras = shuffleArray(remaining.filter((q) => !recentSet.has(q.id))).concat(
      shuffleArray(remaining.filter((q) => recentSet.has(q.id)))
    );
    for (const item of extras) {
      if (chosen.length >= safeTarget) break;
      chosen.push(item);
      usedIds.add(item.id);
    }
  }

  return shuffleArray(chosen).slice(0, safeTarget);
}

export function formatExamResultsCsv(records, moduleIds = []) {
  const defaultMods = ['Part 1', 'Part 2', 'Vol. I', 'Vol. II', 'Vol. III', 'Vol. IV', 'Vol. V'];
  const mods = moduleIds.length > 0 ? moduleIds : defaultMods;

  const headers = [
    'Submitted At',
    'Name',
    'Branch',
    'Unit',
    'Attempt #',
    'Score',
    'Total',
    'Percentage',
    'Status',
    'Timed Out',
    'Tab Switches',
    'Elapsed (s)',
    'Avg Time/Q (s)',
    'Most Missed Module(s)',
    ...mods,
  ];

  const rows = [headers.map((h) => escapeCsvCell(h)).join(',')];

  for (const rec of records || []) {
    const byMod = new Map((rec.moduleBreakdown || []).map((m) => [m.id, m]));
    const weakestLabel = (rec.weakestModules || []).map((w) => w.shortLabel || w.id).join('; ');
    const row = [
      escapeCsvCell(rec.submittedAt || ''),
      escapeCsvCell(rec.name || '', { neutralizeFormula: true }),
      escapeCsvCell(rec.branch || '', { neutralizeFormula: true }),
      escapeCsvCell(rec.unit || ''),
      escapeCsvCell(rec.attemptNumber ?? 1),
      escapeCsvCell(rec.score ?? 0),
      escapeCsvCell(rec.totalQuestions ?? 0),
      escapeCsvCell(`${rec.scorePct ?? 0}%`),
      escapeCsvCell(rec.passed ? 'PASS' : 'FAIL'),
      escapeCsvCell(rec.timedOutCount ?? 0),
      escapeCsvCell(rec.tabSwitchCount ?? 0),
      escapeCsvCell(Number(rec.elapsedSeconds ?? 0).toFixed(1)),
      escapeCsvCell((Number(rec.avgTimeMs ?? 0) / 1000).toFixed(1)),
      escapeCsvCell(weakestLabel || 'None', { neutralizeFormula: true }),
      ...mods.map((id) => {
        const m = byMod.get(id);
        return escapeCsvCell(m ? `${m.correct}/${m.total}` : '-');
      }),
    ];
    rows.push(row.join(','));
  }

  return `\uFEFF${rows.join('\r\n')}`;
}

export function exportExamResultsCsv(records, moduleIds = []) {
  const csv = formatExamResultsCsv(records, moduleIds);
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  const stamp = new Date().toISOString().slice(0, 10);
  a.href = url;
  a.download = `MATS_Exam_Results_${stamp}.csv`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export function exportExamResultsJson(records) {
  const payload = {
    exported_at: new Date().toISOString(),
    total_records: (records || []).length,
    records: records || [],
  };
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  const stamp = new Date().toISOString().slice(0, 10);
  a.href = url;
  a.download = `MATS_Exam_Results_${stamp}.json`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export function formatItemAnalysisCsv(items) {
  const headers = [
    'Rank',
    'Question ID',
    'Module',
    'MATS Reference',
    'Difficulty',
    'Attempts',
    'Wrong',
    'Error Rate %',
    'Question',
    'Correct Answer',
  ];
  const rows = [headers.map((h) => escapeCsvCell(h)).join(',')];

  (items || []).forEach((item, idx) => {
    const row = [
      escapeCsvCell(idx + 1),
      escapeCsvCell(item.id || '', { neutralizeFormula: true }),
      escapeCsvCell(item.module || '', { neutralizeFormula: true }),
      escapeCsvCell(item.reference || '', { neutralizeFormula: true }),
      escapeCsvCell(item.difficulty || '', { neutralizeFormula: true }),
      escapeCsvCell(item.attempts ?? 0),
      escapeCsvCell(item.wrong ?? 0),
      escapeCsvCell(`${item.errorRatePct ?? 0}%`),
      escapeCsvCell(item.question || '', { neutralizeFormula: true }),
      escapeCsvCell(item.correctAnswer || '', { neutralizeFormula: true }),
    ];
    rows.push(row.join(','));
  });

  return `\uFEFF${rows.join('\r\n')}`;
}

export function exportItemAnalysisCsv(items) {
  const csv = formatItemAnalysisCsv(items);
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  const stamp = new Date().toISOString().slice(0, 10);
  a.href = url;
  a.download = `MATS_Item_Analysis_${stamp}.csv`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export function computeStreakStats(answerHistory) {
  const list = Array.isArray(answerHistory) ? answerHistory : [];
  let running = 0;
  let bestStreak = 0;

  for (const item of list) {
    if (item?.isCorrect && !item?.timedOut) {
      running += 1;
      if (running > bestStreak) {
        bestStreak = running;
      }
    } else {
      running = 0;
    }
  }

  return { currentStreak: running, bestStreak };
}

const SPRINT_MODULE_ORDER = [
  'Part 1',
  'Part 2',
  'Vol. I',
  'Vol. II',
  'Vol. III',
  'Vol. IV',
  'Vol. V',
];
const SPRINT_OPS_CORE_MODULES = ['Vol. II', 'Vol. III', 'Vol. IV', 'Vol. V'];

export function buildSpeedSprintQuestions(questionBank, totalCount = 10) {
  const uniqueBank = buildUniqueQuestionBank(Array.isArray(questionBank) ? questionBank : []);
  const target = Math.min(Math.max(0, Math.round(Number(totalCount) || 10)), uniqueBank.length);
  if (target === 0) return [];

  const picked = [];
  const pickedIds = new Set();

  // Pick 1 random question from each of the 7 modules first for full coverage
  const orderedModules = shuffleArray(SPRINT_MODULE_ORDER);
  for (const modId of orderedModules) {
    if (picked.length >= target) break;
    const candidates = shuffleArray(
      uniqueBank.filter((q) => q.module === modId && !pickedIds.has(q.id))
    );
    if (candidates.length > 0) {
      picked.push(candidates[0]);
      pickedIds.add(candidates[0].id);
    }
  }

  // Fill remaining slots from Ops Core (Vol. II–V)
  if (picked.length < target) {
    const opsCorePool = shuffleArray(
      uniqueBank.filter((q) => SPRINT_OPS_CORE_MODULES.includes(q.module) && !pickedIds.has(q.id))
    );
    for (const q of opsCorePool) {
      if (picked.length >= target) break;
      picked.push(q);
      pickedIds.add(q.id);
    }
  }

  // Fallback to any remaining unique questions if Ops Core runs short
  if (picked.length < target) {
    const restPool = shuffleArray(uniqueBank.filter((q) => !pickedIds.has(q.id)));
    for (const q of restPool) {
      if (picked.length >= target) break;
      picked.push(q);
      pickedIds.add(q.id);
    }
  }

  return shuffleArray(picked);
}
