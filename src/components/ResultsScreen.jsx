import React, { useMemo, useState } from 'react';
import {
  Award,
  RotateCcw,
  SlidersHorizontal,
  CheckCircle2,
  XCircle,
  AlertCircle,
} from 'lucide-react';
import { MATS_MODULES, MATS_METADATA } from '../data/modules.js';
import { formatTime, getGradeInfo, getDifficultyBadgeClass } from '../utils/quiz.js';

export default function ResultsScreen({
  totalQuestions,
  score,
  elapsedSeconds,
  answerHistory,
  onRetakeSameMix,
  onRetakeMissed,
  onChangeConfig,
}) {
  const [reviewFilter, setReviewFilter] = useState('all');

  const scorePercentage = totalQuestions > 0 ? Math.round((score / totalQuestions) * 100) : 0;
  const incorrectCount = totalQuestions - score;
  const gradeInfo = useMemo(() => getGradeInfo(scorePercentage), [scorePercentage]);

  const moduleBreakdown = useMemo(() => {
    const stats = new Map();
    for (const r of answerHistory) {
      const entry = stats.get(r.module) || { total: 0, correct: 0 };
      entry.total += 1;
      if (r.isCorrect) entry.correct += 1;
      stats.set(r.module, entry);
    }
    return MATS_MODULES.filter((m) => stats.has(m.id)).map((m) => ({
      ...m,
      ...stats.get(m.id),
    }));
  }, [answerHistory]);

  const filteredHistory = useMemo(() => {
    if (reviewFilter === 'incorrect') return answerHistory.filter((r) => !r.isCorrect);
    if (reviewFilter === 'correct') return answerHistory.filter((r) => r.isCorrect);
    return answerHistory;
  }, [answerHistory, reviewFilter]);

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      {/* Summary Card */}
      <div className="p-6 sm:p-10 rounded-3xl border text-center relative overflow-hidden bg-white border-slate-200/90 shadow-xl shadow-slate-200/40 dark:bg-[#1b1f26] dark:border-zinc-800/90 dark:shadow-xl dark:shadow-black/25">
        <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-sky-500/12 text-sky-500 mb-4">
          <Award className="w-9 h-9" />
        </div>

        <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 dark:text-zinc-100">
          MATS Proficiency Assessment Complete
        </h2>
        <p className="mt-1 text-sm text-slate-500 dark:text-zinc-400">
          {MATS_METADATA.edition} • {totalQuestions} Questions
        </p>

        <div className="my-7 flex flex-col items-center justify-center">
          <div className="text-5xl sm:text-6xl font-black tracking-tight bg-gradient-to-r from-sky-600 to-emerald-500 bg-clip-text text-transparent">
            {scorePercentage}%
          </div>
          <div className={`mt-2 text-base font-bold ${gradeInfo.color}`}>{gradeInfo.label}</div>
        </div>

        {/* Metrics */}
        <div className="grid grid-cols-3 gap-3 sm:gap-5 max-w-lg mx-auto mb-8">
          <div className="p-3.5 rounded-2xl border bg-slate-50/90 border-slate-200/80 dark:bg-[#21262f] dark:border-zinc-800">
            <div className="text-xs text-slate-500 dark:text-zinc-400">Correct</div>
            <div className="text-xl font-extrabold text-emerald-600 dark:text-emerald-400 mt-0.5">
              {score} / {totalQuestions}
            </div>
          </div>
          <div className="p-3.5 rounded-2xl border bg-slate-50/90 border-slate-200/80 dark:bg-[#21262f] dark:border-zinc-800">
            <div className="text-xs text-slate-500 dark:text-zinc-400">Incorrect</div>
            <div className="text-xl font-extrabold text-rose-600 dark:text-rose-400 mt-0.5">
              {incorrectCount}
            </div>
          </div>
          <div className="p-3.5 rounded-2xl border bg-slate-50/90 border-slate-200/80 dark:bg-[#21262f] dark:border-zinc-800">
            <div className="text-xs text-slate-500 dark:text-zinc-400">Elapsed Time</div>
            <div className="text-xl font-extrabold text-sky-600 dark:text-sky-400 mt-0.5 font-mono">
              {formatTime(elapsedSeconds)}
            </div>
          </div>
        </div>

        {/* Per-Module Breakdown */}
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2.5 max-w-3xl mx-auto mb-8 text-left">
          {moduleBreakdown.map((m) => (
            <div
              key={m.id}
              className="p-3 rounded-xl border bg-slate-50/90 border-slate-200/80 dark:bg-[#21262f]/90 dark:border-zinc-800"
            >
              <div className="text-[11px] font-bold text-sky-600 dark:text-sky-400">
                {m.shortLabel}
              </div>
              <div className="text-sm font-extrabold mt-0.5 text-slate-900 dark:text-zinc-100">
                {m.correct} / {m.total}
              </div>
              <div className="text-[10px] text-slate-500 dark:text-zinc-400">
                Accuracy {Math.round((m.correct / m.total) * 100)}%
              </div>
            </div>
          ))}
        </div>

        {/* Action Buttons */}
        <div className="flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={onRetakeSameMix}
            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-sky-600 hover:bg-sky-500 text-white font-semibold text-sm shadow-md shadow-sky-600/20 transition-all cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Retake Same Mix</span>
          </button>

          {incorrectCount > 0 && (
            <button
              type="button"
              onClick={onRetakeMissed}
              className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-semibold text-sm shadow-md shadow-rose-600/20 transition-all cursor-pointer"
            >
              <AlertCircle className="w-4 h-4" />
              <span>Retake Missed ({incorrectCount})</span>
            </button>
          )}

          <button
            type="button"
            onClick={onChangeConfig}
            className="inline-flex items-center gap-2 px-5 py-3 rounded-xl border font-semibold text-sm transition-colors bg-white border-slate-300 text-slate-700 hover:bg-slate-50 dark:bg-[#21262f] dark:border-zinc-700/80 dark:text-zinc-200 dark:hover:bg-[#282e39] cursor-pointer"
          >
            <SlidersHorizontal className="w-4 h-4" />
            <span>Change Configuration</span>
          </button>
        </div>
      </div>

      {/* Answer Review with Filter Tabs */}
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-1">
          <h3 className="text-lg font-bold text-slate-900 dark:text-zinc-100">
            Answer Review &amp; MATS References
          </h3>
          <div className="inline-flex rounded-xl border p-1 bg-white border-slate-200 dark:bg-[#1b1f26] dark:border-zinc-800">
            {[
              { id: 'all', label: `All (${answerHistory.length})` },
              { id: 'incorrect', label: `Incorrect (${incorrectCount})` },
              { id: 'correct', label: `Correct (${score})` },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setReviewFilter(tab.id)}
                className={`px-3 py-1 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                  reviewFilter === tab.id
                    ? 'bg-sky-600 text-white'
                    : 'text-slate-600 hover:text-slate-900 dark:text-zinc-400 dark:hover:text-zinc-100'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {filteredHistory.length === 0 ? (
          <div className="p-8 text-center rounded-2xl border text-sm bg-white border-slate-200 text-slate-500 dark:bg-[#1b1f26] dark:border-zinc-800 dark:text-zinc-400">
            No items match the selected filter.
          </div>
        ) : (
          filteredHistory.map((item, idx) => (
            <div
              key={`${item.questionId}-${idx}`}
              className={`review-item p-5 rounded-2xl border transition-colors bg-white dark:bg-[#1b1f26] ${
                item.isCorrect
                  ? 'border-emerald-200/80 dark:border-emerald-500/25'
                  : 'border-rose-200/80 dark:border-rose-500/30'
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className={`inline-flex items-center gap-1.5 text-xs font-bold px-2.5 py-0.5 rounded-full ${
                      item.isCorrect
                        ? 'bg-emerald-500/12 text-emerald-700 dark:text-emerald-300'
                        : 'bg-rose-500/12 text-rose-700 dark:text-rose-300'
                    }`}
                  >
                    {item.isCorrect ? (
                      <CheckCircle2 className="w-3.5 h-3.5" />
                    ) : (
                      <XCircle className="w-3.5 h-3.5" />
                    )}
                    {item.module} • {item.isCorrect ? 'Correct' : 'Incorrect'}
                  </span>
                  <span
                    className={`text-[11px] font-semibold px-2 py-0.5 rounded border ${getDifficultyBadgeClass(
                      item.difficulty
                    )}`}
                  >
                    {item.difficulty}
                  </span>
                </div>
                <span className="text-xs font-mono text-slate-500 dark:text-zinc-400">
                  {item.reference} • {item.questionId}
                </span>
              </div>

              <p className="font-semibold text-sm sm:text-base mb-3 text-slate-900 dark:text-zinc-100">
                {item.question}
              </p>

              <div className="space-y-1.5 text-xs sm:text-sm mb-3">
                <div className="flex items-start gap-2">
                  <span className="font-semibold text-slate-500 dark:text-zinc-400 min-w-[115px]">
                    Your Answer:
                  </span>
                  <span
                    className={
                      item.isCorrect
                        ? 'text-emerald-700 dark:text-emerald-300 font-semibold'
                        : 'text-rose-700 dark:text-rose-300 font-semibold'
                    }
                  >
                    {item.selectedText}
                  </span>
                </div>
                {!item.isCorrect && (
                  <div className="flex items-start gap-2">
                    <span className="font-semibold text-slate-500 dark:text-zinc-400 min-w-[115px]">
                      Correct Answer:
                    </span>
                    <span className="text-emerald-700 dark:text-emerald-300 font-semibold">
                      {item.correctText}
                    </span>
                  </div>
                )}
              </div>

              <div className="p-3 rounded-xl text-xs leading-relaxed bg-slate-50/90 text-slate-600 dark:bg-[#21262f] dark:text-zinc-300">
                <strong>Explanation:</strong> {item.explanation}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
