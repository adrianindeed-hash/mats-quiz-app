import React, { lazy, Suspense } from 'react';
import {
  Database,
  Percent,
  SlidersHorizontal,
  AlertTriangle,
  ShieldCheck,
  Play,
  Sparkles,
  FastForward,
  ClipboardCheck,
  BookOpen,
  Lock,
  ArrowRight,
  Star,
  TrendingUp,
  Zap,
} from 'lucide-react';
import {
  MATS_METADATA,
  MATS_MODULES,
  MODULE_PRESETS,
  DIFFICULTY_LEVELS,
  SESSION_SIZE_OPTIONS,
  EXAM_CONFIG,
  SPRINT_CONFIG,
} from '../data/modules.js';
import { MODULE_COUNTS, MODULE_AMENDMENT_COUNTS, AMENDMENT_2026_COUNT } from '../data/bankStats.js';
import { summarizeLocalExamHistory } from '../utils/localStudy.js';
import { getModuleTheme } from '../utils/moduleTheme.js';

const MatsBrief = lazy(() => import('./MatsBrief.jsx'));

const FOUNDATIONS_MODULES = MATS_MODULES.filter((m) => m.group === 'Foundations');
const PART3_MODULES = MATS_MODULES.filter((m) => m.group === 'Part 3 — Air Traffic Management');
const DOCUMENT_PRESETS = MODULE_PRESETS.filter((p) => p.group !== 'unit');
const UNIT_PRESETS = MODULE_PRESETS.filter((p) => p.group === 'unit');

function ModuleCard({
  spec,
  isEnabled,
  isSoleActive,
  weight,
  preview,
  onlyAmendment2026,
  onToggle,
  onWeightChange,
  onOpenBrief,
}) {
  const totalInModule = onlyAmendment2026
    ? MODULE_AMENDMENT_COUNTS[spec.id] || 0
    : MODULE_COUNTS[spec.id] || 0;
  const sliderDisabled = !isEnabled || isSoleActive;
  const modTheme = getModuleTheme(spec.id);

  return (
    <div
      className={`rounded-xl border p-4 transition-all ${
        isEnabled
          ? `${modTheme.cardActive}`
          : 'bg-slate-50/90 border-slate-200/80 opacity-65 dark:bg-[#171a20] dark:border-zinc-800/80 dark:opacity-60 radar:bg-[#081521] radar:border-cyan-950'
      }`}
    >
      <div className="flex items-start justify-between gap-2 mb-2">
        <label className="flex items-start gap-2.5 cursor-pointer select-none">
          <input
            type="checkbox"
            checked={isEnabled}
            onChange={() => onToggle(spec.id)}
            className={`mt-1 w-4 h-4 rounded cursor-pointer ${modTheme.accentControl}`}
          />
          <div>
            <div className="font-bold text-sm flex flex-wrap items-center gap-2 text-slate-900 dark:text-zinc-100 radar:text-cyan-50">
              <span className={`w-2.5 h-2.5 rounded-full shrink-0 ${modTheme.dot}`} />
              <span>{spec.partLabel}</span>
              <span className="text-[11px] font-mono px-2 py-0.5 rounded-full bg-white border border-slate-200/90 text-slate-600 dark:bg-[#282e39] dark:border-zinc-700/60 dark:text-zinc-300 radar:bg-[#0e2030] radar:border-cyan-500/25 radar:text-cyan-200">
                {totalInModule} Qs
              </span>
            </div>
            <p className="text-xs mt-0.5 text-slate-600 dark:text-zinc-400 radar:text-cyan-200/70">
              {spec.title}
            </p>
          </div>
        </label>
        <button
          type="button"
          onClick={() => onOpenBrief(spec.id)}
          title={`Open MATS Brief for ${spec.partLabel}`}
          className="inline-flex items-center gap-1 shrink-0 px-2 py-1 rounded-lg border text-[11px] font-semibold transition-colors bg-white border-amber-200 text-amber-700 hover:bg-amber-50 dark:bg-[#282e39] dark:border-amber-500/35 dark:text-amber-300 dark:hover:bg-amber-500/15 radar:bg-[#0f2232] radar:border-amber-400/35 radar:text-amber-200 cursor-pointer"
        >
          <BookOpen className="w-3 h-3" />
          <span>Brief</span>
        </button>
      </div>

      <div className="flex flex-wrap gap-1.5 mb-3 pl-6">
        {spec.sections.map((sec) => (
          <span
            key={sec}
            className="text-[10px] font-semibold px-2 py-0.5 rounded bg-white border border-slate-200/80 text-slate-500 dark:bg-[#282e39] dark:border-zinc-700/50 dark:text-zinc-400 radar:bg-[#0e2030] radar:border-cyan-500/20 radar:text-cyan-200/70"
          >
            {sec}
          </span>
        ))}
      </div>

      <div className="pl-6 space-y-2">
        <div className="flex items-center gap-3">
          <input
            type="range"
            min={0}
            max={100}
            step={1}
            aria-label={`${spec.partLabel} weight percentage`}
            disabled={sliderDisabled}
            value={isEnabled ? weight : 0}
            onChange={(e) => onWeightChange(spec.id, e.target.value)}
            className={`w-full cursor-pointer disabled:cursor-not-allowed ${modTheme.accentControl}`}
          />
          <div className="flex items-center gap-1 shrink-0">
            <input
              type="number"
              min={0}
              max={100}
              step={1}
              aria-label={`${spec.partLabel} numeric weight`}
              disabled={sliderDisabled}
              value={isEnabled ? weight : 0}
              onChange={(e) => onWeightChange(spec.id, e.target.value)}
              className="w-14 px-2 py-1 text-right text-xs font-mono font-bold rounded-lg border focus:outline-none focus:ring-2 focus:ring-sky-500/40 bg-white border-slate-300 text-slate-800 dark:bg-[#181b21] dark:border-zinc-700 dark:text-zinc-100 radar:bg-[#081521] radar:border-cyan-500/30 radar:text-cyan-50 disabled:opacity-60"
            />
            <span className="text-xs font-bold text-slate-400">%</span>
          </div>
        </div>

        <div className="flex items-center justify-between text-[11px]">
          {isSoleActive ? (
            <span className={`inline-flex items-center gap-1 font-semibold ${modTheme.textAccent}`}>
              <Lock className="w-3 h-3" />
              Locked at 100%
            </span>
          ) : (
            <span className="text-slate-500 dark:text-zinc-400 radar:text-cyan-200/70">
              Share: <strong className={modTheme.textAccent}>{isEnabled ? weight : 0}%</strong>
            </span>
          )}
          <span className="text-slate-700 dark:text-zinc-300 radar:text-cyan-100">
            Quota: <strong>{preview.plannedCount}</strong>{' '}
            <span className="text-slate-400">({preview.availablePool} avail.)</span>
          </span>
        </div>
      </div>
    </div>
  );
}

