import React, { useEffect } from 'react';
import { Smartphone, Share, PlusSquare, XCircle, Wifi, WifiOff } from 'lucide-react';

export default function InstallModal({ open, isOfflineReady, onClose }) {
  useEffect(() => {
    if (!open) return;
    const handleKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/55 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="install-modal-title"
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-lg rounded-2xl border p-6 shadow-2xl bg-white border-slate-200 text-slate-800 dark:bg-[#1b1f26] dark:border-zinc-800 dark:text-zinc-100"
      >
        <div className="flex items-start justify-between gap-3 pb-4 border-b border-slate-200/70 dark:border-zinc-800">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-sky-500/15 text-sky-600 dark:text-sky-400">
              <Smartphone className="w-5 h-5" />
            </div>
            <div>
              <h2 id="install-modal-title" className="font-bold text-base sm:text-lg">
                Install MATS Prep App
              </h2>
              <p className="text-xs text-slate-500 dark:text-zinc-400">
                Runs standalone with full offline question bank access.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close install instructions"
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-zinc-200 cursor-pointer"
          >
            <XCircle className="w-5 h-5" />
          </button>
        </div>

        <div className="space-y-3 my-5 text-xs sm:text-sm">
          <div className="p-3.5 rounded-xl border bg-slate-50 border-slate-200/80 dark:bg-[#21262f] dark:border-zinc-800">
            <div className="font-bold text-sky-700 dark:text-sky-400 mb-1">
              1. Apple iPhone &amp; iPad (Safari)
            </div>
            <p className="text-slate-600 dark:text-zinc-300">
              Open in <strong>Safari</strong>, tap{' '}
              <span className="inline-flex items-center gap-1 font-semibold px-1.5 py-0.5 rounded bg-sky-500/10 text-sky-700 dark:text-sky-300">
                <Share className="w-3 h-3" /> Share
              </span>
              , then choose{' '}
              <span className="inline-flex items-center gap-1 font-semibold px-1.5 py-0.5 rounded bg-sky-500/10 text-sky-700 dark:text-sky-300">
                <PlusSquare className="w-3 h-3" /> Add to Home Screen
              </span>
              .
            </p>
          </div>

          <div className="p-3.5 rounded-xl border bg-slate-50 border-slate-200/80 dark:bg-[#21262f] dark:border-zinc-800">
            <div className="font-bold text-emerald-700 dark:text-emerald-400 mb-1">
              2. Android Phone &amp; Tablet (Chrome / Edge)
            </div>
            <p className="text-slate-600 dark:text-zinc-300">
              Tap the menu icon (<strong>⋮</strong>) in the browser bar, then select{' '}
              <strong>&ldquo;Install app&rdquo;</strong> or{' '}
              <strong>&ldquo;Add to Home screen&rdquo;</strong>.
            </p>
          </div>

          <div className="p-3.5 rounded-xl border bg-slate-50 border-slate-200/80 dark:bg-[#21262f] dark:border-zinc-800">
            <div className="font-bold text-amber-700 dark:text-amber-400 mb-1">
              3. Laptop / Desktop PC (Windows, macOS, Linux)
            </div>
            <p className="text-slate-600 dark:text-zinc-300">
              Click the <strong>Install</strong> icon on the right side of Chrome or Edge&rsquo;s
              address bar to install as a standalone app.
            </p>
          </div>
        </div>

        <div className="flex items-center justify-between pt-3 border-t border-slate-200/70 dark:border-zinc-800">
          <span className="inline-flex items-center gap-1.5 text-[11px] text-slate-500 dark:text-zinc-400">
            {isOfflineReady ? (
              <>
                <Wifi className="w-3.5 h-3.5 text-emerald-500" />
                <span>Offline cache active &amp; ready</span>
              </>
            ) : (
              <>
                <WifiOff className="w-3.5 h-3.5 text-amber-500" />
                <span>PWA ready over HTTPS</span>
              </>
            )}
          </span>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl bg-sky-600 hover:bg-sky-500 text-white text-xs font-semibold cursor-pointer"
          >
            Got It
          </button>
        </div>
      </div>
    </div>
  );
}
