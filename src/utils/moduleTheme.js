// Centralized static Tailwind v4 color identity for the 7 MATS modules.
// Every class string is a static literal so Tailwind CSS extracts them reliably.

export const MODULE_THEMES = {
  'Part 1': {
    key: 'blue',
    hex: '#2563eb',
    dot: 'bg-blue-500',
    badge:
      'bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-500/15 dark:text-blue-300 dark:border-blue-500/35 radar:bg-blue-500/20 radar:text-blue-200 radar:border-blue-400/40',
    solidTab:
      'bg-blue-600 border-blue-600 text-white shadow-sm shadow-blue-600/25 radar:bg-blue-500 radar:border-blue-400',
    softTabHover:
      'hover:border-blue-300 hover:bg-blue-50/70 dark:hover:border-blue-500/45 dark:hover:bg-blue-500/10',
    cardActive:
      'bg-blue-50/55 border-blue-200/95 dark:bg-blue-950/20 dark:border-blue-500/35 radar:bg-blue-950/25 radar:border-blue-400/40',
    cardLeftBorder: 'border-l-4 border-l-blue-500',
    topStripe: 'from-blue-600 via-blue-500 to-sky-400',
    bannerBg:
      'bg-gradient-to-br from-blue-50/95 via-white to-sky-50/60 border-blue-200/90 dark:from-blue-950/40 dark:via-[#1b1f26] dark:to-[#181b21] dark:border-blue-500/30 radar:from-blue-950/45 radar:via-[#0b1824] radar:to-[#081521] radar:border-blue-400/35',
    accentControl: 'accent-blue-600',
    textAccent: 'text-blue-700 dark:text-blue-300 radar:text-blue-300',
    barFill: 'bg-gradient-to-r from-blue-600 to-sky-400',
    ctaButton: 'bg-blue-600 hover:bg-blue-500 text-white shadow-sm shadow-blue-600/25',
    marker: 'marker:text-blue-500',
  },
  'Part 2': {
    key: 'violet',
    hex: '#7c3aed',
    dot: 'bg-violet-500',
    badge:
      'bg-violet-50 text-violet-700 border-violet-200 dark:bg-violet-500/15 dark:text-violet-300 dark:border-violet-500/35 radar:bg-violet-500/20 radar:text-violet-200 radar:border-violet-400/40',
    solidTab:
      'bg-violet-600 border-violet-600 text-white shadow-sm shadow-violet-600/25 radar:bg-violet-500 radar:border-violet-400',
    softTabHover:
      'hover:border-violet-300 hover:bg-violet-50/70 dark:hover:border-violet-500/45 dark:hover:bg-violet-500/10',
    cardActive:
      'bg-violet-50/55 border-violet-200/95 dark:bg-violet-950/20 dark:border-violet-500/35 radar:bg-violet-950/25 radar:border-violet-400/40',
    cardLeftBorder: 'border-l-4 border-l-violet-500',
    topStripe: 'from-violet-600 via-purple-500 to-fuchsia-400',
    bannerBg:
      'bg-gradient-to-br from-violet-50/95 via-white to-fuchsia-50/55 border-violet-200/90 dark:from-violet-950/40 dark:via-[#1b1f26] dark:to-[#181b21] dark:border-violet-500/30 radar:from-violet-950/45 radar:via-[#0b1824] radar:to-[#081521] radar:border-violet-400/35',
    accentControl: 'accent-violet-600',
    textAccent: 'text-violet-700 dark:text-violet-300 radar:text-violet-300',
    barFill: 'bg-gradient-to-r from-violet-600 to-fuchsia-400',
    ctaButton: 'bg-violet-600 hover:bg-violet-500 text-white shadow-sm shadow-violet-600/25',
    marker: 'marker:text-violet-500',
  },
  'Vol. I': {
    key: 'amber',
    hex: '#d97706',
    dot: 'bg-amber-500',
    badge:
      'bg-amber-50 text-amber-800 border-amber-200 dark:bg-amber-500/15 dark:text-amber-300 dark:border-amber-500/35 radar:bg-amber-500/20 radar:text-amber-200 radar:border-amber-400/40',
    solidTab:
      'bg-amber-500 border-amber-500 text-white shadow-sm shadow-amber-500/25 radar:bg-amber-500 radar:border-amber-400',
    softTabHover:
      'hover:border-amber-300 hover:bg-amber-50/75 dark:hover:border-amber-500/45 dark:hover:bg-amber-500/10',
    cardActive:
      'bg-amber-50/55 border-amber-200/95 dark:bg-amber-950/20 dark:border-amber-500/35 radar:bg-amber-950/25 radar:border-amber-400/40',
    cardLeftBorder: 'border-l-4 border-l-amber-500',
    topStripe: 'from-amber-500 via-orange-500 to-yellow-400',
    bannerBg:
      'bg-gradient-to-br from-amber-50/95 via-white to-orange-50/60 border-amber-200/90 dark:from-amber-950/35 dark:via-[#1b1f26] dark:to-[#181b21] dark:border-amber-500/30 radar:from-amber-950/40 radar:via-[#0b1824] radar:to-[#081521] radar:border-amber-400/35',
    accentControl: 'accent-amber-500',
    textAccent: 'text-amber-700 dark:text-amber-300 radar:text-amber-300',
    barFill: 'bg-gradient-to-r from-amber-500 to-orange-400',
    ctaButton: 'bg-amber-500 hover:bg-amber-400 text-white shadow-sm shadow-amber-500/25',
    marker: 'marker:text-amber-500',
  },
  'Vol. II': {
    key: 'sky',
    hex: '#0284c7',
    dot: 'bg-sky-500',
    badge:
      'bg-sky-50 text-sky-700 border-sky-200 dark:bg-sky-500/15 dark:text-sky-300 dark:border-sky-500/35 radar:bg-cyan-500/20 radar:text-cyan-200 radar:border-cyan-400/40',
    solidTab:
      'bg-sky-600 border-sky-600 text-white shadow-sm shadow-sky-600/25 radar:bg-cyan-500 radar:border-cyan-400 radar:text-slate-950',
    softTabHover:
      'hover:border-sky-300 hover:bg-sky-50/70 dark:hover:border-sky-500/45 dark:hover:bg-sky-500/10',
    cardActive:
      'bg-sky-50/55 border-sky-200/95 dark:bg-sky-950/20 dark:border-sky-500/35 radar:bg-cyan-950/25 radar:border-cyan-400/40',
    cardLeftBorder: 'border-l-4 border-l-sky-500',
    topStripe: 'from-sky-600 via-sky-500 to-cyan-400',
    bannerBg:
      'bg-gradient-to-br from-sky-50/95 via-white to-cyan-50/60 border-sky-200/90 dark:from-sky-950/40 dark:via-[#1b1f26] dark:to-[#181b21] dark:border-sky-500/30 radar:from-cyan-950/45 radar:via-[#0b1824] radar:to-[#081521] radar:border-cyan-400/35',
    accentControl: 'accent-sky-600',
    textAccent: 'text-sky-700 dark:text-sky-300 radar:text-cyan-300',
    barFill: 'bg-gradient-to-r from-sky-500 to-cyan-400',
    ctaButton: 'bg-sky-600 hover:bg-sky-500 text-white shadow-sm shadow-sky-600/25',
    marker: 'marker:text-sky-500',
  },
  'Vol. III': {
    key: 'emerald',
    hex: '#059669',
    dot: 'bg-emerald-500',
    badge:
      'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-500/15 dark:text-emerald-300 dark:border-emerald-500/35 radar:bg-emerald-500/20 radar:text-emerald-200 radar:border-emerald-400/40',
    solidTab:
      'bg-emerald-600 border-emerald-600 text-white shadow-sm shadow-emerald-600/25 radar:bg-emerald-500 radar:border-emerald-400 radar:text-slate-950',
    softTabHover:
      'hover:border-emerald-300 hover:bg-emerald-50/70 dark:hover:border-emerald-500/45 dark:hover:bg-emerald-500/10',
    cardActive:
      'bg-emerald-50/55 border-emerald-200/95 dark:bg-emerald-950/20 dark:border-emerald-500/35 radar:bg-emerald-950/25 radar:border-emerald-400/40',
    cardLeftBorder: 'border-l-4 border-l-emerald-500',
    topStripe: 'from-emerald-600 via-emerald-500 to-teal-400',
    bannerBg:
      'bg-gradient-to-br from-emerald-50/95 via-white to-teal-50/60 border-emerald-200/90 dark:from-emerald-950/40 dark:via-[#1b1f26] dark:to-[#181b21] dark:border-emerald-500/30 radar:from-emerald-950/45 radar:via-[#0b1824] radar:to-[#081521] radar:border-emerald-400/35',
    accentControl: 'accent-emerald-600',
    textAccent: 'text-emerald-700 dark:text-emerald-300 radar:text-emerald-300',
    barFill: 'bg-gradient-to-r from-emerald-500 to-teal-400',
    ctaButton: 'bg-emerald-600 hover:bg-emerald-500 text-white shadow-sm shadow-emerald-600/25',
    marker: 'marker:text-emerald-500',
  },
  'Vol. IV': {
    key: 'indigo',
    hex: '#4f46e5',
    dot: 'bg-indigo-500',
    badge:
      'bg-indigo-50 text-indigo-700 border-indigo-200 dark:bg-indigo-500/15 dark:text-indigo-300 dark:border-indigo-500/35 radar:bg-indigo-500/20 radar:text-indigo-200 radar:border-indigo-400/40',
    solidTab:
      'bg-indigo-600 border-indigo-600 text-white shadow-sm shadow-indigo-600/25 radar:bg-indigo-500 radar:border-indigo-400',
    softTabHover:
      'hover:border-indigo-300 hover:bg-indigo-50/70 dark:hover:border-indigo-500/45 dark:hover:bg-indigo-500/10',
    cardActive:
      'bg-indigo-50/55 border-indigo-200/95 dark:bg-indigo-950/20 dark:border-indigo-500/35 radar:bg-indigo-950/25 radar:border-indigo-400/40',
    cardLeftBorder: 'border-l-4 border-l-indigo-500',
    topStripe: 'from-indigo-600 via-indigo-500 to-sky-400',
    bannerBg:
      'bg-gradient-to-br from-indigo-50/95 via-white to-sky-50/55 border-indigo-200/90 dark:from-indigo-950/40 dark:via-[#1b1f26] dark:to-[#181b21] dark:border-indigo-500/30 radar:from-indigo-950/45 radar:via-[#0b1824] radar:to-[#081521] radar:border-indigo-400/35',
    accentControl: 'accent-indigo-600',
    textAccent: 'text-indigo-700 dark:text-indigo-300 radar:text-indigo-300',
    barFill: 'bg-gradient-to-r from-indigo-600 to-blue-400',
    ctaButton: 'bg-indigo-600 hover:bg-indigo-500 text-white shadow-sm shadow-indigo-600/25',
    marker: 'marker:text-indigo-500',
  },
  'Vol. V': {
    key: 'rose',
    hex: '#e11d48',
    dot: 'bg-rose-500',
    badge:
      'bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-500/15 dark:text-rose-300 dark:border-rose-500/35 radar:bg-rose-500/20 radar:text-rose-200 radar:border-rose-400/40',
    solidTab:
      'bg-rose-600 border-rose-600 text-white shadow-sm shadow-rose-600/25 radar:bg-rose-500 radar:border-rose-400',
    softTabHover:
      'hover:border-rose-300 hover:bg-rose-50/70 dark:hover:border-rose-500/45 dark:hover:bg-rose-500/10',
    cardActive:
      'bg-rose-50/55 border-rose-200/95 dark:bg-rose-950/20 dark:border-rose-500/35 radar:bg-rose-950/25 radar:border-rose-400/40',
    cardLeftBorder: 'border-l-4 border-l-rose-500',
    topStripe: 'from-rose-600 via-rose-500 to-orange-400',
    bannerBg:
      'bg-gradient-to-br from-rose-50/95 via-white to-orange-50/50 border-rose-200/90 dark:from-rose-950/35 dark:via-[#1b1f26] dark:to-[#181b21] dark:border-rose-500/30 radar:from-rose-950/40 radar:via-[#0b1824] radar:to-[#081521] radar:border-rose-400/35',
    accentControl: 'accent-rose-600',
    textAccent: 'text-rose-700 dark:text-rose-300 radar:text-rose-300',
    barFill: 'bg-gradient-to-r from-rose-500 to-orange-400',
    ctaButton: 'bg-rose-600 hover:bg-rose-500 text-white shadow-sm shadow-rose-600/25',
    marker: 'marker:text-rose-500',
  },
};

export function getModuleTheme(moduleId) {
  return MODULE_THEMES[moduleId] || MODULE_THEMES['Vol. II'];
}
