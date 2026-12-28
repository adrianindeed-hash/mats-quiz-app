import React, { useCallback, useDeferredValue, useEffect, useMemo, useState } from 'react';
import {
  Lock,
  LogOut,
  RefreshCw,
  Download,
  FileJson,
  ArrowLeft,
  Search,
  Trash2,
  Eye,
  X,
  AlertTriangle,
  CheckCircle2,
  XCircle,
  Timer,
  Loader2,
  Users,
  Award,
  TrendingUp,
  Printer,
  Calendar,
  BookOpen,
  Database,
  MapPin,
} from 'lucide-react';
import { MATS_MODULES, MATS_METADATA, ATS_UNITS } from '../data/modules.js';
import { QUESTION_BANK } from '../data/index.js';
import {
  exportExamResultsCsv,
  exportExamResultsJson,
  exportItemAnalysisCsv,
  exportQuestionBankJson,
  formatSeconds,
} from '../utils/quiz.js';

const ADMIN_TOKEN_KEY = 'ats-sword:admin-token:v1';
const MODULE_IDS = MATS_MODULES.map((m) => m.id);
const QUESTION_BY_ID = new Map(QUESTION_BANK.map((q) => [q.id, q]));

function readStoredToken() {
  try {
    return window.sessionStorage.getItem(ADMIN_TOKEN_KEY) || '';
  } catch {
    return '';
  }
}

function saveStoredToken(token) {
  try {
    if (token) window.sessionStorage.setItem(ADMIN_TOKEN_KEY, token);
    else window.sessionStorage.removeItem(ADMIN_TOKEN_KEY);
  } catch {
    // ignore storage errors
  }
}

