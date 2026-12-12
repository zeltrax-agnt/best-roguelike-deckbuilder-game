// audio.js — tiny WebAudio sound effects, synthesised live. No audio files, no network.
// Every sound is a short oscillator sweep; M toggles mute and the choice is remembered.

let ctx = null;
let muted = false;
try { muted = localStorage.getItem('emberwick-muted') === '1'; } catch { /* private mode */ }

export function isMuted() { return muted; }
export function toggleMute() {
  muted = !muted;
  try { localStorage.setItem('emberwick-muted', muted ? '1' : '0'); } catch { /* ignore */ }
  return muted;
}

function tone(freqFrom, freqTo, seconds, type = 'sine', gain = 0.12, delay = 0) {
  if (muted) return;
  try {
    ctx = ctx || new (window.AudioContext || window.webkitAudioContext)();
    if (ctx.state === 'suspended') ctx.resume();
    const t = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const amp = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freqFrom, t);
    osc.frequency.exponentialRampToValueAtTime(Math.max(30, freqTo), t + seconds);
    amp.gain.setValueAtTime(gain, t);
    amp.gain.exponentialRampToValueAtTime(0.001, t + seconds);
    osc.connect(amp).connect(ctx.destination);
    osc.start(t); osc.stop(t + seconds + 0.02);
  } catch { /* audio is decoration; never break the game for it */ }
}

export const sfx = {
  playCard: () => tone(520, 880, 0.12, 'triangle', 0.10),
  hit:      () => { tone(220, 70, 0.16, 'square', 0.10); tone(900, 300, 0.08, 'sawtooth', 0.05); },
  block:    () => tone(300, 420, 0.14, 'triangle', 0.10),
  hurt:     () => tone(180, 60, 0.25, 'sawtooth', 0.12),
  death:    () => { tone(600, 90, 0.45, 'triangle', 0.12); tone(1200, 200, 0.3, 'sine', 0.06, 0.05); },
  reward:   () => [660, 880, 1320].forEach((f, i) => tone(f, f, 0.16, 'sine', 0.10, i * 0.09)),
  coin:     () => { tone(1560, 1560, 0.07, 'square', 0.05); tone(2090, 2090, 0.12, 'square', 0.05, 0.07); },
  turn:     () => tone(440, 660, 0.10, 'sine', 0.06),
  win:      () => [523, 659, 784, 1046].forEach((f, i) => tone(f, f, 0.28, 'triangle', 0.11, i * 0.14)),
  lose:     () => [392, 330, 262, 196].forEach((f, i) => tone(f, f * 0.94, 0.34, 'triangle', 0.11, i * 0.18)),
};
