import React, { useDeferredValue, useMemo, useState } from 'react';
import { BookOpen, Search, X, Printer, ArrowRight, FileText } from 'lucide-react';
import { MATS_BRIEF_MODULES } from '../data/brief.js';
import { MODULE_COUNTS } from '../data/bankStats.js';
import { MATS_METADATA } from '../data/modules.js';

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
  const combined = haystacks.join(' ').toLowerCase();
  return combined.includes(query);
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
}) {
  const [searchQuery, setSearchQuery] = useState('');
  const deferredSearchQuery = useDeferredValue(searchQuery);
  const trimmedQuery = deferredSearchQuery.trim().toLowerCase();

  const matchesByModule = useMemo(() => {
    const map = {};
    for (const mod of MATS_BRIEF_MODULES) {
      map[mod.id] = trimmedQuery
        ? mod.cards.filter((card) => cardMatchesQuery(card, trimmedQuery))
        : mod.cards;
    }
    return map;
  }, [trimmedQuery]);

  const totalMatches = useMemo(
    () => Object.values(matchesByModule).reduce((sum, list) => sum + list.length, 0),
    [matchesByModule]
  );

  const activeModule =
    MATS_BRIEF_MODULES.find((m) => m.id === activeModuleId) || MATS_BRIEF_MODULES[0];

  const displayedEntries = useMemo(() => {
    if (!trimmedQuery) {
      return activeModule.cards.map((card) => ({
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
  }, [trimmedQuery, activeModule, matchesByModule]);

  return (
    <div className="space-y-5">
      {/* Header + Quick Search */}
      <div className="rounded-2xl border p-5 sm:p-6 bg-white border-slate-200/90 shadow-lg shadow-slate-200/40 dark:bg-[#1b1f26] dark:border-zinc-800/90 dark:shadow-xl dark:shadow-black/20">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-slate-200/70 dark:border-zinc-800">
          <div className="flex items-start gap-3">
            <div className="p-2.5 rounded-xl bg-amber-50 text-amber-600 dark:bg-amber-500/15 dark:text-amber-300 shrink-0">
              <BookOpen className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-bold text-slate-900 dark:text-zinc-100">
                MATS Quick Brief &amp; Reference Tables
              </h2>
              <p className="text-xs sm:text-sm text-slate-500 dark:text-zinc-400">
                Concise ICAO Aviation English summaries aligned with the {MATS_METADATA.edition}{' '}
                (Eff. {MATS_METADATA.effectiveLabel}).
              </p>
            </div>
          </div>

          <div className="relative w-full md:w-72 no-print">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search e.g. FL200, 7600, MSAW..."
              aria-label="Search MATS Brief across all modules"
              className="w-full pl-10 pr-9 py-2.5 rounded-xl border text-xs sm:text-sm font-medium focus:outline-none focus:ring-2 focus:ring-sky-500/40 bg-slate-50 border-slate-300 text-slate-900 placeholder:text-slate-400 dark:bg-[#14171c] dark:border-zinc-700 dark:text-zinc-100 dark:placeholder:text-zinc-500"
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

        {/* 7-Module Pill Bar */}
        <div
          className="flex flex-wrap gap-2 pt-4 no-print"
          role="tablist"
          aria-label="MATS modules"
        >
          {MATS_BRIEF_MODULES.map((mod) => {
            const isActive = !trimmedQuery && mod.id === activeModule.id;
            const matchCount = (matchesByModule[mod.id] || []).length;
            const bankCount = MODULE_COUNTS[mod.id] || 0;
            const hasNoMatch = Boolean(trimmedQuery) && matchCount === 0;

            return (
              <button
                key={mod.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => {
                  onSelectModule(mod.id);
                  if (trimmedQuery) setSearchQuery('');
                }}
                className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border text-xs font-semibold transition-all cursor-pointer ${
                  isActive
                    ? 'bg-sky-600 border-sky-600 text-white shadow-sm shadow-sky-600/20'
                    : hasNoMatch
                      ? 'bg-slate-50 border-slate-200 text-slate-400 opacity-60 hover:opacity-100 dark:bg-[#171a20] dark:border-zinc-800 dark:text-zinc-500'
                      : 'bg-slate-50 border-slate-200 text-slate-700 hover:border-sky-300 hover:bg-sky-50/70 dark:bg-[#222730] dark:border-zinc-700/80 dark:text-zinc-200 dark:hover:border-sky-500/40'
                }`}
              >
                <span>{mod.id}</span>
                {trimmedQuery ? (
                  <span
                    className={`text-[10px] font-mono px-1.5 py-0.5 rounded-full ${
                      matchCount > 0
                        ? 'bg-amber-100 text-amber-800 dark:bg-amber-500/20 dark:text-amber-300'
                        : 'bg-slate-200 text-slate-500 dark:bg-zinc-800 dark:text-zinc-500'
                    }`}
                  >
                    {matchCount}
                  </span>
                ) : (
                  <span
                    className={`text-[10px] font-mono px-1.5 py-0.5 rounded-full ${
                      isActive
                        ? 'bg-white/20 text-white'
                        : 'bg-white border border-slate-200 text-slate-500 dark:bg-[#181b21] dark:border-zinc-700 dark:text-zinc-400'
                    }`}
                  >
                    {bankCount}Q
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {trimmedQuery && (
          <div className="mt-3 text-xs text-slate-500 dark:text-zinc-400 no-print">
            Showing <strong className="text-slate-800 dark:text-zinc-100">{totalMatches}</strong>{' '}
            matching card{totalMatches === 1 ? '' : 's'} across all 7 modules for{' '}
            <span className="font-mono font-semibold text-sky-700 dark:text-sky-300">
              &ldquo;{searchQuery.trim()}&rdquo;
            </span>
            . Click any module tab or <strong>Open</strong> button to focus on that module.
          </div>
        )}
      </div>

      {/* Active Module Banner (hidden while showing cross-module search results) */}
      {!trimmedQuery && (
        <div className="rounded-2xl border p-5 sm:p-6 bg-gradient-to-br from-sky-50/90 via-white to-cyan-50/50 border-sky-200/80 dark:from-sky-950/35 dark:via-[#1b1f26] dark:to-[#181b21] dark:border-sky-500/25">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-wider text-sky-700 dark:text-sky-300">
                <FileText className="w-3.5 h-3.5" />
                <span>{activeModule.partLabel}</span>
                <span className="text-slate-300 dark:text-zinc-600">•</span>
                <span className="font-mono">{MODULE_COUNTS[activeModule.id] || 0} Bank Qs</span>
              </div>
              <h3 className="text-lg sm:text-xl font-extrabold text-slate-900 dark:text-zinc-100">
                {activeModule.title}
              </h3>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-zinc-400">
                {activeModule.subtitle}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 shrink-0 no-print">
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex items-center gap-2 px-3.5 py-2.5 rounded-xl border text-xs font-semibold transition-colors bg-white border-slate-300 text-slate-700 hover:bg-slate-50 dark:bg-[#222730] dark:border-zinc-700 dark:text-zinc-200 dark:hover:bg-zinc-800 cursor-pointer"
              >
                <Printer className="w-3.5 h-3.5" />
                <span>Print / PDF</span>
              </button>

              <button
                type="button"
                onClick={() => onPracticeModule(activeModule.id)}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-sky-600 hover:bg-sky-500 text-white text-xs font-semibold shadow-sm shadow-sky-600/20 transition-all cursor-pointer"
              >
                <span>Practice This Module</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Cards Grid */}
      {displayedEntries.length === 0 ? (
        <div className="rounded-2xl border p-8 text-center bg-white border-slate-200 dark:bg-[#1b1f26] dark:border-zinc-800">
          <p className="text-sm font-semibold text-slate-700 dark:text-zinc-200">
            No brief cards across the 7 MATS modules match &ldquo;{searchQuery.trim()}&rdquo;.
          </p>
          <p className="text-xs mt-1 text-slate-500 dark:text-zinc-400">
            Try a shorter keyword like &ldquo;FL200&rdquo;, &ldquo;MSAW&rdquo;, &ldquo;7600&rdquo;,
            or &ldquo;RRSM&rdquo;.
          </p>
          <button
            type="button"
            onClick={() => setSearchQuery('')}
            className="mt-4 px-4 py-2 rounded-xl border text-xs font-semibold bg-slate-50 border-slate-300 text-slate-700 hover:bg-slate-100 dark:bg-[#222730] dark:border-zinc-700 dark:text-zinc-200 cursor-pointer"
          >
            Clear Search
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4">
          {displayedEntries.map(({ mod, card }) => (
            <article
              key={`${mod.id}-${card.id}`}
              className="print-avoid-break rounded-2xl border p-5 sm:p-6 bg-white border-slate-200/90 shadow-sm dark:bg-[#1b1f26] dark:border-zinc-800/90 space-y-3.5"
            >
              {trimmedQuery && (
                <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-slate-100 dark:border-zinc-800/80 no-print">
                  <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-amber-50 text-amber-800 border border-amber-200 dark:bg-amber-500/15 dark:text-amber-300 dark:border-amber-500/30">
                    {mod.partLabel}
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      onSelectModule(mod.id);
                      setSearchQuery('');
                    }}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-sky-700 hover:text-sky-600 dark:text-sky-300 dark:hover:text-sky-200 cursor-pointer"
                  >
                    <span>Open {mod.id}</span>
                    <ArrowRight className="w-3 h-3" />
                  </button>
                </div>
              )}

              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2">
                <h4 className="text-sm sm:text-base font-bold text-slate-900 dark:text-zinc-100">
                  {card.title}
                </h4>
                <span className="inline-flex items-center self-start shrink-0 text-[11px] font-mono font-semibold px-2.5 py-1 rounded-full bg-sky-50 text-sky-700 border border-sky-200/80 dark:bg-sky-500/12 dark:text-sky-300 dark:border-sky-500/25">
                  {card.reference}
                </span>
              </div>

              {card.summary && (
                <p className="text-xs sm:text-sm leading-relaxed text-slate-600 dark:text-zinc-300">
                  {card.summary}
                </p>
              )}

              {card.table && (
                <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-zinc-800">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="bg-slate-50 border-b border-slate-200 dark:bg-[#222730] dark:border-zinc-800">
                        {card.table.headers.map((header) => (
                          <th
                            key={header}
                            className="px-3.5 py-2.5 font-bold text-slate-700 dark:text-zinc-200 whitespace-nowrap"
                          >
                            {header}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-zinc-800/80">
                      {card.table.rows.map((row, rIdx) => (
                        <tr
                          key={rIdx}
                          className="hover:bg-sky-50/40 dark:hover:bg-zinc-800/40 transition-colors"
                        >
                          {row.map((cell, cIdx) => (
                            <td
                              key={cIdx}
                              className={`px-3.5 py-2.5 align-top leading-snug ${
                                cIdx === 0
                                  ? 'font-semibold text-slate-900 dark:text-zinc-100 whitespace-nowrap'
                                  : 'text-slate-600 dark:text-zinc-300'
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
                <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-zinc-800">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="bg-slate-50 border-b border-slate-200 dark:bg-[#222730] dark:border-zinc-800">
                        <th className="px-3.5 py-2.5 font-bold text-slate-700 dark:text-zinc-200 whitespace-nowrap">
                          Signal
                        </th>
                        <th className="px-3.5 py-2.5 font-bold text-slate-700 dark:text-zinc-200">
                          Aircraft in Flight (Fig. 6-2)
                        </th>
                        <th className="px-3.5 py-2.5 font-bold text-slate-700 dark:text-zinc-200">
                          Aircraft on Ground (Fig. 6-3)
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-zinc-800/80">
                      {card.lightSignals.map((sig) => (
                        <tr
                          key={sig.label}
                          className="hover:bg-sky-50/40 dark:hover:bg-zinc-800/40 transition-colors"
                        >
                          <td className="px-3.5 py-3 font-semibold text-slate-900 dark:text-zinc-100 whitespace-nowrap">
                            <div className="flex items-center gap-2.5">
                              <LightSignalDot color={sig.color} pattern={sig.pattern} />
                              <span>{sig.label}</span>
                            </div>
                          </td>
                          <td className="px-3.5 py-3 text-slate-700 dark:text-zinc-300 leading-snug">
                            {sig.inFlight}
                          </td>
                          <td className="px-3.5 py-3 text-slate-700 dark:text-zinc-300 leading-snug">
                            {sig.onGround}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              {card.bullets && card.bullets.length > 0 && (
                <ul className="space-y-1.5 pl-4 list-disc text-xs sm:text-sm text-slate-700 dark:text-zinc-300 marker:text-sky-500">
                  {card.bullets.map((item, idx) => (
                    <li key={idx} className="leading-relaxed">
                      {item}
                    </li>
                  ))}
                </ul>
              )}
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
