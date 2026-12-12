// audio.js — tiny WebAudio chimes, synthesized live: no audio files,
// no network. A soft clockwork tick under card snaps and hits.
'use strict';

let audioCtx = null;

function ensureAudio() {
  if (!audioCtx) {
    try { audioCtx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { audioCtx = null; }
  }
  if (audioCtx && audioCtx.state === 'suspended') audioCtx.resume();
  return audioCtx;
}

function tone(freq, dur, type, gain, slideTo) {
  const ctx = ensureAudio();
  if (!ctx) return;
  const osc = ctx.createOscillator();
  const amp = ctx.createGain();
  osc.type = type || 'sine';
  osc.frequency.setValueAtTime(freq, ctx.currentTime);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, ctx.currentTime + dur);
  amp.gain.setValueAtTime(gain || 0.08, ctx.currentTime);
  amp.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + dur);
  osc.connect(amp).connect(ctx.destination);
  osc.start();
  osc.stop(ctx.currentTime + dur);
}

function sfx(name) {
  if (name === 'play') tone(520, 0.09, 'triangle', 0.07, 780);
  else if (name === 'hit') tone(160, 0.14, 'sawtooth', 0.06, 70);
  else if (name === 'block') tone(300, 0.1, 'square', 0.04, 220);
  else if (name === 'hurt') tone(220, 0.18, 'sawtooth', 0.07, 90);
  else if (name === 'coin') { tone(880, 0.08, 'sine', 0.06); setTimeout(() => tone(1320, 0.12, 'sine', 0.06), 70); }
  else if (name === 'win') [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => tone(f, 0.22, 'triangle', 0.08), i * 120));
  else if (name === 'lose') [392, 330, 262, 196].forEach((f, i) => setTimeout(() => tone(f, 0.26, 'triangle', 0.08), i * 150));
  else if (name === 'turn') tone(660, 0.07, 'triangle', 0.05, 880);
}
