// rng.js — seeded randomness. The same ?seed= always deals the same map, rooms and draws,
// so a run can be shared, retried, and screenshotted in a known state.

export function makeRng(seed) {
  let state = (seed >>> 0) || 1;
  const next = () => {
    state |= 0; state = (state + 0x6D2B79F5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  return {
    next,
    range: (lo, hi) => lo + next() * (hi - lo),
    int: (n) => Math.floor(next() * n),
    chance: (p) => next() < p,
    pick: (arr) => arr[Math.floor(next() * arr.length)],
    shuffle(arr) {
      for (let i = arr.length - 1; i > 0; i--) {
        const j = Math.floor(next() * (i + 1));
        [arr[i], arr[j]] = [arr[j], arr[i]];
      }
      return arr;
    },
  };
}

export function seedFromUrl() {
  const params = new URLSearchParams(location.search);
  const raw = params.get('seed');
  if (raw !== null && raw !== '') {
    let hash = 0;
    for (const ch of raw) hash = (Math.imul(hash, 31) + ch.charCodeAt(0)) | 0;
    return { seed: hash >>> 0, label: raw };
  }
  const seed = Math.floor(Math.random() * 900000) + 100000;
  return { seed, label: String(seed) };
}
