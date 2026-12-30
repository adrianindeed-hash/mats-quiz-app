import { useState, useEffect, useCallback } from 'react';

const THEME_STORAGE_KEY = 'ats-sword:theme:v1';
const VALID_THEMES = ['light', 'dark', 'radar'];

function readInitialTheme() {
  try {
    const saved = window.localStorage.getItem(THEME_STORAGE_KEY);
    return VALID_THEMES.includes(saved) ? saved : 'light';
  } catch {
    return 'light';
  }
}

export function useTheme() {
  const [theme, setThemeState] = useState(readInitialTheme);

  useEffect(() => {
    const isDark = theme === 'dark' || theme === 'radar';
    const isRadar = theme === 'radar';
    document.documentElement.classList.toggle('dark', isDark);
    document.documentElement.classList.toggle('radar', isRadar);
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) {
      meta.setAttribute('content', isRadar ? '#061019' : isDark ? '#14171c' : '#0284c7');
    }
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch {
      // Ignore storage quota/privacy restrictions
    }
  }, [theme]);

  const setTheme = useCallback((nextTheme) => {
    if (VALID_THEMES.includes(nextTheme)) {
      setThemeState(nextTheme);
    }
  }, []);

  const toggleTheme = useCallback(() => {
    setThemeState((prev) => {
      const idx = VALID_THEMES.indexOf(prev);
      return VALID_THEMES[(idx + 1) % VALID_THEMES.length];
    });
  }, []);

  return {
    theme,
    darkMode: theme !== 'light',
    radarMode: theme === 'radar',
    toggleTheme,
    setTheme,
  };
}
