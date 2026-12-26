import React, { useState, useEffect, useMemo, useRef, useCallback } from 'react';
import {
  MATS_METADATA,
  MATS_MODULES,
  DEFAULT_ENABLED_MODULES,
  DEFAULT_MODULE_WEIGHTS,
} from './data/modules.js';
import { QUESTION_BANK } from './data/index.js';
import {
  shuffleArray,
  normalizeWeightsTo100,
  distributeEqually,
  filterQuestionPool,
  computeAllocation,
  exportQuestionBankJson,
} from './utils/quiz.js';
import { useTheme } from './hooks/useTheme.js';
import { usePwaInstall } from './hooks/usePwaInstall.js';
import Header from './components/Header.jsx';
import InstallModal from './components/InstallModal.jsx';
import ConfigScreen from './components/ConfigScreen.jsx';
import QuizScreen from './components/QuizScreen.jsx';
import ResultsScreen from './components/ResultsScreen.jsx';

const CONFIG_STORAGE_KEY = 'ats-sword:config:v1';
const MODULE_IDS = MATS_MODULES.map((m) => m.id);

function loadSavedConfig() {
  const defaults = {
    enabledModules: DEFAULT_ENABLED_MODULES,
    moduleWeights: DEFAULT_MODULE_WEIGHTS,
    selectedDifficulty: 'ALL',
    onlyAmendment2026: false,
    sessionSize: 20,
    autoAdvance: false,
  };
  try {
    const raw = window.localStorage.getItem(CONFIG_STORAGE_KEY);
    if (!raw) return defaults;
    const parsed = JSON.parse(raw);
    return {
      enabledModules: { ...DEFAULT_ENABLED_MODULES, ...(parsed.enabledModules || {}) },
      moduleWeights: { ...DEFAULT_MODULE_WEIGHTS, ...(parsed.moduleWeights || {}) },
      selectedDifficulty: parsed.selectedDifficulty || 'ALL',
      onlyAmendment2026: Boolean(parsed.onlyAmendment2026),
      sessionSize: Number(parsed.sessionSize) || 20,
      autoAdvance: Boolean(parsed.autoAdvance),
    };
  } catch {
    return defaults;
  }
}

