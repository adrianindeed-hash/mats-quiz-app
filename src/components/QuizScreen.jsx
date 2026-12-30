import React, { useEffect, useRef, useState } from 'react';
import {
  Layers,
  BookOpen,
  CheckCircle2,
  XCircle,
  ChevronRight,
  Sparkles,
  Pause,
  Star,
  Flame,
  Zap,
  Volume2,
  VolumeX,
  Timer,
} from 'lucide-react';
import QuizTimer from './QuizTimer.jsx';
import { computeStreakStats, getDifficultyBadgeClass } from '../utils/quiz.js';
import { getModuleTheme } from '../utils/moduleTheme.js';
import { triggerUrgentCue } from '../utils/examCue.js';

const LETTERS = ['A', 'B', 'C', 'D'];
const AUTO_ADVANCE_SECONDS = 5;

const OPTION_IDLE_BADGES = [
  'bg-sky-50 text-sky-700 border-sky-200 dark:bg-sky-500/15 dark:text-sky-300 dark:border-sky-500/35 radar:bg-cyan-500/15 radar:text-cyan-200 radar:border-cyan-400/35',
  'bg-violet-50 text-violet-700 border-violet-200 dark:bg-violet-500/15 dark:text-violet-300 dark:border-violet-500/35 radar:bg-violet-500/20 radar:text-violet-200 radar:border-violet-400/35',
  'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-500/15 dark:text-amber-300 dark:border-amber-500/35 radar:bg-amber-500/20 radar:text-amber-200 radar:border-amber-400/35',
  'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-500/15 dark:text-emerald-300 dark:border-emerald-500/35 radar:bg-emerald-500/20 radar:text-emerald-200 radar:border-emerald-400/35',
];

function AutoAdvanceCountdown({ onComplete }) {
  const [remaining, setRemaining] = useState(AUTO_ADVANCE_SECONDS);
  const [cancelled, setCancelled] = useState(false);
  const onCompleteRef = useRef(onComplete);

  useEffect(() => {
    onCompleteRef.current = onComplete;
  }, [onComplete]);

  useEffect(() => {
    if (cancelled) return undefined;
    let left = AUTO_ADVANCE_SECONDS;
    const interval = setInterval(() => {
      left -= 1;
      if (left <= 0) {
        clearInterval(interval);
        onCompleteRef.current();
      } else {
        setRemaining(left);
      }
    }, 1000);
    return () => clearInterval(interval);
  }, [cancelled]);

  if (cancelled) return null;

  return (
    <button
      type="button"
      onClick={() => setCancelled(true)}
      className="inline-flex items-center gap-1 text-xs font-semibold px-2 py-0.5 rounded-md bg-black/5 hover:bg-black/10 dark:bg-white/10 dark:hover:bg-white/15 cursor-pointer"
    >
      <Pause className="w-3 h-3" />
      <span>Auto in {remaining}s (Cancel)</span>
    </button>
  );
}

