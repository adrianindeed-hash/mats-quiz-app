// Lightweight Web Audio API sound effects for Practice Mode & Speed Sprint.
// Safe no-op in Node/headless/restricted contexts.

export const PRACTICE_SFX_STORAGE_KEY = 'ats-sword:practice-sfx:v1';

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

function playTone({ freq, startOffset = 0, duration = 0.09, gainPeak = 0.045, type = 'sine' }) {
  const ctx = getAudioContext();
  if (!ctx) return;
  if (ctx.state === 'suspended' && typeof ctx.resume === 'function') {
    ctx.resume().catch(() => {});
  }
  const startAt = ctx.currentTime + startOffset;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, startAt);

  gain.gain.setValueAtTime(0.0001, startAt);
  gain.gain.exponentialRampToValueAtTime(gainPeak, startAt + 0.012);
  gain.gain.exponentialRampToValueAtTime(0.0001, startAt + duration);

  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(startAt);
  osc.stop(startAt + duration + 0.01);
}

export function loadPracticeSfxPreference() {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return true;
    return window.localStorage.getItem(PRACTICE_SFX_STORAGE_KEY) !== 'false';
  } catch {
    return true;
  }
}

export function savePracticeSfxPreference(enabled) {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return;
    window.localStorage.setItem(PRACTICE_SFX_STORAGE_KEY, enabled ? 'true' : 'false');
  } catch {
    // ignore storage errors
  }
}

export function playCorrectSfx(streak = 1) {
  try {
    const lift = streak >= 5 ? 1.15 : streak >= 3 ? 1.07 : 1;
    playTone({ freq: 523.25 * lift, duration: 0.09, gainPeak: 0.045, type: 'sine' });
    playTone({
      freq: 659.25 * lift,
      startOffset: 0.065,
      duration: 0.11,
      gainPeak: 0.045,
      type: 'triangle',
    });
  } catch {
    // ignore audio errors
  }
}

export function playWrongSfx() {
  try {
    playTone({ freq: 210, duration: 0.12, gainPeak: 0.04, type: 'triangle' });
  } catch {
    // ignore audio errors
  }
}

export function playCompleteSfx(passed = true) {
  try {
    if (passed) {
      playTone({ freq: 523.25, duration: 0.1, gainPeak: 0.045, type: 'sine' });
      playTone({ freq: 659.25, startOffset: 0.08, duration: 0.1, gainPeak: 0.045, type: 'sine' });
      playTone({ freq: 783.99, startOffset: 0.16, duration: 0.16, gainPeak: 0.05, type: 'triangle' });
    } else {
      playTone({ freq: 349.23, duration: 0.14, gainPeak: 0.035, type: 'sine' });
    }
  } catch {
    // ignore audio errors
  }
}
