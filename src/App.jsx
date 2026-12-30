import React, { useState, useEffect, useMemo, useRef, useCallback, lazy, Suspense } from 'react';
import { RefreshCw, X } from 'lucide-react';
import {
  MATS_MODULES,
  DEFAULT_ENABLED_MODULES,
  DEFAULT_MODULE_WEIGHTS,
  EXAM_CONFIG,
  EXAM_STRATIFIED_QUOTAS,
  EXAM_DIFFICULTY_TARGETS,
  ATS_UNITS,
  SPRINT_CONFIG,
} from './data/modules.js';
import { BANK_TOTAL_COUNT, MODULE_POOL_COUNTS } from './data/bankStats.js';
import { loadQuestionBank, preloadQuestionBank } from './data/loadQuestionBank.js';
import {
  buildStratifiedExamQuestions,
  buildSpeedSprintQuestions,
  computeStreakStats,
  shuffleArray,
  distributeEqually,
  filterQuestionPool,
  computeAllocation,
  computeExamAnalytics,
  rebalanceWeightsOnChange,
  rebalanceWeightsOnToggle,
  ensureBalancedWeights,
} from './utils/quiz.js';
import {
  compactAnswersForUpload,
  flushPendingSubmissions,
  submitExamSilently,
} from './utils/examSync.js';
import {
  loadExamCuePreference,
  saveExamCuePreference,
  unlockExamCueAudio,
} from './utils/examCue.js';
import {
  loadPracticeSfxPreference,
  savePracticeSfxPreference,
  playCorrectSfx,
  playWrongSfx,
  playCompleteSfx,
} from './utils/soundFx.js';
import {
  BRIEF_BOOKMARKS_KEY,
  QUESTION_BOOKMARKS_KEY,
  LOCAL_EXAM_HISTORY_LIMIT,
  loadIdList,
  saveIdList,
  toggleIdInList,
  loadLocalExamHistory,
  saveLocalExamHistory,
  clearLocalExamHistory,
  loadSprintBest,
  saveSprintBest,
  updateSprintBest,
} from './utils/localStudy.js';
import { useTheme } from './hooks/useTheme.js';
import { usePwaInstall } from './hooks/usePwaInstall.js';
import Header from './components/Header.jsx';
import ConfigScreen from './components/ConfigScreen.jsx';

const loadInstallModal = () => import('./components/InstallModal.jsx');
const loadQuizScreen = () => import('./components/QuizScreen.jsx');
const loadExamScreen = () => import('./components/ExamScreen.jsx');
const loadExamModeShell = () => import('./components/ExamModeShell.jsx');
const loadExamBriefing = () => import('./components/ExamBriefing.jsx');
const loadResultsScreen = () => import('./components/ResultsScreen.jsx');
const loadLocalProgressModal = () => import('./components/LocalProgressModal.jsx');

const InstallModal = lazy(loadInstallModal);
const QuizScreen = lazy(loadQuizScreen);
const ExamScreen = lazy(loadExamScreen);
const ExamModeShell = lazy(loadExamModeShell);
const ExamBriefing = lazy(loadExamBriefing);
const ResultsScreen = lazy(loadResultsScreen);
const LocalProgressModal = lazy(loadLocalProgressModal);
const AdminDashboard = lazy(() => import('./components/AdminDashboard.jsx'));

const CONFIG_STORAGE_KEY = 'ats-sword:config:v1';
const PARTICIPANT_STORAGE_KEY = 'ats-sword:participant:v1';
const RECENT_EXAM_IDS_KEY = 'ats-sword:exam-recent-ids:v1';
const MISTAKE_BANK_KEY = 'ats-sword:mistake-bank:v1';
const RECENT_EXAM_IDS_CAP = Math.max(0, BANK_TOTAL_COUNT - EXAM_CONFIG.totalQuestions);
const MODULE_IDS = MATS_MODULES.map((m) => m.id);
const VALID_UNIT_IDS = new Set(ATS_UNITS.map((u) => u.id));
const QUESTION_ID_RE = /^MATS-[A-Z0-9-]+$/;
const BRIEF_ID_RE = /^[a-z0-9-]+$/;

function exitBrowserFullscreen() {
  try {
    if (document.fullscreenElement && typeof document.exitFullscreen === 'function') {
      document.exitFullscreen().catch(() => {});
    } else if (
      document.webkitFullscreenElement &&
      typeof document.webkitExitFullscreen === 'function'
    ) {
      document.webkitExitFullscreen();
    }
  } catch {
    // Ignore fullscreen exit errors
  }
}

function isRekapHash() {
  return window.location.hash.toLowerCase() === '#rekap';
}

function generateClientUuid() {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = Math.floor(Math.random() * 16);
    return (c === 'x' ? r : (r & 0x3) | 0x8).toString(16);
  });
}