export default function App() {
  const { darkMode, toggleTheme } = useTheme();
  const { isInstalled, isOfflineReady, showInstallModal, handleInstallClick, closeInstallModal } =
    usePwaInstall();

  const [config, setConfig] = useState(loadSavedConfig);
  const [configError, setConfigError] = useState('');
  const [screen, setScreen] = useState('welcome'); // 'welcome' | 'quiz' | 'results'
  const [showExitConfirm, setShowExitConfirm] = useState(false);

  // Active quiz session state
  const [sessionKey, setSessionKey] = useState(0);
  const [activeQuestions, setActiveQuestions] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState(null);
  const [isAnswered, setIsAnswered] = useState(false);
  const [score, setScore] = useState(0);
  const [answerHistory, setAnswerHistory] = useState([]);
  const [finalElapsedSeconds, setFinalElapsedSeconds] = useState(0);

  const elapsedRef = useRef(0);

  useEffect(() => {
    try {
      window.localStorage.setItem(CONFIG_STORAGE_KEY, JSON.stringify(config));
    } catch {
      // Ignore storage errors
    }
  }, [config]);

  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
  }, [screen, currentIndex, sessionKey]);

  const allocationPreview = useMemo(
    () =>
      computeAllocation({
        moduleIds: MODULE_IDS,
        enabledModules: config.enabledModules,
        moduleWeights: config.moduleWeights,
        selectedDifficulty: config.selectedDifficulty,
        onlyAmendment2026: config.onlyAmendment2026,
        sessionSize: config.sessionSize,
        questionBank: QUESTION_BANK,
      }),
    [
      config.enabledModules,
      config.moduleWeights,
      config.selectedDifficulty,
      config.onlyAmendment2026,
      config.sessionSize,
    ]
  );

  const launchPreparedQuiz = useCallback((items) => {
    const prepared = shuffleArray(items).map((q) => ({
      ...q,
      shuffledOptions: shuffleArray(q.options),
    }));
    elapsedRef.current = 0;
    setFinalElapsedSeconds(0);
    setSessionKey((k) => k + 1);
    setActiveQuestions(prepared);
    setCurrentIndex(0);
    setSelectedOption(null);
    setIsAnswered(false);
    setScore(0);
    setAnswerHistory([]);
    setShowExitConfirm(false);
    setScreen('quiz');
  }, []);

  const handleStartQuiz = useCallback(() => {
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
    let compiled = [];
    for (const id of allocationPreview.activeModules) {
      const target = allocationPreview.breakdown[id]?.plannedCount || 0;
      if (target > 0) {
        const pool = filterQuestionPool(
          QUESTION_BANK,
          id,
          config.selectedDifficulty,
          config.onlyAmendment2026
        );
        compiled = compiled.concat(shuffleArray(pool).slice(0, target));
      }
    }
    launchPreparedQuiz(compiled);
  }, [allocationPreview, config.selectedDifficulty, config.onlyAmendment2026, launchPreparedQuiz]);

  const handleRetakeMissed = useCallback(() => {
    const missedIds = new Set(answerHistory.filter((r) => !r.isCorrect).map((r) => r.questionId));
    const missedQuestions = QUESTION_BANK.filter((q) => missedIds.has(q.id));
    if (missedQuestions.length > 0) {
      launchPreparedQuiz(missedQuestions);
    }
  }, [answerHistory, launchPreparedQuiz]);

  const handleSelectAnswer = useCallback(
    (optIdx) => {
      if (isAnswered) return;
      const currentQ = activeQuestions[currentIndex];
      if (!currentQ) return;
      const chosen = currentQ.shuffledOptions[optIdx];
      const correctOpt = currentQ.shuffledOptions.find((o) => o.isCorrect);

      setSelectedOption(optIdx);
      setIsAnswered(true);
      if (chosen.isCorrect) {
        setScore((prev) => prev + 1);
      }

      setAnswerHistory((prev) => [
        ...prev,
        {
          questionId: currentQ.id,
          module: currentQ.module,
          volume: currentQ.volume,
          category: currentQ.category,
          reference: currentQ.reference,
          difficulty: currentQ.difficulty,
          question: currentQ.question,
          selectedText: chosen.text,
          correctText: correctOpt.text,
          isCorrect: chosen.isCorrect,
          explanation: currentQ.explanation,
        },
      ]);
    },
    [isAnswered, activeQuestions, currentIndex]
  );

  const handleNextQuestion = useCallback(() => {
    if (currentIndex + 1 < activeQuestions.length) {
      setCurrentIndex((prev) => prev + 1);
      setSelectedOption(null);
      setIsAnswered(false);
    } else {
      setFinalElapsedSeconds(elapsedRef.current);
      setScreen('results');
    }
  }, [currentIndex, activeQuestions.length]);

  const handleLogoClick = useCallback(() => {
    if (screen === 'quiz') {
      setShowExitConfirm(true);
    } else {
      setScreen('welcome');
    }
  }, [screen]);

  const handleExportJson = useCallback(() => {
    exportQuestionBankJson(QUESTION_BANK, MATS_METADATA);
  }, []);

  return (
    <div className="min-h-screen transition-colors duration-300 font-sans selection:bg-sky-500 selection:text-white bg-[#f8fafc] text-slate-800 dark:bg-[#14171c] dark:text-zinc-200">
      <Header
        questionCount={QUESTION_BANK.length}
        darkMode={darkMode}
        onToggleTheme={toggleTheme}
        isInstalled={isInstalled}
        isOfflineReady={isOfflineReady}
        onInstallClick={handleInstallClick}
        onExportJson={handleExportJson}
        onLogoClick={handleLogoClick}
      />

      <InstallModal
        open={showInstallModal}
        isOfflineReady={isOfflineReady}
        onClose={closeInstallModal}
      />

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
              Exit active assessment?
            </h2>
            <p className="mt-2 text-sm text-slate-600 dark:text-zinc-400">
              Your progress on question {currentIndex + 1} of {activeQuestions.length} will be
              discarded.
            </p>
            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowExitConfirm(false)}
                className="px-4 py-2 rounded-xl border text-xs font-semibold bg-white border-slate-300 text-slate-700 hover:bg-slate-50 dark:bg-[#21262f] dark:border-zinc-700 dark:text-zinc-200 cursor-pointer"
              >
                Continue Quiz
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowExitConfirm(false);
                  setScreen('welcome');
                }}
                className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-semibold cursor-pointer"
              >
                Exit Session
              </button>
            </div>
          </div>
        </div>
      )}

      <main className="max-w-5xl mx-auto px-4 sm:px-6 py-8 sm:py-10">
        {screen === 'welcome' && (
          <ConfigScreen
            totalBankCount={QUESTION_BANK.length}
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
              setConfig((prev) => ({
                ...prev,
                enabledModules: { ...prev.enabledModules, [id]: !prev.enabledModules[id] },
              }));
            }}
            onWeightChange={(id, rawValue) => {
              setConfigError('');
              const num = Math.max(0, Math.min(100, Number(rawValue) || 0));
              setConfig((prev) => ({
                ...prev,
                moduleWeights: { ...prev.moduleWeights, [id]: num },
              }));
            }}
            onNormalizeWeights={() =>
              setConfig((prev) => ({
                ...prev,
                moduleWeights: normalizeWeightsTo100(
                  MODULE_IDS,
                  prev.enabledModules,
                  prev.moduleWeights
                ),
              }))
            }
            onDistributeEqually={() =>
              setConfig((prev) => ({
                ...prev,
                moduleWeights: distributeEqually(
                  MODULE_IDS,
                  prev.enabledModules,
                  prev.moduleWeights
                ),
              }))
            }
            onApplyPreset={(preset) => {
              setConfigError('');
              setConfig((prev) => ({
                ...prev,
                enabledModules: { ...preset.enabled },
                moduleWeights: { ...preset.weights },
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
          />
        )}

        {screen === 'quiz' && (
          <QuizScreen
            sessionKey={sessionKey}
            activeQuestions={activeQuestions}
            currentIndex={currentIndex}
            selectedOption={selectedOption}
            isAnswered={isAnswered}
            score={score}
            autoAdvance={config.autoAdvance}
            elapsedRef={elapsedRef}
            onSelectAnswer={handleSelectAnswer}
            onNextQuestion={handleNextQuestion}
          />
        )}

        {screen === 'results' && (
          <ResultsScreen
            totalQuestions={activeQuestions.length}
            score={score}
            elapsedSeconds={finalElapsedSeconds}
            answerHistory={answerHistory}
            onRetakeSameMix={handleStartQuiz}
            onRetakeMissed={handleRetakeMissed}
            onChangeConfig={() => setScreen('welcome')}
          />
        )}
      </main>
    </div>
  );
}