function SprintCountdownRing({ secondsPerQuestion, isAnswered, soundEnabled, onTimeout }) {
  const limitMs = secondsPerQuestion * 1000;
  const [remainingMs, setRemainingMs] = useState(limitMs);
  const startedAtRef = useRef(0);
  const timedOutRef = useRef(false);
  const lastCueSecondRef = useRef(null);
  const onTimeoutRef = useRef(onTimeout);
  const soundEnabledRef = useRef(soundEnabled);

  useEffect(() => {
    onTimeoutRef.current = onTimeout;
  }, [onTimeout]);

  useEffect(() => {
    soundEnabledRef.current = soundEnabled;
  }, [soundEnabled]);

  useEffect(() => {
    if (isAnswered) return undefined;
    startedAtRef.current = performance.now();
    timedOutRef.current = false;
    lastCueSecondRef.current = null;

    const interval = setInterval(() => {
      const elapsed = performance.now() - startedAtRef.current;
      const next = Math.max(0, limitMs - elapsed);
      setRemainingMs(next);

      if (soundEnabledRef.current && next > 0 && next <= 3000) {
        const secBucket = Math.ceil(next / 1000);
        if (secBucket !== lastCueSecondRef.current) {
          lastCueSecondRef.current = secBucket;
          triggerUrgentCue(secBucket);
        }
      }

      if (next <= 0 && !timedOutRef.current) {
        timedOutRef.current = true;
        clearInterval(interval);
        onTimeoutRef.current?.();
      }
    }, 100);

    return () => clearInterval(interval);
  }, [isAnswered, limitMs]);

  const radius = 16;
  const circumference = 2 * Math.PI * radius;
  const ratio = Math.max(0, Math.min(1, remainingMs / limitMs));
  const strokeDashoffset = circumference * (1 - ratio);
  const isUrgent = !isAnswered && remainingMs <= 3000;
  const isWarning = !isAnswered && remainingMs > 3000 && remainingMs <= 5000;
  const strokeColor = isAnswered
    ? '#64748b'
    : isUrgent
      ? '#f43f5e'
      : isWarning
        ? '#f59e0b'
        : '#0ea5e9';
  const secondsDisplay = (remainingMs / 1000).toFixed(1);

  return (
    <div
      className={`inline-flex items-center gap-1.5 px-2 py-1 rounded-xl border bg-slate-50/90 border-slate-200 dark:bg-[#222730] dark:border-zinc-700 radar:bg-[#0a1d2c] radar:border-cyan-500/35 ${
        isUrgent ? 'border-rose-300 bg-rose-50/90 dark:bg-rose-500/15 dark:border-rose-500/45 animate-pulse' : ''
      }`}
      aria-label={`Sprint timer ${secondsDisplay} seconds remaining`}
    >
      <svg width="28" height="28" viewBox="0 0 40 40" className="-rotate-90 shrink-0" aria-hidden="true">
        <circle
          cx="20"
          cy="20"
          r={radius}
          fill="none"
          stroke="currentColor"
          strokeWidth="4"
          className="text-slate-200 dark:text-zinc-700 radar:text-cyan-950"
        />
        <circle
          cx="20"
          cy="20"
          r={radius}
          fill="none"
          stroke={strokeColor}
          strokeWidth="4"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={strokeDashoffset}
          style={{ transition: 'stroke-dashoffset 100ms linear, stroke 150ms ease' }}
        />
      </svg>
      <span
        className={`text-xs font-mono font-bold tabular-nums pr-0.5 ${
          isUrgent
            ? 'text-rose-700 dark:text-rose-300'
            : isWarning
              ? 'text-amber-700 dark:text-amber-300'
              : 'text-sky-700 dark:text-sky-300 radar:text-cyan-200'
        }`}
      >
        {secondsDisplay}s
      </span>
    </div>
  );
}

