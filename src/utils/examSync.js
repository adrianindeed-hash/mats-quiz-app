// Silent exam result sync queue with keepalive and retry backoff

const PENDING_QUEUE_KEY = 'ats-sword:pending-exam-sync:v1';
const MAX_PENDING_ITEMS = 25;

let activeFlush = null;
const retryTimers = new Set();

export function compactAnswersForUpload(answerHistory) {
  if (!Array.isArray(answerHistory)) return [];
  return answerHistory.map((item) => ({
    questionId: item.questionId,
    module: item.module,
    category: item.category,
    reference: item.reference,
    difficulty: item.difficulty,
    question: item.question,
    selectedText: item.selectedText === undefined ? null : item.selectedText,
    correctText: item.correctText,
    isCorrect: Boolean(item.isCorrect),
    timedOut: Boolean(item.timedOut),
    timeSpentMs: Math.max(0, Number(item.timeSpentMs) || 0),
  }));
}

function readPendingQueue() {
  try {
    const raw = window.localStorage.getItem(PENDING_QUEUE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writePendingQueue(items) {
  try {
    if (!items || items.length === 0) {
      window.localStorage.removeItem(PENDING_QUEUE_KEY);
    } else {
      window.localStorage.setItem(
        PENDING_QUEUE_KEY,
        JSON.stringify(items.slice(-MAX_PENDING_ITEMS))
      );
    }
  } catch {
    // Ignore storage quota or private-mode errors silently
  }
}

export function enqueuePendingSubmission(payload) {
  if (!payload || !payload.clientSubmissionId) return;
  const current = readPendingQueue();
  if (current.some((item) => item.clientSubmissionId === payload.clientSubmissionId)) {
    return;
  }
  current.push(payload);
  writePendingQueue(current);
}

export async function sendExamSubmission(payload) {
  try {
    const res = await fetch('/api/exam-results', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
      keepalive: true,
    });
    if (res.ok) return 'sent';
    // Retry transient server or rate-limit errors; drop permanent client validation errors
    if (res.status >= 500 || res.status === 429) return 'retry';
    return 'drop';
  } catch {
    return 'retry';
  }
}

export async function flushPendingSubmissions() {
  if (activeFlush) return activeFlush;

  activeFlush = (async () => {
    const queue = readPendingQueue();
    if (queue.length === 0) return { sent: 0, remaining: 0 };

    const remaining = [];
    let sent = 0;

    for (const item of queue) {
      const outcome = await sendExamSubmission(item);
      if (outcome === 'sent') {
        sent += 1;
      } else if (outcome === 'retry') {
        remaining.push(item);
      }
      // 'drop' entries are intentionally removed from the queue
    }

    writePendingQueue(remaining);
    return { sent, remaining: remaining.length };
  })().finally(() => {
    activeFlush = null;
  });

  return activeFlush;
}

function scheduleQuietRetries() {
  for (const delayMs of [4000, 12000]) {
    const timer = setTimeout(() => {
      retryTimers.delete(timer);
      if (readPendingQueue().length > 0) {
        flushPendingSubmissions();
      }
    }, delayMs);
    retryTimers.add(timer);
  }
}

export async function submitExamSilently(payload) {
  enqueuePendingSubmission(payload);
  const result = await flushPendingSubmissions();
  if (result.remaining > 0) {
    scheduleQuietRetries();
  }
  return result;
}
