// enemies.js — the things that come out of the fog, and what they intend to do next.
// An intent is shown above the enemy BEFORE it acts, so every turn is a planning problem:
// block the big hit, kill the buffer first, or race the one that is about to hex you.

export const ENEMIES = {
  gull:      { name: 'Gloom Gull',      hp: 24, hue: '#cfd8dc', shape: 'gull',
               moves: [['attack', 6], ['attack', 6], ['buff', 2]] },
  crab:      { name: 'Rust Crab',       hp: 34, hue: '#ff8a65', shape: 'crab',
               moves: [['guard', 9], ['attack', 8], ['attack', 8]] },
  eel:       { name: 'Tide Eel',        hp: 28, hue: '#4dd0c4', shape: 'eel',
               moves: [['attack', 5], ['hex', 1], ['attack', 9]] },
  wraith:    { name: 'Fog Wraith',      hp: 30, hue: '#b39ddb', shape: 'wraith',
               moves: [['hex', 1], ['attack', 7], ['attack', 11]] },
  barnacle:  { name: 'Barnacle Brute',  hp: 48, hue: '#a1887f', shape: 'brute',
               moves: [['attack', 10], ['guard', 12], ['attack', 14]] },
  bell:      { name: 'Drowned Bellringer', hp: 40, hue: '#90caf9', shape: 'bell',
               moves: [['buff', 3], ['attack', 8], ['attack', 8]] },
  keeper:    { name: 'The Hollow Keeper', hp: 78, hue: '#ffd54f', shape: 'keeper', elite: true,
               moves: [['attack', 12], ['guard', 14], ['attack', 16], ['hex', 1]] },
  fogmother: { name: 'Vesper, the Fog Mother', hp: 138, hue: '#f48fb1', shape: 'mother', boss: true,
               moves: [['attack', 13], ['hex', 1], ['attack', 17], ['guard', 16], ['attack', 21]] },
};

export const INTENT_LABEL = {
  attack: (n) => `⚔️ Attack ${n}`,
  guard:  (n) => `🛡️ Guard ${n}`,
  buff:   (n) => `⬆️ Ember +${n}`,
  hex:    () => '🌀 Hex: Dazed',
};

// Encounter tables by depth: early rooms are gentle, deep rooms pair threats together.
export function encounterFor(rng, depth, kind) {
  if (kind === 'boss') return ['fogmother'];
  if (kind === 'elite') return [rng.pick(['keeper', 'barnacle']), rng.pick(['gull', 'eel'])];
  const early = [['gull'], ['crab'], ['gull', 'gull'], ['eel']];
  const mid = [['wraith'], ['crab', 'gull'], ['eel', 'eel'], ['bell'], ['barnacle']];
  const deep = [['wraith', 'eel'], ['bell', 'gull'], ['barnacle', 'crab'], ['wraith', 'wraith'], ['bell', 'eel']];
  const table = depth <= 2 ? early : depth <= 5 ? mid : deep;
  return rng.pick(table).slice();
}

export function makeEnemy(rng, id, depth) {
  const def = ENEMIES[id];
  const scale = def.boss ? 1 : 1 + Math.min(depth, 6) * 0.04; // the boss is tuned, not scaled
  const hp = Math.round(def.hp * scale * rng.range(0.94, 1.06));
  return {
    id, name: def.name, hue: def.hue, shape: def.shape,
    hp, maxHp: hp, block: 0, ember: 0,
    burn: 0, exposed: 0, dazed: 0,
    moveIndex: rng.int(def.moves.length),
    moves: def.moves, elite: !!def.elite, boss: !!def.boss, dead: false,
  };
}

// The move the enemy will make at the end of this turn (damage already includes its Ember).
export function currentIntent(enemy) {
  const [kind, n] = enemy.moves[enemy.moveIndex % enemy.moves.length];
  let shown = kind === 'attack' ? n + enemy.ember : n;
  if (kind === 'attack' && enemy.dazed > 0) shown = Math.floor(shown * 0.75);
  return { kind, n, shown, label: INTENT_LABEL[kind](shown) };
}