function loadSavedConfig() {
  const defaults = {
    enabledModules: DEFAULT_ENABLED_MODULES,
    moduleWeights: ensureBalancedWeights(
      MODULE_IDS,
      DEFAULT_ENABLED_MODULES,
      DEFAULT_MODULE_WEIGHTS
    ),
    selectedDifficulty: 'ALL',
    onlyAmendment2026: false,
    sessionSize: 20,
    autoAdvance: false,
  };
  try {
    const raw = window.localStorage.getItem(CONFIG_STORAGE_KEY);
    if (!raw) return defaults;
    const parsed = JSON.parse(raw);
    const enabled = { ...DEFAULT_ENABLED_MODULES, ...(parsed.enabledModules || {}) };
    const weights = ensureBalancedWeights(MODULE_IDS, enabled, {
      ...DEFAULT_MODULE_WEIGHTS,
      ...(parsed.moduleWeights || {}),
    });
    return {
      enabledModules: enabled,
      moduleWeights: weights,
      selectedDifficulty: parsed.selectedDifficulty || 'ALL',
      onlyAmendment2026: Boolean(parsed.onlyAmendment2026),
      sessionSize: Number(parsed.sessionSize) || 20,
      autoAdvance: Boolean(parsed.autoAdvance),
    };
  } catch {
    return defaults;
  }
}

function loadSavedParticipant() {
  const defaults = { name: '', branch: '', unit: '' };
  try {
    const raw = window.localStorage.getItem(PARTICIPANT_STORAGE_KEY);
    if (!raw) return defaults;
    const parsed = JSON.parse(raw);
    return {
      name: typeof parsed.name === 'string' ? parsed.name.slice(0, 80) : '',
      branch: typeof parsed.branch === 'string' ? parsed.branch.slice(0, 60) : '',
      unit: VALID_UNIT_IDS.has(parsed.unit) ? parsed.unit : '',
    };
  } catch {
    return defaults;
  }
}

