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
} from 'lucide-react';
import QuizTimer from './QuizTimer.jsx';
import { getDifficultyBadgeClass } from '../utils/quiz.js';

const LETTERS = ['A', 'B', 'C', 'D'];
const AUTO_ADVANCE_SECONDS = 5;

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
      onSelectAnswer(idx, elapsedMs);
    },
    [onSelectAnswer]
  );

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

  const isCorrectSelected = Boolean(currentQuestion.shuffledOptions[selectedOption]?.isCorrect);

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      {/* Status & Progress */}
      <div className="p-4 sm:p-5 rounded-2xl border bg-white border-slate-200/90 shadow-xs dark:bg-[#1b1f26] dark:border-zinc-800/90">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold px-2.5 py-1 rounded-lg bg-sky-50 text-sky-700 dark:bg-sky-500/12 dark:text-sky-300">
              <Layers className="w-3.5 h-3.5" />
              Question {currentIndex + 1} / {activeQuestions.length}
            </span>
            <span className="text-xs font-semibold px-2.5 py-1 rounded-lg border bg-slate-50 text-slate-700 border-slate-200 dark:bg-[#242933] dark:text-zinc-300 dark:border-zinc-700">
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
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            <span className="text-xs font-medium text-slate-500 dark:text-zinc-400">
              Score: <strong className="text-emerald-600 dark:text-emerald-400">{score}</strong>
            </span>
            <button
              type="button"
              aria-pressed={isBookmarked}
              aria-label={isBookmarked ? 'Remove question bookmark' : 'Bookmark question'}
              title={isBookmarked ? 'Hapus tanda soal' : 'Tandai soal'}
              onClick={() => onToggleBookmark?.(currentQuestion.id)}
              className={`inline-flex items-center gap-1 px-2 py-1 rounded-lg border text-[11px] font-semibold transition-colors cursor-pointer ${
                isBookmarked
                  ? 'bg-amber-50 border-amber-300 text-amber-700 dark:bg-amber-500/15 dark:border-amber-500/40 dark:text-amber-300'
                  : 'bg-white border-slate-200 text-slate-500 hover:border-amber-300 hover:text-amber-600 dark:bg-[#222730] dark:border-zinc-700 dark:text-zinc-400 dark:hover:text-amber-300'
              }`}
            >
              <Star className={`w-3.5 h-3.5 ${isBookmarked ? 'fill-current' : ''}`} />
              <span className="hidden sm:inline">{isBookmarked ? 'Ditandai' : 'Tandai'}</span>
            </button>
            <QuizTimer sessionKey={sessionKey} elapsedRef={elapsedRef} />
          </div>
        </div>

        <div className="w-full h-2 rounded-full overflow-hidden bg-slate-100 dark:bg-[#262b35]">
          <div
            className="h-full bg-gradient-to-r from-sky-500 to-cyan-500 transition-all duration-300 ease-out rounded-full"
            style={{ width: `${progressPercent}%` }}
          />
        </div>
      </div>

      {/* Question Card */}
      <div className="p-6 sm:p-8 rounded-2xl border transition-all bg-white border-slate-200/90 shadow-lg shadow-slate-200/35 dark:bg-[#1b1f26] dark:border-zinc-800/90 dark:shadow-xl dark:shadow-black/20">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1 rounded-full bg-slate-100/90 text-slate-700 border border-slate-200/80 dark:bg-[#242933] dark:text-zinc-300 dark:border-zinc-700/80">
            <BookOpen className="w-3.5 h-3.5 text-sky-500" />
            <span>{currentQuestion.category}</span>
          </span>
          <span className="text-xs font-mono text-slate-500 dark:text-zinc-400">
            {currentQuestion.reference} • {currentQuestion.id}
          </span>
        </div>

        <h2 className="text-lg sm:text-xl font-bold leading-snug mb-6 text-slate-900 dark:text-zinc-100">
          {currentQuestion.question}
        </h2>

        <div className="space-y-3">
          {currentQuestion.shuffledOptions.map((opt, idx) => {
            const isSelected = selectedOption === idx;
            const isCorrectOption = opt.isCorrect;

            let buttonStyle =
              'bg-slate-50/75 border-slate-200/90 hover:border-sky-400 hover:bg-sky-50/45 text-slate-800 dark:bg-[#21262f] dark:border-zinc-800 dark:hover:border-sky-500/45 dark:hover:bg-[#262c36] dark:text-zinc-200';
            let badgeStyle =
              'bg-white text-slate-600 border-slate-300/90 dark:bg-[#2a303c] dark:text-zinc-300 dark:border-zinc-700';

            if (isAnswered) {
              if (isCorrectOption) {
                buttonStyle =
                  'bg-emerald-50/90 border-emerald-500 text-emerald-950 dark:bg-emerald-500/15 dark:border-emerald-500/60 dark:text-emerald-200';
                badgeStyle = 'bg-emerald-500 text-white border-emerald-500';
              } else if (isSelected) {
                buttonStyle =
                  'bg-rose-50/90 border-rose-500 text-rose-950 dark:bg-rose-500/15 dark:border-rose-500/60 dark:text-rose-200';
                badgeStyle = 'bg-rose-500 text-white border-rose-500';
              } else {
                buttonStyle =
                  'bg-slate-50/50 border-slate-200/60 text-slate-400 opacity-65 dark:bg-[#181b21]/70 dark:border-zinc-800/60 dark:text-zinc-500 dark:opacity-60';
              }
            }

            return (
              <button
                key={idx}
                type="button"
                disabled={isAnswered}
                onClick={() => handleChooseOption(idx)}
                className={`w-full text-left p-4 rounded-xl border-2 transition-all duration-150 flex items-start gap-3.5 focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 ${buttonStyle} ${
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
                ? 'bg-emerald-50/80 border-emerald-200 text-emerald-900 dark:bg-emerald-950/35 dark:border-emerald-500/30 dark:text-emerald-200'
                : 'bg-amber-50/80 border-amber-200 text-amber-900 dark:bg-amber-950/35 dark:border-amber-500/30 dark:text-amber-200'
            }`}
          >
            <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
              <span className="font-bold flex items-center gap-1.5">
                {isCorrectSelected ? (
                  <>
                    <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                    Correct Answer!
                  </>
                ) : (
                  <>
                    <XCircle className="w-4 h-4 text-rose-500" />
                    Incorrect — MATS Reference Rationale:
                  </>
                )}
              </span>

              {autoAdvance && (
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
                className="ml-auto inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-sky-600 hover:bg-sky-500 text-white text-xs font-semibold transition-colors cursor-pointer"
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
          <p className="mt-5 text-[11px] text-center text-slate-400 dark:text-zinc-500 hidden sm:block">
            Tip: Press keys A–D or 1–4 on your keyboard to answer faster.
          </p>
        )}
      </div>
    </div>
  );
}
