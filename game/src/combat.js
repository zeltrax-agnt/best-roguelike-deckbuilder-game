// Combat rules: the Flavour Chain, damage forecast, enemy intents and the
// two-phase Moon. Rendering reads this state; it never decides rules.
import { ENEMIES, cardById } from './cards.js';
import { earnGold, heal, makeEnemy, unownedRelic, draftCards } from './state.js';
import { pick, randInt, shuffle } from './rng.js';

export function cardValues(inst) {
  const c = cardById(inst.id);
  const up = inst.up;
  return {
    ...c,
    dmg: c.dmg ? c.dmg + (up ? 3 : 0) : 0,
    block: c.block ? c.block + (up ? 4 : 0) : 0,
    heal: c.heal ? c.heal + (up ? 3 : 0) : 0,
    simmer: c.simmer ? c.simmer + (up ? 1 : 0) : 0,
    tender: c.tender ? c.tender + (up ? 1 : 0) : 0,
    up,
  };
}

export function describeCard(inst) {
  const v = cardValues(inst);
  if (!inst.up) return v.text;
  const parts = [];
  if (v.dmg) parts.push(`Deal <b>${v.dmg}</b>${v.hits > 1 ? ` <b>${v.hits} times</b>` : ''}${v.aoe ? ' to <b>ALL</b>' : ''}.`);
  if (v.block) parts.push(`Gain <b>${v.block} Block</b>.`);
  if (v.simmer) parts.push(`Apply <b>${v.simmer} Simmer</b>.`);
  if (v.tender || v.tenderAll) parts.push(`Apply <b>${v.tender || v.tenderAll} Tender</b>.`);
  if (v.draw) parts.push(`Draw <b>${v.draw}</b>.`);
  if (v.energy) parts.push(`Gain <b>${v.energy} Ladle</b>.`);
  if (v.heal) parts.push(`Heal <b>${v.heal}</b>.`);
  if (v.strength) parts.push(`Gain <b>${v.strength} Spice</b>.`);
  if (v.chainGain) parts.push(`<b>+${v.chainGain} Flavour Chain</b>.`);
  if (v.exhaust) parts.push('Exhaust.');
  return parts.join(' ');
}

export function startBattle(state, node, enemyIds) {
  const b = {
    node,
    enemies: enemyIds.map((id) => makeEnemy(state, id, node.row)),
    hand: [],
    drawPile: shuffle(state.rng, state.deck.map((d) => ({ ...d }))),
    discard: [],
    exhaust: [],
    energy: 0,
    maxEnergy: state.hero.energy + (state.relics.includes('brass-ladle') ? 1 : 0),
    block: (state.hero.id === 'miso-witch' ? 6 : 0) + (state.relics.includes('iron-wok') ? 10 : 0),
    chain: 0,
    lastFlav: null,
    spice: state.relics.includes('star-salt') ? 1 : 0,
    playerTender: 0,
    stealNext: 0,
    umbrellaUp: state.relics.includes('paper-umbrella'),
    turn: 0,
    selected: -1,
    hover: -1,
    floats: [],
    phaseBanner: '',
    over: false,
  };
  state.battle = b;
  state.screen = 'battle';
  state.stats.fights += 1;
  beginPlayerTurn(state, true);
  state.msg = node.type === 'boss'
    ? 'The Hungry Moon leans over your stall. Feed her, or be eaten.'
    : node.type === 'elite'
      ? 'An elite customer! Big appetite, bigger tips.'
      : 'Match flavours to build your Flavour Chain.';
  return b;
}

export function chainIfPlayed(state, card) {
  const b = state.battle;
  if (b.lastFlav === null) return b.chain;
  if (card.flav === b.lastFlav) return Math.min(5, b.chain + 1);
  return 0;
}

export function forecastDamage(state, inst, enemy) {
  const v = cardValues(inst);
  if (!v.dmg) return 0;
  const chain = chainIfPlayed(state, v);
  const perChain = 2 + (state.relics.includes('chili-charm') ? 1 : 0);
  let dmg = v.dmg + state.battle.spice + chain * perChain;
  if (enemy && enemy.tender > 0) dmg = Math.floor(dmg * 1.5);
  return dmg;
}

function drawCards(state, count) {
  const b = state.battle;
  for (let i = 0; i < count; i += 1) {
    if (!b.drawPile.length) {
      if (!b.discard.length) return;
      b.drawPile = shuffle(state.rng, b.discard);
      b.discard = [];
    }
    if (b.hand.length < 10) b.hand.push(b.drawPile.pop());
  }
}

function beginPlayerTurn(state, first = false) {
  const b = state.battle;
  b.turn += 1;
  if (!first) b.block = 0;
  b.energy = Math.max(0, b.maxEnergy - b.stealNext);
  b.stealNext = 0;
  b.chain = state.hero.id === 'chili-rogue' ? 2 : 0;
  b.lastFlav = null;
  b.selected = -1;
  b.hover = -1;
  drawCards(state, 5 + (state.relics.includes('lucky-chopsticks') ? 1 : 0));
}

