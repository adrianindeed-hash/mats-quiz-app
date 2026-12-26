import React from 'react';
import {
  Database,
  Percent,
  SlidersHorizontal,
  AlertTriangle,
  ShieldCheck,
  Play,
  Sparkles,
  FastForward,
} from 'lucide-react';
import {
  MATS_METADATA,
  MATS_MODULES,
  MODULE_PRESETS,
  DIFFICULTY_LEVELS,
  SESSION_SIZE_OPTIONS,
} from '../data/modules.js';
import { MODULE_COUNTS, MODULE_AMENDMENT_COUNTS, AMENDMENT_2026_COUNT } from '../data/index.js';

const FOUNDATIONS_MODULES = MATS_MODULES.filter((m) => m.group === 'Foundations');
const PART3_MODULES = MATS_MODULES.filter((m) => m.group === 'Part 3 — Air Traffic Management');

function ModuleCard({
  spec,
  isEnabled,
  weight,
  preview,
  onlyAmendment2026,
  onToggle,
  onWeightChange,
}) {
  const totalInModule = onlyAmendment2026
    ? MODULE_AMENDMENT_COUNTS[spec.id] || 0
    : MODULE_COUNTS[spec.id] || 0;

  return (
    <div
      className={`rounded-xl border p-4 transition-all ${
        isEnabled
          ? 'bg-sky-50/45 border-sky-200 dark:bg-[#21262f] dark:border-sky-500/35'
          : 'bg-slate-50/90 border-slate-200/80 opacity-65 dark:bg-[#171a20] dark:border-zinc-800/80 dark:opacity-60'
      }`}
    >
      <div className="flex items-start justify-between gap-2 mb-2">
        <label className="flex items-start gap-2.5 cursor-pointer select-none">
          <input
            type="checkbox"
            checked={isEnabled}
            onChange={() => onToggle(spec.id)}
            className="mt-1 w-4 h-4 rounded accent-sky-600 cursor-pointer"
          />
          <div>
            <div className="font-bold text-sm flex flex-wrap items-center gap-2 text-slate-900 dark:text-zinc-100">
              <span>{spec.partLabel}</span>
              <span className="text-[11px] font-mono px-2 py-0.5 rounded-full bg-white border border-slate-200/90 text-slate-600 dark:bg-[#282e39] dark:border-zinc-700/60 dark:text-zinc-300">
                {totalInModule} Qs
              </span>
            </div>
            <p className="text-xs mt-0.5 text-slate-600 dark:text-zinc-400">{spec.title}</p>
          </div>
        </label>
      </div>

      <div className="flex flex-wrap gap-1.5 mb-3 pl-6">
        {spec.sections.map((sec) => (
          <span
            key={sec}
            className="text-[10px] font-semibold px-2 py-0.5 rounded bg-white border border-slate-200/80 text-slate-500 dark:bg-[#282e39] dark:border-zinc-700/50 dark:text-zinc-400"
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
            step={5}
            aria-label={`${spec.partLabel} weight percentage`}
            disabled={!isEnabled}
            value={isEnabled ? weight : 0}
            onChange={(e) => onWeightChange(spec.id, e.target.value)}
            className="w-full accent-sky-600 cursor-pointer disabled:cursor-not-allowed"
          />
          <div className="flex items-center gap-1 shrink-0">
            <input
              type="number"
              min={0}
              max={100}
              aria-label={`${spec.partLabel} numeric weight`}
              disabled={!isEnabled}
              value={isEnabled ? weight : 0}
              onChange={(e) => onWeightChange(spec.id, e.target.value)}
              className="w-14 px-2 py-1 text-right text-xs font-mono font-bold rounded-lg border focus:outline-none focus:ring-2 focus:ring-sky-500/40 bg-white border-slate-300 text-slate-800 dark:bg-[#181b21] dark:border-zinc-700 dark:text-zinc-100"
            />
            <span className="text-xs font-bold text-slate-400">%</span>
          </div>
        </div>

        <div className="flex items-center justify-between text-[11px]">
          <span className="text-slate-500 dark:text-zinc-400">
            Effective:{' '}
            <strong className="text-sky-700 dark:text-sky-300">{preview.normalizedPct}%</strong>
          </span>
          <span className="text-slate-700 dark:text-zinc-300">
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
  onNormalizeWeights,
  onDistributeEqually,
  onApplyPreset,
  onSelectDifficulty,
  onToggleAmendmentOnly,
  onSelectSessionSize,
  onToggleAutoAdvance,
  onStartQuiz,
}) {
  return (
    <div className="space-y-7">
      {/* Hero Section */}
      <div className="text-center space-y-3.5 max-w-3xl mx-auto">
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-semibold tracking-wide uppercase border bg-sky-50 text-sky-700 border-sky-200/80 dark:bg-sky-500/10 dark:text-sky-300 dark:border-sky-500/25">
          <Database className="w-3.5 h-3.5" />
          <span>
            {totalBankCount} Verified Questions • {MATS_METADATA.edition}
          </span>
        </div>

        <h1 className="text-3xl sm:text-4xl md:text-5xl font-extrabold tracking-tight leading-tight text-slate-900 dark:text-zinc-100">
          ATS Proficiency &amp;{' '}
          <span className="bg-gradient-to-r from-sky-600 to-cyan-500 bg-clip-text text-transparent">
            MATS Question Bank
          </span>
        </h1>

        <p className="text-sm sm:text-base leading-relaxed text-slate-600 dark:text-zinc-400">
          Build custom assessments across <strong>Part 1, Part 2, and Part 3 Vol. I–V</strong>,
          adjust percentage weightings, filter by difficulty or{' '}
          <strong>August 2026 amendments</strong>, and drill verified ICAO Doc 4444 &amp; AirNav
          Indonesia procedures.
        </p>
      </div>

      {/* Configurator Card */}
      <div className="rounded-2xl border p-5 sm:p-7 transition-all bg-white border-slate-200/90 shadow-lg shadow-slate-200/40 dark:bg-[#1b1f26] dark:border-zinc-800/90 dark:shadow-xl dark:shadow-black/20">
        {/* Header Bar + Presets */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-4 mb-5 border-b border-slate-200/70 dark:border-zinc-800">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-lg bg-sky-50 text-sky-600 dark:bg-sky-500/12 dark:text-sky-300">
              <Percent className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-bold text-slate-900 dark:text-zinc-100">
                1. Select Modules &amp; Percentage Allocation
              </h2>
              <p className="text-xs text-slate-500 dark:text-zinc-400">
                Choose a preset or customize each MATS document&rsquo;s relative weight.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {MODULE_PRESETS.map((preset) => (
              <button
                key={preset.id}
                type="button"
                onClick={() => onApplyPreset(preset)}
                className="px-2.5 py-1.5 rounded-lg text-xs font-semibold border transition-colors bg-slate-50 border-slate-200 text-slate-700 hover:bg-sky-50 hover:text-sky-700 hover:border-sky-200 dark:bg-[#222730] dark:border-zinc-700/80 dark:text-zinc-200 dark:hover:border-sky-500/40 dark:hover:text-sky-300 cursor-pointer"
              >
                {preset.label}
              </button>
            ))}
            <button
              type="button"
              onClick={onNormalizeWeights}
              className="px-2.5 py-1.5 rounded-lg text-xs font-semibold border transition-colors bg-white border-slate-200 text-slate-700 hover:bg-slate-100 dark:bg-[#1e222a] dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-[#282e39] cursor-pointer"
            >
              Normalize 100%
            </button>
            <button
              type="button"
              onClick={onDistributeEqually}
              className="px-2.5 py-1.5 rounded-lg text-xs font-semibold border transition-colors bg-sky-50/80 border-sky-200/80 text-sky-700 hover:bg-sky-100/70 dark:bg-sky-500/10 dark:border-sky-500/25 dark:text-sky-300 dark:hover:bg-sky-500/20 cursor-pointer"
            >
              Equal Split
            </button>
          </div>
        </div>

        {/* Foundations Group */}
        <div className="mb-5">
          <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-zinc-400 mb-2.5">
            Foundations (Part 1 &amp; Part 2)
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {FOUNDATIONS_MODULES.map((spec) => (
              <ModuleCard
                key={spec.id}
                spec={spec}
                isEnabled={Boolean(enabledModules[spec.id])}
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
              />
            ))}
          </div>
        </div>

        {/* Part 3 Group */}
        <div className="mb-6">
          <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-zinc-400 mb-2.5">
            Part 3 — Air Traffic Management (Vol. I–V)
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {PART3_MODULES.map((spec) => (
              <ModuleCard
                key={spec.id}
                spec={spec}
                isEnabled={Boolean(enabledModules[spec.id])}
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
              />
            ))}
          </div>
        </div>

        {/* Total Weight Indicator Bar */}
        <div
          className={`rounded-xl border p-3.5 mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-2 ${
            allocationPreview.rawTotalWeight === 100
              ? 'bg-emerald-50/80 border-emerald-200/80 text-emerald-800 dark:bg-emerald-500/10 dark:border-emerald-500/25 dark:text-emerald-300'
              : 'bg-amber-50/80 border-amber-200/80 text-amber-800 dark:bg-amber-500/10 dark:border-amber-500/25 dark:text-amber-300'
          }`}
        >
          <div className="flex items-center gap-2 text-xs sm:text-sm font-medium">
            <SlidersHorizontal className="w-4 h-4 shrink-0" />
            <span>
              Total Input Weight: <strong>{allocationPreview.rawTotalWeight}%</strong>
              {allocationPreview.rawTotalWeight !== 100 &&
                allocationPreview.rawTotalWeight > 0 &&
                ' (Normalized proportionally to 100%)'}
            </span>
          </div>
          <div className="text-xs font-mono font-bold">
            Session Total: {allocationPreview.totalPlanned} / {sessionSize} Questions
          </div>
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
            onClick={onStartQuiz}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 px-7 py-3.5 rounded-xl bg-sky-600 hover:bg-sky-500 active:scale-[0.99] text-white font-semibold text-sm sm:text-base shadow-md shadow-sky-600/20 transition-all cursor-pointer"
          >
            <Play className="w-4 h-4 fill-current" />
            <span>Start Assessment ({allocationPreview.totalPlanned} Questions)</span>
          </button>
        </div>
      </div>
    </div>
  );
}
