// audio.js — every sound is synthesized with WebAudio; no audio files.
//
// A soft two-note chime rewards a find (rising as the hunt goes on), a low
// thud marks a mistake, and a little arpeggio celebrates a finished level.
// The context is created lazily on the first user gesture, as browsers ask.

let context = null;

function ensureContext() {
  if (!context) {
    const AudioCtor = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtor) return null;
    context = new AudioCtor();
  }
  if (context.state === 'suspended') context.resume();
  return context;
}

function tone(freq, startIn, length, type, volume) {
  const ctx = ensureContext();
  if (!ctx) return;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  const start = ctx.currentTime + startIn;
  osc.type = type;
  osc.frequency.setValueAtTime(freq, start);
  gain.gain.setValueAtTime(0, start);
  gain.gain.linearRampToValueAtTime(volume, start + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + length);
  osc.connect(gain).connect(ctx.destination);
  osc.start(start);
  osc.stop(start + length + 0.05);
}

// A find: two bright notes, climbing a scale step with each difference found.
export function playFound(foundSoFar) {
  const scale = [523.25, 587.33, 659.25, 783.99, 880, 1046.5, 1174.66, 1318.51, 1567.98, 1760];
  const base = scale[Math.min(foundSoFar, scale.length - 1)];
  tone(base, 0, 0.35, 'sine', 0.16);
  tone(base * 1.5, 0.07, 0.4, 'sine', 0.12);
}

// A wrong click: one low, soft thud — a nudge, not a punishment.
export function playMistake() {
  tone(164.81, 0, 0.22, 'triangle', 0.14);
  tone(110, 0.02, 0.26, 'triangle', 0.1);
}

// A hint: a gentle shimmer that points without giving the spot away.
export function playHint() {
  tone(1318.51, 0, 0.3, 'sine', 0.07);
  tone(1760, 0.09, 0.35, 'sine', 0.06);
  tone(2093, 0.18, 0.4, 'sine', 0.05);
}

// Level complete: a small rising arpeggio with a warm final chord.
export function playLevelComplete() {
  [523.25, 659.25, 783.99, 1046.5].forEach((freq, i) => {
    tone(freq, i * 0.11, 0.5, 'sine', 0.14);
  });
  tone(1318.51, 0.48, 0.8, 'sine', 0.12);
  tone(783.99, 0.48, 0.8, 'triangle', 0.08);
}

// Whole game won: the arpeggio again, higher and longer.
export function playGameWon() {
  [659.25, 783.99, 987.77, 1318.51, 1567.98].forEach((freq, i) => {
    tone(freq, i * 0.12, 0.6, 'sine', 0.14);
  });
  tone(2093, 0.66, 1.1, 'sine', 0.12);
  tone(1318.51, 0.66, 1.1, 'triangle', 0.08);
}
