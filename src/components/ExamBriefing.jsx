import React, { useState } from 'react';
import {
  Shuffle,
  Timer,
  EyeOff,
  ShieldAlert,
  User,
  Building2,
  Volume2,
  VolumeX,
  AlertTriangle,
  Play,
  ShieldCheck,
  ClipboardCheck,
} from 'lucide-react';
import { ATS_UNITS, EXAM_CONFIG, MATS_METADATA } from '../data/modules.js';

const EXAM_RULES = [
  {
    icon: Shuffle,
    accent:
      'bg-sky-50 text-sky-600 border-sky-200 dark:bg-sky-500/15 dark:text-sky-300 dark:border-sky-500/30',
    title: `${EXAM_CONFIG.totalQuestions} Soal Acak Terstratifikasi`,
    detail:
      'Seimbang di seluruh 7 modul MATS (Part 1–2 & Vol. I–V) serta proporsi tingkat kesulitan Easy / Medium / Hard.',
    delay: '60ms',
  },
  {
    icon: Timer,
    accent:
      'bg-amber-50 text-amber-600 border-amber-200 dark:bg-amber-500/15 dark:text-amber-300 dark:border-amber-500/30',
    title: `${EXAM_CONFIG.secondsPerQuestion} Detik per Soal`,
    detail:
      'Timer berjalan otomatis pada setiap soal. Jika waktu habis, jawaban otomatis tercatat Timed Out dan lanjut ke soal berikutnya.',
    delay: '130ms',
  },
  {
    icon: EyeOff,
    accent:
      'bg-rose-50 text-rose-600 border-rose-200 dark:bg-rose-500/15 dark:text-rose-300 dark:border-rose-500/30',
    title: 'Blind Scoring & Sekali Klik Terkunci',
    detail: `Jawaban langsung terkunci tanpa indikasi benar/salah. Hasil akhir, rata-rata waktu jawab & referensi klausul tampil setelah Q${EXAM_CONFIG.totalQuestions}.`,
    delay: '200ms',
  },
  {
    icon: ShieldAlert,
    accent:
      'bg-emerald-50 text-emerald-600 border-emerald-200 dark:bg-emerald-500/15 dark:text-emerald-300 dark:border-emerald-500/30',
    title: 'Mode Fokus Penuh',
    detail:
      'Seleksi teks, salin, dan klik kanan dinonaktifkan selama ujian. Tetap berada di layar ini hingga seluruh 50 soal selesai.',
    delay: '270ms',
  },
];

const VALID_UNITS = new Set(ATS_UNITS.map((u) => u.id));

