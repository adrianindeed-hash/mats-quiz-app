import React, { useCallback, useEffect, useState } from 'react';
import { ArrowLeft, Maximize2, Minimize2, Sun, Moon, Radio } from 'lucide-react';

function isFullscreenSupported() {
  if (typeof document === 'undefined') return false;
  return Boolean(document.fullscreenEnabled || document.webkitFullscreenEnabled);
}

function getFullscreenElement() {
  if (typeof document === 'undefined') return null;
  return document.fullscreenElement || document.webkitFullscreenElement || null;
}

export default function ExamModeShell({
  isActiveExam = false,
  theme,
  darkMode,
  onToggleTheme,
  onExitRequest,
  children,
}) {
  const [canFullscreen] = useState(isFullscreenSupported);
  const [isFullscreen, setIsFullscreen] = useState(() => Boolean(getFullscreenElement()));
  const resolvedTheme = theme || (darkMode ? 'dark' : 'light');

  useEffect(() => {
    const syncFullscreen = () => {
      setIsFullscreen(Boolean(getFullscreenElement()));
    };
    document.addEventListener('fullscreenchange', syncFullscreen);
    document.addEventListener('webkitfullscreenchange', syncFullscreen);
    return () => {
      document.removeEventListener('fullscreenchange', syncFullscreen);
      document.removeEventListener('webkitfullscreenchange', syncFullscreen);
    };
  }, []);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key !== 'Escape') return;
      const tag = e.target?.tagName;
      if (!isActiveExam && (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT')) {
        return;
      }
      if (getFullscreenElement() && !isActiveExam) {
        return;
      }
      onExitRequest();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isActiveExam, onExitRequest]);

  const handleToggleFullscreen = useCallback(async () => {
    try {
      const current = getFullscreenElement();
      if (current) {
        if (typeof document.exitFullscreen === 'function') {
          await document.exitFullscreen();
        } else if (typeof document.webkitExitFullscreen === 'function') {
          document.webkitExitFullscreen();
        }
      } else {
        const root = document.documentElement;
        if (typeof root.requestFullscreen === 'function') {
          await root.requestFullscreen();
        } else if (typeof root.webkitRequestFullscreen === 'function') {
          root.webkitRequestFullscreen();
        }
      }
    } catch {
      // Ignore fullscreen permission errors gracefully
    }
  }, []);

  return (
    <div className="min-h-screen animate-exam-shell">
      {/* Thin focus accent bar with one-shot sweep animation */}
      <div className="h-[3px] w-full bg-gradient-to-r from-sky-500 via-cyan-400 to-rose-500 relative overflow-hidden print:hidden">
        <div className="absolute inset-y-0 left-0 w-1/3 bg-gradient-to-r from-transparent via-white/75 to-transparent animate-exam-sweep" />
      </div>

      {/* Minimalist Exam Top Bar */}
      <header className="print:hidden sticky top-0 z-30 border-b backdrop-blur-md bg-white/95 border-slate-200/90 dark:bg-[#14171c]/95 dark:border-zinc-800 radar:bg-[#081521]/92 radar:border-cyan-500/20">
        <div className="max-w-5xl mx-auto px-3 sm:px-6 h-14 flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={onExitRequest}
            className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-xl border text-xs font-semibold transition-colors bg-transparent border-slate-200/90 text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:border-zinc-800 dark:text-zinc-300 dark:hover:bg-zinc-800/80 dark:hover:text-zinc-100 radar:border-cyan-500/25 radar:text-cyan-100 radar:hover:bg-cyan-500/10 cursor-pointer shrink-0"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Keluar Mode Ujian</span>
          </button>

          <div className="hidden sm:inline-flex items-center gap-2 px-3 py-1 rounded-full border text-[11px] font-bold uppercase tracking-wider bg-slate-50 border-slate-200/90 text-slate-700 dark:bg-[#1d2129] dark:border-zinc-800 dark:text-zinc-200 radar:bg-[#0b1824] radar:border-cyan-500/30 radar:text-cyan-100">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-rose-400 opacity-75" />
              <span className="relative inline-flex rounded-full h-2 w-2 bg-rose-500" />
            </span>
            <span>EXAM MODE • BLIND ASSESSMENT</span>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            {canFullscreen && (
              <button
                type="button"
                onClick={handleToggleFullscreen}
                aria-label={isFullscreen ? 'Keluar layar penuh' : 'Aktifkan layar penuh'}
                title={isFullscreen ? 'Keluar layar penuh' : 'Layar penuh (Fullscreen)'}
                className="p-2 rounded-xl border transition-colors bg-white border-slate-200/90 text-slate-600 hover:bg-slate-100 dark:bg-[#1e222a] dark:border-zinc-800 dark:text-zinc-300 dark:hover:bg-[#252a34] radar:bg-[#0a1d2c] radar:border-cyan-500/30 radar:text-cyan-200 radar:hover:bg-[#0f293c] cursor-pointer"
              >
                {isFullscreen ? (
                  <Minimize2 className="w-4 h-4" />
                ) : (
                  <Maximize2 className="w-4 h-4" />
                )}
              </button>
            )}

            <button
              type="button"
              onClick={onToggleTheme}
              aria-label={
                resolvedTheme === 'radar'
                  ? 'Theme: Radar Night — switch to Light'
                  : resolvedTheme === 'dark'
                    ? 'Theme: Dark — switch to Radar Night'
                    : 'Theme: Light — switch to Dark'
              }
              title={
                resolvedTheme === 'radar'
                  ? 'Theme: Radar Night — switch to Light'
                  : resolvedTheme === 'dark'
                    ? 'Theme: Dark — switch to Radar Night'
                    : 'Theme: Light — switch to Dark'
              }
              className={`p-2 rounded-xl border transition-colors cursor-pointer ${
                resolvedTheme === 'radar'
                  ? 'bg-[#0a1d2c] border-cyan-500/45 text-emerald-300 hover:bg-[#0f293c]'
                  : resolvedTheme === 'dark'
                    ? 'bg-[#1e222a] border-zinc-800 text-amber-300 hover:bg-[#252a34]'
                    : 'bg-white border-slate-200/90 text-amber-500 hover:bg-slate-100'
              }`}
            >
              {resolvedTheme === 'radar' ? (
                <Radio className="w-4 h-4" />
              ) : resolvedTheme === 'dark' ? (
                <Moon className="w-4 h-4" />
              ) : (
                <Sun className="w-4 h-4" />
              )}
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 sm:px-6 py-7 sm:py-9">{children}</main>
    </div>
  );
}
