import React, { useEffect, useMemo, useState } from 'react';
import {
  X,
  TrendingUp,
  TrendingDown,
  Award,
  Clock,
  Target,
  Trash2,
  BookOpen,
  CheckCircle2,
  XCircle,
  ClipboardList,
} from 'lucide-react';
import { summarizeLocalExamHistory } from '../utils/localStudy.js';
import { formatSeconds } from '../utils/quiz.js';
import { getModuleTheme } from '../utils/moduleTheme.js';
import { EXAM_CONFIG } from '../data/modules.js';

function formatAttemptDate(iso) {
  if (!iso) return '—';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '—';
  try {
    return d.toLocaleString('id-ID', {
      day: '2-digit',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return iso.slice(0, 16).replace('T', ' ');
  }
}

export default function LocalProgressModal({
  history = [],
  onClose,
  onClearHistory,
  onOpenBriefModule,
}) {
  const [confirmClear, setConfirmClear] = useState(false);

  const summary = useMemo(
    () => summarizeLocalExamHistory(history, EXAM_CONFIG.passingScorePct),
    [history]
  );

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose?.();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  const handleBackdropClick = (e) => {
    if (e.target === e.currentTarget) {
      onClose?.();
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="local-progress-title"
      onClick={handleBackdropClick}
    >
      <div className="w-full max-w-2xl max-h-[90vh] flex flex-col rounded-2xl border bg-white border-slate-200 shadow-2xl dark:bg-[#1b1f26] dark:border-zinc-800 radar:bg-[#0b1824] radar:border-cyan-500/30 overflow-hidden">
        {/* Header */}
        <div className="flex items-start justify-between gap-3 px-5 py-4 border-b border-slate-200/80 dark:border-zinc-800 radar:border-cyan-500/20 shrink-0">
          <div>
            <h2
              id="local-progress-title"
              className="text-base sm:text-lg font-extrabold text-slate-900 dark:text-zinc-100 flex items-center gap-2"
            >
              <TrendingUp className="w-5 h-5 text-sky-600 dark:text-sky-400" />
              <span>Progres Saya</span>
            </h2>
            <p className="text-xs text-slate-500 dark:text-zinc-400 mt-0.5">
              Riwayat ujian tersimpan lokal di perangkat ini saja.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Progres Saya"
            className="p-2 rounded-xl border text-slate-500 hover:text-slate-900 border-slate-200 hover:bg-slate-100 dark:border-zinc-700 dark:text-zinc-400 dark:hover:text-zinc-100 dark:hover:bg-zinc-800 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-5 space-y-5">
          {summary.totalAttempts === 0 ? (
            <div className="rounded-2xl border border-dashed p-8 text-center bg-slate-50/70 border-slate-300 dark:bg-[#14171c] dark:border-zinc-700 space-y-2.5">
              <div className="inline-flex items-center justify-center w-12 h-12 rounded-2xl bg-sky-50 text-sky-600 dark:bg-sky-500/15 dark:text-sky-300">
                <ClipboardList className="w-6 h-6" />
              </div>
              <h3 className="text-sm font-bold text-slate-800 dark:text-zinc-100">
                Belum ada riwayat ujian di perangkat ini
              </h3>
              <p className="text-xs max-w-sm mx-auto leading-relaxed text-slate-500 dark:text-zinc-400">
                Selesaikan minimal 1 sesi <strong>Exam Mode (50 soal)</strong> untuk melihat grafik
                tren skor, rata-rata waktu jawab, dan modul yang paling perlu diulas di perangkat
                ini.
              </p>
            </div>
          ) : (
            <>
              {/* 4 KPI Tiles */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="rounded-xl border p-3.5 bg-slate-50/80 border-slate-200/80 dark:bg-[#222730] dark:border-zinc-800">
                  <div className="flex items-center gap-1.5 text-[11px] font-semibold text-slate-500 dark:text-zinc-400">
                    <Target className="w-3.5 h-3.5 text-sky-500" />
                    <span>Total Ujian</span>
                  </div>
                  <div className="mt-1 text-xl font-extrabold text-slate-900 dark:text-zinc-100 font-mono">
                    {summary.totalAttempts}
                  </div>
                  <div className="text-[10px] text-slate-500 dark:text-zinc-400">
                    Lulus: {summary.passCount} ({summary.passRatePct}%)
                  </div>
                </div>

                <div className="rounded-xl border p-3.5 bg-slate-50/80 border-slate-200/80 dark:bg-[#222730] dark:border-zinc-800">
                  <div className="flex items-center gap-1.5 text-[11px] font-semibold text-slate-500 dark:text-zinc-400">
                    <Award className="w-3.5 h-3.5 text-emerald-500" />
                    <span>Skor Terbaik</span>
                  </div>
                  <div className="mt-1 text-xl font-extrabold text-emerald-700 dark:text-emerald-300 font-mono">
                    {summary.bestScorePct}%
                  </div>
                  <div className="text-[10px] text-slate-500 dark:text-zinc-400">
                    Target lulus ≥{EXAM_CONFIG.passingScorePct}%
                  </div>
                </div>

                <div className="rounded-xl border p-3.5 bg-slate-50/80 border-slate-200/80 dark:bg-[#222730] dark:border-zinc-800">
                  <div className="flex items-center gap-1.5 text-[11px] font-semibold text-slate-500 dark:text-zinc-400">
                    {summary.trendDeltaPct !== null && summary.trendDeltaPct < 0 ? (
                      <TrendingDown className="w-3.5 h-3.5 text-rose-500" />
                    ) : (
                      <TrendingUp className="w-3.5 h-3.5 text-sky-500" />
                    )}
                    <span>Rata-rata</span>
                  </div>
                  <div className="mt-1 flex items-baseline gap-1.5">
                    <span className="text-xl font-extrabold text-slate-900 dark:text-zinc-100 font-mono">
                      {summary.avgScorePct}%
                    </span>
                    {summary.trendDeltaPct !== null && (
                      <span
                        className={`text-[10px] font-mono font-bold px-1.5 py-0.5 rounded-full ${
                          summary.trendDeltaPct >= 0
                            ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-500/20 dark:text-emerald-300'
                            : 'bg-rose-100 text-rose-700 dark:bg-rose-500/20 dark:text-rose-300'
                        }`}
                      >
                        {summary.trendDeltaPct >= 0 ? '+' : ''}
                        {summary.trendDeltaPct}%
                      </span>
                    )}
                  </div>
                  <div className="text-[10px] text-slate-500 dark:text-zinc-400">
                    Terbaru: {summary.latestScorePct}%
                  </div>
                </div>

                <div className="rounded-xl border p-3.5 bg-slate-50/80 border-slate-200/80 dark:bg-[#222730] dark:border-zinc-800">
                  <div className="flex items-center gap-1.5 text-[11px] font-semibold text-slate-500 dark:text-zinc-400">
                    <Clock className="w-3.5 h-3.5 text-amber-500" />
                    <span>Rata-rata/Soal</span>
                  </div>
                  <div className="mt-1 text-xl font-extrabold text-slate-900 dark:text-zinc-100 font-mono">
                    {formatSeconds(summary.avgTimeMs)}
                  </div>
                  <div className="text-[10px] text-slate-500 dark:text-zinc-400">
                    Batas: {EXAM_CONFIG.secondsPerQuestion}s / soal
                  </div>
                </div>
              </div>

              {/* Trend Bar Chart (oldest -> newest, up to 10) */}
              <div className="rounded-xl border p-4 bg-white border-slate-200/90 dark:bg-[#14171c] dark:border-zinc-800 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-zinc-300">
                    Tren Skor ({summary.recentTrend.length} Ujian Terakhir)
                  </h3>
                  <span className="text-[10px] font-mono text-slate-400 dark:text-zinc-500">
                    Garis batas lulus {EXAM_CONFIG.passingScorePct}%
                  </span>
                </div>

                <div className="relative h-36 pt-4 pb-6 flex items-end gap-2">
                  <div
                    className="absolute left-0 right-0 border-t border-dashed border-sky-400/70 pointer-events-none"
                    style={{ bottom: `calc(1.5rem + ${(EXAM_CONFIG.passingScorePct / 100) * 6.5}rem)` }}
                  />
                  {summary.recentTrend.map((pt) => {
                    const barHeightPct = Math.max(8, Math.min(100, pt.scorePct));
                    return (
                      <div
                        key={pt.id}
                        className="flex-1 h-full flex flex-col items-center justify-end gap-1 min-w-0"
                        title={`${pt.label} (${pt.dateLabel}) • ${pt.unit}: ${pt.scorePct}%`}
                      >
                        <span className="text-[10px] font-mono font-bold text-slate-600 dark:text-zinc-300">
                          {pt.scorePct}%
                        </span>
                        <div className="w-full max-w-[40px] h-[6.5rem] flex items-end">
                          <div
                            className={`w-full rounded-t-lg transition-all ${
                              pt.passed
                                ? 'bg-emerald-500 dark:bg-emerald-400/90'
                                : 'bg-rose-500 dark:bg-rose-400/90'
                            }`}
                            style={{ height: `${barHeightPct}%` }}
                          />
                        </div>
                        <span className="text-[10px] font-mono text-slate-500 dark:text-zinc-400 truncate">
                          {pt.label}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Top 3 Weakest Modules */}
              {summary.topWeakModules.length > 0 && (
                <div className="space-y-2">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-zinc-300">
                    Modul Paling Sering Salah (Lokal)
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                    {summary.topWeakModules.map((mod) => (
                      <div
                        key={mod.id}
                        className="rounded-xl border p-3 bg-amber-50/60 border-amber-200/80 dark:bg-amber-500/8 dark:border-amber-500/30 flex flex-col justify-between gap-2"
                      >
                        <div>
                        <div className="text-xs font-bold text-slate-900 dark:text-zinc-100 radar:text-cyan-50 flex items-center gap-1.5">
                          <span className={`w-2 h-2 rounded-full shrink-0 ${getModuleTheme(mod.id).dot}`} />
                          <span>{mod.shortLabel}</span>
                        </div>
                          <div className="text-[11px] font-mono text-slate-600 dark:text-zinc-400 mt-0.5">
                            {mod.wrong} salah • Akurasi {mod.accuracyPct}%
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => onOpenBriefModule?.(mod.id)}
                          className="inline-flex items-center justify-center gap-1 px-2.5 py-1.5 rounded-lg text-[11px] font-bold bg-white border border-amber-300 text-amber-800 hover:bg-amber-100 dark:bg-[#242933] dark:border-amber-500/40 dark:text-amber-300 dark:hover:bg-amber-500/20 cursor-pointer"
                        >
                          <BookOpen className="w-3 h-3" />
                          <span>Review di Brief →</span>
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Recent Attempts List */}
              <div className="space-y-2">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-zinc-300">
                  Riwayat Percobaan Terbaru
                </h3>
                <div className="divide-y divide-slate-100 dark:divide-zinc-800/80 rounded-xl border border-slate-200/90 dark:border-zinc-800 overflow-hidden">
                  {history.map((rec, idx) => {
                    const total = Number(rec.totalQuestions) || 0;
                    const score = Number(rec.score) || 0;
                    const pct = total > 0 ? Math.round((score / total) * 100) : 0;
                    const passed = pct >= EXAM_CONFIG.passingScorePct;
                    const ts = rec.savedLocallyAt || rec.clientCompletedAt || '';
                    const weakLabel = (rec.weakestModules || [])
                      .map((w) => w.shortLabel || w.id)
                      .join(', ');

                    return (
                      <div
                        key={rec.clientSubmissionId || `${ts}-${idx}`}
                        className="px-4 py-3 flex flex-wrap items-center justify-between gap-2 bg-white dark:bg-[#1b1f26]"
                      >
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2 text-xs font-bold text-slate-900 dark:text-zinc-100">
                            <span>{formatAttemptDate(ts)}</span>
                            <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-slate-100 text-slate-600 dark:bg-[#242933] dark:text-zinc-300">
                              {rec.unit || '—'}
                            </span>
                            {passed ? (
                              <span className="inline-flex items-center gap-1 text-[10px] font-bold px-1.5 py-0.5 rounded bg-emerald-50 text-emerald-700 border border-emerald-200 dark:bg-emerald-500/15 dark:text-emerald-300 dark:border-emerald-500/30">
                                <CheckCircle2 className="w-3 h-3" />
                                PASS
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-1 text-[10px] font-bold px-1.5 py-0.5 rounded bg-rose-50 text-rose-700 border border-rose-200 dark:bg-rose-500/15 dark:text-rose-300 dark:border-rose-500/30">
                                <XCircle className="w-3 h-3" />
                                FAIL
                              </span>
                            )}
                          </div>
                          <div className="text-[11px] text-slate-500 dark:text-zinc-400 mt-0.5">
                            Rata-rata {formatSeconds(rec.avgTimeMs)}/soal
                            {weakLabel ? ` • Perlu ulas: ${weakLabel}` : ''}
                          </div>
                        </div>

                        <div className="text-right font-mono">
                          <div
                            className={`text-sm font-extrabold ${
                              passed
                                ? 'text-emerald-700 dark:text-emerald-300'
                                : 'text-rose-700 dark:text-rose-300'
                            }`}
                          >
                            {pct}%
                          </div>
                          <div className="text-[10px] text-slate-500 dark:text-zinc-400">
                            {score}/{total}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </>
          )}
        </div>

        {/* Footer */}
        {summary.totalAttempts > 0 && (
          <div className="px-5 py-3.5 border-t border-slate-200/80 dark:border-zinc-800 bg-slate-50/70 dark:bg-[#161920] flex flex-wrap items-center justify-between gap-2 shrink-0">
            {!confirmClear ? (
              <button
                type="button"
                onClick={() => setConfirmClear(true)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-semibold border-rose-200 text-rose-700 bg-white hover:bg-rose-50 dark:border-rose-500/35 dark:bg-[#241b1f] dark:text-rose-300 dark:hover:bg-rose-500/20 cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Hapus Riwayat Lokal</span>
              </button>
            ) : (
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs font-semibold text-rose-700 dark:text-rose-300">
                  Hapus semua riwayat lokal di perangkat ini?
                </span>
                <button
                  type="button"
                  onClick={() => {
                    onClearHistory?.();
                    setConfirmClear(false);
                  }}
                  className="px-3 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold cursor-pointer"
                >
                  Konfirmasi Hapus
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmClear(false)}
                  className="px-3 py-1.5 rounded-lg border text-xs font-semibold border-slate-300 text-slate-600 bg-white dark:border-zinc-700 dark:bg-[#222730] dark:text-zinc-300 cursor-pointer"
                >
                  Batal
                </button>
              </div>
            )}

            <button
              type="button"
              onClick={onClose}
              className="px-4 py-1.5 rounded-xl bg-sky-600 hover:bg-sky-500 text-white text-xs font-bold cursor-pointer ml-auto"
            >
              Tutup
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
