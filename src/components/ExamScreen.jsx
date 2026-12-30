import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Timer, User, ClipboardCheck, Volume2, VolumeX } from 'lucide-react';
import { getDifficultyBadgeClass } from '../utils/quiz.js';
import { getModuleTheme } from '../utils/moduleTheme.js';
import { triggerUrgentCue } from '../utils/examCue.js';

const LETTERS = ['A', 'B', 'C', 'D'];
const ADVANCE_DELAY_MS = 220;

function ExamQuestionCard({
  question,
  currentIndex,
  totalQuestions,
  secondsPerQuestion,
  participant,
  onRecordAnswer,
  examCueEnabled = false,
  onToggleExamCue,
}) {
  const limitMs = secondsPerQuestion * 1000;
  const [remainingMs, setRemainingMs] = useState(limitMs);
  const [selectedIdx, setSelectedIdx] = useState(null);

  const startedAtRef = useRef(0);
  const lockedRef = useRef(false);
  const onRecordRef = useRef(onRecordAnswer);
  const advanceTimerRef = useRef(null);
  const examCueEnabledRef = useRef(examCueEnabled);
  const lastCueSecondRef = useRef(null);

  useEffect(() => {
    onRecordRef.current = onRecordAnswer;
  }, [onRecordAnswer]);

  useEffect(() => {
    examCueEnabledRef.current = examCueEnabled;
  }, [examCueEnabled]);

  const commitAnswer = useCallback(
    (optIdx, timedOut) => {
      if (lockedRef.current) return;
      lockedRef.current = true;

      const elapsed = timedOut
        ? limitMs
        : Math.min(limitMs, Math.max(100, Math.round(performance.now() - startedAtRef.current)));

      const chosen = optIdx !== null ? question.shuffledOptions[optIdx] : null;
      const correctOpt = question.shuffledOptions.find((o) => o.isCorrect);

      const payload = {
        questionId: question.id,
        module: question.module,
        volume: question.volume,
        category: question.category,
        reference: question.reference,
        difficulty: question.difficulty,
        question: question.question,
        selectedText: chosen ? chosen.text : null,
        correctText: correctOpt?.text || '',
        isCorrect: Boolean(chosen?.isCorrect),
        timedOut,
        timeSpentMs: elapsed,
        explanation: question.explanation,
      };

      if (timedOut) {
        onRecordRef.current(payload);
      } else {
        setSelectedIdx(optIdx);
        advanceTimerRef.current = setTimeout(() => {
          onRecordRef.current(payload);
        }, ADVANCE_DELAY_MS);
      }
    },
    [limitMs, question]
  );

  // Per-question 15s countdown (smooth 100ms ticks, isolated per keyed mount)
  useEffect(() => {
    startedAtRef.current = performance.now();
    lockedRef.current = false;
    lastCueSecondRef.current = null;

    const interval = setInterval(() => {
      if (lockedRef.current) {
        clearInterval(interval);
        return;
      }
      const elapsed = performance.now() - startedAtRef.current;
      const next = Math.max(0, limitMs - elapsed);
      setRemainingMs(next);

      if (examCueEnabledRef.current && next > 0 && next <= 3000) {
        const secBucket = Math.ceil(next / 1000);
        if (secBucket !== lastCueSecondRef.current) {
          lastCueSecondRef.current = secBucket;
          triggerUrgentCue(secBucket);
        }
      }

      if (next <= 0) {
        clearInterval(interval);
        commitAnswer(null, true);
      }
    }, 100);

    return () => {
      clearInterval(interval);
      if (advanceTimerRef.current) {
        clearTimeout(advanceTimerRef.current);
      }
    };
  }, [limitMs, commitAnswer]);

  // Keyboard shortcuts: A-D / 1-4 to select and lock immediately
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (lockedRef.current) return;
      const tag = e.target?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;

      const key = e.key.toLowerCase();
      const idxMap = { a: 0, b: 1, c: 2, d: 3, 1: 0, 2: 1, 3: 2, 4: 3 };
      if (key in idxMap && question.shuffledOptions[idxMap[key]]) {
        e.preventDefault();
        commitAnswer(idxMap[key], false);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [question, commitAnswer]);

  const moduleTheme = getModuleTheme(question.module);
  const progressPct = Math.round(((currentIndex + 1) / totalQuestions) * 100);
  const timerPct = Math.max(0, Math.min(100, (remainingMs / limitMs) * 100));
  const secondsDisplay = (remainingMs / 1000).toFixed(1);
  const timerUrgent = remainingMs <= 3000;
  const timerWarning = remainingMs > 3000 && remainingMs <= 5000;

  const ringRadius = 17;
  const ringCircumference = 2 * Math.PI * ringRadius;
  const ringDashOffset = ringCircumference * (1 - timerPct / 100);
  const ringStrokeColor = timerUrgent ? '#f43f5e' : timerWarning ? '#f59e0b' : '#0ea5e9';

  const timerBadgeClass = timerUrgent
    ? 'bg-rose-50 text-rose-700 border-rose-300 dark:bg-rose-500/15 dark:text-rose-300 dark:border-rose-500/40 animate-pulse'
    : timerWarning
    ? 'bg-amber-50 text-amber-700 border-amber-300 dark:bg-amber-500/15 dark:text-amber-300 dark:border-amber-500/40'
    : 'bg-sky-50 text-sky-700 border-sky-200 dark:bg-sky-500/12 dark:text-sky-300 dark:border-sky-500/30 radar:bg-cyan-500/15 radar:text-cyan-200 radar:border-cyan-400/35';

  const timerBarClass = timerUrgent
    ? 'bg-gradient-to-r from-rose-500 to-pink-500'
    : timerWarning
    ? 'bg-gradient-to-r from-amber-500 to-orange-400'
    : 'bg-gradient-to-r from-sky-500 to-cyan-400 radar:from-emerald-400 radar:to-cyan-400';

  return (
    <div className="max-w-3xl mx-auto space-y-6 select-none">
      {/* Status & Timers (blind: NO score, NO streak, NO clause reference) */}
      <div className="p-4 sm:p-5 rounded-2xl border bg-white border-slate-200/90 shadow-xs dark:bg-[#1b1f26] dark:border-zinc-800/90 radar:bg-[#0b1824] radar:border-cyan-500/25 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold px-2.5 py-1 rounded-lg bg-sky-600 radar:bg-cyan-600 text-white">
              <ClipboardCheck className="w-3.5 h-3.5" />
              Exam • {currentIndex + 1} / {totalQuestions}
            </span>
            <span
              className={`inline-flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1 rounded-lg border ${moduleTheme.badge}`}
            >
              <span className={`w-2 h-2 rounded-full ${moduleTheme.dot}`} />
              {question.module}
            </span>
            <span
              className={`text-xs font-semibold px-2.5 py-1 rounded-lg border ${getDifficultyBadgeClass(
                question.difficulty
              )}`}
            >
              {question.difficulty}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <span className="hidden sm:inline-flex items-center gap-1 text-[11px] font-semibold px-2 py-1 rounded-lg bg-slate-100 text-slate-600 dark:bg-[#242933] dark:text-zinc-300 radar:bg-[#0f2232] radar:text-cyan-100">
              <User className="w-3 h-3" />
              <span className="max-w-[140px] truncate">{participant.name}</span>
              <span className="text-sky-600 dark:text-sky-400 radar:text-emerald-300">
                • {participant.unit}
              </span>
            </span>

            {onToggleExamCue && (
              <button
                type="button"
                onClick={onToggleExamCue}
                aria-pressed={examCueEnabled}
                aria-label="Toggle ≤3s audio and haptic cue"
                title={examCueEnabled ? 'Mute ≤3s cue' : 'Enable ≤3s audio/haptic cue'}
                className={`p-1.5 rounded-lg border transition-colors cursor-pointer ${
                  examCueEnabled
                    ? 'bg-sky-50 border-sky-200 text-sky-600 hover:bg-sky-100 dark:bg-sky-500/15 dark:border-sky-500/35 dark:text-sky-300 radar:bg-cyan-500/15 radar:border-cyan-400/35 radar:text-cyan-200'
                    : 'bg-slate-50 border-slate-200 text-slate-400 hover:text-slate-600 dark:bg-[#242933] dark:border-zinc-700 dark:text-zinc-500 dark:hover:text-zinc-300 radar:bg-[#0f2232] radar:border-cyan-500/20'
                }`}
              >
                {examCueEnabled ? (
                  <Volume2 className="w-3.5 h-3.5" />
                ) : (
                  <VolumeX className="w-3.5 h-3.5" />
                )}
              </button>
            )}

            <div
              className={`inline-flex items-center gap-1.5 pl-1 pr-2.5 py-0.5 rounded-xl border tabular-nums ${timerBadgeClass}`}
            >
              <svg
                width="32"
                height="32"
                viewBox="0 0 44 44"
                className="-rotate-90 shrink-0"
                aria-hidden="true"
              >
                <circle
                  cx="22"
                  cy="22"
                  r={ringRadius}
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="4"
                  className="opacity-20"
                />
                <circle
                  cx="22"
                  cy="22"
                  r={ringRadius}
                  fill="none"
                  stroke={ringStrokeColor}
                  strokeWidth="4"
                  strokeLinecap="round"
                  strokeDasharray={ringCircumference}
                  strokeDashoffset={ringDashOffset}
                  style={{ transition: 'stroke-dashoffset 100ms linear, stroke 150ms ease' }}
                />
              </svg>
              <span className="inline-flex items-center gap-1 text-xs font-mono font-bold">
                <Timer className="w-3 h-3 hidden sm:inline" />
                {secondsDisplay}s
              </span>
            </div>
          </div>
        </div>

        {/* 15s Per-Question Bar */}
        <div className="space-y-1">
          <div className="w-full h-2 rounded-full overflow-hidden bg-slate-100 dark:bg-[#262b35] radar:bg-cyan-950/75">
            <div
              className={`h-full transition-[width] duration-100 ease-linear rounded-full ${timerBarClass}`}
              style={{ width: `${timerPct}%` }}
            />
          </div>
          <div className="flex items-center justify-between text-[10px] font-medium text-slate-400 dark:text-zinc-500 radar:text-cyan-200/55">
            <span>Blind exam mode — results shown after Q{totalQuestions}</span>
            <span>Overall {progressPct}%</span>
          </div>
        </div>
      </div>

      {/* Question Card (copy/context menu disabled during exam) */}
      <div
        onCopy={(e) => e.preventDefault()}
        onContextMenu={(e) => e.preventDefault()}
        className="animate-question-enter relative overflow-hidden rounded-2xl border transition-all bg-white border-slate-200/90 shadow-lg shadow-slate-200/35 dark:bg-[#1b1f26] dark:border-zinc-800/90 dark:shadow-xl dark:shadow-black/20 radar:bg-[#0b1824] radar:border-cyan-500/25 radar:shadow-xl radar:shadow-black/40 select-none"
      >
        <div className={`h-[3px] w-full bg-gradient-to-r ${moduleTheme.topStripe}`} />

        <div className="p-6 sm:p-8">
          <div className="flex items-center justify-between gap-2 mb-4">
            <span className="text-xs font-semibold px-3 py-1 rounded-full bg-slate-100/90 text-slate-600 border border-slate-200/80 dark:bg-[#242933] dark:text-zinc-300 dark:border-zinc-700/80 radar:bg-[#0f2232] radar:text-cyan-100 radar:border-cyan-500/25">
              {question.volume}
            </span>
            <span className="text-[11px] font-medium text-slate-400 dark:text-zinc-500 radar:text-cyan-200/55">
              Select once — locks &amp; advances automatically
            </span>
          </div>

          <h2 className="text-lg sm:text-xl font-bold leading-snug mb-6 text-slate-900 dark:text-zinc-100 radar:text-cyan-50">
            {question.question}
          </h2>

          <div className="space-y-3">
            {question.shuffledOptions.map((opt, idx) => {
              const isSelected = selectedIdx === idx;
              const locked = selectedIdx !== null;

              const buttonStyle = isSelected
                ? 'bg-sky-50 border-sky-500 text-sky-950 ring-2 ring-sky-500/25 dark:bg-sky-500/15 dark:border-sky-400 dark:text-sky-100 radar:bg-cyan-500/15 radar:border-cyan-400 radar:text-cyan-50'
                : locked
                ? 'bg-slate-50/50 border-slate-200/60 text-slate-400 opacity-65 dark:bg-[#181b21]/70 dark:border-zinc-800/60 dark:text-zinc-500 dark:opacity-60 radar:bg-[#091521]/70 radar:border-cyan-950/60 radar:text-cyan-200/35'
                : 'bg-slate-50/75 border-slate-200/90 hover:border-sky-400 hover:bg-sky-50/45 text-slate-800 dark:bg-[#21262f] dark:border-zinc-800 dark:hover:border-sky-500/45 dark:hover:bg-[#262c36] dark:text-zinc-200 radar:bg-[#0e2030] radar:border-cyan-500/20 radar:hover:border-cyan-400/55 radar:hover:bg-[#12293d] radar:text-cyan-50';

              const badgeStyle = isSelected
                ? 'bg-sky-600 radar:bg-cyan-500 radar:text-slate-950 text-white border-sky-600 radar:border-cyan-500'
                : 'bg-white text-slate-600 border-slate-300/90 dark:bg-[#2a303c] dark:text-zinc-300 dark:border-zinc-700 radar:bg-[#122738] radar:text-cyan-200 radar:border-cyan-500/30';

              return (
                <button
                  key={idx}
                  type="button"
                  disabled={locked}
                  onClick={() => commitAnswer(idx, false)}
                  className={`w-full text-left p-4 rounded-xl border-2 transition-all duration-150 flex items-start gap-3.5 focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 ${buttonStyle} ${
                    !locked ? 'cursor-pointer active:scale-[0.995]' : 'cursor-default'
                  }`}
                >
                  <span
                    className={`shrink-0 w-7 h-7 rounded-lg border flex items-center justify-center text-xs font-bold transition-colors ${badgeStyle}`}
                  >
                    {LETTERS[idx]}
                  </span>
                  <span className="flex-1 text-sm sm:text-base font-medium leading-relaxed pt-0.5">
                    {opt.text}
                  </span>
                </button>
              );
            })}
          </div>

          <p className="mt-5 text-[11px] text-center text-slate-400 dark:text-zinc-500 radar:text-cyan-200/50 hidden sm:block">
            Tip: Press keys A–D or 1–4 to lock your answer faster.
          </p>
        </div>
      </div>
    </div>
  );
}