function formatDateTime(iso) {
  if (!iso) return '-';
  try {
    return new Intl.DateTimeFormat('id-ID', {
      dateStyle: 'medium',
      timeStyle: 'short',
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

function unitBadgeClass(unit) {
  if (unit === 'TWR') {
    return 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-500/15 dark:text-emerald-300 dark:border-emerald-500/30';
  }
  if (unit === 'APP') {
    return 'bg-sky-50 text-sky-700 border-sky-200 dark:bg-sky-500/15 dark:text-sky-300 dark:border-sky-500/30';
  }
  return 'bg-indigo-50 text-indigo-700 border-indigo-200 dark:bg-indigo-500/15 dark:text-indigo-300 dark:border-indigo-500/30';
}

function tabSwitchBadgeClass(count) {
  if (count >= 3) {
    return 'bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-500/15 dark:text-rose-300 dark:border-rose-500/35';
  }
  if (count >= 1) {
    return 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-500/15 dark:text-amber-300 dark:border-amber-500/35';
  }
  return 'bg-slate-50 text-slate-500 border-slate-200 dark:bg-[#242933] dark:text-zinc-400 dark:border-zinc-700';
}

function toLocalDateStr(date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export default function AdminDashboard({ onBack }) {
  const [token, setToken] = useState(readStoredToken);
  const [passcodeInput, setPasscodeInput] = useState('');
  const [authError, setAuthError] = useState('');
  const [loading, setLoading] = useState(() => Boolean(readStoredToken()));
  const [records, setRecords] = useState([]);
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  const [unitFilter, setUnitFilter] = useState('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [firstAttemptOnly, setFirstAttemptOnly] = useState(false);
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');

  const [selectedPaths, setSelectedPaths] = useState([]);
  const [confirmBatchDelete, setConfirmBatchDelete] = useState(false);
  const [batchDeleting, setBatchDeleting] = useState(false);
  const [confirmDeletePath, setConfirmDeletePath] = useState('');
  const [deletingPath, setDeletingPath] = useState('');
  const [actionError, setActionError] = useState('');

  const [detailLoading, setDetailLoading] = useState(false);
  const [detailRecord, setDetailRecord] = useState(null);
  const [detailSummary, setDetailSummary] = useState(null);
  const [detailFilter, setDetailFilter] = useState('all');

  const fetchRecords = useCallback(async (authToken) => {
    setLoading(true);
    setAuthError('');
    setActionError('');
    try {
      const res = await fetch('/api/exam-results?limit=500', {
        headers: { Authorization: `Bearer ${authToken}` },
      });
      const data = await res.json().catch(() => ({}));
      if (res.status === 401) {
        saveStoredToken('');
        setToken('');
        setIsAuthenticated(false);
        setAuthError('Passcode tidak valid. Silakan periksa kembali.');
        return false;
      }
      if (!res.ok) {
        setAuthError(data.error || `Gagal memuat data (HTTP ${res.status}).`);
        return false;
      }
      setRecords(Array.isArray(data.records) ? data.records : []);
      setSelectedPaths([]);
      setConfirmBatchDelete(false);
      setIsAuthenticated(true);
      return true;
    } catch {
      setAuthError('Tidak dapat terhubung ke server /api/exam-results.');
      return false;
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const saved = readStoredToken();
    if (!saved) return undefined;
    let cancelled = false;

    fetch('/api/exam-results?limit=500', {
      headers: { Authorization: `Bearer ${saved}` },
    })
      .then(async (res) => {
        const data = await res.json().catch(() => ({}));
        if (cancelled) return;
        if (res.status === 401) {
          saveStoredToken('');
          setToken('');
          setIsAuthenticated(false);
          setAuthError('Passcode tersimpan sudah tidak valid. Silakan masuk ulang.');
        } else if (!res.ok) {
          setAuthError(data.error || `Gagal memuat data (HTTP ${res.status}).`);
        } else {
          setRecords(Array.isArray(data.records) ? data.records : []);
          setIsAuthenticated(true);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setAuthError('Tidak dapat terhubung ke server /api/exam-results.');
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const handleLogin = async (e) => {
    e.preventDefault();
    const cleaned = passcodeInput.trim();
    if (!cleaned) {
      setAuthError('Masukkan Admin Passcode terlebih dahulu.');
      return;
    }
    const ok = await fetchRecords(cleaned);
    if (ok) {
      saveStoredToken(cleaned);
      setToken(cleaned);
      setPasscodeInput('');
    }
  };

  const handleLogout = () => {
    saveStoredToken('');
    setToken('');
    setIsAuthenticated(false);
    setRecords([]);
    setSelectedPaths([]);
    setDetailRecord(null);
    setDetailSummary(null);
    setAuthError('');
  };

  const handleDelete = async (pathname) => {
    setDeletingPath(pathname);
    setActionError('');
    try {
      const res = await fetch(`/api/exam-results?pathname=${encodeURIComponent(pathname)}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setActionError(data.error || `Gagal menghapus data (HTTP ${res.status}).`);
        return;
      }
      setRecords((prev) => prev.filter((r) => r.pathname !== pathname));
      setSelectedPaths((prev) => prev.filter((p) => p !== pathname));
      setConfirmDeletePath('');
      if (detailRecord?.pathname === pathname) {
        setDetailRecord(null);
        setDetailSummary(null);
      }
    } catch {
      setActionError('Gagal menghubungi server saat menghapus data.');
    } finally {
      setDeletingPath('');
    }
  };

  const handleBatchDelete = async () => {
    if (selectedPaths.length === 0) return;
    setBatchDeleting(true);
    setActionError('');
    try {
      const res = await fetch('/api/exam-results', {
        method: 'DELETE',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ pathnames: selectedPaths }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setActionError(data.error || `Gagal menghapus batch data (HTTP ${res.status}).`);
        return;
      }
      const removed = new Set(Array.isArray(data.deleted) ? data.deleted : selectedPaths);
      setRecords((prev) => prev.filter((r) => !removed.has(r.pathname)));
      setSelectedPaths([]);
      setConfirmBatchDelete(false);
      if (detailRecord?.pathname && removed.has(detailRecord.pathname)) {
        setDetailRecord(null);
        setDetailSummary(null);
      }
    } catch {
      setActionError('Gagal menghubungi server saat menghapus data terpilih.');
    } finally {
      setBatchDeleting(false);
    }
  };

  const handleInspect = async (summaryRow) => {
    setDetailLoading(true);
    setDetailFilter('all');
    setActionError('');
    try {
      const res = await fetch(
        `/api/exam-results?pathname=${encodeURIComponent(summaryRow.pathname)}`,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.record) {
        setActionError(data.error || 'Gagal memuat detail peserta.');
        return;
      }
      setDetailRecord(data.record);
      setDetailSummary(summaryRow);
    } catch {
      setActionError('Gagal menghubungi server saat memuat detail peserta.');
    } finally {
      setDetailLoading(false);
    }
  };

  const applyDatePreset = (preset) => {
    if (preset === 'ALL') {
      setDateFrom('');
      setDateTo('');
      return;
    }
    const now = new Date();
    const to = toLocalDateStr(now);
    const start = new Date(now);
    if (preset === '7D') start.setDate(now.getDate() - 6);
    if (preset === '30D') start.setDate(now.getDate() - 29);
    setDateFrom(toLocalDateStr(start));
    setDateTo(to);
  };

  const deferredSearchQuery = useDeferredValue(searchQuery);

  const filteredRecords = useMemo(() => {
    const q = deferredSearchQuery.trim().toLowerCase();
    const fromMs = dateFrom ? new Date(`${dateFrom}T00:00:00`).getTime() : null;
    const toMs = dateTo ? new Date(`${dateTo}T23:59:59.999`).getTime() : null;

    return records.filter((r) => {
      if (unitFilter !== 'ALL' && r.unit !== unitFilter) return false;
      if (firstAttemptOnly && r.attemptNumber && r.attemptNumber > 1) return false;
      if (q) {
        const nameHit = (r.name || '').toLowerCase().includes(q);
        const branchHit = (r.branch || '').toLowerCase().includes(q);
        if (!nameHit && !branchHit) return false;
      }
      if (fromMs !== null || toMs !== null) {
        const ts = new Date(r.submittedAt).getTime();
        if (!Number.isFinite(ts)) return false;
        if (fromMs !== null && ts < fromMs) return false;
        if (toMs !== null && ts > toMs) return false;
      }
      return true;
    });
  }, [records, unitFilter, firstAttemptOnly, deferredSearchQuery, dateFrom, dateTo]);

  const filteredPathsSet = useMemo(
    () => new Set(filteredRecords.map((r) => r.pathname).filter(Boolean)),
    [filteredRecords]
  );

  const visibleSelectedPaths = useMemo(
    () => selectedPaths.filter((p) => filteredPathsSet.has(p)),
    [selectedPaths, filteredPathsSet]
  );

  const allFilteredSelected =
    filteredRecords.length > 0 && visibleSelectedPaths.length === filteredRecords.length;

  const toggleSelectAll = () => {
    if (allFilteredSelected) {
      setSelectedPaths([]);
      setConfirmBatchDelete(false);
    } else {
      setSelectedPaths(filteredRecords.map((r) => r.pathname).filter(Boolean));
    }
  };

  const toggleSelectOne = (pathname) => {
    setConfirmBatchDelete(false);
    setSelectedPaths((prev) =>
      prev.includes(pathname) ? prev.filter((p) => p !== pathname) : [...prev, pathname]
    );
  };

  const stats = useMemo(() => {
    const list = filteredRecords;
    const total = list.length;
    let scoreSum = 0;
    let passed = 0;
    let timeSum = 0;

    const unitAcc = {
      TWR: { count: 0, scoreSum: 0, passed: 0, timeSum: 0 },
      APP: { count: 0, scoreSum: 0, passed: 0, timeSum: 0 },
      ACC: { count: 0, scoreSum: 0, passed: 0, timeSum: 0 },
    };

    const branchMap = new Map();

    const modMap = new Map(
      MODULE_IDS.map((id) => [id, { id, total: 0, wrong: 0, correct: 0 }])
    );

    const qErrorMap = new Map();

    for (const r of list) {
      const pct = Number(r.scorePct) || 0;
      const ms = Number(r.avgTimeMs) || 0;
      scoreSum += pct;
      if (r.passed) passed += 1;
      timeSum += ms;

      if (unitAcc[r.unit]) {
        unitAcc[r.unit].count += 1;
        unitAcc[r.unit].scoreSum += pct;
        if (r.passed) unitAcc[r.unit].passed += 1;
        unitAcc[r.unit].timeSum += ms;
      }

      const rawBranch = (r.branch || '').trim();
      const branchKey = rawBranch ? rawBranch.toLowerCase() : '__empty__';
      const bEntry = branchMap.get(branchKey) || {
        key: branchKey,
        label: rawBranch || 'Tanpa Cabang',
        isSpecified: Boolean(rawBranch),
        count: 0,
        scoreSum: 0,
        passed: 0,
        timeSum: 0,
      };
      bEntry.count += 1;
      bEntry.scoreSum += pct;
      if (r.passed) bEntry.passed += 1;
      bEntry.timeSum += ms;
      branchMap.set(branchKey, bEntry);

      for (const m of r.moduleBreakdown || []) {
        const entry = modMap.get(m.id) || { id: m.id, total: 0, wrong: 0, correct: 0 };
        entry.total += Number(m.total) || 0;
        entry.wrong += Number(m.wrong) || 0;
        entry.correct += Number(m.correct) || 0;
        modMap.set(m.id, entry);
      }

      const outcomes = r.questionOutcomes;
      if (outcomes && typeof outcomes === 'object') {
        for (const [qId, isOk] of Object.entries(outcomes)) {
          const entry = qErrorMap.get(qId) || { id: qId, attempts: 0, wrong: 0 };
          entry.attempts += 1;
          if (!isOk) entry.wrong += 1;
          qErrorMap.set(qId, entry);
        }
      }
    }

    const byBranch = Array.from(branchMap.values())
      .map((b) => ({
        key: b.key,
        label: b.label,
        isSpecified: b.isSpecified,
        count: b.count,
        avgScorePct: b.count > 0 ? Math.round(b.scoreSum / b.count) : 0,
        passRatePct: b.count > 0 ? Math.round((b.passed / b.count) * 100) : 0,
        avgResponseTimeMs: b.count > 0 ? Math.round(b.timeSum / b.count) : 0,
      }))
      .sort((a, b) => b.count - a.count || b.avgScorePct - a.avgScorePct);

    const moduleErrors = Array.from(modMap.values())
      .map((m) => ({
        ...m,
        errorRatePct: m.total > 0 ? Math.round((m.wrong / m.total) * 100) : 0,
      }))
      .sort((a, b) => b.wrong - a.wrong || b.errorRatePct - a.errorRatePct);

    const maxWrong = moduleErrors.reduce((max, m) => Math.max(max, m.wrong), 0);

    const allMissedQuestions = Array.from(qErrorMap.values())
      .filter((q) => q.wrong > 0)
      .map((q) => {
        const meta = QUESTION_BY_ID.get(q.id);
        return {
          ...q,
          errorRatePct: q.attempts > 0 ? Math.round((q.wrong / q.attempts) * 100) : 0,
          module: meta?.module || '-',
          reference: meta?.reference || '-',
          difficulty: meta?.difficulty || '-',
          question: meta?.question || '(Soal tidak ditemukan di bank lokal)',
          correctAnswer: meta?.options?.find((o) => o.isCorrect)?.text || '',
        };
      })
      .sort((a, b) => b.wrong - a.wrong || b.errorRatePct - a.errorRatePct);

    const topMissedQuestions = allMissedQuestions.slice(0, 10);

    return {
      total,
      avgScorePct: total > 0 ? Math.round(scoreSum / total) : 0,
      passRatePct: total > 0 ? Math.round((passed / total) * 100) : 0,
      avgResponseTimeMs: total > 0 ? Math.round(timeSum / total) : 0,
      byUnit: ATS_UNITS.map((u) => {
        const a = unitAcc[u.id];
        return {
          ...u,
          count: a.count,
          avgScorePct: a.count > 0 ? Math.round(a.scoreSum / a.count) : 0,
          passRatePct: a.count > 0 ? Math.round((a.passed / a.count) * 100) : 0,
          avgResponseTimeMs: a.count > 0 ? Math.round(a.timeSum / a.count) : 0,
        };
      }),
      byBranch,
      moduleErrors,
      maxWrong,
      allMissedQuestions,
      topMissedQuestions,
    };
  }, [filteredRecords]);

  const detailAnswers = useMemo(() => {
    const list = Array.isArray(detailRecord?.answers) ? detailRecord.answers : [];
    if (detailFilter === 'incorrect') return list.filter((a) => !a.isCorrect);
    if (detailFilter === 'timeout') return list.filter((a) => a.timedOut);
    if (detailFilter === 'correct') return list.filter((a) => a.isCorrect);
    return list;
  }, [detailRecord, detailFilter]);

  // Login Gate
  if (!isAuthenticated) {
    return (
      <div className="max-w-md mx-auto py-8">
        <div className="rounded-3xl border p-7 sm:p-8 shadow-xl bg-white border-slate-200/90 dark:bg-[#1b1f26] dark:border-zinc-800 space-y-6">
          <div className="text-center space-y-2">
            <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-indigo-50 text-indigo-600 dark:bg-indigo-500/15 dark:text-indigo-300">
              <Lock className="w-7 h-7" />
            </div>
            <h1 className="text-xl font-extrabold text-slate-900 dark:text-zinc-100">
              Admin Rekap Hasil Ujian
            </h1>
            <p className="text-xs text-slate-500 dark:text-zinc-400">
              Masukkan Admin Passcode untuk melihat, menganalisa, dan mengekspor hasil ujian peserta.
            </p>
          </div>

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label
                htmlFor="admin-passcode"
                className="block text-xs font-bold uppercase tracking-wider mb-1.5 text-slate-600 dark:text-zinc-300"
              >
                Admin Passcode
              </label>
              <input
                id="admin-passcode"
                type="password"
                autoComplete="current-password"
                value={passcodeInput}
                onChange={(e) => setPasscodeInput(e.target.value)}
                placeholder="Masukkan Admin Passcode"
                className="w-full px-4 py-3 rounded-xl border text-sm font-mono focus:outline-none focus:ring-2 focus:ring-indigo-500/40 bg-slate-50 border-slate-300 text-slate-900 dark:bg-[#14171c] dark:border-zinc-700 dark:text-zinc-100"
              />
            </div>

            {authError && (
              <div
                role="alert"
                className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/25 text-rose-700 dark:text-rose-400 text-xs font-medium flex items-center gap-2"
              >
                <AlertTriangle className="w-4 h-4 shrink-0" />
                <span>{authError}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-60 text-white text-sm font-semibold transition-colors cursor-pointer"
            >
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Lock className="w-4 h-4" />}
              <span>{loading ? 'Memverifikasi...' : 'Masuk Dashboard Rekap'}</span>
            </button>
          </form>

          <button
            type="button"
            onClick={onBack}
            className="w-full inline-flex items-center justify-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-slate-800 dark:text-zinc-400 dark:hover:text-zinc-200 cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Kembali ke Halaman Utama</span>
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Top Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <button
            type="button"
            onClick={onBack}
            className="print:hidden inline-flex items-center gap-1.5 text-xs font-semibold text-sky-600 hover:text-sky-500 dark:text-sky-400 mb-1 cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Kembali ke Kuis</span>
          </button>
          <h1 className="text-2xl font-extrabold text-slate-900 dark:text-zinc-100">
            Rekap Hasil Ujian MATS
          </h1>
          <p className="text-xs text-slate-500 dark:text-zinc-400">
            Data tersimpan di Vercel Private Blob • {records.length} total submission
            {filteredRecords.length !== records.length
              ? ` (${filteredRecords.length} tampil sesuai filter)`
              : ''}
          </p>
        </div>

        <div className="print:hidden flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => fetchRecords(token)}
            disabled={loading}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border text-xs font-semibold bg-white border-slate-200 text-slate-700 hover:bg-slate-50 dark:bg-[#1e222a] dark:border-zinc-700 dark:text-zinc-200 cursor-pointer disabled:opacity-60"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            <span>Refresh</span>
          </button>
          <button
            type="button"
            onClick={() => exportExamResultsCsv(filteredRecords, MODULE_IDS)}
            disabled={filteredRecords.length === 0}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white text-xs font-semibold cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export CSV</span>
          </button>
          <button
            type="button"
            onClick={() => exportExamResultsJson(filteredRecords)}
            disabled={filteredRecords.length === 0}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border text-xs font-semibold bg-white border-slate-200 text-slate-700 hover:bg-slate-50 disabled:opacity-50 dark:bg-[#1e222a] dark:border-zinc-700 dark:text-zinc-200 cursor-pointer"
          >
            <FileJson className="w-3.5 h-3.5" />
            <span>JSON</span>
          </button>
          <button
            type="button"
            onClick={() => exportQuestionBankJson(QUESTION_BANK, MATS_METADATA)}
            title="Export Full MATS Question Bank JSON (Admin Only)"
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border text-xs font-semibold bg-white border-sky-200 text-sky-700 hover:bg-sky-50 dark:bg-[#1e222a] dark:border-sky-500/35 dark:text-sky-300 dark:hover:bg-sky-500/15 cursor-pointer"
          >
            <Database className="w-3.5 h-3.5" />
            <span>Bank Soal ({QUESTION_BANK.length})</span>
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border text-xs font-semibold bg-white border-slate-200 text-slate-700 hover:bg-slate-50 dark:bg-[#1e222a] dark:border-zinc-700 dark:text-zinc-200 cursor-pointer"
          >
            <Printer className="w-3.5 h-3.5" />
            <span>Print / PDF</span>
          </button>
          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border text-xs font-semibold bg-white border-rose-200 text-rose-600 hover:bg-rose-50 dark:bg-[#1e222a] dark:border-rose-500/30 dark:text-rose-400 cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Lock</span>
          </button>
        </div>
      </div>

      {actionError && (
        <div
          role="alert"
          className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/25 text-rose-700 dark:text-rose-400 text-xs sm:text-sm font-medium flex items-center gap-2"
        >
          <AlertTriangle className="w-4 h-4 shrink-0" />
          <span>{actionError}</span>
        </div>
      )}

      {/* Filter Toolbar */}
      <div className="print:hidden p-4 rounded-2xl border bg-white border-slate-200/90 dark:bg-[#1b1f26] dark:border-zinc-800 space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-1.5">
            {['ALL', 'TWR', 'APP', 'ACC'].map((u) => (
              <button
                key={u}
                type="button"
                onClick={() => setUnitFilter(u)}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                  unitFilter === u
                    ? 'bg-sky-600 text-white'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-[#242933] dark:text-zinc-300'
                }`}
              >
                {u}
              </button>
            ))}

            <label className="ml-1 inline-flex items-center gap-2 px-3 py-1.5 rounded-lg border text-xs font-semibold cursor-pointer select-none bg-slate-50 border-slate-200 text-slate-700 dark:bg-[#242933] dark:border-zinc-700 dark:text-zinc-200">
              <input
                type="checkbox"
                checked={firstAttemptOnly}
                onChange={(e) => setFirstAttemptOnly(e.target.checked)}
                className="w-3.5 h-3.5 accent-indigo-600 cursor-pointer"
              />
              <span>Percobaan Pertama Saja</span>
            </label>
          </div>

          <div className="relative w-full sm:w-64">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari nama atau cabang..."
              className="w-full pl-9 pr-3 py-1.5 rounded-lg border text-xs bg-slate-50 border-slate-200 text-slate-800 focus:outline-none focus:ring-2 focus:ring-sky-500/40 dark:bg-[#14171c] dark:border-zinc-700 dark:text-zinc-100"
            />
          </div>
        </div>

        {/* Date Range Filter Row */}
        <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-100 dark:border-zinc-800/80">
          <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-500 dark:text-zinc-400">
            <Calendar className="w-3.5 h-3.5" />
            Periode:
          </span>
          {[
            { id: 'ALL', label: 'Semua' },
            { id: 'TODAY', label: 'Hari Ini' },
            { id: '7D', label: '7 Hari' },
            { id: '30D', label: '30 Hari' },
          ].map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => applyDatePreset(p.id)}
              className="px-2.5 py-1 rounded-md text-[11px] font-semibold border bg-slate-50 border-slate-200 text-slate-600 hover:bg-sky-50 hover:text-sky-700 dark:bg-[#242933] dark:border-zinc-700 dark:text-zinc-300 cursor-pointer"
            >
              {p.label}
            </button>
          ))}
          <div className="flex items-center gap-1.5 ml-auto text-[11px]">
            <input
              type="date"
              aria-label="Tanggal mulai"
              value={dateFrom}
              onChange={(e) => setDateFrom(e.target.value)}
              className="px-2 py-1 rounded-md border bg-slate-50 border-slate-200 text-slate-700 dark:bg-[#14171c] dark:border-zinc-700 dark:text-zinc-200"
            />
            <span className="text-slate-400">—</span>
            <input
              type="date"
              aria-label="Tanggal akhir"
              value={dateTo}
              onChange={(e) => setDateTo(e.target.value)}
              className="px-2 py-1 rounded-md border bg-slate-50 border-slate-200 text-slate-700 dark:bg-[#14171c] dark:border-zinc-700 dark:text-zinc-200"
            />
          </div>
        </div>
      </div>

      {/* Aggregate KPI Cards */}
      <div className="print-avoid-break grid grid-cols-2 lg:grid-cols-4 gap-3.5">
        <div className="p-4 rounded-2xl border bg-white border-slate-200/90 dark:bg-[#1b1f26] dark:border-zinc-800">
          <div className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-zinc-400">
            <Users className="w-3.5 h-3.5 text-sky-500" />
            <span>Total Peserta</span>
          </div>
          <div className="text-2xl font-extrabold mt-1 text-slate-900 dark:text-zinc-100">
            {stats.total}
          </div>
        </div>
        <div className="p-4 rounded-2xl border bg-white border-slate-200/90 dark:bg-[#1b1f26] dark:border-zinc-800">
          <div className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-zinc-400">
            <Award className="w-3.5 h-3.5 text-emerald-500" />
            <span>Rata-rata Nilai</span>
          </div>
          <div className="text-2xl font-extrabold mt-1 text-emerald-600 dark:text-emerald-400">
            {stats.avgScorePct}%
          </div>
        </div>
        <div className="p-4 rounded-2xl border bg-white border-slate-200/90 dark:bg-[#1b1f26] dark:border-zinc-800">
          <div className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-zinc-400">
            <TrendingUp className="w-3.5 h-3.5 text-indigo-500" />
            <span>Pass Rate (≥75%)</span>
          </div>
          <div className="text-2xl font-extrabold mt-1 text-indigo-600 dark:text-indigo-400">
            {stats.passRatePct}%
          </div>
        </div>
        <div className="p-4 rounded-2xl border bg-white border-slate-200/90 dark:bg-[#1b1f26] dark:border-zinc-800">
          <div className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-zinc-400">
            <Timer className="w-3.5 h-3.5 text-amber-500" />
            <span>Rata-rata Waktu/Soal</span>
          </div>
          <div className="text-2xl font-extrabold mt-1 font-mono text-amber-600 dark:text-amber-400">
            {formatSeconds(stats.avgResponseTimeMs)}
          </div>
        </div>
      </div>

      {/* Unit Comparison & Global Weakest Modules */}
      <div className="print-avoid-break grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="p-5 rounded-2xl border bg-white border-slate-200/90 dark:bg-[#1b1f26] dark:border-zinc-800 space-y-3">
          <h2 className="text-sm font-bold text-slate-900 dark:text-zinc-100">
            Perbandingan per Unit (TWR / APP / ACC)
          </h2>
          <div className="grid grid-cols-3 gap-2.5">
            {stats.byUnit.map((u) => (
              <div
                key={u.id}
                className="p-3 rounded-xl border bg-slate-50/80 border-slate-200/80 dark:bg-[#21262f] dark:border-zinc-800"
              >
                <span
                  className={`inline-block text-[10px] font-bold px-2 py-0.5 rounded border ${unitBadgeClass(
                    u.id
                  )}`}
                >
                  {u.id}
                </span>
                <div className="text-lg font-extrabold mt-1.5 text-slate-900 dark:text-zinc-100">
                  {u.avgScorePct}%
                </div>
                <div className="text-[10px] text-slate-500 dark:text-zinc-400 space-y-0.5 mt-0.5">
                  <div>{u.count} peserta</div>
                  <div>Pass: {u.passRatePct}%</div>
                  <div className="font-mono">Avg: {formatSeconds(u.avgResponseTimeMs)}</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="p-5 rounded-2xl border bg-white border-slate-200/90 dark:bg-[#1b1f26] dark:border-zinc-800 space-y-3">
          <h2 className="text-sm font-bold text-slate-900 dark:text-zinc-100">
            Peringkat Kesalahan Terbanyak per Part / Volume
          </h2>
          <div className="space-y-2">
            {stats.moduleErrors.map((m) => {
              const barPct = stats.maxWrong > 0 ? Math.round((m.wrong / stats.maxWrong) * 100) : 0;
              return (
                <div key={m.id} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-slate-700 dark:text-zinc-200">{m.id}</span>
                    <span className="font-mono text-[11px] text-slate-500 dark:text-zinc-400">
                      {m.wrong} wrong / {m.total} ({m.errorRatePct}%)
                    </span>
                  </div>
                  <div className="w-full h-2 rounded-full bg-slate-100 dark:bg-[#262b35] overflow-hidden">
                    <div
                      className="h-full rounded-full bg-rose-500/85 transition-all"
                      style={{ width: `${barPct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Branch / Location Summary */}
      {stats.byBranch.length > 0 && (
        <div className="print-avoid-break p-5 rounded-2xl border bg-white border-slate-200/90 dark:bg-[#1b1f26] dark:border-zinc-800 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-sm font-bold text-slate-900 dark:text-zinc-100 flex items-center gap-2">
              <MapPin className="w-4 h-4 text-sky-500" />
              <span>Ringkasan per Cabang / Lokasi</span>
            </h2>
            <span className="text-[11px] text-slate-500 dark:text-zinc-400 print:hidden">
              Klik cabang untuk filter peserta
            </span>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2.5">
            {stats.byBranch.map((b) => {
              const isFiltered =
                b.isSpecified && searchQuery.trim().toLowerCase() === b.label.toLowerCase();
              return (
                <button
                  key={b.key}
                  type="button"
                  disabled={!b.isSpecified}
                  onClick={() => {
                    if (!b.isSpecified) return;
                    setSearchQuery((prev) =>
                      prev.trim().toLowerCase() === b.label.toLowerCase() ? '' : b.label
                    );
                  }}
                  className={`p-3 rounded-xl border text-left transition-colors ${
                    isFiltered
                      ? 'bg-sky-50 border-sky-400 dark:bg-sky-500/15 dark:border-sky-400/60'
                      : b.isSpecified
                      ? 'bg-slate-50/80 border-slate-200/80 hover:border-sky-300 dark:bg-[#21262f] dark:border-zinc-800 dark:hover:border-sky-500/40 cursor-pointer'
                      : 'bg-slate-50/60 border-slate-200/60 opacity-80 dark:bg-[#1a1e25] dark:border-zinc-800/70 cursor-default'
                  }`}
                >
                  <div className="text-xs font-bold text-slate-800 dark:text-zinc-100 truncate">
                    {b.label}
                  </div>
                  <div className="text-lg font-extrabold mt-1 text-sky-700 dark:text-sky-300">
                    {b.avgScorePct}%
                  </div>
                  <div className="text-[10px] text-slate-500 dark:text-zinc-400 space-y-0.5 mt-0.5">
                    <div>{b.count} peserta</div>
                    <div>Pass: {b.passRatePct}%</div>
                    <div className="font-mono">Avg: {formatSeconds(b.avgResponseTimeMs)}</div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Top 10 Most-Missed Specific Questions (Item Analysis) */}
      <div className="print-avoid-break p-5 rounded-2xl border bg-white border-slate-200/90 dark:bg-[#1b1f26] dark:border-zinc-800 space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h2 className="text-sm font-bold text-slate-900 dark:text-zinc-100 flex items-center gap-2">
              <BookOpen className="w-4 h-4 text-rose-500" />
              <span>Top 10 Soal &amp; Klausul MATS Paling Sering Salah</span>
            </h2>
            <span className="text-[11px] text-slate-500 dark:text-zinc-400">
              Bahan refresher briefing / safety meeting ({stats.allMissedQuestions.length} soal
              tercatat salah)
            </span>
          </div>
          <button
            type="button"
            disabled={stats.allMissedQuestions.length === 0}
            onClick={() => exportItemAnalysisCsv(stats.allMissedQuestions)}
            className="print:hidden self-start sm:self-auto inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-500 disabled:opacity-50 text-white text-xs font-semibold transition-colors cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export Item Analysis CSV</span>
          </button>
        </div>

        {stats.topMissedQuestions.length === 0 ? (
          <p className="text-xs text-slate-500 dark:text-zinc-400 py-4 text-center">
            Belum ada data item analysis pada filter saat ini.
          </p>
        ) : (
          <div className="divide-y divide-slate-100 dark:divide-zinc-800/80">
            {stats.topMissedQuestions.map((item, idx) => (
              <div key={item.id} className="py-3 flex flex-col sm:flex-row sm:items-start gap-2.5">
                <span className="shrink-0 inline-flex items-center justify-center w-6 h-6 rounded-lg bg-rose-50 text-rose-700 text-xs font-extrabold border border-rose-200 dark:bg-rose-500/15 dark:text-rose-300 dark:border-rose-500/30">
                  {idx + 1}
                </span>
                <div className="flex-1 min-w-0 space-y-1">
                  <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
                    <span className="font-bold text-slate-700 dark:text-zinc-200">
                      {item.module}
                    </span>
                    <span className="font-mono px-2 py-0.5 rounded bg-sky-50 text-sky-700 dark:bg-sky-500/12 dark:text-sky-300">
                      {item.reference} • {item.id}
                    </span>
                  </div>
                  <p className="text-xs font-medium text-slate-800 dark:text-zinc-200">
                    {item.question}
                  </p>
                </div>
                <div className="shrink-0 sm:text-right">
                  <div className="text-xs font-extrabold text-rose-600 dark:text-rose-400">
                    {item.wrong} salah / {item.attempts}
                  </div>
                  <div className="text-[10px] font-mono text-slate-500 dark:text-zinc-400">
                    {item.errorRatePct}% error rate
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Submissions Table */}
      <div className="rounded-2xl border overflow-hidden bg-white border-slate-200/90 dark:bg-[#1b1f26] dark:border-zinc-800">
        <div className="px-5 py-3.5 border-b border-slate-200/80 dark:border-zinc-800 flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-sm font-bold text-slate-900 dark:text-zinc-100">
            Daftar Peserta ({filteredRecords.length})
          </h2>

          <div className="print:hidden flex flex-wrap items-center gap-2">
            {detailLoading && (
              <span className="inline-flex items-center gap-1.5 text-xs text-sky-600 dark:text-sky-400">
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                Memuat detail...
              </span>
            )}
            {visibleSelectedPaths.length > 0 && !confirmBatchDelete && (
              <button
                type="button"
                onClick={() => setConfirmBatchDelete(true)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Hapus Terpilih ({visibleSelectedPaths.length})</span>
              </button>
            )}
            {confirmBatchDelete && (
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-lg bg-rose-50 border border-rose-200 dark:bg-rose-950/40 dark:border-rose-500/40 text-xs">
                <span className="font-semibold text-rose-700 dark:text-rose-300">
                  Hapus {visibleSelectedPaths.length} data?
                </span>
                <button
                  type="button"
                  disabled={batchDeleting}
                  onClick={handleBatchDelete}
                  className="px-2 py-0.5 rounded bg-rose-600 text-white font-bold cursor-pointer disabled:opacity-60"
                >
                  {batchDeleting ? 'Menghapus...' : 'Ya, Hapus'}
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmBatchDelete(false)}
                  className="px-2 py-0.5 rounded border border-slate-300 bg-white text-slate-700 dark:bg-[#242933] dark:border-zinc-700 dark:text-zinc-200 cursor-pointer"
                >
                  Batal
                </button>
              </div>
            )}
          </div>
        </div>

        {filteredRecords.length === 0 ? (
          <div className="p-10 text-center text-sm text-slate-500 dark:text-zinc-400">
            Belum ada hasil ujian yang sesuai filter.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead className="bg-slate-50 text-slate-500 uppercase text-[10px] tracking-wider dark:bg-[#21262f] dark:text-zinc-400">
                <tr>
                  <th className="print:hidden px-3 py-3 w-8">
                    <input
                      type="checkbox"
                      aria-label="Pilih semua peserta"
                      checked={allFilteredSelected}
                      onChange={toggleSelectAll}
                      className="w-3.5 h-3.5 accent-sky-600 cursor-pointer"
                    />
                  </th>
                  <th className="px-3 py-3">Waktu</th>
                  <th className="px-3 py-3">Nama &amp; Cabang</th>
                  <th className="px-3 py-3">Unit</th>
                  <th className="px-3 py-3">Skor</th>
                  <th className="px-3 py-3">Timeout</th>
                  <th className="px-3 py-3">Tab Switch</th>
                  <th className="px-3 py-3">Avg / Q</th>
                  <th className="px-3 py-3">Top Miss</th>
                  <th className="print:hidden px-3 py-3 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-zinc-800/80">
                {filteredRecords.map((rec) => {
                  const weakest = (rec.weakestModules || [])
                    .map((w) => w.shortLabel || w.id)
                    .join(', ');
                  const isConfirming = confirmDeletePath === rec.pathname;
                  const isSelected = visibleSelectedPaths.includes(rec.pathname);
                  const tabSwitches = Number(rec.tabSwitchCount) || 0;
                  return (
                    <tr
                      key={rec.pathname || rec.id}
                      className={`hover:bg-slate-50/70 dark:hover:bg-[#21262f]/60 ${
                        isSelected ? 'bg-sky-50/50 dark:bg-sky-500/5' : ''
                      }`}
                    >
                      <td className="print:hidden px-3 py-3">
                        <input
                          type="checkbox"
                          aria-label={`Pilih ${rec.name}`}
                          checked={isSelected}
                          onChange={() => toggleSelectOne(rec.pathname)}
                          className="w-3.5 h-3.5 accent-sky-600 cursor-pointer"
                        />
                      </td>
                      <td className="px-3 py-3 whitespace-nowrap text-slate-500 dark:text-zinc-400">
                        {formatDateTime(rec.submittedAt)}
                      </td>
                      <td className="px-3 py-3">
                        <div className="flex flex-wrap items-center gap-1.5 font-semibold text-slate-900 dark:text-zinc-100">
                          <span>{rec.name}</span>
                          <span
                            className={`text-[9px] font-mono px-1.5 py-0.5 rounded border ${
                              rec.attemptNumber > 1
                                ? 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-500/15 dark:text-amber-300 dark:border-amber-500/30'
                                : 'bg-slate-100 text-slate-600 border-slate-200 dark:bg-[#242933] dark:text-zinc-400 dark:border-zinc-700'
                            }`}
                          >
                            #{rec.attemptNumber || 1}
                          </span>
                        </div>
                        {rec.branch && (
                          <div className="text-[10px] text-slate-500 dark:text-zinc-400 mt-0.5">
                            {rec.branch}
                          </div>
                        )}
                      </td>
                      <td className="px-3 py-3">
                        <span
                          className={`inline-block text-[10px] font-bold px-2 py-0.5 rounded border ${unitBadgeClass(
                            rec.unit
                          )}`}
                        >
                          {rec.unit}
                        </span>
                      </td>
                      <td className="px-3 py-3 whitespace-nowrap">
                        <span
                          className={`font-bold ${
                            rec.passed
                              ? 'text-emerald-600 dark:text-emerald-400'
                              : 'text-rose-600 dark:text-rose-400'
                          }`}
                        >
                          {rec.score}/{rec.totalQuestions} ({rec.scorePct}%)
                        </span>
                      </td>
                      <td className="px-3 py-3 font-mono text-amber-600 dark:text-amber-400">
                        {rec.timedOutCount || 0}
                      </td>
                      <td className="px-3 py-3">
                        <span
                          className={`inline-block text-[10px] font-mono font-bold px-2 py-0.5 rounded border ${tabSwitchBadgeClass(
                            tabSwitches
                          )}`}
                        >
                          {tabSwitches}×
                        </span>
                      </td>
                      <td className="px-3 py-3 font-mono text-slate-700 dark:text-zinc-300">
                        {formatSeconds(rec.avgTimeMs)}
                      </td>
                      <td className="px-3 py-3 text-rose-600 dark:text-rose-400 font-medium">
                        {weakest || '—'}
                      </td>
                      <td className="print:hidden px-3 py-3 whitespace-nowrap text-right">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => handleInspect(rec)}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border text-[11px] font-semibold bg-white border-slate-200 text-sky-700 hover:bg-sky-50 dark:bg-[#242933] dark:border-zinc-700 dark:text-sky-300 cursor-pointer"
                          >
                            <Eye className="w-3 h-3" />
                            <span>Detail</span>
                          </button>
                          {isConfirming ? (
                            <div className="inline-flex items-center gap-1">
                              <button
                                type="button"
                                disabled={deletingPath === rec.pathname}
                                onClick={() => handleDelete(rec.pathname)}
                                className="px-2 py-1 rounded-lg bg-rose-600 text-white text-[11px] font-bold cursor-pointer disabled:opacity-60"
                              >
                                {deletingPath === rec.pathname ? '...' : 'Hapus'}
                              </button>
                              <button
                                type="button"
                                onClick={() => setConfirmDeletePath('')}
                                className="px-2 py-1 rounded-lg border text-[11px] font-semibold border-slate-200 dark:border-zinc-700 cursor-pointer"
                              >
                                Batal
                              </button>
                            </div>
                          ) : (
                            <button
                              type="button"
                              aria-label={`Delete ${rec.name}`}
                              onClick={() => setConfirmDeletePath(rec.pathname)}
                              className="p-1.5 rounded-lg border border-slate-200 text-rose-600 hover:bg-rose-50 dark:border-zinc-700 dark:text-rose-400 dark:hover:bg-rose-500/15 cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Participant Detail Modal */}
      {detailRecord && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs"
          onClick={() => {
            setDetailRecord(null);
            setDetailSummary(null);
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="detail-dialog-title"
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-3xl max-h-[85vh] rounded-3xl border shadow-2xl bg-white border-slate-200 dark:bg-[#1b1f26] dark:border-zinc-800 flex flex-col overflow-hidden"
          >
            <div className="p-5 border-b border-slate-200 dark:border-zinc-800 flex items-start justify-between gap-3">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h2
                    id="detail-dialog-title"
                    className="text-lg font-extrabold text-slate-900 dark:text-zinc-100"
                  >
                    {detailRecord.name}
                  </h2>
                  <span
                    className={`text-[10px] font-bold px-2 py-0.5 rounded border ${unitBadgeClass(
                      detailRecord.unit
                    )}`}
                  >
                    {detailRecord.unit}
                  </span>
                  {detailRecord.branch && (
                    <span className="text-xs font-medium text-slate-500 dark:text-zinc-400">
                      • {detailRecord.branch}
                    </span>
                  )}
                  <span className="text-[10px] font-mono px-1.5 py-0.5 rounded border bg-slate-100 text-slate-600 border-slate-200 dark:bg-[#242933] dark:text-zinc-300 dark:border-zinc-700">
                    Attempt #{detailSummary?.attemptNumber || 1}
                  </span>
                  <span
                    className={`text-xs font-bold ${
                      detailRecord.passed
                        ? 'text-emerald-600 dark:text-emerald-400'
                        : 'text-rose-600 dark:text-rose-400'
                    }`}
                  >
                    {detailRecord.score}/{detailRecord.totalQuestions} ({detailRecord.scorePct}%)
                  </span>
                </div>
                <p className="text-xs text-slate-500 dark:text-zinc-400 mt-0.5">
                  {formatDateTime(detailRecord.submittedAt)} • Avg{' '}
                  {formatSeconds(detailRecord.avgTimeMs)}/Q • {detailRecord.timedOutCount || 0}{' '}
                  timed out • Tab switch: {detailRecord.tabSwitchCount || 0}×
                </p>
              </div>
              <button
                type="button"
                aria-label="Close detail dialog"
                onClick={() => {
                  setDetailRecord(null);
                  setDetailSummary(null);
                }}
                className="p-2 rounded-xl border border-slate-200 dark:border-zinc-700 text-slate-500 hover:text-slate-900 dark:hover:text-zinc-100 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="px-5 py-3 border-b border-slate-200/70 dark:border-zinc-800 flex flex-wrap gap-1.5">
              {[
                { id: 'all', label: `All (${(detailRecord.answers || []).length})` },
                {
                  id: 'incorrect',
                  label: `Incorrect (${
                    (detailRecord.answers || []).filter((a) => !a.isCorrect).length
                  })`,
                },
                {
                  id: 'timeout',
                  label: `Timed Out (${
                    (detailRecord.answers || []).filter((a) => a.timedOut).length
                  })`,
                },
                {
                  id: 'correct',
                  label: `Correct (${
                    (detailRecord.answers || []).filter((a) => a.isCorrect).length
                  })`,
                },
              ].map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setDetailFilter(t.id)}
                  className={`px-2.5 py-1 rounded-lg text-xs font-semibold cursor-pointer ${
                    detailFilter === t.id
                      ? 'bg-sky-600 text-white'
                      : 'bg-slate-100 text-slate-600 dark:bg-[#242933] dark:text-zinc-300'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>

            <div className="p-5 overflow-y-auto space-y-3 flex-1">
              {detailAnswers.length === 0 ? (
                <p className="text-center text-xs text-slate-500 dark:text-zinc-400 py-8">
                  Tidak ada item pada filter ini.
                </p>
              ) : (
                detailAnswers.map((a, idx) => {
                  const rationale = a.explanation || QUESTION_BY_ID.get(a.questionId)?.explanation;
                  return (
                    <div
                      key={`${a.questionId}-${idx}`}
                      className={`review-item p-3.5 rounded-xl border text-xs space-y-1.5 ${
                        a.isCorrect
                          ? 'bg-emerald-50/40 border-emerald-200/80 dark:bg-emerald-950/15 dark:border-emerald-500/25'
                          : a.timedOut
                          ? 'bg-amber-50/50 border-amber-200 dark:bg-amber-950/15 dark:border-amber-500/30'
                          : 'bg-rose-50/40 border-rose-200/80 dark:bg-rose-950/15 dark:border-rose-500/25'
                      }`}
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="inline-flex items-center gap-1 font-bold">
                          {a.isCorrect ? (
                            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
                          ) : a.timedOut ? (
                            <Timer className="w-3.5 h-3.5 text-amber-500" />
                          ) : (
                            <XCircle className="w-3.5 h-3.5 text-rose-500" />
                          )}
                          {a.module} •{' '}
                          {a.isCorrect ? 'Correct' : a.timedOut ? 'Timed Out' : 'Incorrect'} •{' '}
                          <span className="font-mono">{formatSeconds(a.timeSpentMs)}</span>
                        </span>
                        <span className="font-mono text-[11px] text-sky-700 dark:text-sky-300">
                          {a.reference} • {a.questionId}
                        </span>
                      </div>
                      <p className="font-semibold text-slate-900 dark:text-zinc-100">
                        {a.question}
                      </p>
                      <div>
                        <span className="text-slate-500 dark:text-zinc-400">Answer: </span>
                        <span className="font-medium">
                          {a.timedOut || a.selectedText === null
                            ? 'Timed Out — No Answer'
                            : a.selectedText}
                        </span>
                      </div>
                      {!a.isCorrect && (
                        <div>
                          <span className="text-slate-500 dark:text-zinc-400">Correct: </span>
                          <span className="font-semibold text-emerald-700 dark:text-emerald-300">
                            {a.correctText}
                          </span>
                        </div>
                      )}
                      {rationale && (
                        <div className="pt-1 text-[11px] text-slate-600 dark:text-zinc-300">
                          <strong>Rationale:</strong> {rationale}
                        </div>
                      )}
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
