// cards.js — every card the keeper can hold, the starter deck, the reward pool and the relics.
// A card is data: cost, type, and an `fx` list the battle engine reads. Keeping cards as data
// (not code) means the reward screen, the shop and the deck view all describe a card the same way.

export const CARD_TYPES = {
  attack: { label: 'ATTACK', color: '#ff7a59', deep: '#8f2f1d' },
  skill:  { label: 'SKILL',  color: '#39c2a5', deep: '#14665a' },
  power:  { label: 'POWER',  color: '#b78bff', deep: '#5b3a9e' },
};

// fx vocabulary (battle.js applies these in order):
//   dmg n | dmgAll n | hits [n,count] | block n | draw n | energy n | heal n
//   burn n (damage at the start of the enemy turn, then -1) | exposed n (+50% damage taken)
//   dazed n (enemy deals 25% less) | ember n (+n damage on every attack) | flow n (draw n each turn)
//   comboDmg n (extra damage if another card was played first this turn)
//   exhaustCard: this card leaves the battle after use | retain: stays in hand at end of turn
export const CARDS = {
  // ---- starter deck ----
  jab:      { name: 'Lantern Jab',   cost: 1, type: 'attack', icon: '🏮', rarity: 'starter',
              text: 'Deal 6 damage.', fx: [['dmg', 6]] },
  guard:    { name: 'Oilskin Guard', cost: 1, type: 'skill',  icon: '🧥', rarity: 'starter',
              text: 'Gain 5 Block.', fx: [['block', 5]] },
  flare:    { name: 'Flare Toss',    cost: 1, type: 'attack', icon: '✨', rarity: 'starter',
              text: 'Deal 4 damage. Apply 3 Burn.', fx: [['dmg', 4], ['burn', 3]] },
  wick:     { name: 'Steady Wick',   cost: 0, type: 'skill',  icon: '🕯️', rarity: 'starter',
              text: 'Draw 1 card. Gain 1 Energy.', fx: [['draw', 1], ['energy', 1]] },

  // ---- reward pool: attacks ----
  beam:     { name: 'Sweeping Beam', cost: 2, type: 'attack', icon: '🔦', rarity: 'common',
              text: 'Deal 9 damage to ALL enemies.', fx: [['dmgAll', 9]] },
  harpoon:  { name: 'Harpoon Line',  cost: 1, type: 'attack', icon: '⚓', rarity: 'common',
              text: 'Deal 7 damage. Apply 1 Exposed.', fx: [['dmg', 7], ['exposed', 1]] },
  gullstrike:{ name: 'Gull Strike',  cost: 0, type: 'attack', icon: '🪶', rarity: 'common',
              text: 'Deal 4 damage. Combo: +5 more.', fx: [['dmg', 4], ['comboDmg', 5]] },
  oilfire:  { name: 'Oil & Ember',   cost: 1, type: 'attack', icon: '🛢️', rarity: 'common',
              text: 'Apply 5 Burn. Exhaust.', fx: [['burn', 5], ['exhaustCard']] },
  twinlamp: { name: 'Twin Lamps',    cost: 1, type: 'attack', icon: '💡', rarity: 'uncommon',
              text: 'Deal 4 damage twice.', fx: [['hits', [4, 2]]] },
  foghorn:  { name: 'Foghorn Blast', cost: 2, type: 'attack', icon: '📯', rarity: 'uncommon',
              text: 'Deal 12 damage. Apply 2 Dazed.', fx: [['dmg', 12], ['dazed', 2]] },
  riposte:  { name: 'Tide Riposte',  cost: 1, type: 'attack', icon: '🌊', rarity: 'uncommon',
              text: 'Deal damage equal to your Block (min 5).', fx: [['blockDmg', 5]] },
  sunlens:  { name: 'Sun Lens',      cost: 3, type: 'attack', icon: '☀️', rarity: 'rare',
              text: 'Deal 24 damage. Exhaust.', fx: [['dmg', 24], ['exhaustCard']] },
  chainflare:{ name: 'Chain Flare',  cost: 1, type: 'attack', icon: '🎆', rarity: 'rare',
              text: 'Deal 3 damage to ALL. Combo: repeat it.', fx: [['dmgAll', 3], ['comboAll', 3]] },

  // ---- reward pool: skills ----
  bulwark:  { name: 'Harbour Wall',  cost: 2, type: 'skill',  icon: '🧱', rarity: 'common',
              text: 'Gain 12 Block.', fx: [['block', 12]] },
  chart:    { name: 'Read the Chart',cost: 1, type: 'skill',  icon: '🗺️', rarity: 'common',
              text: 'Draw 2 cards.', fx: [['draw', 2]] },
  saltward: { name: 'Salt Ward',     cost: 1, type: 'skill',  icon: '🧂', rarity: 'common',
              text: 'Gain 6 Block. Retain.', fx: [['block', 6], ['retain']] },
  kindle:   { name: 'Kindle',        cost: 0, type: 'skill',  icon: '🔥', rarity: 'uncommon',
              text: 'Gain 2 Energy. Exhaust.', fx: [['energy', 2], ['exhaustCard']] },
  undertow: { name: 'Undertow',      cost: 1, type: 'skill',  icon: '🌀', rarity: 'uncommon',
              text: 'Apply 2 Exposed to ALL enemies.', fx: [['exposedAll', 2]] },
  mend:     { name: 'Mend the Net',  cost: 1, type: 'skill',  icon: '🪢', rarity: 'uncommon',
              text: 'Heal 4 HP. Gain 4 Block.', fx: [['heal', 4], ['block', 4]] },
  secondwind:{ name: 'Second Wind',  cost: 1, type: 'skill',  icon: '💨', rarity: 'rare',
              text: 'Draw 3 cards. Gain 1 Energy.', fx: [['draw', 3], ['energy', 1]] },
  stormdoor:{ name: 'Storm Door',    cost: 2, type: 'skill',  icon: '🚪', rarity: 'rare',
              text: 'Gain 10 Block. Draw 1. Retain.', fx: [['block', 10], ['draw', 1], ['retain']] },

  // ---- reward pool: powers ----
  emberheart:{ name: 'Ember Heart',  cost: 1, type: 'power',  icon: '❤️‍🔥', rarity: 'uncommon',
              text: 'Gain 2 Ember: your attacks deal +2 damage.', fx: [['ember', 2]] },
  tideflow: { name: 'Tide Flow',     cost: 1, type: 'power',  icon: '🌙', rarity: 'uncommon',
              text: 'Gain 1 Flow: draw 1 extra card each turn.', fx: [['flow', 1]] },
  brightwick:{ name: 'Bright Wick',  cost: 2, type: 'power',  icon: '🌟', rarity: 'rare',
              text: 'Gain 1 Ember and 1 Flow.', fx: [['ember', 1], ['flow', 1]] },
};