function float(state, target, text, color) {
  state.battle.floats.push({ target, text, color, id: Math.random().toString(36).slice(2) });
}

function hurtEnemy(state, enemy, raw) {
  let dmg = raw;
  if (enemy.block > 0) {
    const absorbed = Math.min(enemy.block, dmg);
    enemy.block -= absorbed;
    dmg -= absorbed;
  }
  enemy.hp -= dmg;
  enemy.hitFlash = true;
  float(state, enemy, `-${raw}`, dmg > 0 ? '#ffd76a' : '#bdefff');
  if (enemy.boss && !enemy.phase2 && enemy.hp > 0 && enemy.hp <= enemy.maxHp / 2) {
    enemy.phase2 = true;
    enemy.name = 'The FULL Moon';
    enemy.hp = Math.min(enemy.maxHp, enemy.hp + 18);
    enemy.strength += 2;
    enemy.moveIndex = 0;
    state.battle.phaseBanner = 'PHASE 2 — THE FULL MOON';
    state.msg = 'She is FULL now — and furious. Her intents hit much harder.';
    float(state, enemy, 'FULL MOON!', '#ffb3d9');
  }
  if (enemy.hp <= 0) {
    state.stats.kills += 1;
    float(state, enemy, 'SERVED!', '#2fd4a7');
  }
}

function hurtPlayer(state, raw, source) {
  const b = state.battle;
  let dmg = raw;
  if (b.playerTender > 0) dmg = Math.floor(dmg * 1.5);
  if (b.umbrellaUp && dmg > 0) {
    dmg = Math.ceil(dmg / 2);
    b.umbrellaUp = false;
    float(state, 'hero', 'UMBRELLA!', '#bdefff');
  }
  if (b.block > 0) {
    const absorbed = Math.min(b.block, dmg);
    b.block -= absorbed;
    dmg -= absorbed;
  }
  state.hp -= dmg;
  float(state, 'hero', `-${raw}`, '#ff8fa3');
  if (source) state.msg = `${source} hits you for ${raw}.`;
}

export function livingEnemies(state) {
  return state.battle.enemies.filter((e) => e.hp > 0);
}

export function playCard(state, handIndex, targetIndex) {
  const b = state.battle;
  if (!b || b.over) return false;
  const inst = b.hand[handIndex];
  if (!inst) return false;
  const v = cardValues(inst);
  if (v.cost > b.energy) {
    state.msg = 'Not enough Ladles for that dish.';
    return false;
  }
  const needsTarget = (v.dmg || v.simmer || v.tender) && !v.aoe && !v.tenderAll;
  let target = b.enemies[targetIndex];
  if (needsTarget && (!target || target.hp <= 0)) {
    b.selected = handIndex;
    state.msg = `Pick a target for ${v.name} — forecast shows the damage.`;
    return false;
  }
  b.energy -= v.cost;
  b.hand.splice(handIndex, 1);
  b.selected = -1;
  b.hover = -1;
  state.stats.cardsPlayed += 1;

  const chainBefore = b.chain;
  b.chain = chainIfPlayed(state, v);
  if (v.chainGain) b.chain = Math.min(5, b.chain + v.chainGain);
  b.lastFlav = v.flav;
  state.stats.chainMax = Math.max(state.stats.chainMax, b.chain);
  if (b.chain >= 2 && b.chain > chainBefore) float(state, 'hero', `CHAIN x${b.chain}!`, '#ff9ecb');

  const targets = v.aoe || v.tenderAll ? livingEnemies(state) : target ? [target] : [];
  if (v.dmg) {
    // forecast must be read before chain was committed: recompute from v
    const perChain = 2 + (state.relics.includes('chili-charm') ? 1 : 0);
    const chainUsed = v.chainGain ? Math.max(0, b.chain - v.chainGain) : b.chain;
    for (const enemy of targets) {
      for (let hit = 0; hit < (v.hits || 1); hit += 1) {
        if (enemy.hp <= 0) break;
        let dmg = v.dmg + b.spice + chainUsed * perChain;
        if (enemy.tender > 0) dmg = Math.floor(dmg * 1.5);
        hurtEnemy(state, enemy, dmg);
      }
    }
  }
  for (const enemy of targets) {
    if (enemy.hp <= 0) continue;
    if (v.simmer) enemy.simmer += v.simmer;
    if (v.tender || v.tenderAll) enemy.tender += v.tender || v.tenderAll;
    if (v.weak) enemy.weak += v.weak;
  }
  if (v.block) b.block += v.block;
  if (v.heal) { heal(state, v.heal); float(state, 'hero', `+${v.heal} HP`, '#2fd4a7'); }
  if (v.strength) b.spice += v.strength;
  if (v.energy) b.energy += v.energy;
  if (v.draw) drawCards(state, v.draw);

  if (v.exhaust || v.type === 'Power') b.exhaust.push(inst);
  else b.discard.push(inst);

  checkBattleEnd(state);
  return true;
}

