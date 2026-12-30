import React, { useRef } from 'react';
import { Radar, Sun, Moon, Radio, Check, MonitorDown } from 'lucide-react';
import { MATS_METADATA } from '../data/modules.js';

const SECRET_TAP_COUNT = 5;
const SECRET_TAP_WINDOW_MS = 2500;

function getThemeButtonMeta(theme) {
  if (theme === 'radar') {
    return {
      label: 'Radar',
      nextLabel: 'Theme: Radar Night — switch to Light',
      Icon: Radio,
      className:
        'bg-[#0a1d2c] border-cyan-500/45 text-emerald-300 hover:bg-[#0f293c] shadow-sm shadow-cyan-500/15',
    };
  }
  if (theme === 'dark') {
    return {
      label: 'Dark',
      nextLabel: 'Theme: Dark — switch to Radar Night',
      Icon: Moon,
      className:
        'bg-[#1e222a] border-zinc-800 text-amber-300 hover:bg-[#252a34]',
    };
  }
  return {
    label: 'Light',
    nextLabel: 'Theme: Light — switch to Dark',
    Icon: Sun,
    className:
      'bg-white border-slate-200/90 text-amber-500 hover:bg-slate-100 shadow-xs',
  };
}

export default function Header({
  questionCount,
  theme,
  darkMode,
  onToggleTheme,
  isInstalled,
  isOfflineReady,
  onInstallClick,
  onLogoClick,
  allowSecretTap = false,
  onSecretAdminOpen,
}) {
  const tapTimesRef = useRef([]);
  const resolvedTheme = theme || (darkMode ? 'dark' : 'light');
  const themeMeta = getThemeButtonMeta(resolvedTheme);
  const ThemeIcon = themeMeta.Icon;

  const handleLogoPress = () => {
    if (allowSecretTap && onSecretAdminOpen) {
      const now = Date.now();
      const recent = tapTimesRef.current.filter((t) => now - t <= SECRET_TAP_WINDOW_MS);
      recent.push(now);
      if (recent.length >= SECRET_TAP_COUNT) {
        tapTimesRef.current = [];
        onSecretAdminOpen();
        return;
      }
      tapTimesRef.current = recent;
    } else {
      tapTimesRef.current = [];
    }
    onLogoClick();
  };

  return (
    <header className="print:hidden sticky top-0 z-30 border-b backdrop-blur-md transition-colors bg-white/90 border-slate-200/80 dark:bg-[#181b21]/90 dark:border-zinc-800/80 radar:bg-[#081521]/92 radar:border-cyan-500/20">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-2 sm:gap-3">
        <button
          type="button"
          onClick={handleLogoPress}
          className="flex items-center gap-2.5 sm:gap-3 text-left group focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 rounded-xl cursor-pointer min-w-0"
          title="Return to Main Configuration"
        >
          <div className="relative flex items-center justify-center w-10 h-10 rounded-xl bg-gradient-to-br from-sky-600 to-cyan-500 radar:from-emerald-500 radar:to-cyan-500 text-white shadow-md shadow-sky-600/20 radar:shadow-cyan-500/25 group-hover:brightness-110 transition-all shrink-0">
            <Radar className="w-5 h-5" />
            <span
              className="absolute -top-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-emerald-400 ring-2 ring-white dark:ring-[#181b21] radar:ring-[#081521]"
              title={isOfflineReady ? 'Offline cache active' : 'Online mode'}
            />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span className="font-bold tracking-tight text-sm sm:text-base text-slate-900 dark:text-zinc-100 radar:text-cyan-50">
                MATS Prep
              </span>
              <span className="hidden sm:inline-block text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-full bg-sky-50 text-sky-700 border border-sky-200/80 dark:bg-sky-500/12 dark:text-sky-300 dark:border-sky-500/25 radar:bg-emerald-500/15 radar:text-emerald-300 radar:border-emerald-400/35">
                {MATS_METADATA.effectiveLabel} • ICAO
              </span>
            </div>
            <p className="text-[11px] sm:text-xs text-slate-500 dark:text-zinc-400 radar:text-cyan-200/65 truncate">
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
              className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-2 rounded-xl bg-gradient-to-r from-sky-600 to-cyan-600 hover:from-sky-500 hover:to-cyan-500 radar:from-emerald-600 radar:to-cyan-600 text-white text-xs font-semibold shadow-sm transition-all cursor-pointer"
            >
              <MonitorDown className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Install App</span>
            </button>
          ) : (
            <span className="hidden md:inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-xs font-semibold border bg-emerald-50 border-emerald-200 text-emerald-700 dark:bg-emerald-500/10 dark:border-emerald-500/25 dark:text-emerald-300 radar:bg-emerald-500/15 radar:border-emerald-400/35 radar:text-emerald-200">
              <Check className="w-3.5 h-3.5" />
              <span>Installed</span>
            </span>
          )}

          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={themeMeta.nextLabel}
            title={themeMeta.nextLabel}
            className={`inline-flex items-center gap-1.5 px-2.5 py-2 rounded-xl border text-xs font-semibold transition-colors cursor-pointer ${themeMeta.className}`}
          >
            <ThemeIcon className="w-4 h-4 shrink-0" />
            <span className="hidden sm:inline">{themeMeta.label}</span>
          </button>
        </div>
      </div>
    </header>
  );
}