export const STARTER_DECK = ['jab', 'jab', 'jab', 'jab', 'guard', 'guard', 'guard', 'guard', 'flare', 'wick'];
export const REWARD_POOL = Object.keys(CARDS).filter((id) => CARDS[id].rarity !== 'starter');

// A deck entry is { id, up } — `up` is the upgraded "+" version from a rest site.
export function cardDef(entry) {
  const base = CARDS[entry.id];
  if (!entry.up) return base;
  return { ...base, name: base.name + '+', text: base.text.replace(/\d+/, (n) => String(Number(n) + 3)) };
}
export function upgradedFx(entry) {
  const fx = CARDS[entry.id].fx;
  if (!entry.up) return fx;
  let bumped = false;
  return fx.map(([kind, n]) => {
    if (!bumped && typeof n === 'number' && ['dmg', 'dmgAll', 'block', 'burn', 'heal'].includes(kind)) {
      bumped = true;
      return [kind, n + 3];
    }
    return [kind, n];
  });
}

export const RELICS = {
  brasskey:  { name: 'Brass Key',   icon: '🗝️', text: 'Draw 2 extra cards on turn 1.' },
  saltcharm: { name: 'Salt Charm',  icon: '🐚', text: '+10 Max HP, heal 10 now.' },
  tidepearl: { name: 'Tide Pearl',  icon: '🔮', text: 'Start each battle with 8 Block.' },
  gullfeather:{ name: 'Gull Feather', icon: '🪶', text: 'Your first attack each turn deals +4.' },
  stormglass:{ name: 'Storm Glass', icon: '🌡️', text: 'Draw 1 card whenever a card Exhausts.' },
  embercoil: { name: 'Ember Coil',  icon: '🧲', text: 'Start each battle with 1 Ember.' },
};
export const RELIC_POOL = Object.keys(RELICS);
