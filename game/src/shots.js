// Staged screenshot scenes (?shot=cover|map|heroes|boss). Each one builds a
// real run through the real rules, then arranges a readable mid-game moment:
// chain lit, forecast up, intents showing. Same seed, same frame.
import { startBattle } from './combat.js';
import { gainRelic, startRun } from './state.js';

function richRun(state, heroId) {
  startRun(state, heroId);
  state.deck.push(
    { id: 'volcano-pot', up: false }, { id: 'ghost-pepper', up: true },
    { id: 'citrus-crown', up: false }, { id: 'midnight-ramen', up: false },
    { id: 'spring-rolls', up: false }, { id: 'golden-syrup', up: false },
  );
  ['brass-ladle', 'chili-charm', 'fox-mask', 'lucky-chopsticks'].forEach((r) => gainRelic(state, r));
  state.gold = 187;
  return state;
}

function stageCover(state) {
  richRun(state, 'chili-rogue');
  state.atRow = 6;
  state.atCol = 1;
  state.hp = 47;
  const node = { type: 'elite', row: 6, col: 1 };
  const b = startBattle(state, node, ['crab-cook', 'lantern-imp']);
  b.enemies[0].hp = 41;
  b.enemies[0].simmer = 4;
  b.enemies[0].tender = 2;
  b.enemies[0].moveIndex = 0; // attack 12+1
  b.enemies[1].hp = 19;
  b.enemies[1].moveIndex = 1; // steal ladle
  b.hand = [
    { id: 'chili-kick', up: false }, { id: 'double-fry', up: false },
    { id: 'comet-soup', up: false }, { id: 'miso-shield', up: true },
    { id: 'lime-splash', up: false },
  ];
  b.drawPile = state.deck.slice(0, 9);
  b.discard = state.deck.slice(9, 13);
  b.exhaust = [{ id: 'sugar-rush', up: false }];
  b.energy = 3;
  b.maxEnergy = 4;
  b.block = 9;
  b.chain = 3;
  b.lastFlav = 'spicy';
  b.spice = 1;
  b.hover = 2; // Comet Soup forecast on both enemies
  b.turn = 3;
  state.msg = 'Chain x3 lit! Comet Soup forecast: Tender makes it huge. End turn when ready.';
}

function stageMap(state) {
  richRun(state, 'miso-witch');
  state.hp = 58;
  // walk a believable path up the first two acts
  let col = 0;
  for (let row = 0; row <= 6; row += 1) {
    const node = state.map[row][col];
    node.done = true;
    state.atRow = row;
    state.atCol = col;
    col = node.next[Math.min(1, node.next.length - 1)];
  }
  state.screen = 'map';
  state.msg = 'Act II done. Glowing stalls are open — the Moon waits at the top.';
}

function stageBoss(state) {
  richRun(state, 'miso-witch');
  state.atRow = 12;
  state.atCol = 0;
  state.hp = 39;
  const node = { type: 'boss', row: 12, col: 1.5 };
  const b = startBattle(state, node, ['hungry-moon', 'dumpling-ghost']);
  const moon = b.enemies[0];
  moon.phase2 = true;
  moon.name = 'The FULL Moon';
  moon.hp = 68;
  moon.simmer = 6;
  moon.tender = 1;
  moon.strength = 2;
  moon.moveIndex = 2; // phase-2 attack 22+2
  b.enemies[1].hp = 16;
  b.enemies[1].moveIndex = 0;
  b.hand = [
    { id: 'ghost-pepper', up: true }, { id: 'chain-of-fire', up: false },
    { id: 'golden-syrup', up: false }, { id: 'herb-dart', up: false },
    { id: 'truffle-bomb', up: false },
  ];
  b.drawPile = state.deck.slice(0, 7);
  b.discard = state.deck.slice(7, 12);
  b.exhaust = [{ id: 'mochi-mend', up: false }, { id: 'full-moon-feast', up: false }];
  b.energy = 4;
  b.maxEnergy = 4;
  b.block = 12;
  b.chain = 4;
  b.lastFlav = 'spicy';
  b.spice = 2;
  b.hover = 0;
  b.turn = 6;
  b.phaseBanner = 'PHASE 2 — THE FULL MOON';
  state.msg = 'Phase 2: she hits for 24 next. Ghost Pepper forecast says finish her first.';
}

export function applyShot(state, shot) {
  if (shot === 'cover') stageCover(state);
  else if (shot === 'map') stageMap(state);
  else if (shot === 'boss') stageBoss(state);
  else if (shot === 'heroes') state.screen = 'heroes';
  return state;
}
