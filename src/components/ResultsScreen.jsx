import React, { useEffect, useId, useMemo, useState } from 'react';
import {
  Award,
  RotateCcw,
  SlidersHorizontal,
  CheckCircle2,
  XCircle,
  AlertCircle,
  Clock,
  Timer,
  AlertTriangle,
  User,
  Home,
  Printer,
  BookOpen,
  Flame,
  Trophy,
  Zap,
} from 'lucide-react';
import { MATS_MODULES, MATS_METADATA, EXAM_CONFIG, SPRINT_CONFIG } from '../data/modules.js';
import {
  computeExamAnalytics,
  computeStreakStats,
  formatSeconds,
  formatTime,
  getGradeInfo,
  getDifficultyBadgeClass,
} from '../utils/quiz.js';
import { getModuleTheme } from '../utils/moduleTheme.js';
import ConfettiBurst from './ConfettiBurst.jsx';

function RadialScoreGauge({ scorePercentage, gradeInfo, passingScorePct }) {
  const gradientId = useId();
  const radius = 68;
  const circumference = 2 * Math.PI * radius;
  const targetOffset = circumference * (1 - Math.max(0, Math.min(100, scorePercentage)) / 100);
  const [dashOffset, setDashOffset] = useState(() => {
    if (typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
      return targetOffset;
    }
    return circumference;
  });

  useEffect(() => {
    if (typeof window === 'undefined') return undefined;
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
      return undefined;
    }
    const rafId = window.requestAnimationFrame(() => {
      setDashOffset(targetOffset);
    });
    return () => window.cancelAnimationFrame(rafId);
  }, [targetOffset]);

  const passed = scorePercentage >= passingScorePct;

  return (
    <div className="relative inline-flex items-center justify-center w-[164px] h-[164px]">
      <svg width="164" height="164" viewBox="0 0 164 164" className="-rotate-90" aria-hidden="true">
        <defs>
          <linearGradient id={gradientId} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor={gradeInfo.ringStart} />
            <stop offset="100%" stopColor={gradeInfo.ringEnd} />
          </linearGradient>
        </defs>
        <circle
          cx="82"
          cy="82"
          r={radius}
          fill="none"
          stroke="currentColor"
          strokeWidth="12"
          className="text-slate-200/80 dark:text-zinc-800 radar:text-cyan-950"
        />
        <circle
          cx="82"
          cy="82"
          r={radius}
          fill="none"
          stroke={`url(#${gradientId})`}
          strokeWidth="12"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={dashOffset}
          style={{ transition: 'stroke-dashoffset 850ms cubic-bezier(0.16, 1, 0.3, 1)' }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-4xl sm:text-5xl font-black tracking-tight text-slate-900 dark:text-zinc-100 radar:text-cyan-50 tabular-nums">
          {scorePercentage}%
        </span>
        <span
          className={`mt-1 text-[10px] font-extrabold uppercase tracking-widest px-2 py-0.5 rounded-full ${
            passed
              ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300'
              : 'bg-rose-100 text-rose-700 dark:bg-rose-500/20 dark:text-rose-300'
          }`}
        >
          {passed ? 'PASS' : 'REVIEW'}
        </span>
      </div>
    </div>
  );
}

