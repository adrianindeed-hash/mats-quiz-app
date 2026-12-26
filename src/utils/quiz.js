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
}) {
  const activeModules = moduleIds.filter((id) => enabledModules[id]);
  const rawTotalWeight = activeModules.reduce((acc, id) => acc + (moduleWeights[id] || 0), 0);

  const breakdown = {};
  let totalPlanned = 0;

  if (activeModules.length > 0 && rawTotalWeight > 0) {
    const rawQuotas = activeModules.map((id) => {
      const pool = filterQuestionPool(questionBank, id, selectedDifficulty, onlyAmendment2026);
      const normalizedRatio = (moduleWeights[id] || 0) / rawTotalWeight;
      const exact = normalizedRatio * sessionSize;
      const floored = Math.min(pool.length, Math.floor(exact));
      return {
        id,
        poolCount: pool.length,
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
      color: 'text-emerald-700 dark:text-emerald-400',
    };
  }
  if (scorePercentage >= 75) {
    return {
      label: 'Competent (Meets Evaluation Standard)',
      color: 'text-sky-700 dark:text-sky-400',
    };
  }
  if (scorePercentage >= 60) {
    return {
      label: 'Marginal (Further Procedural Review Advised)',
      color: 'text-amber-700 dark:text-amber-400',
    };
  }
  return {
    label: 'Below Passing Standard (<75%)',
    color: 'text-rose-700 dark:text-rose-400',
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
