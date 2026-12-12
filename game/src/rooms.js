// rooms.js — the non-battle rooms: rest landings, the gull-merchant's shop, and strange events.
// Each returns plain data for render.js; main.js applies the choice the player clicks.

import { REWARD_POOL, RELIC_POOL } from './cards.js';

export function randomRewardCards(rng, count = 3) {
  const pool = rng.shuffle(REWARD_POOL.slice());
  // Weight rares in sometimes: guarantee at least one uncommon-or-better in every offer.
  return pool.slice(0, count).map((id) => ({ id, up: false }));
}

export function makeShop(rng, run) {
  const cards = randomRewardCards(rng, 3).map((entry) => ({
    entry, price: 42 + rng.int(26), sold: false,
  }));
  const unowned = RELIC_POOL.filter((id) => !run.relics.includes(id));
  return {
    cards,
    relic: unowned.length ? rng.pick(unowned) : 'saltcharm',
    relicPrice: 95, relicSold: false, removed: false,
  };
}

const EVENTS = [
  {
    icon: '🐚', title: 'A Singing Shell',
    text: 'A shell on the landing sings your name in your mother’s voice. It might be a gift. It might be bait.',
    choices: [
      { label: '🎧 Listen closely', hint: 'Gain a relic, lose 8 HP', apply: 'shell' },
      { label: '🚶 Walk past', hint: 'Heal 6 HP instead', apply: 'heal6' },
    ],
  },
  {
    icon: '⛵', title: 'The Wrecked Smuggler',
    text: 'A smuggler’s cache, half-sunk in the stairwell cistern. The lock is rusted; the water is not friendly.',
    choices: [
      { label: '🪙 Pry it open', hint: 'Gain 70 gold, lose 6 HP', apply: 'cache' },
      { label: '🃏 Take the dry charts', hint: 'Add a random card to your deck', apply: 'card' },
    ],
  },
  {
    icon: '🕯️', title: 'A Shrine of Old Keepers',
    text: 'Candles for every keeper the fog has taken. One candle is still unlit — it has your shape.',
    choices: [
      { label: '🔥 Light it', hint: 'Upgrade a random card', apply: 'upgrade' },
      { label: '🙏 Pray quietly', hint: 'Heal 14 HP', apply: 'heal14' },
    ],
  },
  {
    icon: '🎲', title: 'The Gull Gambler',
    text: 'A gull in a tiny waistcoat shuffles three shells. “Double or nothing, keeper. The fog loves a wager.”',
    choices: [
      { label: '🎲 Bet 40 gold', hint: '50%: win 90 gold', apply: 'gamble' },
      { label: '🍞 Feed it bread', hint: 'Heal 8 HP', apply: 'heal8' },
    ],
  },
];

export function makeEvent(rng) {
  return rng.pick(EVENTS);
}

export function applyEventChoice(run, choice, grantRelic) {
  const hurt = (n) => { run.hp = Math.max(1, run.hp - n); };
  const heal = (n) => { run.hp = Math.min(run.maxHp, run.hp + n); };
  switch (choice.apply) {
    case 'shell': hurt(8); grantRelic(); return 'The song teaches you something old. A relic is yours.';
    case 'heal6': heal(6); return 'You hum a work-song instead. +6 HP.';
    case 'cache': hurt(6); run.gold += 70; return 'Wet, bleeding, richer: +70 gold.';
    case 'card': {
      const [card] = randomRewardCards(run.rng, 1);
      run.deck.push(card);
      return 'Dry charts, sharp ideas: a new card joins your deck.';
    }
    case 'upgrade': upgradeRandomCard(run); return 'The candle flares gold. A card is honed (+).';
    case 'heal14': heal(14); return 'The old keepers watch over you. +14 HP.';
    case 'gamble':
      if (run.gold >= 40 && run.rng.chance(0.5)) { run.gold += 50; return 'The pearl was under the middle shell! +50 gold net.'; }
      run.gold = Math.max(0, run.gold - 40);
      return 'The gull cackles and vanishes with your coins.';
    case 'heal8': heal(8); return 'The gull bows like a tiny landlord. +8 HP.';
    default: return '';
  }
}

export function upgradeRandomCard(run) {
  const candidates = run.deck.filter((c) => !c.up);
  if (candidates.length) run.rng.pick(candidates).up = true;
}

export function removeRandomBasic(run) {
  const basics = run.deck.map((c, i) => [c, i]).filter(([c]) => ['jab', 'guard'].includes(c.id));
  if (basics.length) run.deck.splice(run.rng.pick(basics)[1], 1);
}