function ExamSessionRunner({
  sessionKey,
  activeQuestions,
  currentIndex,
  secondsPerQuestion,
  participant,
  onRecordAnswer,
  onTabSwitch,
  onExamReady,
  examCueEnabled = false,
  onToggleExamCue,
}) {
  const [countdown, setCountdown] = useState(3);
  const [isReady, setIsReady] = useState(false);

  const onTabSwitchRef = useRef(onTabSwitch);
  const onExamReadyRef = useRef(onExamReady);
  const lastSwitchAtRef = useRef(0);
  const readyNotifiedRef = useRef(false);

  useEffect(() => {
    onTabSwitchRef.current = onTabSwitch;
  }, [onTabSwitch]);

  useEffect(() => {
    onExamReadyRef.current = onExamReady;
  }, [onExamReady]);

  const startExamNow = useCallback(() => {
    if (!readyNotifiedRef.current) {
      readyNotifiedRef.current = true;
      onExamReadyRef.current?.();
    }
    setIsReady(true);
  }, []);

  // 3-2-1 pre-exam countdown (prevents losing the first 2-3 seconds on Q1)
  useEffect(() => {
    if (isReady) return undefined;

    const timer = setTimeout(() => {
      if (countdown <= 1) {
        startExamNow();
      } else {
        setCountdown((prev) => prev - 1);
      }
    }, 1000);

    const handleReadyKey = (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        clearTimeout(timer);
        startExamNow();
      }
    };

    window.addEventListener('keydown', handleReadyKey);
    return () => {
      clearTimeout(timer);
      window.removeEventListener('keydown', handleReadyKey);
    };
  }, [isReady, countdown, startExamNow]);

  // Accidental refresh guard active throughout the exam
  useEffect(() => {
    const handleBeforeUnload = (e) => {
      e.preventDefault();
      e.returnValue = '';
    };
    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, []);

  // Silent tab-switch / focus-loss tracking begins only once countdown finishes
  useEffect(() => {
    if (!isReady) return undefined;

    const recordSwitch = () => {
      const now = Date.now();
      if (now - lastSwitchAtRef.current < 1000) return;
      lastSwitchAtRef.current = now;
      onTabSwitchRef.current?.();
    };

    const handleVisibility = () => {
      if (document.visibilityState === 'hidden') {
        recordSwitch();
      }
    };

    const handleBlur = () => {
      recordSwitch();
    };

    document.addEventListener('visibilitychange', handleVisibility);
    window.addEventListener('blur', handleBlur);
    return () => {
      document.removeEventListener('visibilitychange', handleVisibility);
      window.removeEventListener('blur', handleBlur);
    };
  }, [isReady]);

  if (!isReady) {
    return (
      <div className="max-w-lg mx-auto py-8 sm:py-12 select-none">
        <div className="rounded-3xl border p-8 sm:p-10 text-center space-y-6 bg-white border-slate-200/90 shadow-xl shadow-slate-200/40 dark:bg-[#1b1f26] dark:border-zinc-800/90 dark:shadow-black/30 radar:bg-[#0b1824] radar:border-cyan-500/25">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold border bg-sky-50 text-sky-700 border-sky-200 dark:bg-sky-500/12 dark:text-sky-300 dark:border-sky-500/30 radar:bg-cyan-500/15 radar:text-cyan-200 radar:border-cyan-400/35">
            <User className="w-3.5 h-3.5" />
            <span className="max-w-[180px] truncate">{participant.name}</span>
            <span className="font-bold">• {participant.unit}</span>
            {participant.branch && (
              <span className="text-slate-500 dark:text-zinc-400">• {participant.branch}</span>
            )}
          </div>

          <div className="space-y-2">
            <div className="text-xs font-bold uppercase tracking-widest text-slate-400 dark:text-zinc-500 radar:text-cyan-200/60">
              Official MATS Exam Starting In
            </div>
            <div
              aria-live="polite"
              className="text-7xl sm:text-8xl font-black font-mono tracking-tight bg-gradient-to-b from-sky-500 to-cyan-500 radar:from-emerald-400 radar:to-cyan-400 bg-clip-text text-transparent animate-pulse"
            >
              {countdown}
            </div>
          </div>

          <div className="text-xs sm:text-sm text-slate-600 dark:text-zinc-400 radar:text-cyan-100/80">
            <strong>{activeQuestions.length} Stratified Questions</strong> •{' '}
            <strong>{secondsPerQuestion}s / Q</strong> • Blind Scoring
            <div className="text-[11px] mt-1 text-slate-400 dark:text-zinc-500 radar:text-cyan-200/55">
              Timer Soal #1 dimulai tepat setelah hitung mundur selesai.
            </div>
          </div>

          <button
            type="button"
            onClick={startExamNow}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-7 py-3 rounded-xl bg-sky-600 hover:bg-sky-500 radar:bg-cyan-500 radar:text-slate-950 radar:hover:bg-cyan-400 active:scale-[0.99] text-white text-sm font-semibold shadow-md shadow-sky-600/20 transition-all cursor-pointer"
          >
            <ClipboardCheck className="w-4 h-4" />
            <span>Mulai Sekarang</span>
          </button>

          <p className="text-[11px] text-slate-400 dark:text-zinc-500 radar:text-cyan-200/50 hidden sm:block">
            Tip: Tekan Enter atau Space untuk langsung mulai.
          </p>
        </div>
      </div>
    );
  }

  const question = activeQuestions[currentIndex];
  if (!question) return null;

  return (
    <ExamQuestionCard
      key={`${sessionKey}-${currentIndex}`}
      question={question}
      currentIndex={currentIndex}
      totalQuestions={activeQuestions.length}
      secondsPerQuestion={secondsPerQuestion}
      participant={participant}
      onRecordAnswer={onRecordAnswer}
      examCueEnabled={examCueEnabled}
      onToggleExamCue={onToggleExamCue}
    />
  );
}

export default function ExamScreen(props) {
  return <ExamSessionRunner key={props.sessionKey} {...props} />;
}
