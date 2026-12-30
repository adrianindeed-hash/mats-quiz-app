import React, { lazy, Suspense, useDeferredValue, useMemo, useState } from 'react';
import { BookOpen, Search, X, Printer, ArrowRight, FileText, Hash, Star, Zap } from 'lucide-react';
import { MATS_BRIEF_MODULES } from '../data/brief.js';
import { MATS_FLASHCARDS } from '../data/flashcards.js';
import { MODULE_COUNTS } from '../data/bankStats.js';
import { MATS_METADATA } from '../data/modules.js';
import { getModuleTheme } from '../utils/moduleTheme.js';

const FlashcardDrill = lazy(() => import('./FlashcardDrill.jsx'));

const UNIT_FILTERS = [
  { id: 'ALL', label: 'All Units' },
  { id: 'TWR', label: 'TWR' },
  { id: 'APP', label: 'APP' },
  { id: 'ACC', label: 'ACC' },
];

const ALL_UNITS = ['TWR', 'APP', 'ACC'];

function cardMatchesUnit(card, unitFilter) {
  if (unitFilter === 'ALL') return true;
  const units = Array.isArray(card.units) && card.units.length > 0 ? card.units : ALL_UNITS;
  return units.includes(unitFilter);
}

function cardMatchesQuery(card, query) {
  if (!query) return true;
  const haystacks = [
    card.title,
    card.reference,
    card.summary,
    ...(card.bullets || []),
    ...(card.keywords || []),
    ...(card.table ? [...card.table.headers, ...card.table.rows.flat()] : []),
    ...(card.lightSignals
      ? card.lightSignals.flatMap((s) => [s.label, s.inFlight, s.onGround])
      : []),
  ];
  return haystacks.join(' ').toLowerCase().includes(query);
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

function shortJumpLabel(title) {
  const cleaned = title.replace(/\s*\([^)]*\)/g, '').trim();
  return cleaned.length > 34 ? `${cleaned.slice(0, 32).trim()}…` : cleaned;
}

function LightSignalDot({ color, pattern }) {
  const isFlash = pattern === 'flash';
  const colorMap = {
    green: 'bg-emerald-500 ring-emerald-400/50',
    red: 'bg-rose-500 ring-rose-400/50',
    white: 'bg-white border border-slate-400 ring-slate-300/80 dark:ring-zinc-400/60',
    'red-pyro':
      'bg-gradient-to-tr from-rose-600 via-orange-500 to-amber-300 ring-amber-400/60',
  };
  return (
    <span className="relative inline-flex h-4 w-4 shrink-0 items-center justify-center">
      {isFlash && (
        <span
          className={`absolute inline-flex h-full w-full rounded-full opacity-60 animate-ping ${
            color === 'green'
              ? 'bg-emerald-400'
              : color === 'red'
                ? 'bg-rose-400'
                : 'bg-slate-300 dark:bg-zinc-200'
          }`}
        />
      )}
      <span
        className={`relative inline-flex h-3.5 w-3.5 rounded-full ring-2 ${colorMap[color] || colorMap.white}`}
      />
    </span>
  );
}

