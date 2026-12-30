import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  RotateCcw,
  Shuffle,
  CheckCircle2,
  Repeat2,
  Sparkles,
  Trophy,
  Zap,
} from 'lucide-react';
import { MATS_FLASHCARDS } from '../data/flashcards.js';
import { MATS_MODULES } from '../data/modules.js';
import { getModuleTheme } from '../utils/moduleTheme.js';

const ALL_UNITS = ['TWR', 'APP', 'ACC'];
const CARDS_BY_ID = new Map(MATS_FLASHCARDS.map((card) => [card.id, card]));

function shuffleIds(ids) {
  const copy = [...ids];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function unitBadgeTone(unit) {
  if (unit === 'TWR') {
    return 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-500/12 dark:text-emerald-300 dark:border-emerald-500/30';
  }
  if (unit === 'APP') {
    return 'bg-sky-50 text-sky-700 border-sky-200 dark:bg-sky-500/12 dark:text-sky-300 dark:border-sky-500/30';
  }
  return 'bg-indigo-50 text-indigo-700 border-indigo-200 dark:bg-indigo-500/12 dark:text-indigo-300 dark:border-indigo-500/30';
}

export default function FlashcardDrill({ unitFilter = 'ALL', onClose }) {
  const [moduleFilter, setModuleFilter] = useState('ALL');
  const [isShuffled, setIsShuffled] = useState(false);

  const unitFilteredCards = useMemo(() => {
    return MATS_FLASHCARDS.filter((card) => {
      return (
        unitFilter === 'ALL' ||
        (Array.isArray(card.units) && card.units.length > 0 ? card.units : ALL_UNITS).includes(
          unitFilter
        )
      );
    });
  }, [unitFilter]);

  const deckCards = useMemo(() => {
    if (moduleFilter === 'ALL') return unitFilteredCards;
    return unitFilteredCards.filter((card) => card.module === moduleFilter);
  }, [unitFilteredCards, moduleFilter]);

  const deckIds = useMemo(() => deckCards.map((c) => c.id), [deckCards]);
  const deckKey = `${unitFilter}:${moduleFilter}:${deckIds.join(',')}`;

  const [sessionState, setSessionState] = useState(() => ({
    deckKey,
    queue: deckIds,
    masteredIds: [],
    reviewCount: 0,
    flipped: false,
  }));

  // Reset queue whenever filters change
  if (sessionState.deckKey !== deckKey) {
    setSessionState({
      deckKey,
      queue: isShuffled ? shuffleIds(deckIds) : deckIds,
      masteredIds: [],
      reviewCount: 0,
      flipped: false,
    });
  }

  const currentCardId = sessionState.queue[0] || null;
  const currentCard = currentCardId ? CARDS_BY_ID.get(currentCardId) : null;
  const totalDeck = deckCards.length;
  const masteredCount = sessionState.masteredIds.length;
  const remainingCount = sessionState.queue.length;
  const progressPct = totalDeck > 0 ? Math.round((masteredCount / totalDeck) * 100) : 0;

  const handleFlip = useCallback(() => {
    if (!currentCardId) return;
    setSessionState((prev) => ({ ...prev, flipped: !prev.flipped }));
  }, [currentCardId]);

  const handleReviewAgain = useCallback(() => {
    if (!currentCardId) return;
    setSessionState((prev) => {
      if (prev.queue.length === 0) return prev;
      const [first, ...rest] = prev.queue;
      return {
        ...prev,
        queue: [...rest, first],
        reviewCount: prev.reviewCount + 1,
        flipped: false,
      };
    });
  }, [currentCardId]);

  const handleMastered = useCallback(() => {
    if (!currentCardId) return;
    setSessionState((prev) => {
      if (prev.queue.length === 0) return prev;
      const [first, ...rest] = prev.queue;
      return {
        ...prev,
        queue: rest,
        masteredIds: prev.masteredIds.includes(first)
          ? prev.masteredIds
          : [...prev.masteredIds, first],
        flipped: false,
      };
    });
  }, [currentCardId]);

  const handleResetDeck = useCallback(() => {
    setSessionState({
      deckKey,
      queue: isShuffled ? shuffleIds(deckIds) : deckIds,
      masteredIds: [],
      reviewCount: 0,
      flipped: false,
    });
  }, [deckKey, deckIds, isShuffled]);

  const handleToggleShuffle = useCallback(() => {
    setIsShuffled((prev) => {
      const next = !prev;
      setSessionState({
        deckKey,
        queue: next ? shuffleIds(deckIds) : deckIds,
        masteredIds: [],
        reviewCount: 0,
        flipped: false,
      });
      return next;
    });
  }, [deckKey, deckIds]);

  useEffect(() => {
    const onKeyDown = (e) => {
      const tag = e.target?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;

      if (e.key === 'Escape') {
        e.preventDefault();
        onClose?.();
        return;
      }
      if (!currentCardId) return;

      if (e.code === 'Space' || e.key === ' ') {
        e.preventDefault();
        handleFlip();
      } else if (e.key === '1' || e.key === 'ArrowLeft') {
        e.preventDefault();
        handleReviewAgain();
      } else if (e.key === '2' || e.key === 'ArrowRight') {
        e.preventDefault();
        handleMastered();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [currentCardId, handleFlip, handleReviewAgain, handleMastered, onClose]);

  const answerLines = currentCard
    ? currentCard.back
        .split('\n')
        .map((line) => line.trim())
        .filter(Boolean)
    : [];

  return (
    <div className="space-y-4 no-print">
      {/* Control Strip */}
      <div className="rounded-2xl border p-4 sm:p-5 bg-white border-slate-200/90 shadow-sm dark:bg-[#1b1f26] dark:border-zinc-800/90 space-y-3.5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={onClose}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-semibold transition-colors bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100 dark:bg-[#222730] dark:border-zinc-700 dark:text-zinc-200 dark:hover:bg-zinc-800 cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Kembali ke Handbook</span>
            </button>
            <div className="inline-flex items-center gap-1.5 text-xs font-bold text-amber-700 dark:text-amber-300">
              <Zap className="w-3.5 h-3.5" />
              <span>Flashcard Kilat ({totalDeck})</span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <select
              aria-label="Filter flashcards by MATS module"
              value={moduleFilter}
              onChange={(e) => setModuleFilter(e.target.value)}
              className="px-3 py-1.5 rounded-xl border text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-sky-500/40 bg-slate-50 border-slate-300 text-slate-700 dark:bg-[#14171c] dark:border-zinc-700 dark:text-zinc-200 cursor-pointer"
            >
              <option value="ALL">All Modules ({unitFilteredCards.length})</option>
              {MATS_MODULES.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.id} — {m.shortLabel}
                </option>
              ))}
            </select>

            <button
              type="button"
              aria-pressed={isShuffled}
              onClick={handleToggleShuffle}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-semibold transition-colors cursor-pointer ${
                isShuffled
                  ? 'bg-sky-600 border-sky-600 text-white'
                  : 'bg-slate-50 border-slate-200 text-slate-700 hover:border-sky-300 dark:bg-[#222730] dark:border-zinc-700 dark:text-zinc-200'
              }`}
            >
              <Shuffle className="w-3.5 h-3.5" />
              <span>Acak</span>
            </button>

            <button
              type="button"
              onClick={handleResetDeck}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-semibold transition-colors bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100 dark:bg-[#222730] dark:border-zinc-700 dark:text-zinc-200 dark:hover:bg-zinc-800 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset</span>
            </button>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-semibold text-slate-600 dark:text-zinc-400">
            <span>
              Dikuasai:{' '}
              <strong className="font-mono text-emerald-700 dark:text-emerald-300">
                {masteredCount} / {totalDeck}
              </strong>
              {' • '}
              Antrean:{' '}
              <strong className="font-mono text-slate-800 dark:text-zinc-100">
                {remainingCount}
              </strong>
            </span>
            <span className="font-mono">
              Diulang: {sessionState.reviewCount}× • {progressPct}%
            </span>
          </div>
          <div className="h-2 rounded-full bg-slate-100 dark:bg-zinc-800 overflow-hidden">
            <div
              className="h-full rounded-full bg-gradient-to-r from-sky-500 to-emerald-500 transition-all duration-300"
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </div>
      </div>

      {/* Empty State */}
      {totalDeck === 0 && (
        <div className="rounded-2xl border p-8 text-center bg-white border-slate-200 dark:bg-[#1b1f26] dark:border-zinc-800 space-y-3">
          <p className="text-sm font-semibold text-slate-700 dark:text-zinc-200">
            Tidak ada flashcard untuk kombinasi unit dan modul ini.
          </p>
          <button
            type="button"
            onClick={() => setModuleFilter('ALL')}
            className="px-4 py-2 rounded-xl border text-xs font-semibold bg-slate-50 border-slate-300 text-slate-700 hover:bg-slate-100 dark:bg-[#222730] dark:border-zinc-700 dark:text-zinc-200 cursor-pointer"
          >
            Reset Filter Modul
          </button>
        </div>
      )}

      {/* Completed Deck State */}
      {totalDeck > 0 && !currentCard && (
        <div className="rounded-2xl border p-8 sm:p-10 text-center bg-gradient-to-br from-emerald-50/90 via-white to-sky-50/70 border-emerald-200 dark:from-emerald-950/30 dark:via-[#1b1f26] dark:to-sky-950/25 dark:border-emerald-500/35 space-y-4">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-emerald-500 text-white shadow-lg shadow-emerald-500/25">
            <Trophy className="w-7 h-7" />
          </div>
          <div className="space-y-1">
            <h3 className="text-xl font-extrabold text-slate-900 dark:text-zinc-100">
              Mantap! Semua {totalDeck} kartu dikuasai!
            </h3>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-zinc-400">
              Total pengulangan di sesi ini: <strong>{sessionState.reviewCount}×</strong>. Siap
              masuk Practice atau Exam Mode!
            </p>
          </div>
          <div className="flex flex-wrap justify-center gap-2.5 pt-2">
            <button
              type="button"
              onClick={handleResetDeck}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-sky-600 hover:bg-sky-500 text-white text-xs font-bold shadow-sm transition-colors cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Ulangi Deck</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl border text-xs font-bold transition-colors bg-white border-slate-300 text-slate-700 hover:bg-slate-50 dark:bg-[#222730] dark:border-zinc-700 dark:text-zinc-200 cursor-pointer"
            >
              <span>Kembali ke MATS Brief</span>
            </button>
          </div>
        </div>
      )}

      {/* Interactive 3D Flip Card */}
      {currentCard && (() => {
        const cardTheme = getModuleTheme(currentCard.module);
        return (
          <div className="space-y-4">
            <div className="flashcard-scene max-w-2xl mx-auto">
              <button
                type="button"
                onClick={handleFlip}
                aria-label={
                  sessionState.flipped
                    ? 'Flip flashcard back to question'
                    : 'Flip flashcard to reveal answer'
                }
                className="block w-full text-left cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 rounded-2xl"
              >
                <div className={`flashcard-inner ${sessionState.flipped ? 'is-flipped' : ''}`}>
                  {/* Front Face */}
                  <div className="flashcard-face overflow-hidden min-h-[260px] sm:min-h-[280px] rounded-2xl border-2 flex flex-col justify-between bg-white border-slate-200/90 shadow-lg shadow-slate-200/50 dark:bg-[#1b1f26] dark:border-zinc-700/80 dark:shadow-xl dark:shadow-black/30 radar:bg-[#0b1824] radar:border-cyan-500/30">
                    <div className={`h-1.5 w-full bg-gradient-to-r ${cardTheme.topStripe}`} />
                    <div className="flex-1 p-6 sm:p-8 flex flex-col justify-between">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span
                            className={`inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full border ${cardTheme.badge}`}
                          >
                            <span className={`w-1.5 h-1.5 rounded-full ${cardTheme.dot}`} />
                            {currentCard.module}
                          </span>
                          <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-amber-50 text-amber-800 border border-amber-200 dark:bg-amber-500/15 dark:text-amber-300 dark:border-amber-500/30">
                            {currentCard.category}
                          </span>
                        </div>
                        <div className="flex flex-wrap items-center gap-1">
                          {currentCard.units.map((u) => (
                            <span
                              key={u}
                              className={`text-[10px] font-bold uppercase px-1.5 py-0.5 rounded-full border ${unitBadgeTone(u)}`}
                            >
                              {u}
                            </span>
                          ))}
                        </div>
                      </div>

                      <div className="py-6 text-center space-y-3">
                        <div className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-widest text-slate-400 dark:text-zinc-500 radar:text-cyan-200/60">
                          <Sparkles className="w-3 h-3" />
                          <span>Refleks ATC</span>
                        </div>
                        <p className="text-lg sm:text-xl font-extrabold leading-snug text-slate-900 dark:text-zinc-100 radar:text-cyan-50">
                          {currentCard.front}
                        </p>
                      </div>

                      <p className="text-center text-[11px] font-semibold text-slate-400 dark:text-zinc-500 radar:text-cyan-200/55">
                        Klik kartu atau tekan{' '}
                        <kbd className="font-mono px-1.5 py-0.5 rounded bg-slate-100 dark:bg-zinc-800 text-slate-600 dark:text-zinc-300 radar:bg-[#0f2232] radar:text-cyan-200">
                          Space
                        </kbd>{' '}
                        untuk balik
                      </p>
                    </div>
                  </div>

                  {/* Back Face */}
                  <div className="flashcard-face flashcard-back min-h-[260px] sm:min-h-[280px] rounded-2xl border-2 p-6 sm:p-8 flex flex-col justify-between bg-gradient-to-br from-emerald-50/80 via-white to-sky-50/60 border-emerald-300 shadow-lg shadow-emerald-500/10 dark:from-emerald-950/35 dark:via-[#1b1f26] dark:to-sky-950/25 dark:border-emerald-500/45 dark:shadow-xl dark:shadow-black/30 radar:from-emerald-950/45 radar:via-[#0b1824] radar:to-cyan-950/35 radar:border-emerald-400/50">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-[11px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-300 dark:bg-emerald-500/20 dark:text-emerald-300 dark:border-emerald-500/40">
                        Jawaban Inti
                      </span>
                      <span className="text-[11px] font-mono font-semibold px-2.5 py-0.5 rounded-full bg-sky-50 text-sky-700 border border-sky-200 dark:bg-sky-500/15 dark:text-sky-300 dark:border-sky-500/30 radar:bg-cyan-500/15 radar:text-cyan-200 radar:border-cyan-400/35">
                        {currentCard.reference}
                      </span>
                    </div>

                    <div className="py-4 space-y-2 text-left">
                      {answerLines.map((line, idx) => (
                        <p
                          key={idx}
                          className="text-sm sm:text-base font-semibold leading-relaxed text-slate-800 dark:text-zinc-100 radar:text-cyan-50"
                        >
                          {line}
                        </p>
                      ))}
                    </div>

                    <p className="text-center text-[11px] font-semibold text-slate-400 dark:text-zinc-500 radar:text-cyan-200/55">
                      Pilih <strong>Ulangi (1)</strong> atau <strong>Sudah Hafal (2)</strong> di bawah
                    </p>
                  </div>
                </div>
              </button>
            </div>

            {/* Action Controls */}
            <div className="max-w-2xl mx-auto flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-2.5">
              <button
                type="button"
                onClick={handleReviewAgain}
                className="flex-1 inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl border-2 text-xs sm:text-sm font-bold transition-all bg-amber-50 border-amber-300 text-amber-800 hover:bg-amber-100 dark:bg-amber-500/10 dark:border-amber-500/40 dark:text-amber-300 dark:hover:bg-amber-500/20 cursor-pointer"
              >
                <Repeat2 className="w-4 h-4" />
                <span>Ulangi (← / 1)</span>
              </button>

              <button
                type="button"
                onClick={handleMastered}
                className="flex-1 inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs sm:text-sm font-bold shadow-md shadow-emerald-600/20 transition-all cursor-pointer"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>Sudah Hafal (→ / 2)</span>
              </button>
            </div>
          </div>
        );
      })()}
    </div>
  );
}
