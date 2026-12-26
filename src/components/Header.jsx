import React from 'react';
import { Radar, Sun, Moon, Download, Check, MonitorDown, BarChart3 } from 'lucide-react';
import { MATS_METADATA } from '../data/modules.js';

export default function Header({
  questionCount,
  darkMode,
  onToggleTheme,
  isInstalled,
  isOfflineReady,
  onInstallClick,
  onExportJson,
  onOpenAdmin,
  onLogoClick,
}) {
  return (
    <header className="sticky top-0 z-30 border-b backdrop-blur-md transition-colors bg-white/90 border-slate-200/80 dark:bg-[#181b21]/90 dark:border-zinc-800/80">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-2 sm:gap-3">
        <button
          type="button"
          onClick={onLogoClick}
          className="flex items-center gap-2.5 sm:gap-3 text-left group focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 rounded-xl cursor-pointer min-w-0"
          title="Return to Main Configuration"
        >
          <div className="relative flex items-center justify-center w-10 h-10 rounded-xl bg-sky-600/95 text-white shadow-md shadow-sky-600/15 group-hover:bg-sky-500 transition-colors shrink-0">
            <Radar className="w-5 h-5" />
            <span
              className="absolute -top-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-emerald-400 ring-2 ring-white dark:ring-[#181b21]"
              title={isOfflineReady ? 'Offline cache active' : 'Online mode'}
            />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span className="font-bold tracking-tight text-sm sm:text-base text-slate-900 dark:text-zinc-100">
                ATS SWORD
              </span>
              <span className="hidden sm:inline-block text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-full bg-sky-50 text-sky-700 border border-sky-200/80 dark:bg-sky-500/12 dark:text-sky-300 dark:border-sky-500/25">
                {MATS_METADATA.effectiveLabel} • ICAO
              </span>
            </div>
            <p className="text-[11px] sm:text-xs text-slate-500 dark:text-zinc-400 truncate">
              MATS 1st Ed. • Part 1, 2 &amp; Part 3 Vol. I–V ({questionCount} Qs)
            </p>
          </div>
        </button>

        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          {!isInstalled ? (
            <button
              type="button"
              onClick={onInstallClick}
              title="Install App on Phone, Tablet, iPad, or Desktop"
              className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-2 rounded-xl bg-sky-600 hover:bg-sky-500 text-white text-xs font-semibold shadow-sm transition-colors cursor-pointer"
            >
              <MonitorDown className="w-3.5 h-3.5" />
              <span className="hidden md:inline">Install App</span>
            </button>
          ) : (
            <span className="hidden lg:inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-xs font-semibold border bg-emerald-50 border-emerald-200 text-emerald-700 dark:bg-emerald-500/10 dark:border-emerald-500/25 dark:text-emerald-300">
              <Check className="w-3.5 h-3.5" />
              <span>Installed</span>
            </span>
          )}

          <button
            type="button"
            onClick={onOpenAdmin}
            title="Admin Rekap — Exam Results Dashboard"
            aria-label="Open admin exam results dashboard"
            className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-2 rounded-xl border text-xs font-semibold transition-colors bg-white border-slate-200/90 text-indigo-700 hover:bg-indigo-50/70 shadow-xs dark:bg-[#1e222a] dark:border-zinc-800 dark:text-indigo-300 dark:hover:bg-[#252a34] cursor-pointer"
          >
            <BarChart3 className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Rekap</span>
          </button>

          <button
            type="button"
            onClick={onExportJson}
            title="Export Full Unique JSON Question Bank"
            aria-label={`Export JSON database (${questionCount} questions)`}
            className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-2 rounded-xl border text-xs font-semibold transition-colors bg-white border-slate-200/90 text-emerald-700 hover:bg-emerald-50/70 shadow-xs dark:bg-[#1e222a] dark:border-zinc-800 dark:text-emerald-300 dark:hover:bg-[#252a34] cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span className="hidden md:inline">Export ({questionCount})</span>
          </button>

          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={darkMode ? 'Switch to light theme' : 'Switch to dark theme'}
            title={darkMode ? 'Switch to light theme' : 'Switch to dark theme'}
            className="p-2 rounded-xl border transition-colors bg-white border-slate-200/90 text-slate-600 hover:bg-slate-100 shadow-xs dark:bg-[#1e222a] dark:border-zinc-800 dark:text-amber-300 dark:hover:bg-[#252a34] cursor-pointer"
          >
            {darkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>
        </div>
      </div>
    </header>
  );
}