export default function MatsBrief({
  activeModuleId,
  onSelectModule,
  onPracticeModule,
  briefBookmarks = [],
  onToggleBriefBookmark,
  savedOnly = false,
  onToggleSavedOnly,
}) {
  const [searchQuery, setSearchQuery] = useState('');
  const [unitFilter, setUnitFilter] = useState('ALL');
  const [viewMode, setViewMode] = useState('handbook'); // 'handbook' | 'flashcards'
  const deferredSearchQuery = useDeferredValue(searchQuery);
  const trimmedQuery = deferredSearchQuery.trim().toLowerCase();

  const bookmarkSet = useMemo(() => new Set(briefBookmarks), [briefBookmarks]);

  const matchesByModule = useMemo(() => {
    const map = {};
    for (const mod of MATS_BRIEF_MODULES) {
      map[mod.id] = mod.cards.filter(
        (card) =>
          (!savedOnly || bookmarkSet.has(card.id)) &&
          cardMatchesUnit(card, unitFilter) &&
          cardMatchesQuery(card, trimmedQuery)
      );
    }
    return map;
  }, [trimmedQuery, unitFilter, savedOnly, bookmarkSet]);

  const totalMatches = useMemo(
    () => Object.values(matchesByModule).reduce((sum, list) => sum + list.length, 0),
    [matchesByModule]
  );

  const totalBriefCount = useMemo(
    () => MATS_BRIEF_MODULES.reduce((sum, mod) => sum + mod.cards.length, 0),
    []
  );

  const activeModule =
    MATS_BRIEF_MODULES.find((m) => m.id === activeModuleId) || MATS_BRIEF_MODULES[0];

  const displayedEntries = useMemo(() => {
    if (!trimmedQuery && !savedOnly) {
      return (matchesByModule[activeModule.id] || []).map((card) => ({
        mod: activeModule,
        card,
      }));
    }
    const entries = [];
    for (const mod of MATS_BRIEF_MODULES) {
      const matched = matchesByModule[mod.id] || [];
      for (const card of matched) {
        entries.push({ mod, card });
      }
    }
    return entries;
  }, [trimmedQuery, savedOnly, activeModule, matchesByModule]);

  const handleJumpToCard = (cardId) => {
    const el = document.getElementById(`brief-${cardId}`);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const hasActiveFilter = Boolean(trimmedQuery) || unitFilter !== 'ALL' || savedOnly;
  const isCrossModuleView = Boolean(trimmedQuery) || savedOnly;

  return (
    <div className="space-y-5">
      {/* Header + Quick Search + Unit Filter + Flashcard Kilat */}
      <div className="rounded-2xl border p-5 sm:p-6 bg-white border-slate-200/90 shadow-lg shadow-slate-200/40 dark:bg-[#1b1f26] dark:border-zinc-800/90 dark:shadow-xl dark:shadow-black/20 radar:bg-[#0b1824] radar:border-cyan-500/25">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-4 border-b border-slate-200/70 dark:border-zinc-800 radar:border-cyan-500/20">
          <div className="flex items-start gap-3">
            <div className="p-2.5 rounded-xl bg-amber-50 text-amber-600 dark:bg-amber-500/15 dark:text-amber-300 shrink-0">
              <BookOpen className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-bold text-slate-900 dark:text-zinc-100 radar:text-cyan-50">
                MATS Quick Brief &amp; ATC Handbook ({totalBriefCount} Topics)
              </h2>
              <p className="text-xs sm:text-sm text-slate-500 dark:text-zinc-400 radar:text-cyan-200/70">
                Concise ICAO Aviation English references aligned with the {MATS_METADATA.edition}{' '}
                (Eff. {MATS_METADATA.effectiveLabel}).
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 no-print">
            <button
              type="button"
              aria-pressed={viewMode === 'flashcards'}
              onClick={() =>
                setViewMode((prev) => (prev === 'flashcards' ? 'handbook' : 'flashcards'))
              }
              className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
                viewMode === 'flashcards'
                  ? 'bg-gradient-to-r from-amber-500 to-orange-500 border-amber-500 text-white shadow-sm shadow-amber-500/25'
                  : 'bg-amber-50 border-amber-300 text-amber-800 hover:bg-amber-100 dark:bg-amber-500/12 dark:border-amber-500/40 dark:text-amber-300 dark:hover:bg-amber-500/20'
              }`}
            >
              <Zap className="w-3.5 h-3.5" />
              <span>Flashcard Kilat ({MATS_FLASHCARDS.length})</span>
            </button>
            {/* Unit Relevance Filter */}
            <div
              className="inline-flex items-center p-1 rounded-xl border bg-slate-50 border-slate-200/90 dark:bg-[#14171c] dark:border-zinc-800 radar:bg-[#081521] radar:border-cyan-500/25 shrink-0"
              role="group"
              aria-label="Filter MATS Brief by ATC unit"
            >
              {UNIT_FILTERS.map((u) => {
                const active = unitFilter === u.id;
                return (
                  <button
                    key={u.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setUnitFilter(u.id)}
                    className={`px-2.5 py-1.5 rounded-lg text-[11px] font-bold transition-colors whitespace-nowrap cursor-pointer ${
                      active
                        ? 'bg-sky-600 radar:bg-cyan-500 radar:text-slate-950 text-white shadow-xs'
                        : 'text-slate-600 hover:text-slate-900 dark:text-zinc-400 dark:hover:text-zinc-200 radar:text-cyan-200/70'
                    }`}
                  >
                    {u.label}
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              aria-pressed={savedOnly}
              onClick={() => {
                setViewMode('handbook');
                onToggleSavedOnly?.();
              }}
              className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border text-xs font-bold transition-colors cursor-pointer whitespace-nowrap ${
                savedOnly && viewMode === 'handbook'
                  ? 'bg-amber-100 border-amber-400 text-amber-900 dark:bg-amber-500/20 dark:border-amber-500/50 dark:text-amber-200'
                  : 'bg-slate-50 border-slate-200 text-slate-700 hover:border-amber-300 dark:bg-[#222730] dark:border-zinc-700 dark:text-zinc-200 radar:bg-[#0f2232] radar:border-cyan-500/25 radar:text-cyan-100'
              }`}
            >
              <Star className={`w-3.5 h-3.5 ${briefBookmarks.length > 0 ? 'fill-amber-400 text-amber-500' : ''}`} />
              <span>Saved ({briefBookmarks.length})</span>
            </button>

            <div className="relative w-full sm:w-56">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  if (viewMode === 'flashcards') setViewMode('handbook');
                }}
                placeholder="Search RCF, RRSM, ACAS, ZTZ..."
                aria-label="Search MATS Brief across all modules"
                className="w-full pl-10 pr-9 py-2 rounded-xl border text-xs sm:text-sm font-medium focus:outline-none focus:ring-2 focus:ring-sky-500/40 bg-slate-50 border-slate-300 text-slate-900 placeholder:text-slate-400 dark:bg-[#14171c] dark:border-zinc-700 dark:text-zinc-100 dark:placeholder:text-zinc-500 radar:bg-[#081521] radar:border-cyan-500/30 radar:text-cyan-50"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label="Clear search"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 rounded-md text-slate-400 hover:text-slate-700 hover:bg-slate-200/70 dark:hover:text-zinc-200 dark:hover:bg-zinc-700/70 cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>
        </div>

        {/* 7-Module Color-Coded Pill Bar (Handbook view only) */}
        {viewMode === 'handbook' && (
          <div
            className="flex flex-wrap gap-2 pt-4 no-print"
            role="tablist"
            aria-label="MATS modules"
          >
            {MATS_BRIEF_MODULES.map((mod) => {
              const isActive = !isCrossModuleView && mod.id === activeModule.id;
              const visibleCount = (matchesByModule[mod.id] || []).length;
              const hasNoMatch = hasActiveFilter && visibleCount === 0;
              const modTheme = getModuleTheme(mod.id);

              return (
                <button
                  key={mod.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => {
                    onSelectModule(mod.id);
                    if (trimmedQuery) setSearchQuery('');
                    if (savedOnly) onToggleSavedOnly?.();
                  }}
                  className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border text-xs font-semibold transition-all cursor-pointer ${
                    isActive
                      ? modTheme.solidTab
                      : hasNoMatch
                        ? 'bg-slate-50 border-slate-200 text-slate-400 opacity-60 hover:opacity-100 dark:bg-[#171a20] dark:border-zinc-800 dark:text-zinc-500 radar:bg-[#081521] radar:border-cyan-950'
                        : `bg-slate-50 border-slate-200 text-slate-700 dark:bg-[#222730] dark:border-zinc-700/80 dark:text-zinc-200 radar:bg-[#0f2232] radar:border-cyan-500/20 radar:text-cyan-100 ${modTheme.softTabHover}`
                  }`}
                >
                  <span
                    className={`w-2 h-2 rounded-full shrink-0 ${
                      isActive ? 'bg-white/90' : modTheme.dot
                    }`}
                  />
                  <span>{mod.id}</span>
                  <span
                    className={`text-[10px] font-mono px-1.5 py-0.5 rounded-full ${
                      isCrossModuleView && visibleCount > 0
                        ? 'bg-amber-100 text-amber-800 dark:bg-amber-500/20 dark:text-amber-300'
                        : isActive
                          ? 'bg-white/20 text-white'
                          : 'bg-white border border-slate-200 text-slate-500 dark:bg-[#181b21] dark:border-zinc-700 dark:text-zinc-400 radar:bg-[#081521] radar:border-cyan-500/20 radar:text-cyan-200/75'
                    }`}
                  >
                    {visibleCount}
                  </span>
                </button>
              );
            })}
          </div>
        )}

        {viewMode === 'handbook' && isCrossModuleView && (
          <div className="mt-3 text-xs text-slate-500 dark:text-zinc-400 no-print">
            Showing <strong className="text-slate-800 dark:text-zinc-100">{totalMatches}</strong>{' '}
            {savedOnly ? 'saved ' : 'matching '}topic{totalMatches === 1 ? '' : 's'} across all 7
            modules
            {unitFilter !== 'ALL' ? ` for ${unitFilter}` : ''}
            {trimmedQuery ? (
              <>
                {' '}
                matching{' '}
                <span className="font-mono font-semibold text-sky-700 dark:text-sky-300">
                  &ldquo;{searchQuery.trim()}&rdquo;
                </span>
              </>
            ) : null}
            . Click any module tab or <strong>Open</strong> button to focus on that module.
          </div>
        )}
      </div>

      {/* Flashcard Kilat View */}
      {viewMode === 'flashcards' ? (
        <Suspense
          fallback={
            <div className="rounded-2xl border p-8 text-center text-sm text-slate-500 dark:text-zinc-400 bg-white border-slate-200 dark:bg-[#1b1f26] dark:border-zinc-800 radar:bg-[#0b1824] radar:border-cyan-500/25">
              Loading Flashcard Kilat...
            </div>
          }
        >
          <FlashcardDrill unitFilter={unitFilter} onClose={() => setViewMode('handbook')} />
        </Suspense>
      ) : (
        <>
          {/* Active Module Banner + Quick Jump Pills */}
          {!isCrossModuleView && (() => {
            const activeTheme = getModuleTheme(activeModule.id);
            return (
              <div className={`rounded-2xl border p-5 sm:p-6 space-y-4 ${activeTheme.bannerBg}`}>
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="space-y-1">
                    <div className={`inline-flex flex-wrap items-center gap-2 text-[11px] font-bold uppercase tracking-wider ${activeTheme.textAccent}`}>
                      <FileText className="w-3.5 h-3.5" />
                      <span>{activeModule.partLabel}</span>
                      <span className="text-slate-300 dark:text-zinc-600">•</span>
                      <span className="font-mono">
                        {displayedEntries.length} Topic{displayedEntries.length === 1 ? '' : 's'}
                        {unitFilter !== 'ALL' ? ` (${unitFilter})` : ''}
                      </span>
                      <span className="text-slate-300 dark:text-zinc-600">•</span>
                      <span className="font-mono">{MODULE_COUNTS[activeModule.id] || 0} Bank Qs</span>
                    </div>
                    <h3 className="text-lg sm:text-xl font-extrabold text-slate-900 dark:text-zinc-100 radar:text-cyan-50">
                      {activeModule.title}
                    </h3>
                    <p className="text-xs sm:text-sm text-slate-600 dark:text-zinc-400 radar:text-cyan-100/75">
                      {activeModule.subtitle}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2.5 shrink-0 no-print">
                    <button
                      type="button"
                      onClick={() => window.print()}
                      className="inline-flex items-center gap-2 px-3.5 py-2.5 rounded-xl border text-xs font-semibold transition-colors bg-white border-slate-300 text-slate-700 hover:bg-slate-50 dark:bg-[#222730] dark:border-zinc-700 dark:text-zinc-200 dark:hover:bg-zinc-800 radar:bg-[#0f2232] radar:border-cyan-500/30 radar:text-cyan-100 cursor-pointer"
                    >
                      <Printer className="w-3.5 h-3.5" />
                      <span>Print / PDF</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => onPracticeModule(activeModule.id)}
                      className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold transition-all cursor-pointer ${activeTheme.ctaButton}`}
                    >
                      <span>Practice This Module</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                {displayedEntries.length > 1 && (
                  <div className="pt-3.5 border-t border-slate-200/70 dark:border-zinc-800/70 radar:border-cyan-500/20 no-print">
                    <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-zinc-400 mb-2">
                      <Hash className="w-3 h-3" />
                      <span>Quick Jump</span>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {displayedEntries.map(({ card }) => (
                        <button
                          key={card.id}
                          type="button"
                          onClick={() => handleJumpToCard(card.id)}
                          className={`px-2.5 py-1 rounded-lg border text-[11px] font-medium transition-colors bg-white/85 border-slate-200/90 text-slate-700 dark:bg-[#1f242d] dark:border-zinc-700/80 dark:text-zinc-300 radar:bg-[#0f2232] radar:border-cyan-500/25 radar:text-cyan-100 cursor-pointer ${activeTheme.softTabHover}`}
                        >
                          {shortJumpLabel(card.title)}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            );
          })()}

          {/* Cards Grid */}
          {displayedEntries.length === 0 ? (
            <div className="rounded-2xl border p-8 text-center bg-white border-slate-200 dark:bg-[#1b1f26] dark:border-zinc-800">
              <p className="text-sm font-semibold text-slate-700 dark:text-zinc-200">
                {savedOnly
                  ? 'No bookmarked MATS Brief topics yet.'
                  : 'No brief topics match the current search or unit filter.'}
              </p>
              <p className="text-xs mt-1 text-slate-500 dark:text-zinc-400">
                {savedOnly
                  ? 'Click the star icon (★) on any MATS Brief card to save quick references here.'
                  : 'Try switching to All Units or searching "FL200", "RCF", "RRSM", or "ACAS".'}
              </p>
              <div className="mt-4 flex flex-wrap justify-center gap-2">
                {savedOnly && (
                  <button
                    type="button"
                    onClick={() => onToggleSavedOnly?.()}
                    className="px-4 py-2 rounded-xl border text-xs font-semibold bg-amber-50 border-amber-300 text-amber-800 hover:bg-amber-100 dark:bg-amber-500/15 dark:border-amber-500/40 dark:text-amber-300 cursor-pointer"
                  >
                    Show All Topics
                  </button>
                )}
                {unitFilter !== 'ALL' && (
                  <button
                    type="button"
                    onClick={() => setUnitFilter('ALL')}
                    className="px-4 py-2 rounded-xl border text-xs font-semibold bg-slate-50 border-slate-300 text-slate-700 hover:bg-slate-100 dark:bg-[#222730] dark:border-zinc-700 dark:text-zinc-200 cursor-pointer"
                  >
                    Show All Units
                  </button>
                )}
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    className="px-4 py-2 rounded-xl border text-xs font-semibold bg-slate-50 border-slate-300 text-slate-700 hover:bg-slate-100 dark:bg-[#222730] dark:border-zinc-700 dark:text-zinc-200 cursor-pointer"
                  >
                    Clear Search
                  </button>
                )}
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4">
              {displayedEntries.map(({ mod, card }) => {
                const units =
                  Array.isArray(card.units) && card.units.length > 0 ? card.units : ALL_UNITS;
                const isAllUnits = units.length === 3;
                const isBookmarked = bookmarkSet.has(card.id);
                const cardModTheme = getModuleTheme(mod.id);

                return (
                  <article
                    id={`brief-${card.id}`}
                    key={`${mod.id}-${card.id}`}
                    className={`scroll-mt-24 print-avoid-break rounded-2xl border p-5 sm:p-6 bg-white border-slate-200/90 shadow-sm dark:bg-[#1b1f26] dark:border-zinc-800/90 radar:bg-[#0b1824] radar:border-cyan-500/25 ${cardModTheme.cardLeftBorder} space-y-3.5`}
                  >
                    {isCrossModuleView && (
                      <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-slate-100 dark:border-zinc-800/80 radar:border-cyan-500/20 no-print">
                        <span
                          className={`inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full border ${cardModTheme.badge}`}
                        >
                          <span className={`w-1.5 h-1.5 rounded-full ${cardModTheme.dot}`} />
                          {mod.partLabel}
                        </span>
                        <button
                          type="button"
                          onClick={() => {
                            onSelectModule(mod.id);
                            if (trimmedQuery) setSearchQuery('');
                            if (savedOnly) onToggleSavedOnly?.();
                          }}
                          className={`inline-flex items-center gap-1 text-xs font-semibold hover:opacity-80 cursor-pointer ${cardModTheme.textAccent}`}
                        >
                          <span>Open {mod.id}</span>
                          <ArrowRight className="w-3 h-3" />
                        </button>
                      </div>
                    )}

                    <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2">
                      <h4 className="text-sm sm:text-base font-bold text-slate-900 dark:text-zinc-100 radar:text-cyan-50">
                        {card.title}
                      </h4>
                      <div className="flex flex-wrap items-center gap-1.5 self-start shrink-0">
                        {isAllUnits ? (
                          <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-full border bg-slate-50 text-slate-600 border-slate-200 dark:bg-[#242933] dark:text-zinc-300 dark:border-zinc-700 radar:bg-[#0f2232] radar:text-cyan-200 radar:border-cyan-500/25">
                            ALL UNITS
                          </span>
                        ) : (
                          units.map((u) => (
                            <span
                              key={u}
                              className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded-full border ${unitBadgeTone(u)}`}
                            >
                              {u}
                            </span>
                          ))
                        )}
                        <span
                          className={`inline-flex items-center text-[11px] font-mono font-semibold px-2.5 py-0.5 rounded-full border ${cardModTheme.badge}`}
                        >
                          {card.reference}
                        </span>
                        <button
                          type="button"
                          aria-pressed={isBookmarked}
                          aria-label={isBookmarked ? `Remove bookmark for ${card.title}` : `Bookmark ${card.title}`}
                          title={isBookmarked ? 'Hapus dari Saved' : 'Simpan ke Saved'}
                          onClick={() => onToggleBriefBookmark?.(card.id)}
                          className={`no-print p-1 rounded-lg border transition-colors cursor-pointer ${
                            isBookmarked
                              ? 'bg-amber-50 border-amber-300 text-amber-500 dark:bg-amber-500/15 dark:border-amber-500/40 dark:text-amber-300'
                              : 'bg-white border-slate-200 text-slate-400 hover:text-amber-500 hover:border-amber-300 dark:bg-[#222730] dark:border-zinc-700 dark:text-zinc-500 dark:hover:text-amber-300 radar:bg-[#0f2232] radar:border-cyan-500/25'
                          }`}
                        >
                          <Star className={`w-3.5 h-3.5 ${isBookmarked ? 'fill-current' : ''}`} />
                        </button>
                      </div>
                    </div>

                {card.summary && (
                  <p className="text-xs sm:text-sm leading-relaxed text-slate-600 dark:text-zinc-300 radar:text-cyan-100/80">
                    {card.summary}
                  </p>
                )}

                {card.table && (
                  <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-zinc-800 radar:border-cyan-500/20">
                    <table className="w-full text-left border-collapse text-xs">
                      <thead>
                        <tr className="bg-slate-50 border-b border-slate-200 dark:bg-[#222730] dark:border-zinc-800 radar:bg-[#0e2030] radar:border-cyan-500/20">
                          {card.table.headers.map((header) => (
                            <th
                              key={header}
                              className="px-3.5 py-2.5 font-bold text-slate-700 dark:text-zinc-200 radar:text-cyan-100 whitespace-nowrap"
                            >
                              {header}
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 dark:divide-zinc-800/80 radar:divide-cyan-950/80">
                        {card.table.rows.map((row, rIdx) => (
                          <tr
                            key={rIdx}
                            className="hover:bg-sky-50/40 dark:hover:bg-zinc-800/40 radar:hover:bg-cyan-500/5 transition-colors"
                          >
                            {row.map((cell, cIdx) => (
                              <td
                                key={cIdx}
                                className={`px-3.5 py-2.5 align-top leading-snug ${
                                  cIdx === 0
                                    ? 'font-semibold text-slate-900 dark:text-zinc-100 radar:text-cyan-50 whitespace-nowrap'
                                    : 'text-slate-600 dark:text-zinc-300 radar:text-cyan-100/80'
                                }`}
                              >
                                {cell}
                              </td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}

                {card.lightSignals && (
                  <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-zinc-800 radar:border-cyan-500/20">
                    <table className="w-full text-left border-collapse text-xs">
                      <thead>
                        <tr className="bg-slate-50 border-b border-slate-200 dark:bg-[#222730] dark:border-zinc-800 radar:bg-[#0e2030] radar:border-cyan-500/20">
                          <th className="px-3.5 py-2.5 font-bold text-slate-700 dark:text-zinc-200 radar:text-cyan-100 whitespace-nowrap">
                            Signal
                          </th>
                          <th className="px-3.5 py-2.5 font-bold text-slate-700 dark:text-zinc-200 radar:text-cyan-100">
                            Aircraft in Flight (Fig. 6-2)
                          </th>
                          <th className="px-3.5 py-2.5 font-bold text-slate-700 dark:text-zinc-200 radar:text-cyan-100">
                            Aircraft on Ground (Fig. 6-3)
                          </th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 dark:divide-zinc-800/80 radar:divide-cyan-950/80">
                        {card.lightSignals.map((sig) => (
                          <tr
                            key={sig.label}
                            className="hover:bg-sky-50/40 dark:hover:bg-zinc-800/40 radar:hover:bg-cyan-500/5 transition-colors"
                          >
                            <td className="px-3.5 py-3 font-semibold text-slate-900 dark:text-zinc-100 radar:text-cyan-50 whitespace-nowrap">
                              <div className="flex items-center gap-2.5">
                                <LightSignalDot color={sig.color} pattern={sig.pattern} />
                                <span>{sig.label}</span>
                              </div>
                            </td>
                            <td className="px-3.5 py-3 text-slate-700 dark:text-zinc-300 radar:text-cyan-100/80 leading-snug">
                              {sig.inFlight}
                            </td>
                            <td className="px-3.5 py-3 text-slate-700 dark:text-zinc-300 radar:text-cyan-100/80 leading-snug">
                              {sig.onGround}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}

                {card.bullets && card.bullets.length > 0 && (
                  <ul
                    className={`space-y-1.5 pl-4 list-disc text-xs sm:text-sm text-slate-700 dark:text-zinc-300 radar:text-cyan-100/85 ${cardModTheme.marker}`}
                  >
                    {card.bullets.map((item, idx) => (
                      <li key={idx} className="leading-relaxed">
                        {item}
                      </li>
                    ))}
                  </ul>
                )}
                  </article>
                );
              })}
            </div>
          )}
        </>
      )}
    </div>
  );
}
