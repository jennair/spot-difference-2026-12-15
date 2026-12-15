// Tiny WebAudio synth: no audio files, no network. A bright two-note
// chime for a found fault, a low buzz for a misclick, a soft tick in
// the last ten seconds so time pressure is heard, not just seen.

let audioContext = null;

function ensureContext() {
  if (!audioContext) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    audioContext = new AC();
  }
  if (audioContext.state === "suspended") audioContext.resume();
  return audioContext;
}

function tone(freq, startIn, duration, type = "sine", gainPeak = 0.12) {
  const ctx = ensureContext();
  if (!ctx) return;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  const t0 = ctx.currentTime + startIn;
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  gain.gain.setValueAtTime(0.0001, t0);
  gain.gain.exponentialRampToValueAtTime(gainPeak, t0 + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + duration);
  osc.connect(gain).connect(ctx.destination);
  osc.start(t0);
  osc.stop(t0 + duration + 0.05);
}

export function playFindChime(streak) {
  const base = 660 + Math.min(streak, 8) * 40;
  tone(base, 0, 0.16, "sine", 0.14);
  tone(base * 1.5, 0.07, 0.22, "sine", 0.12);
}

export function playMissBuzz() {
  tone(140, 0, 0.2, "square", 0.06);
  tone(110, 0.05, 0.22, "square", 0.05);
}

export function playHintPing() {
  tone(1180, 0, 0.3, "triangle", 0.1);
}

export function playTick() {
  tone(980, 0, 0.05, "square", 0.03);
}

export function playSceneClear() {
  [523, 659, 784, 1046].forEach((freq, i) => tone(freq, i * 0.11, 0.28, "triangle", 0.12));
}