export default function ConfigScreen({
  totalBankCount,
  homeMode,
  onSelectHomeMode,
  onEnterExamMode,
  briefModuleId,
  onSelectBriefModule,
  onOpenModuleBrief,
  onPracticeSingleModule,
  enabledModules,
  moduleWeights,
  selectedDifficulty,
  onlyAmendment2026,
  sessionSize,
  autoAdvance,
  allocationPreview,
  configError,
  onToggleModule,
  onWeightChange,
  onDistributeEqually,
  onApplyPreset,
  onSelectDifficulty,
  onToggleAmendmentOnly,
  onSelectSessionSize,
  onToggleAutoAdvance,
  onStartQuiz,
  mistakeCount = 0,
  onStartMistakeDrill,
  onClearMistakeBank,
  onPreloadExam,
  onPreloadPractice,
  startingSession = false,
  briefBookmarks = [],
  onToggleBriefBookmark,
  briefSavedOnly = false,
  onToggleBriefSavedOnly,
  onOpenSavedBrief,
  bookmarkedQuestionCount = 0,
  onStartBookmarkedDrill,
  localExamHistory = [],
  onOpenLocalProgress,
  sprintBest = { bestScorePct: 0, bestStreak: 0, attempts: 0 },
  onStartSpeedSprint,
}) {
  const activeCount = allocationPreview.activeModules.length;
  const localProgressSummary = summarizeLocalExamHistory(
    localExamHistory,
    EXAM_CONFIG.passingScorePct
  );

  return (
    <div className="space-y-7">
      {/* Hero Section */}
      <div className="text-center space-y-3.5 max-w-3xl mx-auto">
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-semibold tracking-wide uppercase border bg-sky-50/90 text-sky-700 border-sky-200/80 dark:bg-sky-500/10 dark:text-sky-300 dark:border-sky-500/25 radar:bg-emerald-500/15 radar:text-emerald-300 radar:border-emerald-400/35">
          <Database className="w-3.5 h-3.5" />
          <span>
            {totalBankCount} Verified Questions • {MATS_METADATA.edition}
          </span>
        </div>

        <h1 className="text-3xl sm:text-4xl md:text-5xl font-extrabold tracking-tight leading-tight text-slate-900 dark:text-zinc-100 radar:text-cyan-50">
          ATS Proficiency &amp;{' '}
          <span className="bg-gradient-to-r from-sky-600 via-cyan-500 to-emerald-500 radar:from-emerald-400 radar:via-cyan-400 radar:to-sky-400 bg-clip-text text-transparent">
            MATS Assessment
          </span>
        </h1>

        <p className="text-sm sm:text-base leading-relaxed text-slate-600 dark:text-zinc-400 radar:text-cyan-100/75">
          Study concise <strong>MATS Brief</strong> references across all 7 modules, drill a custom{' '}
          <strong>Practice Mix</strong> with auto-balanced 100% sliders, then enter the focused{' '}
          <strong>50-question Exam Mode</strong> (15s/Q).
        </p>
      </div>

      {/* Mode Switcher — Learning Flow: MATS Brief -> Practice -> Exam */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5 max-w-4xl mx-auto">
        <button
          type="button"
          onClick={() => onSelectHomeMode('brief')}
          className={`p-4 rounded-2xl border-2 text-left transition-all cursor-pointer flex items-start gap-3 ${
            homeMode === 'brief'
              ? 'bg-amber-50/85 border-amber-500 shadow-md shadow-amber-500/15 dark:bg-amber-500/10 dark:border-amber-500/70 radar:bg-amber-500/12 radar:border-amber-400/70'
              : 'bg-white border-slate-200/90 hover:border-amber-300 dark:bg-[#1b1f26] dark:border-zinc-800 dark:hover:border-amber-500/40 radar:bg-[#0b1824] radar:border-cyan-500/20 radar:hover:border-amber-400/50'
          }`}
        >
          <div
            className={`p-2.5 rounded-xl shrink-0 ${
              homeMode === 'brief'
                ? 'bg-gradient-to-br from-amber-500 to-orange-500 text-white shadow-sm'
                : 'bg-slate-100 text-slate-600 dark:bg-[#242933] dark:text-zinc-300 radar:bg-[#0f2232] radar:text-cyan-200'
            }`}
          >
            <BookOpen className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <div className="font-bold text-sm text-slate-900 dark:text-zinc-100 radar:text-cyan-50 flex flex-wrap items-center gap-1.5">
              <span>MATS Brief</span>
              <span className="text-[10px] font-mono uppercase px-1.5 py-0.5 rounded bg-amber-50 text-amber-700 border border-amber-200 dark:bg-amber-500/15 dark:text-amber-300 dark:border-amber-500/30">
                7 Modules • 73 Topics
              </span>
            </div>
            <p className="text-xs mt-1 text-slate-600 dark:text-zinc-400 radar:text-cyan-100/70">
              Complete ICAO English ATC handbook, tables, unit filters &amp; quick jump.
            </p>
          </div>
        </button>

        <button
          type="button"
          onClick={() => onSelectHomeMode('practice')}
          onMouseEnter={() => onPreloadPractice?.()}
          onFocus={() => onPreloadPractice?.()}
          className={`p-4 rounded-2xl border-2 text-left transition-all cursor-pointer flex items-start gap-3 ${
            homeMode === 'practice'
              ? 'bg-sky-50/85 border-sky-500 shadow-md shadow-sky-500/15 dark:bg-sky-500/10 dark:border-sky-500/70 radar:bg-cyan-500/12 radar:border-cyan-400/70'
              : 'bg-white border-slate-200/90 hover:border-sky-300 dark:bg-[#1b1f26] dark:border-zinc-800 dark:hover:border-sky-500/40 radar:bg-[#0b1824] radar:border-cyan-500/20 radar:hover:border-cyan-400/50'
          }`}
        >
          <div
            className={`p-2.5 rounded-xl shrink-0 ${
              homeMode === 'practice'
                ? 'bg-gradient-to-br from-sky-600 to-cyan-500 text-white shadow-sm'
                : 'bg-slate-100 text-slate-600 dark:bg-[#242933] dark:text-zinc-300 radar:bg-[#0f2232] radar:text-cyan-200'
            }`}
          >
            <SlidersHorizontal className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <div className="font-bold text-sm text-slate-900 dark:text-zinc-100 radar:text-cyan-50 flex flex-wrap items-center gap-1.5">
              <span>Practice Mode</span>
              <span className="text-[10px] font-mono uppercase px-1.5 py-0.5 rounded bg-emerald-50 text-emerald-700 border border-emerald-200 dark:bg-emerald-500/15 dark:text-emerald-300 dark:border-emerald-500/30">
                Custom Mix
              </span>
            </div>
            <p className="text-xs mt-1 text-slate-600 dark:text-zinc-400 radar:text-cyan-100/70">
              Auto-balanced 100% sliders, instant rationale &amp; mistake drill.
            </p>
          </div>
        </button>

        <button
          type="button"
          onClick={() => onEnterExamMode?.()}
          onMouseEnter={() => onPreloadExam?.()}
          onFocus={() => onPreloadExam?.()}
          className="group p-4 rounded-2xl border-2 text-left transition-all cursor-pointer flex items-start gap-3 bg-white border-slate-200/90 hover:border-rose-400 hover:bg-rose-50/40 dark:bg-[#1b1f26] dark:border-zinc-800 dark:hover:border-rose-500/60 dark:hover:bg-rose-950/15 radar:bg-[#0b1824] radar:border-cyan-500/20 radar:hover:border-rose-400/60 radar:hover:bg-rose-950/20"
        >
          <div className="p-2.5 rounded-xl shrink-0 bg-rose-50 text-rose-600 group-hover:bg-gradient-to-br group-hover:from-rose-500 group-hover:to-pink-600 group-hover:text-white transition-all dark:bg-rose-500/15 dark:text-rose-300">
            <ClipboardCheck className="w-5 h-5" />
          </div>
          <div className="min-w-0 flex-1">
            <div className="font-bold text-sm text-slate-900 dark:text-zinc-100 radar:text-cyan-50 flex flex-wrap items-center gap-1.5">
              <span>Exam Mode</span>
              <span className="text-[10px] font-mono uppercase px-1.5 py-0.5 rounded bg-rose-50 text-rose-700 border border-rose-200 dark:bg-rose-500/15 dark:text-rose-300 dark:border-rose-500/30">
                50 Qs • 15s
              </span>
            </div>
            <p className="text-xs mt-1 text-slate-600 dark:text-zinc-400 radar:text-cyan-100/70">
              Blind timed assessment across all 7 modules &amp; difficulty levels.
            </p>
            <span className="mt-1.5 inline-flex items-center gap-1 text-[11px] font-bold text-rose-600 dark:text-rose-400 group-hover:translate-x-0.5 transition-transform">
              <span>Masuk Ruang Ujian</span>
              <ArrowRight className="w-3 h-3" />
            </span>
          </div>
        </button>
      </div>

      {/* Compact Study Utilities Strip (Local-only progress, Speed Sprint & bookmarks) */}
      <div className="flex flex-wrap items-center justify-center gap-2 max-w-4xl mx-auto">
        {onStartSpeedSprint && (
          <button
            type="button"
            disabled={startingSession}
            onMouseEnter={() => onPreloadPractice?.()}
            onFocus={() => onPreloadPractice?.()}
            onClick={onStartSpeedSprint}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-bold text-white bg-gradient-to-r from-violet-600 via-purple-600 to-fuchsia-600 hover:from-violet-500 hover:via-purple-500 hover:to-fuchsia-500 shadow-sm shadow-violet-500/25 transition-all cursor-pointer disabled:opacity-60 disabled:cursor-wait"
          >
            <Zap className="w-3.5 h-3.5 fill-current" />
            <span>
              Speed Sprint ({SPRINT_CONFIG.totalQuestions}Q • {SPRINT_CONFIG.secondsPerQuestion}s)
              {sprintBest.attempts > 0 ? ` • Best ${sprintBest.bestScorePct}%` : ''}
            </span>
          </button>
        )}

        <button
          type="button"
          onClick={onOpenLocalProgress}
          className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full border text-xs font-semibold transition-colors bg-white border-slate-200/90 text-slate-700 hover:border-sky-300 hover:bg-sky-50/70 dark:bg-[#1b1f26] dark:border-zinc-800 dark:text-zinc-200 dark:hover:border-sky-500/40 radar:bg-[#0b1824] radar:border-cyan-500/25 radar:text-cyan-100 radar:hover:border-cyan-400/50 cursor-pointer"
        >
          <TrendingUp className="w-3.5 h-3.5 text-sky-600 dark:text-sky-400 radar:text-emerald-300" />
          <span>
            {localProgressSummary.totalAttempts > 0
              ? `Progres Saya • ${localProgressSummary.totalAttempts} Ujian • Terbaik ${localProgressSummary.bestScorePct}%`
              : 'Progres Saya (Lokal)'}
          </span>
        </button>

        {briefBookmarks.length > 0 && (
          <button
            type="button"
            onClick={onOpenSavedBrief}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border text-xs font-semibold transition-colors bg-amber-50/90 border-amber-200/90 text-amber-800 hover:bg-amber-100/80 dark:bg-amber-500/12 dark:border-amber-500/35 dark:text-amber-300 dark:hover:bg-amber-500/20 cursor-pointer"
          >
            <Star className="w-3.5 h-3.5 fill-current" />
            <span>Brief ({briefBookmarks.length})</span>
          </button>
        )}

        {bookmarkedQuestionCount > 0 && (
          <button
            type="button"
            disabled={startingSession}
            onClick={onStartBookmarkedDrill}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border text-xs font-semibold transition-colors bg-amber-50/90 border-amber-200/90 text-amber-800 hover:bg-amber-100/80 dark:bg-amber-500/12 dark:border-amber-500/35 dark:text-amber-300 dark:hover:bg-amber-500/20 cursor-pointer disabled:opacity-60"
          >
            <Star className="w-3.5 h-3.5 fill-current" />
            <span>Soal Ditandai ({bookmarkedQuestionCount})</span>
          </button>
        )}
      </div>

      {/* MATS BRIEF PANEL (Default Home Tab) */}
      {homeMode === 'brief' && (
        <Suspense
          fallback={
            <div className="rounded-2xl border p-8 text-center text-sm text-slate-500 dark:text-zinc-400 bg-white border-slate-200 dark:bg-[#1b1f26] dark:border-zinc-800 radar:bg-[#0b1824] radar:border-cyan-500/25">
              Loading MATS Brief reference notes...
            </div>
          }
        >
          <MatsBrief
            activeModuleId={briefModuleId}
            onSelectModule={onSelectBriefModule}
            onPracticeModule={onPracticeSingleModule}
            briefBookmarks={briefBookmarks}
            onToggleBriefBookmark={onToggleBriefBookmark}
            savedOnly={briefSavedOnly}
            onToggleSavedOnly={onToggleBriefSavedOnly}
          />
        </Suspense>
      )}

      {/* PRACTICE MODE PANEL */}
      {homeMode === 'practice' && (
        <div className="rounded-2xl border p-5 sm:p-7 transition-all bg-white border-slate-200/90 shadow-lg shadow-slate-200/40 dark:bg-[#1b1f26] dark:border-zinc-800/90 dark:shadow-xl dark:shadow-black/20 radar:bg-[#0b1824] radar:border-cyan-500/25">
          {/* Header Bar + Stacked Presets */}
          <div className="space-y-3 pb-4 mb-5 border-b border-slate-200/70 dark:border-zinc-800">
            <div className="flex items-center gap-2.5">
              <div className="p-2 rounded-lg bg-sky-50 text-sky-600 dark:bg-sky-500/12 dark:text-sky-300 shrink-0">
                <Percent className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-base sm:text-lg font-bold text-slate-900 dark:text-zinc-100">
                  1. Select Modules &amp; Auto-Balanced Weights (100%)
                </h2>
                <p className="text-xs text-slate-500 dark:text-zinc-400">
                  Raising one module automatically lowers the others so the total stays 100%.
                </p>
              </div>
            </div>

            <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-2.5 pt-3 border-t border-slate-100 dark:border-zinc-800/70">
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-zinc-500 mr-0.5 whitespace-nowrap">
                  Scope:
                </span>
                {DOCUMENT_PRESETS.map((preset) => (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => onApplyPreset(preset)}
                    className="whitespace-nowrap px-2.5 py-1.5 rounded-lg text-xs font-semibold border transition-colors bg-slate-50 border-slate-200 text-slate-700 hover:bg-sky-50 hover:text-sky-700 hover:border-sky-200 dark:bg-[#222730] dark:border-zinc-700/80 dark:text-zinc-200 dark:hover:border-sky-500/40 dark:hover:text-sky-300 cursor-pointer"
                  >
                    {preset.label}
                  </button>
                ))}
                <button
                  type="button"
                  onClick={onDistributeEqually}
                  className="whitespace-nowrap px-2.5 py-1.5 rounded-lg text-xs font-semibold border transition-colors bg-sky-50/80 border-sky-200/80 text-sky-700 hover:bg-sky-100/70 dark:bg-sky-500/10 dark:border-sky-500/25 dark:text-sky-300 dark:hover:bg-sky-500/20 cursor-pointer"
                >
                  Equal Split
                </button>
              </div>
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-zinc-500 mr-0.5 whitespace-nowrap">
                  ATC Unit:
                </span>
                {UNIT_PRESETS.map((preset) => (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => onApplyPreset(preset)}
                    className="whitespace-nowrap px-2.5 py-1.5 rounded-lg text-xs font-semibold border transition-colors bg-indigo-50/80 border-indigo-200/90 text-indigo-700 hover:bg-indigo-100/80 dark:bg-indigo-500/12 dark:border-indigo-500/35 dark:text-indigo-300 dark:hover:bg-indigo-500/20 cursor-pointer"
                  >
                    {preset.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Speed Sprint Warmup Banner */}
          {onStartSpeedSprint && (
            <div className="mb-5 p-4 rounded-xl border flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-gradient-to-r from-violet-50/90 via-sky-50/80 to-cyan-50/80 border-violet-200/90 dark:from-violet-950/35 dark:via-sky-950/25 dark:to-cyan-950/25 dark:border-violet-500/35 radar:from-violet-950/40 radar:via-[#0b1824] radar:to-cyan-950/40 radar:border-violet-400/40">
              <div className="flex items-start sm:items-center gap-3 text-xs sm:text-sm text-slate-800 dark:text-zinc-100 radar:text-cyan-50">
                <div className="p-2 rounded-xl bg-gradient-to-br from-violet-600 to-fuchsia-600 text-white shadow-sm shrink-0">
                  <Zap className="w-4 h-4 fill-current" />
                </div>
                <div>
                  <div className="font-bold flex flex-wrap items-center gap-2">
                    <span>Speed Sprint Warmup ({SPRINT_CONFIG.totalQuestions}Q × {SPRINT_CONFIG.secondsPerQuestion}s)</span>
                    {sprintBest.attempts > 0 && (
                      <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-full bg-violet-100 text-violet-800 dark:bg-violet-500/25 dark:text-violet-200">
                        Best {sprintBest.bestScorePct}% • Streak {sprintBest.bestStreak}
                      </span>
                    )}
                  </div>
                  <p className="text-[11px] sm:text-xs text-slate-600 dark:text-zinc-400 radar:text-cyan-200/70 mt-0.5">
                    Covers all 7 MATS modules with instant rationale, live streak &amp; circular countdown timer.
                  </p>
                </div>
              </div>
              <button
                type="button"
                disabled={startingSession}
                onMouseEnter={() => onPreloadPractice?.()}
                onFocus={() => onPreloadPractice?.()}
                onClick={onStartSpeedSprint}
                className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl text-white text-xs font-bold bg-gradient-to-r from-violet-600 to-fuchsia-600 hover:from-violet-500 hover:to-fuchsia-500 shadow-sm shadow-violet-500/25 transition-all cursor-pointer shrink-0 disabled:opacity-60 disabled:cursor-wait"
              >
                <Play className="w-3 h-3 fill-current" />
                <span>{startingSession ? 'Loading...' : `Mulai Speed Sprint (${SPRINT_CONFIG.totalQuestions}Q)`}</span>
              </button>
            </div>
          )}

          {/* Personal Mistake Bank Strip (Practice Mode only) */}
          {mistakeCount > 0 && (
            <div className="mb-5 p-3.5 rounded-xl border flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-rose-50/75 border-rose-200/90 dark:bg-rose-950/25 dark:border-rose-500/35">
              <div className="flex items-start sm:items-center gap-2.5 text-xs sm:text-sm text-rose-900 dark:text-rose-200">
                <AlertTriangle className="w-4 h-4 text-rose-500 shrink-0 mt-0.5 sm:mt-0" />
                <span>
                  <strong>Personal Mistake Bank:</strong> {mistakeCount} previously missed question
                  {mistakeCount === 1 ? '' : 's'} saved on this device.
                </span>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  disabled={startingSession}
                  onMouseEnter={() => onPreloadPractice?.()}
                  onFocus={() => onPreloadPractice?.()}
                  onClick={onStartMistakeDrill}
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-500 text-white text-xs font-semibold shadow-xs transition-colors cursor-pointer disabled:opacity-60 disabled:cursor-wait"
                >
                  <Play className="w-3 h-3 fill-current" />
                  <span>
                    {startingSession ? 'Loading...' : `Drill Mistakes (${mistakeCount} Qs)`}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={onClearMistakeBank}
                  className="px-2.5 py-1.5 rounded-lg border text-xs font-semibold transition-colors bg-white/80 border-rose-200 text-rose-700 hover:bg-white dark:bg-[#23191d] dark:border-rose-500/35 dark:text-rose-300 cursor-pointer"
                >
                  Clear
                </button>
              </div>
            </div>
          )}

          {/* Bookmarked Practice Questions Strip */}
          {bookmarkedQuestionCount > 0 && (
            <div className="mb-5 p-3.5 rounded-xl border flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-amber-50/75 border-amber-200/90 dark:bg-amber-950/20 dark:border-amber-500/35">
              <div className="flex items-start sm:items-center gap-2.5 text-xs sm:text-sm text-amber-900 dark:text-amber-200">
                <Star className="w-4 h-4 text-amber-500 fill-current shrink-0 mt-0.5 sm:mt-0" />
                <span>
                  <strong>Soal Ditandai:</strong> {bookmarkedQuestionCount} bookmarked question
                  {bookmarkedQuestionCount === 1 ? '' : 's'} saved on this device.
                </span>
              </div>
              <button
                type="button"
                disabled={startingSession}
                onMouseEnter={() => onPreloadPractice?.()}
                onFocus={() => onPreloadPractice?.()}
                onClick={onStartBookmarkedDrill}
                className="inline-flex items-center justify-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-white text-xs font-semibold shadow-xs transition-colors cursor-pointer shrink-0 disabled:opacity-60 disabled:cursor-wait"
              >
                <Play className="w-3 h-3 fill-current" />
                <span>
                  {startingSession
                    ? 'Loading...'
                    : `Drill Bookmarked (${bookmarkedQuestionCount} Qs)`}
                </span>
              </button>
            </div>
          )}

          {/* Foundations Group */}
          <div className="mb-5">
            <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-zinc-400 mb-2.5">
              Foundations (Part 1 &amp; Part 2)
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {FOUNDATIONS_MODULES.map((spec) => {
                const isEnabled = Boolean(enabledModules[spec.id]);
                return (
                  <ModuleCard
                    key={spec.id}
                    spec={spec}
                    isEnabled={isEnabled}
                    isSoleActive={isEnabled && activeCount === 1}
                    weight={moduleWeights[spec.id] || 0}
                    onlyAmendment2026={onlyAmendment2026}
                    preview={
                      allocationPreview.breakdown[spec.id] || {
                        normalizedPct: 0,
                        plannedCount: 0,
                        availablePool: 0,
                      }
                    }
                    onToggle={onToggleModule}
                    onWeightChange={onWeightChange}
                    onOpenBrief={onOpenModuleBrief}
                  />
                );
              })}
            </div>
          </div>

          {/* Part 3 Group */}
          <div className="mb-6">
            <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-zinc-400 mb-2.5">
              Part 3 — Air Traffic Management (Vol. I–V)
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {PART3_MODULES.map((spec) => {
                const isEnabled = Boolean(enabledModules[spec.id]);
                return (
                  <ModuleCard
                    key={spec.id}
                    spec={spec}
                    isEnabled={isEnabled}
                    isSoleActive={isEnabled && activeCount === 1}
                    weight={moduleWeights[spec.id] || 0}
                    onlyAmendment2026={onlyAmendment2026}
                    preview={
                      allocationPreview.breakdown[spec.id] || {
                        normalizedPct: 0,
                        plannedCount: 0,
                        availablePool: 0,
                      }
                    }
                    onToggle={onToggleModule}
                    onWeightChange={onWeightChange}
                    onOpenBrief={onOpenModuleBrief}
                  />
                );
              })}
            </div>
          </div>

          {/* Total Weight Indicator Bar + Stacked Multicolor Distribution Bar */}
          <div
            className={`rounded-xl border p-3.5 mb-6 space-y-2.5 ${
              activeCount > 0 && allocationPreview.rawTotalWeight === 100
                ? 'bg-emerald-50/80 border-emerald-200/80 text-emerald-800 dark:bg-emerald-500/10 dark:border-emerald-500/25 dark:text-emerald-300 radar:bg-emerald-950/35 radar:border-emerald-400/35'
                : 'bg-amber-50/80 border-amber-200/80 text-amber-800 dark:bg-amber-500/10 dark:border-amber-500/25 dark:text-amber-300'
            }`}
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-xs sm:text-sm font-medium">
                <SlidersHorizontal className="w-4 h-4 shrink-0" />
                <span>
                  Total Weight: <strong>{allocationPreview.rawTotalWeight}%</strong>
                  {activeCount > 0
                    ? ' (Auto-Balanced)'
                    : ' — Select at least one MATS module'}
                </span>
              </div>
              <div className="text-xs font-mono font-bold">
                Session Total: {allocationPreview.totalPlanned} / {sessionSize} Questions
              </div>
            </div>

            {activeCount > 0 && (
              <div
                className="flex w-full h-2.5 rounded-full overflow-hidden bg-white/80 dark:bg-zinc-900/60 radar:bg-[#081521]"
                aria-label="Color-coded module weight distribution"
              >
                {MATS_MODULES.map((mod) => {
                  const pct = enabledModules[mod.id] ? moduleWeights[mod.id] || 0 : 0;
                  if (pct <= 0) return null;
                  const modTheme = getModuleTheme(mod.id);
                  return (
                    <div
                      key={mod.id}
                      title={`${mod.partLabel}: ${pct}%`}
                      className={`h-full transition-all duration-300 ${modTheme.barFill}`}
                      style={{ width: `${pct}%` }}
                    />
                  );
                })}
              </div>
            )}
          </div>

          {/* Difficulty, Session Size & Options */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 pt-2">
            <div>
              <span className="block text-xs font-bold uppercase tracking-wider mb-2 text-slate-500 dark:text-zinc-400">
                2. Filter by Difficulty Level
              </span>
              <div className="grid grid-cols-2 gap-2">
                {DIFFICULTY_LEVELS.map((lvl) => {
                  const active = selectedDifficulty === lvl.id;
                  return (
                    <button
                      key={lvl.id}
                      type="button"
                      onClick={() => onSelectDifficulty(lvl.id)}
                      className={`px-3 py-2.5 rounded-xl border text-xs font-semibold text-left transition-all cursor-pointer ${
                        active
                          ? 'bg-sky-600 border-sky-600 text-white shadow-sm'
                          : 'bg-slate-50/90 border-slate-200 text-slate-700 hover:bg-slate-100 dark:bg-[#21262f] dark:border-zinc-800 dark:text-zinc-300 dark:hover:border-zinc-700'
                      }`}
                    >
                      {lvl.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <span className="block text-xs font-bold uppercase tracking-wider mb-2 text-slate-500 dark:text-zinc-400">
                3. Questions per Session
              </span>
              <div className="grid grid-cols-5 gap-2">
                {SESSION_SIZE_OPTIONS.map((count) => {
                  const active = sessionSize === count;
                  return (
                    <button
                      key={count}
                      type="button"
                      onClick={() => onSelectSessionSize(count)}
                      className={`py-2.5 rounded-xl border text-xs font-bold transition-all cursor-pointer ${
                        active
                          ? 'bg-sky-600 border-sky-600 text-white shadow-sm'
                          : 'bg-slate-50/90 border-slate-200 text-slate-700 hover:bg-slate-100 dark:bg-[#21262f] dark:border-zinc-800 dark:text-zinc-300 dark:hover:border-zinc-700'
                      }`}
                    >
                      {count}
                    </button>
                  );
                })}
              </div>
              <p className="text-[11px] mt-2 text-slate-500 dark:text-zinc-400">
                Est. duration: ~{Math.round(allocationPreview.totalPlanned * 1.1)} mins • Options
                shuffled automatically.
              </p>
            </div>
          </div>

          {/* Toggle Preferences Row */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-5">
            <label className="flex items-center justify-between gap-3 p-3.5 rounded-xl border cursor-pointer select-none transition-colors bg-slate-50/80 border-slate-200 hover:border-sky-300 dark:bg-[#21262f] dark:border-zinc-800 dark:hover:border-sky-500/40">
              <span className="flex items-center gap-2.5 text-xs sm:text-sm font-medium text-slate-700 dark:text-zinc-200">
                <Sparkles className="w-4 h-4 text-sky-500 shrink-0" />
                <span>
                  Apr/Aug 2026 Amendments Only{' '}
                  <span className="text-[11px] font-mono text-slate-400">
                    ({AMENDMENT_2026_COUNT} Qs)
                  </span>
                </span>
              </span>
              <input
                type="checkbox"
                checked={onlyAmendment2026}
                onChange={onToggleAmendmentOnly}
                className="w-4 h-4 accent-sky-600 cursor-pointer shrink-0"
              />
            </label>

            <label className="flex items-center justify-between gap-3 p-3.5 rounded-xl border cursor-pointer select-none transition-colors bg-slate-50/80 border-slate-200 hover:border-sky-300 dark:bg-[#21262f] dark:border-zinc-800 dark:hover:border-sky-500/40">
              <span className="flex items-center gap-2.5 text-xs sm:text-sm font-medium text-slate-700 dark:text-zinc-200">
                <FastForward className="w-4 h-4 text-emerald-500 shrink-0" />
                <span>Auto-Advance (5s after reading)</span>
              </span>
              <input
                type="checkbox"
                checked={autoAdvance}
                onChange={onToggleAutoAdvance}
                className="w-4 h-4 accent-emerald-600 cursor-pointer shrink-0"
              />
            </label>
          </div>

          {/* Validation Error */}
          {configError && (
            <div
              role="alert"
              className="mt-5 p-3 rounded-xl bg-rose-500/10 border border-rose-500/25 text-rose-700 dark:text-rose-400 text-xs sm:text-sm font-medium flex items-center gap-2"
            >
              <AlertTriangle className="w-4 h-4 shrink-0" />
              <span>{configError}</span>
            </div>
          )}

          {/* Start Button */}
          <div className="mt-7 flex flex-col sm:flex-row items-center justify-between gap-4 pt-5 border-t border-slate-200/70 dark:border-zinc-800">
            <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-zinc-400">
              <ShieldCheck className="w-4 h-4 text-emerald-500 shrink-0" />
              <span>
                Reference: MATS {MATS_METADATA.edition} (Eff. {MATS_METADATA.effectiveLabel}) • ICAO
                Doc 4444
              </span>
            </div>

            <button
              type="button"
              disabled={startingSession}
              onMouseEnter={() => onPreloadPractice?.()}
              onFocus={() => onPreloadPractice?.()}
              onClick={onStartQuiz}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 px-7 py-3.5 rounded-xl bg-sky-600 hover:bg-sky-500 active:scale-[0.99] text-white font-semibold text-sm sm:text-base shadow-md shadow-sky-600/20 transition-all cursor-pointer disabled:opacity-60 disabled:cursor-wait"
            >
              <Play className="w-4 h-4 fill-current" />
              <span>
                {startingSession
                  ? 'Loading questions...'
                  : `Start Practice (${allocationPreview.totalPlanned} Questions)`}
              </span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
