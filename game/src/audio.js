// Tiny WebAudio synth: ladle clinks, sizzles and chimes, no audio files.
// Browsers only allow sound after a gesture, so the context is lazy.

let ctx = null;

function ensureContext() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, dur, type = 'sine', gain = 0.08, slideTo = null) {
  const ac = ensureContext();
  if (!ac) return;
  const osc = ac.createOscillator();
  const amp = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, ac.currentTime);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, ac.currentTime + dur);
  amp.gain.setValueAtTime(gain, ac.currentTime);
  amp.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + dur);
  osc.connect(amp).connect(ac.destination);
  osc.start();
  osc.stop(ac.currentTime + dur);
}

export const sfx = {
  play: () => tone(660, 0.12, 'triangle', 0.07, 990),
  hit: () => tone(180, 0.16, 'sawtooth', 0.06, 70),
  block: () => tone(320, 0.1, 'square', 0.04, 240),
  chain: (n) => tone(520 + n * 90, 0.18, 'triangle', 0.09, 780 + n * 120),
  coin: () => { tone(1180, 0.09, 'square', 0.045); setTimeout(() => tone(1560, 0.14, 'square', 0.045), 70); },
  hurt: () => tone(140, 0.22, 'sawtooth', 0.08, 60),
  win: () => [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => tone(f, 0.24, 'triangle', 0.09), i * 130)),
  lose: () => [392, 330, 262, 196].forEach((f, i) => setTimeout(() => tone(f, 0.3, 'triangle', 0.08), i * 170)),
};
