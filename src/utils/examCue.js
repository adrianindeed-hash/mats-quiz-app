// Optional subtle audio & haptic cue for final 3 seconds of Exam Mode (default OFF)

export const EXAM_CUE_STORAGE_KEY = 'ats-sword:exam-cue:v1';

let sharedAudioCtx = null;

function getAudioContext() {
  if (typeof window === 'undefined') return null;
  if (sharedAudioCtx && sharedAudioCtx.state !== 'closed') {
    return sharedAudioCtx;
  }
  const Ctx = window.AudioContext || window.webkitAudioContext;
  if (typeof Ctx !== 'function') return null;
  sharedAudioCtx = new Ctx();
  return sharedAudioCtx;
}

export function loadExamCuePreference() {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return false;
    return window.localStorage.getItem(EXAM_CUE_STORAGE_KEY) === 'true';
  } catch {
    return false;
  }
}

export function saveExamCuePreference(enabled) {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return;
    window.localStorage.setItem(EXAM_CUE_STORAGE_KEY, enabled ? 'true' : 'false');
  } catch {
    // ignore storage errors
  }
}

export function unlockExamCueAudio() {
  try {
    const ctx = getAudioContext();
    if (ctx && ctx.state === 'suspended' && typeof ctx.resume === 'function') {
      ctx.resume().catch(() => {});
    }
  } catch {
    // ignore restricted audio environments
  }
}

export function triggerUrgentCue(secondsLeft = 3) {
  try {
    const ctx = getAudioContext();
    if (ctx) {
      if (ctx.state === 'suspended' && typeof ctx.resume === 'function') {
        ctx.resume().catch(() => {});
      }
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(secondsLeft <= 1 ? 1046 : 880, now);

      gain.gain.setValueAtTime(0.001, now);
      gain.gain.exponentialRampToValueAtTime(0.055, now + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.075);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.08);
    }
  } catch {
    // ignore audio errors in unsupported/headless environments
  }

  try {
    if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
      navigator.vibrate(secondsLeft <= 1 ? 65 : 35);
    }
  } catch {
    // ignore vibration errors
  }
}
