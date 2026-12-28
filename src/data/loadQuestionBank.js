// Memoized dynamic loader for the verified MATS question bank chunk.
// Clears the cached promise on failure so offline users can retry after reconnecting.

let bankPromise = null;

export function loadQuestionBank() {
  if (!bankPromise) {
    bankPromise = import('./index.js')
      .then((mod) => mod.QUESTION_BANK)
      .catch((err) => {
        bankPromise = null;
        throw err;
      });
  }
  return bankPromise;
}

export function preloadQuestionBank() {
  loadQuestionBank().catch(() => {
    // Ignore background preload failures; foreground start handler will surface retry errors
  });
}