export function currentIntent(enemy) {
  const base = ENEMIES[enemy.id];
  const moves = enemy.phase2 && base.phase2Moves ? base.phase2Moves : base.moves;
  const move = moves[enemy.moveIndex % moves.length];
  const value = move.k === 'atk' ? move.v + enemy.dmgBonus + enemy.strength : move.v;
  return { ...move, value };
}

export function intentLabel(intent) {
  switch (intent.k) {
    case 'atk': return { icon: 'sword', cls: 'atk', text: `${intent.value}`, sub: 'ATTACK' };
    case 'def': return { icon: 'shield', cls: 'def', text: `${intent.value}`, sub: 'BLOCK' };
    case 'buf': return { icon: 'up', cls: 'buf', text: `+${intent.value}`, sub: 'SPICE UP' };
    case 'steal': return { icon: 'ladle', cls: 'steal', text: `-${intent.value}`, sub: 'STEAL LADLE' };
    case 'summon': return { icon: 'plus', cls: 'summon', text: '', sub: 'SUMMONS' };
    case 'tender': return { icon: 'drop', cls: 'buf', text: `${intent.value}`, sub: 'TENDERIZES YOU' };
    default: return { icon: 'sword', cls: 'atk', text: '', sub: '' };
  }
}

export function endTurn(state) {
  const b = state.battle;
  if (!b || b.over) return;
  b.discard.push(...b.hand);
  b.hand = [];
  b.selected = -1;
  b.phaseBanner = '';

  // Simmer ticks before the spirits act: the soup keeps cooking.
  for (const enemy of livingEnemies(state)) {
    if (enemy.simmer > 0) {
      const tick = enemy.simmer + (state.relics.includes('steam-spirit') ? 2 : 0);
      enemy.simmer = Math.max(0, enemy.simmer - 1);
      hurtEnemy(state, enemy, tick);
      float(state, enemy, 'SIMMER', '#ff9a5c');
    }
    if (enemy.tender > 0) enemy.tender -= 1;
  }
  if (checkBattleEnd(state)) return;

  for (const enemy of livingEnemies(state)) {
    const intent = currentIntent(enemy);
    enemy.moveIndex += 1;
    enemy.block = 0;
    if (intent.k === 'atk') {
      const raw = enemy.weak > 0 ? Math.floor(intent.value * 0.75) : intent.value;
      hurtPlayer(state, raw, enemy.name);
    } else if (intent.k === 'def') {
      enemy.block += intent.value;
      float(state, enemy, `+${intent.value} BLOCK`, '#bdefff');
    } else if (intent.k === 'buf') {
      enemy.strength += intent.value;
      float(state, enemy, `SPICE +${intent.value}`, '#d8b3ff');
    } else if (intent.k === 'steal') {
      b.stealNext += intent.value;
      state.msg = `${enemy.name} steals a Ladle for next turn!`;
      float(state, enemy, 'LADLE STOLEN', '#ffb03a');
    } else if (intent.k === 'summon') {
      if (livingEnemies(state).length < 3 && enemy.summons < 2) {
        enemy.summons += 1;
        const minion = makeEnemy(state, pick(state.rng, ['dumpling-ghost', 'lantern-imp']), b.node.row);
        b.enemies.push(minion);
        float(state, enemy, 'SUMMON!', '#2fd4a7');
      }
    } else if (intent.k === 'tender') {
      b.playerTender += intent.value;
      float(state, 'hero', 'TENDER!', '#d8b3ff');
    }
    if (enemy.weak > 0) enemy.weak -= 1;
    if (state.hp <= 0) break;
  }
  if (b.playerTender > 0) b.playerTender -= 1;
  if (checkBattleEnd(state)) return;
  beginPlayerTurn(state);
}

export function checkBattleEnd(state) {
  const b = state.battle;
  if (!b || b.over) return true;
  if (state.hp <= 0) {
    b.over = true;
    state.hp = 0;
    state.screen = 'defeat';
    return true;
  }
  if (!livingEnemies(state).length) {
    b.over = true;
    const node = b.node;
    if (state.hero.id === 'grandma-plum') heal(state, 4);
    if (state.relics.includes('ginger-root')) heal(state, 3);
    if (node.type === 'boss') {
      state.screen = 'victory';
      return true;
    }
    const baseGold = node.type === 'elite' ? randInt(state.rng, 42, 58) : randInt(state.rng, 18, 30);
    state.reward = {
      cards: draftCards(state, 3),
      gold: earnGold(state, baseGold),
      relic: node.type === 'elite' ? unownedRelic(state) : null,
      elite: node.type === 'elite',
    };
    state.screen = 'reward';
    return true;
  }
  return false;
}