export default function QuizScreen({
  sessionKey,
  activeQuestions,
  currentIndex,
  selectedOption,
  isAnswered,
  score,
  autoAdvance,
  elapsedRef,
  onSelectAnswer,
  onNextQuestion,
  isBookmarked = false,
  onToggleBookmark,
  answerHistory = [],
  isSpeedSprint = false,
  secondsPerQuestion = 15,
  soundEnabled = true,
  onToggleSound,
}) {
  const currentQuestion = activeQuestions[currentIndex];
  const questionStartedAtRef = useRef(0);
  const progressPercent =
    activeQuestions.length > 0
      ? Math.round(((currentIndex + (isAnswered ? 1 : 0)) / activeQuestions.length) * 100)
      : 0;

  useEffect(() => {
    questionStartedAtRef.current = performance.now();
  }, [sessionKey, currentIndex]);

  const handleChooseOption = React.useCallback(
    (idx) => {
      const elapsedMs = Math.max(
        100,
        Math.round(performance.now() - (questionStartedAtRef.current || performance.now()))
      );
      onSelectAnswer(idx, elapsedMs, false);
    },
    [onSelectAnswer]
  );

  const handleSprintTimeout = React.useCallback(() => {
    onSelectAnswer(null, secondsPerQuestion * 1000, true);
  }, [onSelectAnswer, secondsPerQuestion]);

  // Keyboard shortcuts: A-D / 1-4 to select, Enter / ArrowRight to continue
  useEffect(() => {
    const handleKeyDown = (e) => {
      const tag = e.target?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;

      const key = e.key.toLowerCase();
      if (!isAnswered) {
        const idxMap = { a: 0, b: 1, c: 2, d: 3, 1: 0, 2: 1, 3: 2, 4: 3 };
        if (key in idxMap && currentQuestion?.shuffledOptions[idxMap[key]]) {
          e.preventDefault();
          handleChooseOption(idxMap[key]);
        }
      } else if (key === 'enter' || key === 'arrowright') {
        e.preventDefault();
        onNextQuestion();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isAnswered, currentQuestion, handleChooseOption, onNextQuestion]);

  if (!currentQuestion) return null;

  const moduleTheme = getModuleTheme(currentQuestion.module);
  const { currentStreak } = computeStreakStats(answerHistory);
  const isTimedOut = isAnswered && selectedOption === null;
  const isCorrectSelected =
    selectedOption !== null && Boolean(currentQuestion.shuffledOptions[selectedOption]?.isCorrect);

  const totalCount = activeQuestions.length;
  const correctTotal = answerHistory.filter((r) => r.isCorrect).length;
  const wrongTotal = answerHistory.filter((r) => !r.isCorrect).length;
  const correctBarPct = totalCount > 0 ? (correctTotal / totalCount) * 100 : 0;
  const wrongBarPct = totalCount > 0 ? (wrongTotal / totalCount) * 100 : 0;

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      {/* Status & Progress */}
      <div className="p-4 sm:p-5 rounded-2xl border bg-white border-slate-200/90 shadow-xs dark:bg-[#1b1f26] dark:border-zinc-800/90 radar:bg-[#0b1824] radar:border-cyan-500/25">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <div className="flex flex-wrap items-center gap-2">
            {isSpeedSprint ? (
              <span className="inline-flex items-center gap-1.5 text-xs font-bold px-2.5 py-1 rounded-lg bg-gradient-to-r from-violet-600 to-fuchsia-600 text-white shadow-xs">
                <Zap className="w-3.5 h-3.5" />
                Speed Sprint • {currentIndex + 1} / {totalCount}
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5 text-xs font-bold px-2.5 py-1 rounded-lg bg-sky-50 text-sky-700 dark:bg-sky-500/12 dark:text-sky-300 radar:bg-cyan-500/15 radar:text-cyan-200">
                <Layers className="w-3.5 h-3.5" />
                Question {currentIndex + 1} / {totalCount}
              </span>
            )}
            <span
              className={`inline-flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1 rounded-lg border ${moduleTheme.badge}`}
            >
              <span className={`w-2 h-2 rounded-full ${moduleTheme.dot}`} />
              {currentQuestion.module}
            </span>
            <span
              className={`text-xs font-semibold px-2.5 py-1 rounded-lg border ${getDifficultyBadgeClass(
                currentQuestion.difficulty
              )}`}
            >
              {currentQuestion.difficulty}
            </span>
            {currentQuestion.isAmendment2026 && (
              <span className="inline-flex items-center gap-1 text-[11px] font-semibold px-2 py-0.5 rounded-lg border bg-cyan-50 text-cyan-800 border-cyan-200 dark:bg-cyan-500/12 dark:text-cyan-300 dark:border-cyan-500/30">
                <Sparkles className="w-3 h-3" />
                2026 Amdt
              </span>
            )}
            {currentStreak >= 2 && (
              <span
                key={`streak-${currentStreak}`}
                className={`animate-streak-pop inline-flex items-center gap-1 text-xs font-extrabold px-2.5 py-1 rounded-full text-white shadow-sm ${
                  currentStreak >= 5
                    ? 'bg-gradient-to-r from-amber-500 via-orange-500 to-rose-500 shadow-orange-500/25'
                    : 'bg-gradient-to-r from-amber-500 to-orange-500 shadow-amber-500/20'
                }`}
              >
                <Flame className="w-3.5 h-3.5 fill-current" />
                {currentStreak >= 5 ? `${currentStreak}× On Fire!` : `${currentStreak} Streak`}
              </span>
            )}
          </div>

          <div className="flex items-center gap-2 sm:gap-2.5">
            <span className="text-xs font-medium text-slate-500 dark:text-zinc-400 radar:text-cyan-200/75">
              Score:{' '}
              <strong className="text-emerald-600 dark:text-emerald-400 radar:text-emerald-300">
                {score}
              </strong>
            </span>
            {onToggleSound && (
              <button
                type="button"
                aria-pressed={soundEnabled}
                aria-label={soundEnabled ? 'Mute sound effects' : 'Enable sound effects'}
                title={soundEnabled ? 'Suara aktif (klik untuk mute)' : 'Suara nonaktif (klik untuk aktifkan)'}
                onClick={onToggleSound}
                className={`p-1.5 rounded-lg border transition-colors cursor-pointer ${
                  soundEnabled
                    ? 'bg-sky-50 border-sky-200 text-sky-600 hover:bg-sky-100 dark:bg-sky-500/15 dark:border-sky-500/35 dark:text-sky-300 radar:bg-cyan-500/15 radar:border-cyan-400/35 radar:text-cyan-200'
                    : 'bg-white border-slate-200 text-slate-400 hover:text-slate-600 dark:bg-[#222730] dark:border-zinc-700 dark:text-zinc-500 dark:hover:text-zinc-300 radar:bg-[#0f2232] radar:border-cyan-500/20'
                }`}
              >
                {soundEnabled ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
              </button>
            )}
            <button
              type="button"
              aria-pressed={isBookmarked}
              aria-label={isBookmarked ? 'Remove question bookmark' : 'Bookmark question'}
              title={isBookmarked ? 'Hapus tanda soal' : 'Tandai soal'}
              onClick={() => onToggleBookmark?.(currentQuestion.id)}
              className={`inline-flex items-center gap-1 px-2 py-1 rounded-lg border text-[11px] font-semibold transition-colors cursor-pointer ${
                isBookmarked
                  ? 'bg-amber-50 border-amber-300 text-amber-700 dark:bg-amber-500/15 dark:border-amber-500/40 dark:text-amber-300'
                  : 'bg-white border-slate-200 text-slate-500 hover:border-amber-300 hover:text-amber-600 dark:bg-[#222730] dark:border-zinc-700 dark:text-zinc-400 dark:hover:text-amber-300 radar:bg-[#0f2232] radar:border-cyan-500/20 radar:text-cyan-200/70'
              }`}
            >
              <Star className={`w-3.5 h-3.5 ${isBookmarked ? 'fill-current' : ''}`} />
              <span className="hidden sm:inline">{isBookmarked ? 'Ditandai' : 'Tandai'}</span>
            </button>
            {isSpeedSprint ? (
              <SprintCountdownRing
                key={`${sessionKey}-${currentIndex}`}
                secondsPerQuestion={secondsPerQuestion}
                isAnswered={isAnswered}
                soundEnabled={soundEnabled}
                onTimeout={handleSprintTimeout}
              />
            ) : (
              <QuizTimer sessionKey={sessionKey} elapsedRef={elapsedRef} />
            )}
          </div>
        </div>

        {/* Segmented Answer Dots (<=30 Qs) or Multicolor Stacked Bar (>30 Qs) */}
        {totalCount <= 30 ? (
          <div
            className="flex items-center gap-1"
            role="progressbar"
            aria-valuenow={progressPercent}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label="Quiz progress"
          >
            {activeQuestions.map((q, idx) => {
              const entry = answerHistory[idx];
              const qTheme = getModuleTheme(q.module);
              let dotClass = 'bg-slate-200/90 dark:bg-zinc-700/80 radar:bg-cyan-950/80';
              if (entry) {
                dotClass = entry.isCorrect
                  ? 'bg-emerald-500 dark:bg-emerald-400'
                  : entry.timedOut
                    ? 'bg-amber-500 dark:bg-amber-400'
                    : 'bg-rose-500 dark:bg-rose-400';
              } else if (idx === currentIndex) {
                dotClass = `${qTheme.dot} ring-2 ring-offset-1 ring-slate-300 dark:ring-zinc-600 dark:ring-offset-[#1b1f26] radar:ring-cyan-400/60 radar:ring-offset-[#0b1824]`;
              }
              return (
                <span
                  key={q.id || idx}
                  title={`Q${idx + 1} • ${q.module}`}
                  className={`h-2.5 flex-1 rounded-full transition-all duration-300 ${dotClass}`}
                />
              );
            })}
          </div>
        ) : (
          <div className="w-full h-2.5 rounded-full overflow-hidden flex bg-slate-100 dark:bg-[#262b35] radar:bg-cyan-950/70">
            <div
              className="h-full bg-gradient-to-r from-emerald-500 to-teal-400 transition-all duration-300"
              style={{ width: `${correctBarPct}%` }}
            />
            <div
              className="h-full bg-gradient-to-r from-rose-500 to-amber-500 transition-all duration-300"
              style={{ width: `${wrongBarPct}%` }}
            />
          </div>
        )}
      </div>

      {/* Question Card */}
      <div
        key={`${sessionKey}-${currentIndex}`}
        className="animate-question-enter relative overflow-hidden rounded-2xl border transition-all bg-white border-slate-200/90 shadow-lg shadow-slate-200/35 dark:bg-[#1b1f26] dark:border-zinc-800/90 dark:shadow-xl dark:shadow-black/20 radar:bg-[#0b1824] radar:border-cyan-500/25 radar:shadow-xl radar:shadow-black/40"
      >
        <div className={`h-1.5 w-full bg-gradient-to-r ${moduleTheme.topStripe}`} />

        <div className="p-6 sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1 rounded-full bg-slate-100/90 text-slate-700 border border-slate-200/80 dark:bg-[#242933] dark:text-zinc-300 dark:border-zinc-700/80 radar:bg-[#0f2232] radar:text-cyan-100 radar:border-cyan-500/25">
              <BookOpen className={`w-3.5 h-3.5 ${moduleTheme.textAccent}`} />
              <span>{currentQuestion.category}</span>
            </span>
            <span className="text-xs font-mono text-slate-500 dark:text-zinc-400 radar:text-cyan-200/65">
              {currentQuestion.reference} • {currentQuestion.id}
            </span>
          </div>

          <h2 className="text-lg sm:text-xl font-bold leading-snug mb-6 text-slate-900 dark:text-zinc-100 radar:text-cyan-50">
            {currentQuestion.question}
          </h2>

          <div className="space-y-3">
            {currentQuestion.shuffledOptions.map((opt, idx) => {
              const isSelected = selectedOption === idx;
              const isCorrectOption = opt.isCorrect;

              let buttonStyle =
                'bg-slate-50/75 border-slate-200/90 hover:border-sky-400 hover:bg-sky-50/45 hover:-translate-y-0.5 text-slate-800 dark:bg-[#21262f] dark:border-zinc-800 dark:hover:border-sky-500/45 dark:hover:bg-[#262c36] dark:text-zinc-200 radar:bg-[#0e2030] radar:border-cyan-500/20 radar:hover:border-emerald-400/50 radar:hover:bg-[#12293d] radar:text-cyan-50';
              let badgeStyle = OPTION_IDLE_BADGES[idx] || OPTION_IDLE_BADGES[0];
              let motionClass = '';

              if (isAnswered) {
                if (isCorrectOption) {
                  buttonStyle =
                    'bg-emerald-50/90 border-emerald-500 text-emerald-950 dark:bg-emerald-500/15 dark:border-emerald-500/60 dark:text-emerald-200 radar:bg-emerald-500/18 radar:border-emerald-400/70 radar:text-emerald-100';
                  badgeStyle = 'bg-emerald-500 text-white border-emerald-500';
                  if (isSelected) motionClass = 'animate-answer-pop';
                } else if (isSelected) {
                  buttonStyle =
                    'bg-rose-50/90 border-rose-500 text-rose-950 dark:bg-rose-500/15 dark:border-rose-500/60 dark:text-rose-200 radar:bg-rose-500/18 radar:border-rose-400/70 radar:text-rose-100';
                  badgeStyle = 'bg-rose-500 text-white border-rose-500';
                  motionClass = 'animate-answer-shake';
                } else {
                  buttonStyle =
                    'bg-slate-50/50 border-slate-200/60 text-slate-400 opacity-65 dark:bg-[#181b21]/70 dark:border-zinc-800/60 dark:text-zinc-500 dark:opacity-60 radar:bg-[#091521]/70 radar:border-cyan-950/60 radar:text-cyan-200/35';
                }
              }

              return (
                <button
                  key={idx}
                  type="button"
                  disabled={isAnswered}
                  onClick={() => handleChooseOption(idx)}
                  className={`w-full text-left p-4 rounded-xl border-2 transition-all duration-150 flex items-start gap-3.5 focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 ${buttonStyle} ${motionClass} ${
                    !isAnswered ? 'cursor-pointer active:scale-[0.995]' : 'cursor-default'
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
                  {isAnswered && isCorrectOption && (
                    <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0 mt-1" />
                  )}
                  {isAnswered && isSelected && !isCorrectOption && (
                    <XCircle className="w-5 h-5 text-rose-500 shrink-0 mt-1" />
                  )}
                </button>
              );
            })}
          </div>

          {/* Explanation Banner */}
          {isAnswered && (
            <div
              aria-live="polite"
              className={`mt-6 p-4 rounded-xl border text-sm leading-relaxed ${
                isCorrectSelected
                  ? 'bg-emerald-50/80 border-emerald-200 text-emerald-900 dark:bg-emerald-950/35 dark:border-emerald-500/30 dark:text-emerald-200 radar:bg-emerald-950/45 radar:border-emerald-400/40 radar:text-emerald-100'
                  : 'bg-amber-50/80 border-amber-200 text-amber-900 dark:bg-amber-950/35 dark:border-amber-500/30 dark:text-amber-200 radar:bg-amber-950/40 radar:border-amber-400/40 radar:text-amber-100'
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
                <span className="font-bold flex items-center gap-1.5">
                  {isCorrectSelected ? (
                    <>
                      <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                      {currentStreak >= 3
                        ? `Correct Answer! (${currentStreak} Streak)`
                        : 'Correct Answer!'}
                    </>
                  ) : isTimedOut ? (
                    <>
                      <Timer className="w-4 h-4 text-amber-500" />
                      {`Time's Up (${secondsPerQuestion}.0s) — MATS Reference Rationale:`}
                    </>
                  ) : (
                    <>
                      <XCircle className="w-4 h-4 text-rose-500" />
                      Incorrect — MATS Reference Rationale:
                    </>
                  )}
                </span>

                {autoAdvance && !isSpeedSprint && (
                  <AutoAdvanceCountdown
                    key={`${sessionKey}-${currentIndex}`}
                    onComplete={onNextQuestion}
                  />
                )}
              </div>

              <p className="opacity-95">{currentQuestion.explanation}</p>

              <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                <span className="text-[11px] opacity-70 hidden sm:inline">
                  Shortcuts: A–D / 1–4 to answer • Enter / → for next
                </span>
                <button
                  type="button"
                  onClick={onNextQuestion}
                  className="ml-auto inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-sky-600 hover:bg-sky-500 radar:bg-cyan-500 radar:text-slate-950 radar:hover:bg-cyan-400 text-white text-xs font-semibold transition-colors cursor-pointer"
                >
                  <span>
                    {currentIndex + 1 < activeQuestions.length ? 'Next Question' : 'View Results'}
                  </span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          )}

          {!isAnswered && (
            <p className="mt-5 text-[11px] text-center text-slate-400 dark:text-zinc-500 radar:text-cyan-200/50 hidden sm:block">
              Tip: Press keys A–D or 1–4 on your keyboard to answer faster.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
