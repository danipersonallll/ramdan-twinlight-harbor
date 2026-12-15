// Tiny synthesized sound effects — no audio files, everything is WebAudio.
let ctx = null;
let muted = false;

function ac() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, dur, type = 'sine', gain = 0.12, delay = 0, slideTo = null) {
  if (muted) return;
  const a = ac();
  if (!a) return;
  const t = a.currentTime + delay;
  const osc = a.createOscillator();
  const g = a.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(gain, t + 0.012);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(g).connect(a.destination);
  osc.start(t);
  osc.stop(t + dur + 0.05);
}

export const sfx = {
  found(streak = 0) {
    const base = 660 * Math.pow(1.059, Math.min(streak, 6));
    tone(base, 0.16, 'sine', 0.14);
    tone(base * 1.5, 0.22, 'sine', 0.12, 0.07);
    tone(base * 2, 0.3, 'triangle', 0.08, 0.14);
  },
  miss() { tone(180, 0.2, 'square', 0.05, 0, 120); },
  hint() { tone(880, 0.3, 'sine', 0.09, 0, 1320); },
  click() { tone(520, 0.07, 'triangle', 0.07); },
  clear() {
    [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.34, 'triangle', 0.12, i * 0.11));
  },
  win() {
    [523, 659, 784, 1046, 784, 1046, 1318].forEach((f, i) => tone(f, 0.4, 'triangle', 0.12, i * 0.13));
  },
  toggleMute() { muted = !muted; return muted; },
  get muted() { return muted; },
};