function loadRecentExamIds() {
  try {
    const raw = window.localStorage.getItem(RECENT_EXAM_IDS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((id) => typeof id === 'string').slice(-RECENT_EXAM_IDS_CAP);
  } catch {
    return [];
  }
}

function appendRecentExamIds(newIds) {
  if (!Array.isArray(newIds) || newIds.length === 0 || RECENT_EXAM_IDS_CAP <= 0) return;
  try {
    const existing = loadRecentExamIds();
    const incomingSet = new Set(newIds.filter((id) => typeof id === 'string'));
    const kept = existing.filter((id) => !incomingSet.has(id));
    const merged = kept.concat([...incomingSet]).slice(-RECENT_EXAM_IDS_CAP);
    window.localStorage.setItem(RECENT_EXAM_IDS_KEY, JSON.stringify(merged));
  } catch {
    // ignore storage quota errors
  }
}

function loadMistakeIds() {
  try {
    const raw = window.localStorage.getItem(MISTAKE_BANK_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    const seen = new Set();
    const valid = [];
    for (const id of parsed) {
      if (typeof id === 'string' && QUESTION_ID_RE.test(id) && !seen.has(id)) {
        seen.add(id);
        valid.push(id);
      }
    }
    return valid;
  } catch {
    return [];
  }
}

function applyMistakeUpdates(prevIds, outcomes) {
  const next = new Set(Array.isArray(prevIds) ? prevIds : []);
  for (const item of outcomes || []) {
    if (!item || typeof item.questionId !== 'string' || !QUESTION_ID_RE.test(item.questionId)) {
      continue;
    }
    if (item.isCorrect) {
      next.delete(item.questionId);
    } else {
      next.add(item.questionId);
    }
  }
  return Array.from(next);
}

export default function App() {
  const { theme, darkMode, toggleTheme } = useTheme();
  const {
    isInstalled,
    isOfflineReady,
    showInstallModal,
    handleInstallClick,
    closeInstallModal,
    updateAvailable,
    applyUpdate,
    dismissUpdate,
  } = usePwaInstall();

  const [homeMode, setHomeMode] = useState('brief'); // 'brief' | 'practice'
  const [briefModuleId, setBriefModuleId] = useState('Part 1');
  const [briefSavedOnly, setBriefSavedOnly] = useState(false);
  const [briefBookmarks, setBriefBookmarks] = useState(() =>
    loadIdList(BRIEF_BOOKMARKS_KEY, BRIEF_ID_RE)
  );
  const [questionBookmarks, setQuestionBookmarks] = useState(() =>
    loadIdList(QUESTION_BOOKMARKS_KEY, QUESTION_ID_RE)
  );
  const [localExamHistory, setLocalExamHistory] = useState(loadLocalExamHistory);
  const [sprintBest, setSprintBest] = useState(loadSprintBest);
  const [sprintRecordInfo, setSprintRecordInfo] = useState(null);
  const [practiceSfxEnabled, setPracticeSfxEnabled] = useState(loadPracticeSfxPreference);
  const [showLocalProgress, setShowLocalProgress] = useState(false);
  const [participant, setParticipant] = useState(loadSavedParticipant);
  const [mistakeIds, setMistakeIds] = useState(loadMistakeIds);
  const [examCueEnabled, setExamCueEnabled] = useState(loadExamCuePreference);
  const [examError, setExamError] = useState('');

  const [config, setConfig] = useState(loadSavedConfig);
  const [configError, setConfigError] = useState('');
  const [startingSession, setStartingSession] = useState(false);
  const [screen, setScreen] = useState(() => (isRekapHash() ? 'admin' : 'welcome')); // 'welcome' | 'exam-briefing' | 'quiz' | 'exam' | 'results' | 'admin'
  const [quizMode, setQuizMode] = useState('practice'); // 'exam' | 'practice' | 'sprint'
  const [showExitConfirm, setShowExitConfirm] = useState(false);

  // Active session state
  const [sessionKey, setSessionKey] = useState(0);
  const [activeQuestions, setActiveQuestions] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState(null);
  const [isAnswered, setIsAnswered] = useState(false);
  const [score, setScore] = useState(0);
  const [answerHistory, setAnswerHistory] = useState([]);
  const [finalElapsedSeconds, setFinalElapsedSeconds] = useState(0);

  const elapsedRef = useRef(0);
  const examStartedAtRef = useRef(0);
  const tabSwitchCountRef = useRef(0);
  const screenRef = useRef(screen);

  useEffect(() => {
    screenRef.current = screen;
  }, [screen]);

  useEffect(() => {
    if (screen === 'exam' || screen === 'quiz') {
      loadResultsScreen().catch(() => {});
    }
  }, [screen]);

  useEffect(() => {
    try {
      window.localStorage.setItem(CONFIG_STORAGE_KEY, JSON.stringify(config));
    } catch {
      // Ignore storage errors
    }
  }, [config]);

  useEffect(() => {
    try {
      window.localStorage.setItem(PARTICIPANT_STORAGE_KEY, JSON.stringify(participant));
    } catch {
      // Ignore storage errors
    }
  }, [participant]);

  useEffect(() => {
    try {
      window.localStorage.setItem(MISTAKE_BANK_KEY, JSON.stringify(mistakeIds));
    } catch {
      // Ignore storage errors
    }
  }, [mistakeIds]);

  useEffect(() => {
    saveIdList(BRIEF_BOOKMARKS_KEY, briefBookmarks);
  }, [briefBookmarks]);

  useEffect(() => {
    saveIdList(QUESTION_BOOKMARKS_KEY, questionBookmarks);
  }, [questionBookmarks]);

  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
  }, [screen, currentIndex, sessionKey]);

  // Flush any queued offline exam submissions quietly on load and reconnect
  useEffect(() => {
    flushPendingSubmissions();
    const handleOnline = () => {
      flushPendingSubmissions();
    };
    window.addEventListener('online', handleOnline);
    return () => window.removeEventListener('online', handleOnline);
  }, []);

  // Hidden #rekap hash listener
  useEffect(() => {
    const handleHashChange = () => {
      if (isRekapHash() && screenRef.current !== 'quiz' && screenRef.current !== 'exam') {
        setScreen('admin');
      }
    };
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  const allocationPreview = useMemo(
    () =>
      computeAllocation({
        moduleIds: MODULE_IDS,
        enabledModules: config.enabledModules,
        moduleWeights: config.moduleWeights,
        selectedDifficulty: config.selectedDifficulty,
        onlyAmendment2026: config.onlyAmendment2026,
        sessionSize: config.sessionSize,
        poolCounts: MODULE_POOL_COUNTS,
      }),
    [
      config.enabledModules,
      config.moduleWeights,
      config.selectedDifficulty,
      config.onlyAmendment2026,
      config.sessionSize,
    ]
  );

  const preloadExamAssets = useCallback(() => {
    preloadQuestionBank();
    loadExamModeShell().catch(() => {});
    loadExamBriefing().catch(() => {});
    loadExamScreen().catch(() => {});
  }, []);

  const preloadPracticeAssets = useCallback(() => {
    preloadQuestionBank();
    loadQuizScreen().catch(() => {});
  }, []);

  const handleEnterExamMode = useCallback(() => {
    setExamError('');
    setConfigError('');
    preloadExamAssets();
    setScreen('exam-briefing');
    window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
  }, [preloadExamAssets]);

  const handleExitExamShell = useCallback(() => {
    if (screen === 'exam') {
      setShowExitConfirm(true);
    } else {
      exitBrowserFullscreen();
      setExamError('');
      setScreen('welcome');
    }
  }, [screen]);

  const launchPreparedSession = useCallback((items, mode) => {
    const prepared = shuffleArray(items).map((q) => ({
      ...q,
      shuffledOptions: shuffleArray(q.options),
    }));
    elapsedRef.current = 0;
    examStartedAtRef.current = performance.now();
    tabSwitchCountRef.current = 0;
    setFinalElapsedSeconds(0);
    setSessionKey((k) => k + 1);
    setActiveQuestions(prepared);
    setCurrentIndex(0);
    setSelectedOption(null);
    setIsAnswered(false);
    setScore(0);
    setAnswerHistory([]);
    setShowExitConfirm(false);
    setSprintRecordInfo(null);
    setQuizMode(mode);
    setScreen(mode === 'exam' ? 'exam' : 'quiz');
  }, []);

  const handleStartExam = useCallback(async () => {
    if (startingSession) return;
    const trimmedName = participant.name.trim();
    if (trimmedName.length < 2) {
      setExamError('Masukkan nama lengkap minimal 2 karakter sebelum memulai ujian.');
      return;
    }
    if (!VALID_UNIT_IDS.has(participant.unit)) {
      setExamError('Pilih unit dinas terlebih dahulu (TWR, APP, atau ACC).');
      return;
    }

    setExamError('');
    // Unlock Web Audio synchronously inside the user gesture before awaiting dynamic chunks
    if (examCueEnabled) {
      unlockExamCueAudio();
    }

    setStartingSession(true);
    try {
      const [questionBank] = await Promise.all([loadQuestionBank(), loadExamScreen()]);
      const selected = buildStratifiedExamQuestions(
        questionBank,
        EXAM_STRATIFIED_QUOTAS,
        EXAM_CONFIG.totalQuestions,
        {
          difficultyTargets: EXAM_DIFFICULTY_TARGETS,
          recentQuestionIds: loadRecentExamIds(),
        }
      );
      launchPreparedSession(selected, 'exam');
    } catch {
      setExamError('Gagal memuat bank soal. Periksa koneksi internet lalu coba lagi.');
    } finally {
      setStartingSession(false);
    }
  }, [startingSession, participant.name, participant.unit, examCueEnabled, launchPreparedSession]);

  const handleToggleExamCue = useCallback(() => {
    setExamCueEnabled((prev) => {
      const next = !prev;
      saveExamCuePreference(next);
      if (next) unlockExamCueAudio();
      return next;
    });
  }, []);

  const handleStartQuiz = useCallback(async () => {
    if (startingSession) return;
    if (allocationPreview.activeModules.length === 0) {
      setConfigError('Select at least one MATS module to start the assessment.');
      return;
    }
    if (allocationPreview.rawTotalWeight <= 0 || allocationPreview.totalPlanned === 0) {
      setConfigError(
        'Ensure total weight percentage is greater than 0% and matching questions are available.'
      );
      return;
    }

    setConfigError('');
    setStartingSession(true);
    try {
      const [questionBank] = await Promise.all([loadQuestionBank(), loadQuizScreen()]);
      let compiled = [];
      for (const id of allocationPreview.activeModules) {
        const target = allocationPreview.breakdown[id]?.plannedCount || 0;
        if (target > 0) {
          const pool = filterQuestionPool(
            questionBank,
            id,
            config.selectedDifficulty,
            config.onlyAmendment2026
          );
          compiled = compiled.concat(shuffleArray(pool).slice(0, target));
        }
      }
      launchPreparedSession(compiled, 'practice');
    } catch {
      setConfigError('Failed to load question bank. Check your connection and try again.');
    } finally {
      setStartingSession(false);
    }
  }, [
    startingSession,
    allocationPreview,
    config.selectedDifficulty,
    config.onlyAmendment2026,
    launchPreparedSession,
  ]);

  const handleRetakeMissed = useCallback(async () => {
    if (startingSession) return;
    const missedIds = new Set(answerHistory.filter((r) => !r.isCorrect).map((r) => r.questionId));
    if (missedIds.size === 0) return;

    setStartingSession(true);
    try {
      const [questionBank] = await Promise.all([loadQuestionBank(), loadQuizScreen()]);
      const missedQuestions = questionBank.filter((q) => missedIds.has(q.id));
      if (missedQuestions.length > 0) {
        launchPreparedSession(missedQuestions, 'practice');
      }
    } catch {
      setConfigError('Failed to load question bank. Check your connection and try again.');
    } finally {
      setStartingSession(false);
    }
  }, [startingSession, answerHistory, launchPreparedSession]);

  const handleStartMistakeDrill = useCallback(async () => {
    if (startingSession || mistakeIds.length === 0) return;
    setStartingSession(true);
    try {
      const [questionBank] = await Promise.all([loadQuestionBank(), loadQuizScreen()]);
      const validIds = new Set(questionBank.map((q) => q.id));
      const prunedIds = mistakeIds.filter((id) => validIds.has(id));
      if (prunedIds.length !== mistakeIds.length) {
        setMistakeIds(prunedIds);
      }
      const idSet = new Set(prunedIds);
      const drillQuestions = questionBank.filter((q) => idSet.has(q.id));
      if (drillQuestions.length > 0) {
        launchPreparedSession(drillQuestions, 'practice');
      }
    } catch {
      setConfigError('Failed to load question bank. Check your connection and try again.');
    } finally {
      setStartingSession(false);
    }
  }, [startingSession, mistakeIds, launchPreparedSession]);

  const handleClearMistakeBank = useCallback(() => {
    setMistakeIds([]);
  }, []);

  const handleToggleBriefBookmark = useCallback((cardId) => {
    setBriefBookmarks((prev) => toggleIdInList(prev, cardId));
  }, []);

  const handleToggleQuestionBookmark = useCallback((questionId) => {
    setQuestionBookmarks((prev) => toggleIdInList(prev, questionId));
  }, []);

  const handleStartBookmarkedDrill = useCallback(async () => {
    if (startingSession || questionBookmarks.length === 0) return;
    setStartingSession(true);
    try {
      const [questionBank] = await Promise.all([loadQuestionBank(), loadQuizScreen()]);
      const validIds = new Set(questionBank.map((q) => q.id));
      const prunedIds = questionBookmarks.filter((id) => validIds.has(id));
      if (prunedIds.length !== questionBookmarks.length) {
        setQuestionBookmarks(prunedIds);
      }
      const idSet = new Set(prunedIds);
      const drillQuestions = questionBank.filter((q) => idSet.has(q.id));
      if (drillQuestions.length > 0) {
        launchPreparedSession(drillQuestions, 'practice');
      }
    } catch {
      setConfigError('Failed to load question bank. Check your connection and try again.');
    } finally {
      setStartingSession(false);
    }
  }, [startingSession, questionBookmarks, launchPreparedSession]);

  const handleClearLocalExamHistory = useCallback(() => {
    clearLocalExamHistory();
    setLocalExamHistory([]);
  }, []);

  const handleTogglePracticeSfx = useCallback(() => {
    setPracticeSfxEnabled((prev) => {
      const next = !prev;
      savePracticeSfxPreference(next);
      return next;
    });
  }, []);

  const handleStartSpeedSprint = useCallback(async () => {
    if (startingSession) return;
    setConfigError('');
    setExamError('');
    setStartingSession(true);
    try {
      const [questionBank] = await Promise.all([loadQuestionBank(), loadQuizScreen()]);
      const selected = buildSpeedSprintQuestions(questionBank, SPRINT_CONFIG.totalQuestions);
      if (selected.length > 0) {
        launchPreparedSession(selected, 'sprint');
      }
    } catch {
      setConfigError('Failed to load question bank. Check your connection and try again.');
    } finally {
      setStartingSession(false);
    }
  }, [startingSession, launchPreparedSession]);

  const handleSelectPracticeAnswer = useCallback(
    (optIdx, timeSpentMs = 0, timedOut = false) => {
      if (isAnswered) return;
      const currentQ = activeQuestions[currentIndex];
      if (!currentQ) return;
      const isTimedOut = Boolean(timedOut) || optIdx === null;
      const chosen = isTimedOut ? null : currentQ.shuffledOptions[optIdx];
      const correctOpt = currentQ.shuffledOptions.find((o) => o.isCorrect);
      const isCorrect = Boolean(chosen?.isCorrect);

      setSelectedOption(isTimedOut ? null : optIdx);
      setIsAnswered(true);
      if (isCorrect) {
        setScore((prev) => prev + 1);
      }

      setMistakeIds((prev) =>
        applyMistakeUpdates(prev, [{ questionId: currentQ.id, isCorrect }])
      );

      const newEntry = {
        questionId: currentQ.id,
        module: currentQ.module,
        volume: currentQ.volume,
        category: currentQ.category,
        reference: currentQ.reference,
        difficulty: currentQ.difficulty,
        question: currentQ.question,
        selectedText: chosen ? chosen.text : null,
        correctText: correctOpt.text,
        isCorrect,
        timedOut: isTimedOut,
        timeSpentMs: Math.max(0, Number(timeSpentMs) || 0),
        explanation: currentQ.explanation,
      };

      const nextHistory = [...answerHistory, newEntry];
      setAnswerHistory(nextHistory);

      if (practiceSfxEnabled) {
        if (isCorrect) {
          const { currentStreak } = computeStreakStats(nextHistory);
          playCorrectSfx(currentStreak);
        } else {
          playWrongSfx();
        }
      }
    },
    [isAnswered, activeQuestions, currentIndex, answerHistory, practiceSfxEnabled]
  );

  const handleNextPracticeQuestion = useCallback(() => {
    if (currentIndex + 1 < activeQuestions.length) {
      setCurrentIndex((prev) => prev + 1);
      setSelectedOption(null);
      setIsAnswered(false);
    } else {
      const total = activeQuestions.length;
      const scorePct = total > 0 ? Math.round((score / total) * 100) : 0;
      if (quizMode === 'sprint') {
        const { bestStreak } = computeStreakStats(answerHistory);
        const result = updateSprintBest(sprintBest, { scorePct, bestStreak });
        setSprintBest(result.next);
        saveSprintBest(result.next);
        setSprintRecordInfo({
          isNewBestScore: result.isNewBestScore,
          isNewBestStreak: result.isNewBestStreak,
        });
      }
      if (practiceSfxEnabled) {
        playCompleteSfx(scorePct >= EXAM_CONFIG.passingScorePct);
      }
      setFinalElapsedSeconds(elapsedRef.current);
      setScreen('results');
    }
  }, [
    currentIndex,
    activeQuestions.length,
    score,
    quizMode,
    answerHistory,
    sprintBest,
    practiceSfxEnabled,
  ]);

  const handleExamReady = useCallback(() => {
    examStartedAtRef.current = performance.now();
    tabSwitchCountRef.current = 0;
  }, []);

  const handleTabSwitch = useCallback(() => {
    tabSwitchCountRef.current += 1;
  }, []);

  const handleRecordExamAnswer = useCallback(
    (entry) => {
      const nextHistory = [...answerHistory, entry];
      const nextScore = entry.isCorrect ? score + 1 : score;

      setAnswerHistory(nextHistory);
      setScore(nextScore);

      if (currentIndex + 1 < activeQuestions.length) {
        setCurrentIndex((prev) => prev + 1);
      } else {
        const elapsedSecs = Number(
          ((performance.now() - examStartedAtRef.current) / 1000).toFixed(1)
        );
        const analytics = computeExamAnalytics(
          nextHistory,
          MATS_MODULES,
          EXAM_CONFIG.passingScorePct
        );
        const payload = {
          clientSubmissionId: generateClientUuid(),
          clientCompletedAt: new Date().toISOString(),
          name: participant.name.trim(),
          branch: participant.branch.trim(),
          unit: participant.unit,
          totalQuestions: analytics.totalQuestions,
          score: analytics.correctCount,
          timedOutCount: analytics.timedOutCount,
          tabSwitchCount: tabSwitchCountRef.current,
          elapsedSeconds: elapsedSecs,
          avgTimeMs: analytics.avgTimeMs,
          avgAnsweredTimeMs: analytics.avgAnsweredTimeMs,
          moduleBreakdown: analytics.moduleBreakdown,
          weakestModules: analytics.weakestModules,
          answers: compactAnswersForUpload(nextHistory),
        };

        // Update Personal Mistake Bank & local history only after Q50 completion (never mid-exam)
        setMistakeIds((prev) => applyMistakeUpdates(prev, nextHistory));
        appendRecentExamIds(nextHistory.map((item) => item.questionId));
        const localRecord = { ...payload, savedLocallyAt: new Date().toISOString() };
        setLocalExamHistory((prev) => {
          const next = [localRecord, ...prev].slice(0, LOCAL_EXAM_HISTORY_LIMIT);
          saveLocalExamHistory(next);
          return next;
        });
        exitBrowserFullscreen();
        setFinalElapsedSeconds(elapsedSecs);
        setScreen('results');
        submitExamSilently(payload);
      }
    },
    [answerHistory, score, currentIndex, activeQuestions.length, participant]
  );

  const handleOpenModuleBrief = useCallback((id) => {
    setExamError('');
    setConfigError('');
    setBriefSavedOnly(false);
    setBriefModuleId(id);
    setHomeMode('brief');
    setScreen('welcome');
    window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
  }, []);

  const handleLogoClick = useCallback(() => {
    if (screen === 'quiz' || screen === 'exam') {
      setShowExitConfirm(true);
    } else {
      if (isRekapHash()) {
        window.history.replaceState(null, '', window.location.pathname + window.location.search);
      }
      setScreen('welcome');
    }
  }, [screen]);

  const handleBackFromAdmin = useCallback(() => {
    if (isRekapHash()) {
      window.history.replaceState(null, '', window.location.pathname + window.location.search);
    }
    setScreen('welcome');
  }, []);

  const isExamActive = screen === 'exam';
  const isExamShellOpen = screen === 'exam-briefing' || screen === 'exam';
  const allowSecretTap = screen === 'welcome' || screen === 'results';

  return (
    <div className="min-h-screen app-atmosphere transition-colors duration-300 font-sans selection:bg-sky-500 selection:text-white text-slate-800 dark:text-zinc-200 radar:text-cyan-50">
      {!isExamShellOpen && (
        <Header
          questionCount={BANK_TOTAL_COUNT}
          theme={theme}
          darkMode={darkMode}
          onToggleTheme={toggleTheme}
          isInstalled={isInstalled}
          isOfflineReady={isOfflineReady}
          onInstallClick={handleInstallClick}
          onLogoClick={handleLogoClick}
          allowSecretTap={allowSecretTap}
          onSecretAdminOpen={() => setScreen('admin')}
        />
      )}

      {showInstallModal && (
        <Suspense fallback={null}>
          <InstallModal
            open={showInstallModal}
            isOfflineReady={isOfflineReady}
            onClose={closeInstallModal}
          />
        </Suspense>
      )}

      {showExitConfirm && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/55 backdrop-blur-xs"
          onClick={() => setShowExitConfirm(false)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="exit-dialog-title"
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-sm rounded-2xl border p-6 shadow-2xl bg-white border-slate-200 dark:bg-[#1b1f26] dark:border-zinc-800"
          >
            <h2
              id="exit-dialog-title"
              className="text-base font-bold text-slate-900 dark:text-zinc-100"
            >
              {isExamActive ? 'Exit active MATS exam?' : 'Exit active assessment?'}
            </h2>
            <p className="mt-2 text-sm text-slate-600 dark:text-zinc-400">
              {isExamActive
                ? `Unfinished exam progress on question ${currentIndex + 1} of ${activeQuestions.length} will be discarded and not saved.`
                : `Your progress on question ${currentIndex + 1} of ${activeQuestions.length} will be discarded.`}
            </p>
            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowExitConfirm(false)}
                className="px-4 py-2 rounded-xl border text-xs font-semibold bg-white border-slate-300 text-slate-700 hover:bg-slate-50 dark:bg-[#21262f] dark:border-zinc-700 dark:text-zinc-200 cursor-pointer"
              >
                {isExamActive ? 'Continue Exam' : 'Continue Quiz'}
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowExitConfirm(false);
                  exitBrowserFullscreen();
                  setScreen('welcome');
                }}
                className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-semibold cursor-pointer"
              >
                {isExamActive ? 'Exit Exam' : 'Exit Session'}
              </button>
            </div>
          </div>
        </div>
      )}

      {isExamShellOpen ? (
        <Suspense
          fallback={
            <div className="min-h-screen flex items-center justify-center p-8 text-sm text-slate-500 dark:text-zinc-400">
              Entering Exam Mode...
            </div>
          }
        >
          <ExamModeShell
            isActiveExam={isExamActive}
            theme={theme}
            darkMode={darkMode}
            onToggleTheme={toggleTheme}
            onExitRequest={handleExitExamShell}
          >
            {screen === 'exam-briefing' && (
              <Suspense
                fallback={
                  <div className="rounded-2xl border p-8 text-center text-sm text-slate-500 dark:text-zinc-400 bg-white border-slate-200 dark:bg-[#1b1f26] dark:border-zinc-800">
                    Loading exam briefing...
                  </div>
                }
              >
                <ExamBriefing
                  participant={participant}
                  onUpdateParticipant={(patch) => {
                    setExamError('');
                    setParticipant((prev) => ({ ...prev, ...patch }));
                  }}
                  examError={examError}
                  onStartExam={handleStartExam}
                  examCueEnabled={examCueEnabled}
                  onToggleExamCue={handleToggleExamCue}
                  startingSession={startingSession}
                />
              </Suspense>
            )}

            {screen === 'exam' && (
              <Suspense
                fallback={
                  <div className="rounded-2xl border p-8 text-center text-sm text-slate-500 dark:text-zinc-400 bg-white border-slate-200 dark:bg-[#1b1f26] dark:border-zinc-800">
                    Loading exam simulator...
                  </div>
                }
              >
                <ExamScreen
                  sessionKey={sessionKey}
                  activeQuestions={activeQuestions}
                  currentIndex={currentIndex}
                  secondsPerQuestion={EXAM_CONFIG.secondsPerQuestion}
                  participant={participant}
                  onRecordAnswer={handleRecordExamAnswer}
                  onTabSwitch={handleTabSwitch}
                  onExamReady={handleExamReady}
                  examCueEnabled={examCueEnabled}
                  onToggleExamCue={handleToggleExamCue}
                />
              </Suspense>
            )}
          </ExamModeShell>
        </Suspense>
      ) : (
        <main className="max-w-5xl mx-auto px-4 sm:px-6 py-8 sm:py-10">
          {screen === 'welcome' && (
            <ConfigScreen
              totalBankCount={BANK_TOTAL_COUNT}
              homeMode={homeMode}
              onSelectHomeMode={(nextMode) => {
                setExamError('');
                setConfigError('');
                setHomeMode(nextMode);
              }}
              onEnterExamMode={handleEnterExamMode}
              briefModuleId={briefModuleId}
              onSelectBriefModule={(id) => setBriefModuleId(id)}
              onOpenModuleBrief={handleOpenModuleBrief}
              onPracticeSingleModule={(id) => {
                setConfigError('');
                setExamError('');
                setConfig((prev) => {
                  const nextEnabled = Object.fromEntries(
                    MODULE_IDS.map((modId) => [modId, modId === id])
                  );
                  const nextWeights = Object.fromEntries(
                    MODULE_IDS.map((modId) => [modId, modId === id ? 100 : 0])
                  );
                  return {
                    ...prev,
                    enabledModules: nextEnabled,
                    moduleWeights: nextWeights,
                  };
                });
                setHomeMode('practice');
                window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
              }}
              enabledModules={config.enabledModules}
              moduleWeights={config.moduleWeights}
              selectedDifficulty={config.selectedDifficulty}
              onlyAmendment2026={config.onlyAmendment2026}
              sessionSize={config.sessionSize}
              autoAdvance={config.autoAdvance}
              allocationPreview={allocationPreview}
              configError={configError}
              onToggleModule={(id) => {
                setConfigError('');
                setConfig((prev) => {
                  const nextEnabled = { ...prev.enabledModules, [id]: !prev.enabledModules[id] };
                  return {
                    ...prev,
                    enabledModules: nextEnabled,
                    moduleWeights: rebalanceWeightsOnToggle(
                      MODULE_IDS,
                      nextEnabled,
                      prev.moduleWeights,
                      id
                    ),
                  };
                });
              }}
              onWeightChange={(id, rawValue) => {
                setConfigError('');
                setConfig((prev) => ({
                  ...prev,
                  moduleWeights: rebalanceWeightsOnChange(
                    MODULE_IDS,
                    prev.enabledModules,
                    prev.moduleWeights,
                    id,
                    rawValue
                  ),
                }));
              }}
              onDistributeEqually={() => {
                setConfigError('');
                setConfig((prev) => ({
                  ...prev,
                  moduleWeights: distributeEqually(
                    MODULE_IDS,
                    prev.enabledModules,
                    prev.moduleWeights
                  ),
                }));
              }}
              onApplyPreset={(preset) => {
                setConfigError('');
                setConfig((prev) => ({
                  ...prev,
                  enabledModules: { ...preset.enabled },
                  moduleWeights: ensureBalancedWeights(MODULE_IDS, preset.enabled, preset.weights),
                }));
              }}
              onSelectDifficulty={(diff) =>
                setConfig((prev) => ({ ...prev, selectedDifficulty: diff }))
              }
              onToggleAmendmentOnly={() =>
                setConfig((prev) => ({ ...prev, onlyAmendment2026: !prev.onlyAmendment2026 }))
              }
              onSelectSessionSize={(count) => setConfig((prev) => ({ ...prev, sessionSize: count }))}
              onToggleAutoAdvance={() =>
                setConfig((prev) => ({ ...prev, autoAdvance: !prev.autoAdvance }))
              }
              onStartQuiz={handleStartQuiz}
              mistakeCount={mistakeIds.length}
              onStartMistakeDrill={handleStartMistakeDrill}
              onClearMistakeBank={handleClearMistakeBank}
              onPreloadExam={preloadExamAssets}
              onPreloadPractice={preloadPracticeAssets}
              startingSession={startingSession}
              briefBookmarks={briefBookmarks}
              onToggleBriefBookmark={handleToggleBriefBookmark}
              briefSavedOnly={briefSavedOnly}
              onToggleBriefSavedOnly={() => setBriefSavedOnly((prev) => !prev)}
              onOpenSavedBrief={() => {
                setHomeMode('brief');
                setBriefSavedOnly(true);
              }}
              bookmarkedQuestionCount={questionBookmarks.length}
              onStartBookmarkedDrill={handleStartBookmarkedDrill}
              localExamHistory={localExamHistory}
              onOpenLocalProgress={() => setShowLocalProgress(true)}
              sprintBest={sprintBest}
              onStartSpeedSprint={handleStartSpeedSprint}
            />
          )}

          {screen === 'quiz' && (
            <Suspense
              fallback={
                <div className="rounded-2xl border p-8 text-center text-sm text-slate-500 dark:text-zinc-400 bg-white border-slate-200 dark:bg-[#1b1f26] dark:border-zinc-800 radar:bg-[#0b1824] radar:border-cyan-500/25">
                  Loading practice session...
                </div>
              }
            >
              <QuizScreen
                sessionKey={sessionKey}
                activeQuestions={activeQuestions}
                currentIndex={currentIndex}
                selectedOption={selectedOption}
                isAnswered={isAnswered}
                score={score}
                autoAdvance={config.autoAdvance}
                elapsedRef={elapsedRef}
                onSelectAnswer={handleSelectPracticeAnswer}
                onNextQuestion={handleNextPracticeQuestion}
                isBookmarked={questionBookmarks.includes(activeQuestions[currentIndex]?.id)}
                onToggleBookmark={handleToggleQuestionBookmark}
                answerHistory={answerHistory}
                isSpeedSprint={quizMode === 'sprint'}
                secondsPerQuestion={SPRINT_CONFIG.secondsPerQuestion}
                soundEnabled={practiceSfxEnabled}
                onToggleSound={handleTogglePracticeSfx}
              />
            </Suspense>
          )}

          {screen === 'results' && (
            <Suspense
              fallback={
                <div className="rounded-2xl border p-8 text-center text-sm text-slate-500 dark:text-zinc-400 bg-white border-slate-200 dark:bg-[#1b1f26] dark:border-zinc-800 radar:bg-[#0b1824] radar:border-cyan-500/25">
                  Loading results summary...
                </div>
              }
            >
              <ResultsScreen
                mode={quizMode}
                participant={participant}
                totalQuestions={activeQuestions.length}
                score={score}
                elapsedSeconds={finalElapsedSeconds}
                answerHistory={answerHistory}
                sprintRecordInfo={sprintRecordInfo}
                onRetakeSameMix={
                  quizMode === 'exam'
                    ? handleStartExam
                    : quizMode === 'sprint'
                      ? handleStartSpeedSprint
                      : handleStartQuiz
                }
                onRetakeMissed={handleRetakeMissed}
                onChangeConfig={() => setScreen('welcome')}
                onOpenModuleBrief={handleOpenModuleBrief}
              />
            </Suspense>
          )}

          {screen === 'admin' && (
            <Suspense
              fallback={
                <div className="rounded-2xl border p-8 text-center text-sm text-slate-500 dark:text-zinc-400 bg-white border-slate-200 dark:bg-[#1b1f26] dark:border-zinc-800">
                  Loading admin dashboard...
                </div>
              }
            >
              <AdminDashboard onBack={handleBackFromAdmin} />
            </Suspense>
          )}
        </main>
      )}

      {showLocalProgress && (
        <Suspense fallback={null}>
          <LocalProgressModal
            history={localExamHistory}
            onClose={() => setShowLocalProgress(false)}
            onClearHistory={handleClearLocalExamHistory}
            onOpenBriefModule={(modId) => {
              setShowLocalProgress(false);
              handleOpenModuleBrief(modId);
            }}
          />
        </Suspense>
      )}

      {updateAvailable && !isExamShellOpen && screen !== 'quiz' && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-4 right-4 z-40 max-w-sm print:hidden flex items-center gap-3 rounded-2xl border px-4 py-3 shadow-xl bg-white border-sky-200 text-slate-800 dark:bg-[#1b1f26] dark:border-sky-500/40 dark:text-zinc-100"
        >
          <RefreshCw className="w-4 h-4 text-sky-500 shrink-0" />
          <span className="text-xs font-semibold">Versi baru MATS Prep tersedia</span>
          <button
            type="button"
            onClick={applyUpdate}
            className="px-3 py-1.5 rounded-lg bg-sky-600 hover:bg-sky-500 text-white text-xs font-bold shrink-0 cursor-pointer"
          >
            Muat Ulang
          </button>
          <button
            type="button"
            onClick={dismissUpdate}
            aria-label="Tutup notifikasi update"
            className="p-1 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 dark:hover:text-zinc-200 dark:hover:bg-zinc-800 shrink-0 cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}
    </div>
  );
}