export default function ResultsScreen({
  mode = 'practice',
  participant,
  totalQuestions,
  score,
  elapsedSeconds,
  answerHistory,
  sprintRecordInfo = null,
  onRetakeSameMix,
  onRetakeMissed,
  onChangeConfig,
  onOpenModuleBrief,
}) {
  const [reviewFilter, setReviewFilter] = useState('all');

  const analytics = useMemo(
    () => computeExamAnalytics(answerHistory, MATS_MODULES, EXAM_CONFIG.passingScorePct),
    [answerHistory]
  );

  const { bestStreak } = useMemo(() => computeStreakStats(answerHistory), [answerHistory]);

  const scorePercentage = totalQuestions > 0 ? Math.round((score / totalQuestions) * 100) : 0;
  const incorrectCount = totalQuestions - score;
  const gradeInfo = useMemo(() => getGradeInfo(scorePercentage), [scorePercentage]);
  const weakestIds = useMemo(
    () => new Set(analytics.weakestModules.map((m) => m.id)),
    [analytics.weakestModules]
  );

  const filteredHistory = useMemo(() => {
    if (reviewFilter === 'incorrect') return answerHistory.filter((r) => !r.isCorrect);
    if (reviewFilter === 'timeout') return answerHistory.filter((r) => r.timedOut);
    if (reviewFilter === 'correct') return answerHistory.filter((r) => r.isCorrect);
    return answerHistory;
  }, [answerHistory, reviewFilter]);

  const isExam = mode === 'exam';
  const isSprint = mode === 'sprint';
  const passed = scorePercentage >= EXAM_CONFIG.passingScorePct;
  const hasNewRecord = Boolean(
    isSprint && (sprintRecordInfo?.isNewBestScore || sprintRecordInfo?.isNewBestStreak)
  );

  const filterTabs = [
    { id: 'all', label: `All (${answerHistory.length})` },
    { id: 'incorrect', label: `Incorrect (${incorrectCount})` },
    ...(analytics.timedOutCount > 0
      ? [{ id: 'timeout', label: `Timed Out (${analytics.timedOutCount})` }]
      : []),
    { id: 'correct', label: `Correct (${score})` },
  ];

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <ConfettiBurst active={passed} />

      {/* Summary Card */}
      <div className="print-avoid-break p-6 sm:p-10 rounded-3xl border text-center relative overflow-hidden bg-white border-slate-200/90 shadow-xl shadow-slate-200/40 dark:bg-[#1b1f26] dark:border-zinc-800/90 dark:shadow-xl dark:shadow-black/25 radar:bg-[#0b1824] radar:border-cyan-500/25">
        <div
          className={`inline-flex items-center justify-center w-14 h-14 rounded-2xl mb-4 ${
            isSprint
              ? 'bg-gradient-to-br from-violet-500 to-fuchsia-500 text-white shadow-lg shadow-violet-500/25'
              : passed
                ? 'bg-gradient-to-br from-emerald-500 to-cyan-500 text-white shadow-lg shadow-emerald-500/20'
                : 'bg-sky-500/12 text-sky-500 radar:bg-cyan-500/15 radar:text-cyan-300'
          }`}
        >
          {isSprint ? <Zap className="w-7 h-7" /> : <Award className="w-8 h-8" />}
        </div>

        <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 dark:text-zinc-100 radar:text-cyan-50">
          {isExam
            ? 'Official MATS Exam Complete'
            : isSprint
              ? 'Speed Sprint Complete'
              : 'MATS Proficiency Assessment Complete'}
        </h2>
        <p className="mt-1 text-sm text-slate-500 dark:text-zinc-400 radar:text-cyan-200/70">
          {isSprint
            ? `${totalQuestions} Questions • ${SPRINT_CONFIG.secondsPerQuestion}s/Q Sprint Mode`
            : `${MATS_METADATA.edition} • ${totalQuestions} Questions${
                isExam ? ` • ${EXAM_CONFIG.secondsPerQuestion}s/Q Blind Mode` : ''
              }`}
        </p>

        {/* Participant Badge Only (cloud saving happens silently in background) */}
        {isExam && participant?.name && (
          <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold border bg-slate-50 border-slate-200 text-slate-700 dark:bg-[#242933] dark:border-zinc-700 dark:text-zinc-200 radar:bg-[#0f2232] radar:border-cyan-500/30 radar:text-cyan-100">
              <User className="w-3.5 h-3.5 text-sky-500" />
              <span>{participant.name}</span>
              <span className="px-1.5 py-0.5 rounded bg-sky-600 text-white text-[10px] font-bold">
                {participant.unit}
              </span>
              {participant.branch && (
                <span className="text-slate-500 dark:text-zinc-400">• {participant.branch}</span>
              )}
            </span>
          </div>
        )}

        {/* Animated Radial Score Gauge + Proficiency Tier Badge */}
        <div className="my-6 flex flex-col items-center justify-center gap-3">
          <RadialScoreGauge
            scorePercentage={scorePercentage}
            gradeInfo={gradeInfo}
            passingScorePct={EXAM_CONFIG.passingScorePct}
          />

          <div className="flex flex-wrap items-center justify-center gap-2">
            <span
              className={`inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full text-xs sm:text-sm font-extrabold tracking-wide ${gradeInfo.tierBadgeClass}`}
            >
              <Trophy className="w-3.5 h-3.5" />
              {gradeInfo.tierTitle}
            </span>

            {!isExam && bestStreak >= 2 && (
              <span className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-bold bg-gradient-to-r from-amber-500 to-orange-500 text-white shadow-sm shadow-amber-500/20">
                <Flame className="w-3.5 h-3.5 fill-current" />
                Best Streak: {bestStreak}
              </span>
            )}

            {hasNewRecord && (
              <span className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-bold bg-gradient-to-r from-violet-500 to-fuchsia-500 text-white shadow-sm shadow-violet-500/25">
                <Trophy className="w-3.5 h-3.5" />
                New Personal Best!
              </span>
            )}
          </div>

          <div className={`text-sm sm:text-base font-bold ${gradeInfo.color}`}>
            {gradeInfo.label}
          </div>
        </div>

        {/* 4 KPI Metrics */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4 max-w-2xl mx-auto mb-6">
          <div className="p-3.5 rounded-2xl border bg-slate-50/90 border-slate-200/80 dark:bg-[#21262f] dark:border-zinc-800 radar:bg-[#0e2030] radar:border-cyan-500/20">
            <div className="text-xs text-slate-500 dark:text-zinc-400 radar:text-cyan-200/65">
              Correct
            </div>
            <div className="text-xl font-extrabold text-emerald-600 dark:text-emerald-400 mt-0.5">
              {score} / {totalQuestions}
            </div>
          </div>

          <div className="p-3.5 rounded-2xl border bg-slate-50/90 border-slate-200/80 dark:bg-[#21262f] dark:border-zinc-800 radar:bg-[#0e2030] radar:border-cyan-500/20">
            <div className="text-xs text-slate-500 dark:text-zinc-400 radar:text-cyan-200/65">
              Incorrect
            </div>
            <div className="text-xl font-extrabold text-rose-600 dark:text-rose-400 mt-0.5">
              {incorrectCount}
            </div>
            {analytics.timedOutCount > 0 && (
              <div className="text-[10px] font-semibold text-amber-600 dark:text-amber-400 mt-0.5">
                incl. {analytics.timedOutCount} timed out
              </div>
            )}
          </div>

          <div className="p-3.5 rounded-2xl border bg-slate-50/90 border-slate-200/80 dark:bg-[#21262f] dark:border-zinc-800 radar:bg-[#0e2030] radar:border-cyan-500/20">
            <div className="text-xs text-slate-500 dark:text-zinc-400 radar:text-cyan-200/65 flex items-center justify-center gap-1">
              <Timer className="w-3 h-3" />
              <span>Avg. Time / Q</span>
            </div>
            <div className="text-xl font-extrabold text-indigo-600 dark:text-indigo-400 mt-0.5 font-mono">
              {formatSeconds(analytics.avgTimeMs)}
            </div>
            {analytics.timedOutCount > 0 && analytics.answeredCount > 0 && (
              <div className="text-[10px] text-slate-500 dark:text-zinc-400 mt-0.5">
                answered: {formatSeconds(analytics.avgAnsweredTimeMs)}
              </div>
            )}
          </div>

          <div className="p-3.5 rounded-2xl border bg-slate-50/90 border-slate-200/80 dark:bg-[#21262f] dark:border-zinc-800 radar:bg-[#0e2030] radar:border-cyan-500/20">
            <div className="text-xs text-slate-500 dark:text-zinc-400 radar:text-cyan-200/65 flex items-center justify-center gap-1">
              <Clock className="w-3 h-3" />
              <span>Total Time</span>
            </div>
            <div className="text-xl font-extrabold text-sky-600 dark:text-sky-400 radar:text-cyan-300 mt-0.5 font-mono">
              {formatTime(elapsedSeconds)}
            </div>
          </div>
        </div>

        {/* Difficulty Breakdown (Easy / Medium / Hard) */}
        {analytics.difficultyBreakdown.length > 0 && (
          <div className="max-w-2xl mx-auto mb-6">
            <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400 dark:text-zinc-500 radar:text-cyan-200/55 mb-2">
              Accuracy by Difficulty Level
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              {analytics.difficultyBreakdown.map((d) => (
                <div
                  key={d.level}
                  className="p-3 rounded-xl border bg-slate-50/80 border-slate-200/80 dark:bg-[#21262f]/90 dark:border-zinc-800 radar:bg-[#0e2030] radar:border-cyan-500/20 flex items-center justify-between gap-2 text-left"
                >
                  <div>
                    <span
                      className={`inline-block text-[10px] font-bold px-2 py-0.5 rounded border ${getDifficultyBadgeClass(
                        d.level
                      )}`}
                    >
                      {d.level}
                    </span>
                    <div className="text-sm font-extrabold mt-1 text-slate-900 dark:text-zinc-100 radar:text-cyan-50">
                      {d.correct} / {d.total}
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-sm font-extrabold text-sky-700 dark:text-sky-300 radar:text-cyan-300">
                      {d.accuracyPct}%
                    </div>
                    <div className="text-[10px] font-mono text-slate-500 dark:text-zinc-400">
                      Avg {formatSeconds(d.avgTimeMs)}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Most Missed Part / Volume Callout */}
        {analytics.weakestModules.length > 0 ? (
          <div className="max-w-2xl mx-auto mb-7 p-4 rounded-2xl border text-left flex items-start gap-3 bg-rose-50/80 border-rose-200 text-rose-900 dark:bg-rose-950/30 dark:border-rose-500/35 dark:text-rose-200">
            <AlertTriangle className="w-5 h-5 text-rose-500 shrink-0 mt-0.5" />
            <div className="text-xs sm:text-sm space-y-2 flex-1 min-w-0">
              <div>
                <div className="font-bold">
                  Most Missed {analytics.weakestModules.length > 1 ? 'Parts / Volumes' : 'Part / Volume'}:{' '}
                  {analytics.weakestModules.map((m) => m.shortLabel).join(', ')}
                </div>
                <p className="mt-0.5 opacity-90">
                  {analytics.weakestModules.map((m) => (
                    <span key={m.id} className="mr-3 inline-block">
                      <strong>{m.shortLabel}</strong>: {m.wrong} wrong of {m.total} ({m.errorRatePct}% error)
                    </span>
                  ))}
                  — fokuskan review pada modul ini terlebih dahulu.
                </p>
              </div>
              {onOpenModuleBrief && (
                <div className="print:hidden flex flex-wrap gap-2">
                  {analytics.weakestModules.map((m) => (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => onOpenModuleBrief(m.id)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/90 hover:bg-white border border-rose-300 text-rose-700 text-xs font-bold shadow-xs transition-colors dark:bg-[#23191d] dark:border-rose-500/45 dark:text-rose-200 dark:hover:bg-[#2c1f24] cursor-pointer"
                    >
                      <BookOpen className="w-3.5 h-3.5" />
                      <span>Review {m.shortLabel} in MATS Brief</span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        ) : (
          <div className="max-w-2xl mx-auto mb-7 p-4 rounded-2xl border text-left flex items-center gap-3 bg-emerald-50/80 border-emerald-200 text-emerald-900 dark:bg-emerald-950/30 dark:border-emerald-500/35 dark:text-emerald-200">
            <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0" />
            <div className="text-xs sm:text-sm font-bold">
              Perfect Score! Tidak ada jawaban salah di seluruh Part &amp; Volume.
            </div>
          </div>
        )}

        {/* Color-Coded Per-Module Breakdown */}
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2.5 max-w-3xl mx-auto mb-8 text-left">
          {analytics.moduleBreakdown.map((m) => {
            const isWeakest = weakestIds.has(m.id);
            const modTheme = getModuleTheme(m.id);
            return (
              <div
                key={m.id}
                className={`p-3 rounded-xl border ${
                  isWeakest
                    ? 'bg-rose-50/70 border-rose-300 dark:bg-rose-500/12 dark:border-rose-500/45'
                    : modTheme.cardActive
                }`}
              >
                <div className="flex items-center justify-between gap-1">
                  <span
                    className={`inline-flex items-center gap-1.5 text-[11px] font-bold ${
                      isWeakest ? 'text-rose-700 dark:text-rose-300' : modTheme.textAccent
                    }`}
                  >
                    <span className={`w-2 h-2 rounded-full shrink-0 ${modTheme.dot}`} />
                    {m.shortLabel}
                  </span>
                  {isWeakest && (
                    <span className="text-[9px] font-bold uppercase px-1.5 py-0.5 rounded bg-rose-600 text-white">
                      Top Miss
                    </span>
                  )}
                </div>
                <div className="text-sm font-extrabold mt-0.5 text-slate-900 dark:text-zinc-100 radar:text-cyan-50">
                  {m.correct} / {m.total}
                  {m.wrong > 0 && (
                    <span className="ml-1.5 text-[11px] font-semibold text-rose-600 dark:text-rose-400">
                      ({m.wrong} wrong)
                    </span>
                  )}
                </div>
                <div className="mt-1.5 h-1.5 rounded-full bg-white/80 dark:bg-black/25 overflow-hidden">
                  <div
                    className={`h-full rounded-full ${isWeakest ? 'bg-rose-500' : modTheme.barFill}`}
                    style={{ width: `${Math.max(4, m.accuracyPct)}%` }}
                  />
                </div>
                <div className="text-[10px] text-slate-500 dark:text-zinc-400 mt-1 flex items-center justify-between">
                  <span>Acc {m.accuracyPct}%</span>
                  <span className="font-mono">Avg {formatSeconds(m.avgTimeMs)}</span>
                </div>
                {m.wrong > 0 && onOpenModuleBrief && (
                  <button
                    type="button"
                    onClick={() => onOpenModuleBrief(m.id)}
                    className="print:hidden mt-2 inline-flex items-center gap-1 text-[10px] font-bold text-amber-700 hover:text-amber-600 dark:text-amber-300 dark:hover:text-amber-200 cursor-pointer"
                  >
                    <BookOpen className="w-3 h-3" />
                    <span>Brief →</span>
                  </button>
                )}
              </div>
            );
          })}
        </div>

        {/* Action Buttons */}
        <div className="print:hidden flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={onRetakeSameMix}
            className={`inline-flex items-center gap-2 px-6 py-3 rounded-xl text-white font-semibold text-sm shadow-md transition-all cursor-pointer ${
              isSprint
                ? 'bg-gradient-to-r from-violet-600 to-fuchsia-600 hover:from-violet-500 hover:to-fuchsia-500 shadow-violet-600/20'
                : 'bg-sky-600 hover:bg-sky-500 shadow-sky-600/20 radar:bg-cyan-500 radar:text-slate-950 radar:hover:bg-cyan-400'
            }`}
          >
            <RotateCcw className="w-4 h-4" />
            <span>
              {isExam
                ? `Retake ${EXAM_CONFIG.totalQuestions}Q Exam`
                : isSprint
                  ? `Retake Speed Sprint (${SPRINT_CONFIG.totalQuestions}Q)`
                  : 'Retake Same Mix'}
            </span>
          </button>

          {incorrectCount > 0 && (
            <button
              type="button"
              onClick={onRetakeMissed}
              className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-semibold text-sm shadow-md shadow-rose-600/20 transition-all cursor-pointer"
            >
              <AlertCircle className="w-4 h-4" />
              <span>
                {isExam || isSprint
                  ? `Practice Missed (${incorrectCount})`
                  : `Retake Missed (${incorrectCount})`}
              </span>
            </button>
          )}

          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-2 px-5 py-3 rounded-xl border font-semibold text-sm transition-colors bg-white border-slate-300 text-slate-700 hover:bg-slate-50 dark:bg-[#21262f] dark:border-zinc-700/80 dark:text-zinc-200 dark:hover:bg-[#282e39] radar:bg-[#0f2232] radar:border-cyan-500/30 radar:text-cyan-100 cursor-pointer"
          >
            <Printer className="w-4 h-4" />
            <span>Print / PDF</span>
          </button>

          <button
            type="button"
            onClick={onChangeConfig}
            className="inline-flex items-center gap-2 px-5 py-3 rounded-xl border font-semibold text-sm transition-colors bg-white border-slate-300 text-slate-700 hover:bg-slate-50 dark:bg-[#21262f] dark:border-zinc-700/80 dark:text-zinc-200 dark:hover:bg-[#282e39] radar:bg-[#0f2232] radar:border-cyan-500/30 radar:text-cyan-100 cursor-pointer"
          >
            {isExam || isSprint ? (
              <Home className="w-4 h-4" />
            ) : (
              <SlidersHorizontal className="w-4 h-4" />
            )}
            <span>{isExam || isSprint ? 'Back to Home' : 'Change Configuration'}</span>
          </button>
        </div>
      </div>

      {/* Answer Review with Filter Tabs */}
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-1">
          <h3 className="text-lg font-bold text-slate-900 dark:text-zinc-100 radar:text-cyan-50">
            Answer Review &amp; MATS References
          </h3>
          <div className="print:hidden inline-flex flex-wrap rounded-xl border p-1 bg-white border-slate-200 dark:bg-[#1b1f26] dark:border-zinc-800 radar:bg-[#0b1824] radar:border-cyan-500/25">
            {filterTabs.map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setReviewFilter(tab.id)}
                className={`px-3 py-1 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                  reviewFilter === tab.id
                    ? 'bg-sky-600 radar:bg-cyan-500 radar:text-slate-950 text-white'
                    : 'text-slate-600 hover:text-slate-900 dark:text-zinc-400 dark:hover:text-zinc-100 radar:text-cyan-200/70'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {filteredHistory.length === 0 ? (
          <div className="p-8 text-center rounded-2xl border text-sm bg-white border-slate-200 text-slate-500 dark:bg-[#1b1f26] dark:border-zinc-800 dark:text-zinc-400 radar:bg-[#0b1824] radar:border-cyan-500/25 radar:text-cyan-200/70">
            No items match the selected filter.
          </div>
        ) : (
          filteredHistory.map((item, idx) => {
            const itemTheme = getModuleTheme(item.module);
            return (
              <div
                key={`${item.questionId}-${idx}`}
                className={`review-item print-avoid-break p-5 rounded-2xl border transition-colors bg-white dark:bg-[#1b1f26] radar:bg-[#0b1824] ${
                  item.isCorrect
                    ? 'border-emerald-200/80 dark:border-emerald-500/25 radar:border-emerald-400/35'
                    : item.timedOut
                    ? 'border-amber-300/90 dark:border-amber-500/35'
                    : 'border-rose-200/80 dark:border-rose-500/30'
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`inline-flex items-center gap-1.5 text-xs font-bold px-2.5 py-0.5 rounded-full ${
                        item.isCorrect
                          ? 'bg-emerald-500/12 text-emerald-700 dark:text-emerald-300'
                          : item.timedOut
                          ? 'bg-amber-500/15 text-amber-800 dark:text-amber-300'
                          : 'bg-rose-500/12 text-rose-700 dark:text-rose-300'
                      }`}
                    >
                      {item.isCorrect ? (
                        <CheckCircle2 className="w-3.5 h-3.5" />
                      ) : item.timedOut ? (
                        <Timer className="w-3.5 h-3.5" />
                      ) : (
                        <XCircle className="w-3.5 h-3.5" />
                      )}
                      {item.isCorrect
                        ? 'Correct'
                        : item.timedOut
                        ? `Timed Out (${(isSprint ? SPRINT_CONFIG : EXAM_CONFIG).secondsPerQuestion}.0s)`
                        : 'Incorrect'}
                    </span>
                    <span
                      className={`inline-flex items-center gap-1 text-[11px] font-semibold px-2 py-0.5 rounded-full border ${itemTheme.badge}`}
                    >
                      <span className={`w-1.5 h-1.5 rounded-full ${itemTheme.dot}`} />
                      {item.module}
                    </span>
                    <span
                      className={`text-[11px] font-semibold px-2 py-0.5 rounded border ${getDifficultyBadgeClass(
                        item.difficulty
                      )}`}
                    >
                      {item.difficulty}
                    </span>
                    {typeof item.timeSpentMs === 'number' && (
                      <span className="inline-flex items-center gap-1 text-[11px] font-mono px-2 py-0.5 rounded bg-slate-100 text-slate-600 dark:bg-[#242933] dark:text-zinc-300 radar:bg-[#0f2232] radar:text-cyan-200/80">
                        <Clock className="w-3 h-3" />
                        {formatSeconds(item.timeSpentMs)}
                      </span>
                    )}
                  </div>
                  <span className="text-xs font-mono font-semibold text-sky-700 dark:text-sky-300 radar:text-cyan-300 bg-sky-50 dark:bg-sky-500/12 radar:bg-cyan-500/15 px-2 py-0.5 rounded">
                    {item.reference} • {item.questionId}
                  </span>
                </div>

                <p className="font-semibold text-sm sm:text-base mb-3 text-slate-900 dark:text-zinc-100 radar:text-cyan-50">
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
                          : item.timedOut
                          ? 'text-amber-700 dark:text-amber-300 italic font-medium'
                          : 'text-rose-700 dark:text-rose-300 font-semibold'
                      }
                    >
                      {item.timedOut || item.selectedText === null
                        ? 'Timed Out — No Answer Selected'
                        : item.selectedText}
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

                <div className="p-3 rounded-xl text-xs leading-relaxed bg-slate-50/90 text-slate-600 dark:bg-[#21262f] dark:text-zinc-300 radar:bg-[#0e2030] radar:text-cyan-100/80">
                  <strong>MATS Reference Rationale:</strong> {item.explanation}
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
