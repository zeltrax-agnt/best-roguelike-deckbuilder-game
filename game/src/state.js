// Run state and the branching night-market map: three acts of stalls that
// climb the street to the Moon. Combat rules live in combat.js.
import { CARDS, ENEMIES, HEROES, RELICS } from './cards.js';
import { makeRng, pick, pickDistinct, randInt, shuffle } from './rng.js';

export const MAP_ROWS = 12; // rows 0..11, then the boss row

export function newRun(seed) {
  return {
    screen: 'heroes',
    seed,
    rng: makeRng(seed),
    hero: null,
    hp: 0,
    maxHp: 0,
    gold: 60,
    deck: [],
    relics: [],
    map: null,
    atRow: -1,
    atCol: -1,
    battle: null,
    reward: null,
    shop: null,
    event: null,
    msg: '',
    stats: { fights: 0, kills: 0, cardsPlayed: 0, chainMax: 0, goldEarned: 0 },
  };
}

export function startRun(state, heroId) {
  const hero = HEROES.find((h) => h.id === heroId) || HEROES[0];
  state.hero = hero;
  state.maxHp = hero.hp;
  state.hp = hero.hp;
  state.deck = hero.deck.map((id) => ({ id, up: false }));
  state.map = buildMap(state.rng);
  state.screen = 'map';
  state.msg = 'Pick a glowing stall. The street climbs to the Moon.';
  return state;
}

const ROW_PLANS = [
  ['fight', 'fight', 'fight'],
  ['fight', 'event', 'fight', 'shop'],
  ['fight', 'fight', 'rest', 'fight'],
  ['elite', 'fight', 'event'],
  ['fight', 'shop', 'fight', 'fight'],
  ['fight', 'elite', 'treasure'],
  ['event', 'fight', 'rest', 'fight'],
  ['fight', 'fight', 'elite'],
  ['shop', 'fight', 'fight', 'event'],
  ['elite', 'rest', 'fight'],
  ['fight', 'elite', 'fight', 'treasure'],
  ['rest', 'rest', 'shop'],
];

export function buildMap(rng) {
  const rows = ROW_PLANS.map((plan, row) => {
    const types = shuffle(rng, plan);
    return types.map((type, i) => ({
      type,
      row,
      col: types.length === 3 ? [0, 1.5, 3][i] : i,
      x: 0,
      done: false,
      next: [],
    }));
  });
  rows.push([{ type: 'boss', row: MAP_ROWS, col: 1.5, x: 0, done: false, next: [] }]);
  for (let row = 0; row < rows.length - 1; row += 1) {
    for (const node of rows[row]) {
      node.next = rows[row + 1]
        .map((n, i) => ({ i, d: Math.abs(n.col - node.col) }))
        .filter((e) => e.d <= 1.6)
        .map((e) => e.i);
      if (!node.next.length) node.next = [0];
    }
    // every stall on the next row must be reachable from somewhere
    rows[row + 1].forEach((node, i) => {
      if (!rows[row].some((n) => n.next.includes(i))) {
        const nearest = rows[row].reduce((best, n) =>
          Math.abs(n.col - node.col) < Math.abs(best.col - node.col) ? n : best);
        nearest.next.push(i);
      }
    });
  }
  return rows;
}

export function openNodes(state) {
  if (state.atRow < 0) return state.map[0].map((_, i) => i);
  const here = state.map[state.atRow][state.atCol];
  return here ? here.next : [];
}

export function actOf(row) {
  if (row >= MAP_ROWS) return 'THE MOON';
  return `ACT ${['I', 'II', 'III'][Math.min(2, Math.floor(row / 4))]}`;
}

const EASY = ['dumpling-ghost', 'lantern-imp', 'moth-madam'];
const MID = ['noodle-serpent', 'teapot-tanuki', 'moth-madam', 'lantern-imp'];
const HARD = ['crab-cook', 'foxfire-vendor', 'noodle-serpent', 'teapot-tanuki'];
const ELITES = ['crab-cook', 'foxfire-vendor', 'stone-lion'];

export function encounterFor(state, node) {
  const rng = state.rng;
  if (node.type === 'boss') return ['hungry-moon'];
  if (node.type === 'elite') {
    return node.row >= 9 && rng() < 0.6
      ? [pick(rng, ELITES), pick(rng, EASY)]
      : [pick(rng, ELITES)];
  }
  if (node.row <= 1) return [pick(rng, EASY)];
  if (node.row <= 4) return rng() < 0.55 ? pickDistinct(rng, EASY, 2) : [pick(rng, MID)];
  if (node.row <= 8) return pickDistinct(rng, MID, 2);
  return rng() < 0.5 ? pickDistinct(rng, HARD, 2) : [pick(rng, HARD), pick(rng, EASY)];
}

export function makeEnemy(state, id, row) {
  const base = ENEMIES[id];
  const hpMul = base.boss ? 1 : 1 + row * 0.05;
  const hp = Math.round(base.hp * hpMul);
  return {
    id,
    name: base.name,
    kind: base.kind,
    hue: base.hue,
    accent: base.accent,
    boss: Boolean(base.boss),
    phase2: false,
    hp,
    maxHp: hp,
    block: 0,
    simmer: 0,
    tender: state.relics.includes('fox-mask') ? 1 : 0,
    weak: 0,
    strength: 0,
    moveIndex: randInt(state.rng, 0, base.moves.length - 1),
    dmgBonus: base.boss ? 0 : Math.floor(row / 5),
    summons: 0,
    hitFlash: false,
  };
}

export function draftCards(state, count = 3) {
  const roll = () => {
    const r = state.rng();
    const rarity = r < 0.55 ? 'common' : r < 0.87 ? 'uncommon' : 'rare';
    return pick(state.rng, CARDS.filter((c) => c.rarity === rarity));
  };
  const out = [];
  while (out.length < count) {
    const card = roll();
    if (!out.some((c) => c.id === card.id)) out.push(card.id);
  }
  return out;
}

export function unownedRelic(state) {
  const pool = RELICS.filter((r) => !state.relics.includes(r.id));
  return pool.length ? pick(state.rng, pool).id : null;
}

export function gainRelic(state, relicId) {
  if (!relicId || state.relics.includes(relicId)) return;
  state.relics.push(relicId);
  if (relicId === 'bottomless-bowl') {
    state.maxHp += 12;
    state.hp = Math.min(state.maxHp, state.hp + 12);
  }
}

export function heal(state, amount) {
  state.hp = Math.min(state.maxHp, state.hp + amount);
}

export function earnGold(state, amount) {
  const total = state.relics.includes('moon-coin') ? Math.round(amount * 1.4) : amount;
  state.gold += total;
  state.stats.goldEarned += total;
  return total;
}