export default function ExamBriefing({
  participant,
  onUpdateParticipant,
  examError,
  onStartExam,
  examCueEnabled = false,
  onToggleExamCue,
  startingSession = false,
}) {
  const [rulesAccepted, setRulesAccepted] = useState(false);

  const hasValidName = participant.name.trim().length >= 2;
  const hasValidUnit = VALID_UNITS.has(participant.unit);
  const canStart = hasValidName && hasValidUnit && rulesAccepted && !startingSession;

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      {/* Briefing Header */}
      <div className="text-center space-y-3 animate-exam-rule">
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-[11px] font-bold tracking-wider uppercase border bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-500/12 dark:text-rose-300 dark:border-rose-500/30">
          <ClipboardCheck className="w-3.5 h-3.5" />
          <span>Official Exam Briefing • MATS {MATS_METADATA.effectiveLabel}</span>
        </div>

        <h1 className="text-2xl sm:text-3xl md:text-4xl font-extrabold tracking-tight text-slate-900 dark:text-zinc-100">
          Mode Ujian Resmi MATS
        </h1>
        <p className="text-xs sm:text-sm max-w-xl mx-auto leading-relaxed text-slate-600 dark:text-zinc-400">
          Baca aturan di bawah dengan saksama, lengkapi identitas peserta, lalu centang persetujuan
          untuk memulai simulasi ujian.
        </p>
      </div>

      {/* 4 Staggered Rule Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
        {EXAM_RULES.map((rule) => {
          const Icon = rule.icon;
          return (
            <div
              key={rule.title}
              style={{ animationDelay: rule.delay }}
              className="animate-exam-rule rounded-2xl border p-4 sm:p-5 bg-white border-slate-200/90 shadow-sm dark:bg-[#1b1f26] dark:border-zinc-800/90 flex items-start gap-3.5"
            >
              <div className={`p-2.5 rounded-xl border shrink-0 ${rule.accent}`}>
                <Icon className="w-4 h-4" />
              </div>
              <div className="space-y-1 min-w-0">
                <h2 className="text-sm font-bold text-slate-900 dark:text-zinc-100 leading-snug">
                  {rule.title}
                </h2>
                <p className="text-xs leading-relaxed text-slate-600 dark:text-zinc-400">
                  {rule.detail}
                </p>
              </div>
            </div>
          );
        })}
      </div>

      {/* Identity + Agreement + Start Panel */}
      <div
        style={{ animationDelay: '320ms' }}
        className="animate-exam-rule rounded-2xl border p-5 sm:p-7 bg-white border-slate-200/90 shadow-lg shadow-slate-200/40 dark:bg-[#1b1f26] dark:border-zinc-800/90 dark:shadow-xl dark:shadow-black/25 space-y-5"
      >
        <div className="flex items-center gap-2.5 pb-4 border-b border-slate-200/70 dark:border-zinc-800">
          <div className="p-2 rounded-lg bg-sky-50 text-sky-600 dark:bg-sky-500/12 dark:text-sky-300">
            <User className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-base sm:text-lg font-bold text-slate-900 dark:text-zinc-100">
              Identitas Peserta Ujian
            </h2>
            <p className="text-xs text-slate-500 dark:text-zinc-400">
              Standar kelulusan: ≥{EXAM_CONFIG.passingScorePct}% • Hitung mundur 3-2-1 sebelum Q1.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label
              htmlFor="participant-name"
              className="block text-xs font-bold uppercase tracking-wider mb-2 text-slate-600 dark:text-zinc-300"
            >
              Nama Lengkap <span className="text-rose-500">*</span>
            </label>
            <input
              id="participant-name"
              type="text"
              maxLength={80}
              autoComplete="name"
              placeholder="Contoh: Budi Santoso"
              value={participant.name}
              onChange={(e) => onUpdateParticipant({ name: e.target.value })}
              className="w-full px-4 py-3 rounded-xl border text-sm font-medium focus:outline-none focus:ring-2 focus:ring-sky-500/40 bg-slate-50/70 border-slate-300 text-slate-900 placeholder:text-slate-400 dark:bg-[#14171c] dark:border-zinc-700 dark:text-zinc-100 dark:placeholder:text-zinc-500"
            />
          </div>

          <div>
            <label
              htmlFor="participant-branch"
              className="block text-xs font-bold uppercase tracking-wider mb-2 text-slate-600 dark:text-zinc-300"
            >
              Cabang / Lokasi{' '}
              <span className="text-[10px] font-normal lowercase text-slate-400">(opsional)</span>
            </label>
            <input
              id="participant-branch"
              type="text"
              maxLength={60}
              autoComplete="organization"
              placeholder="Contoh: JATSC / MATSC / Bali"
              value={participant.branch || ''}
              onChange={(e) => onUpdateParticipant({ branch: e.target.value })}
              className="w-full px-4 py-3 rounded-xl border text-sm font-medium focus:outline-none focus:ring-2 focus:ring-sky-500/40 bg-slate-50/70 border-slate-300 text-slate-900 placeholder:text-slate-400 dark:bg-[#14171c] dark:border-zinc-700 dark:text-zinc-100 dark:placeholder:text-zinc-500"
            />
          </div>
        </div>

        <div>
          <span className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider mb-2 text-slate-600 dark:text-zinc-300">
            <Building2 className="w-3.5 h-3.5" />
            Unit Dinas <span className="text-rose-500">*</span>
          </span>
          <div className="grid grid-cols-3 gap-3">
            {ATS_UNITS.map((unit) => {
              const selected = participant.unit === unit.id;
              return (
                <button
                  key={unit.id}
                  type="button"
                  onClick={() => onUpdateParticipant({ unit: unit.id })}
                  aria-pressed={selected}
                  className={`p-3.5 rounded-xl border-2 text-center transition-all cursor-pointer ${
                    selected
                      ? 'bg-sky-600 border-sky-600 text-white shadow-md shadow-sky-600/20'
                      : 'bg-slate-50/80 border-slate-200 text-slate-800 hover:border-sky-300 dark:bg-[#21262f] dark:border-zinc-800 dark:text-zinc-200 dark:hover:border-sky-500/40'
                  }`}
                >
                  <div className="text-base sm:text-lg font-extrabold tracking-wide">
                    {unit.label}
                  </div>
                  <div
                    className={`text-[10px] sm:text-[11px] mt-0.5 leading-tight ${
                      selected ? 'text-sky-100' : 'text-slate-500 dark:text-zinc-400'
                    }`}
                  >
                    {unit.fullName}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {onToggleExamCue && (
          <label className="flex items-center justify-between gap-3 p-3.5 rounded-xl border cursor-pointer select-none transition-colors bg-slate-50/80 border-slate-200 hover:border-sky-300 dark:bg-[#21262f] dark:border-zinc-800 dark:hover:border-sky-500/40">
            <span className="flex items-center gap-3 text-xs">
              {examCueEnabled ? (
                <Volume2 className="w-4 h-4 text-sky-500 shrink-0" />
              ) : (
                <VolumeX className="w-4 h-4 text-slate-400 dark:text-zinc-500 shrink-0" />
              )}
              <span>
                <span className="block font-bold text-slate-800 dark:text-zinc-100">
                  Audio / Haptic Cue (≤3s remaining)
                </span>
                <span className="block text-[11px] text-slate-500 dark:text-zinc-400">
                  Subtle beep &amp; vibration on the last 3 seconds • Off by default
                </span>
              </span>
            </span>
            <input
              type="checkbox"
              checked={examCueEnabled}
              onChange={onToggleExamCue}
              className="w-4 h-4 accent-sky-600 cursor-pointer shrink-0"
            />
          </label>
        )}

        {/* Mandatory Rules Agreement Checkbox */}
        <label
          htmlFor="exam-rules-agree"
          className={`flex items-start sm:items-center gap-3 p-4 rounded-xl border-2 cursor-pointer select-none transition-colors ${
            rulesAccepted
              ? 'bg-emerald-50/70 border-emerald-400/80 text-emerald-950 dark:bg-emerald-500/10 dark:border-emerald-500/50 dark:text-emerald-200'
              : 'bg-amber-50/60 border-amber-200/90 text-slate-800 hover:border-amber-300 dark:bg-amber-500/8 dark:border-amber-500/30 dark:text-zinc-200'
          }`}
        >
          <input
            id="exam-rules-agree"
            type="checkbox"
            checked={rulesAccepted}
            onChange={(e) => setRulesAccepted(e.target.checked)}
            className="mt-0.5 sm:mt-0 w-4 h-4 accent-emerald-600 cursor-pointer shrink-0"
          />
          <span className="text-xs sm:text-sm font-bold leading-snug">
            Saya siap &amp; memahami aturan ujian
          </span>
        </label>

        {examError && (
          <div
            role="alert"
            className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/25 text-rose-700 dark:text-rose-400 text-xs sm:text-sm font-medium flex items-center gap-2"
          >
            <AlertTriangle className="w-4 h-4 shrink-0" />
            <span>{examError}</span>
          </div>
        )}

        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-4 border-t border-slate-200/70 dark:border-zinc-800">
          <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-zinc-400">
            <ShieldCheck className="w-4 h-4 text-emerald-500 shrink-0" />
            <span>
              {canStart || startingSession
                ? `Passing Standard: ≥${EXAM_CONFIG.passingScorePct}% • MATS ${MATS_METADATA.effectiveLabel}`
                : 'Lengkapi nama, pilih unit dinas, dan centang persetujuan aturan.'}
            </span>
          </div>

          <button
            type="button"
            disabled={!canStart}
            onClick={onStartExam}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 px-7 py-3.5 rounded-xl bg-sky-600 hover:bg-sky-500 active:scale-[0.99] text-white font-semibold text-sm sm:text-base shadow-md shadow-sky-600/20 transition-all cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed"
          >
            <Play className="w-4 h-4 fill-current" />
            <span>
              {startingSession
                ? 'Loading questions...'
                : `Mulai Ujian (${EXAM_CONFIG.totalQuestions} Soal • ${EXAM_CONFIG.secondsPerQuestion}d/Soal)`}
            </span>
          </button>
        </div>
      </div>
    </div>
  );
}
