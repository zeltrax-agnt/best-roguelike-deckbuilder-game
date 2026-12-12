// battle.js — the turn engine: energy, hands, Block, Burn/Exposed/Dazed, enemy intents.
// It mutates a battle object and returns a list of "events" (damage numbers, shakes, sounds)
// so render.js can animate what happened without knowing the rules.

import { cardDef, upgradedFx } from './cards.js';
import { currentIntent } from './enemies.js';

export function startBattle(run, enemies) {
  const battle = {
    enemies, turn: 0, energy: 3, maxEnergy: 3,
    drawPile: run.rng.shuffle(run.deck.map((c) => ({ ...c }))),
    hand: [], discardPile: [], exhaustPile: [],
    block: run.relics.includes('tidepearl') ? 8 : 0,
    ember: run.relics.includes('embercoil') ? 1 : 0,
    flow: 0, dazed: 0, playedThisTurn: 0, attackedThisTurn: false,
    over: false, won: false, log: [],
  };
  return battle;
}

export function beginPlayerTurn(run, battle) {
  const events = [];
  battle.turn += 1;
  battle.energy = battle.maxEnergy;
  battle.block = battle.turn === 1 ? battle.block : 0; // Block lasts one enemy turn
  battle.playedThisTurn = 0;
  battle.attackedThisTurn = false;
  let draw = 5 + battle.flow;
  if (battle.turn === 1 && run.relics.includes('brasskey')) draw += 2;
  drawCards(run, battle, draw, events);
  events.push({ type: 'turn', text: `Turn ${battle.turn}` });
  return events;
}

export function drawCards(run, battle, n, events) {
  for (let i = 0; i < n; i++) {
    if (battle.drawPile.length === 0) {
      if (battle.discardPile.length === 0) break;
      battle.drawPile = run.rng.shuffle(battle.discardPile);
      battle.discardPile = [];
      events.push({ type: 'shuffle' });
    }
    if (battle.hand.length < 10) battle.hand.push(battle.drawPile.pop());
  }
}

export function needsTarget(entry) {
  return upgradedFx(entry).some(([kind]) =>
    ['dmg', 'hits', 'burn', 'exposed', 'dazed', 'comboDmg', 'blockDmg'].includes(kind));
}
export function canPlay(battle, entry) {
  return !battle.over && cardDef(entry).cost <= battle.energy;
}

function damageEnemy(run, battle, enemy, raw, events, isAttack) {
  if (enemy.dead) return;
  let amount = raw + (isAttack ? battle.ember : 0);
  if (isAttack && !battle.attackedThisTurn && run.relics.includes('gullfeather')) amount += 4;
  if (enemy.exposed > 0) amount = Math.floor(amount * 1.5);
  const blocked = Math.min(enemy.block, amount);
  enemy.block -= blocked;
  const dealt = amount - blocked;
  enemy.hp -= dealt;
  events.push({ type: 'damage', target: enemy, amount: dealt, blocked });
  if (enemy.hp <= 0) {
    enemy.hp = 0; enemy.dead = true;
    events.push({ type: 'death', target: enemy });
  }
}

export function playCard(run, battle, handIndex, target) {
  const entry = battle.hand[handIndex];
  const def = cardDef(entry);
  const events = [];
  if (!entry || !canPlay(battle, entry)) return events;
  battle.energy -= def.cost;
  battle.hand.splice(handIndex, 1);
  const combo = battle.playedThisTurn > 0;
  let exhausted = false, retained = false;

  for (const [kind, n] of upgradedFx(entry)) {
    const living = battle.enemies.filter((e) => !e.dead);
    switch (kind) {
      case 'dmg': damageEnemy(run, battle, target, n, events, true); break;
      case 'hits': for (let i = 0; i < n[1]; i++) damageEnemy(run, battle, target, n[0], events, true); break;
      case 'blockDmg': damageEnemy(run, battle, target, Math.max(n, battle.block), events, true); break;
      case 'comboDmg': if (combo) damageEnemy(run, battle, target, n, events, true); break;
      case 'dmgAll': for (const e of living) damageEnemy(run, battle, e, n, events, true); break;
      case 'comboAll': if (combo) for (const e of living) damageEnemy(run, battle, e, n, events, true); break;
      case 'block': battle.block += n; events.push({ type: 'block', amount: n }); break;
      case 'draw': drawCards(run, battle, n, events); break;
      case 'energy': battle.energy += n; events.push({ type: 'energy', amount: n }); break;
      case 'heal': run.hp = Math.min(run.maxHp, run.hp + n); events.push({ type: 'heal', amount: n }); break;
      case 'burn': if (target && !target.dead) { target.burn += n; events.push({ type: 'status', target, text: `🔥 Burn ${target.burn}` }); } break;
      case 'exposed': if (target && !target.dead) { target.exposed += n; events.push({ type: 'status', target, text: `👁️ Exposed ${target.exposed}` }); } break;
      case 'dazed': if (target && !target.dead) { target.dazed += n; events.push({ type: 'status', target, text: `🌀 Dazed ${target.dazed}` }); } break;
      case 'exposedAll': for (const e of living) { e.exposed += n; events.push({ type: 'status', target: e, text: `👁️ Exposed ${e.exposed}` }); } break;
      case 'ember': battle.ember += n; events.push({ type: 'status', text: `🔥 Ember ${battle.ember}` }); break;
      case 'flow': battle.flow += n; events.push({ type: 'status', text: `🌙 Flow ${battle.flow}` }); break;
      case 'exhaustCard': exhausted = true; break;
      case 'retain': retained = true; break;
    }
  }
  if (def.type === 'attack') battle.attackedThisTurn = true;
  battle.playedThisTurn += 1;
  if (exhausted) {
    battle.exhaustPile.push(entry);
    if (run.relics.includes('stormglass')) drawCards(run, battle, 1, events);
  } else if (def.type === 'power') {
    battle.exhaustPile.push(entry); // powers stay in effect, card leaves the battle
  } else {
    entry._retain = retained;
    battle.discardPile.push(entry);
  }
  events.push({ type: 'played', name: def.name });
  checkBattleEnd(battle);
  return events;
}

// End of the player's turn: discard (except Retain cards), Burn ticks, then each living
// enemy performs the intent it was showing. Returns events in the order they should animate.
export function endPlayerTurn(run, battle) {
  const events = [];
  const kept = [];
  for (const entry of battle.hand) {
    if (entry._retain || upgradedFx(entry).some(([k]) => k === 'retain')) kept.push(entry);
    else battle.discardPile.push(entry);
  }
  battle.hand = kept;
  if (battle.dazed > 0) battle.dazed -= 1;

  for (const enemy of battle.enemies) {
    if (enemy.dead) continue;
    if (enemy.burn > 0) {
      enemy.hp -= enemy.burn;
      events.push({ type: 'damage', target: enemy, amount: enemy.burn, blocked: 0, burn: true });
      enemy.burn -= 1;
      if (enemy.hp <= 0) { enemy.hp = 0; enemy.dead = true; events.push({ type: 'death', target: enemy }); continue; }
    }
    const intent = currentIntent(enemy);
    enemy.moveIndex += 1;
    if (intent.kind === 'attack') {
      const blocked = Math.min(battle.block, intent.shown);
      battle.block -= blocked;
      const dealt = intent.shown - blocked;
      run.hp -= dealt;
      events.push({ type: 'playerDamage', from: enemy, amount: dealt, blocked });
    } else if (intent.kind === 'guard') {
      enemy.block += intent.n;
      events.push({ type: 'enemyBlock', target: enemy, amount: intent.n });
    } else if (intent.kind === 'buff') {
      enemy.ember += intent.n;
      events.push({ type: 'status', target: enemy, text: `⬆️ Ember ${enemy.ember}` });
    } else if (intent.kind === 'hex') {
      battle.dazed += 1;
      events.push({ type: 'status', text: '🌀 You are Dazed: draw 1 less next turn' });
    }
    if (enemy.exposed > 0) enemy.exposed -= 1;
    if (enemy.dazed > 0) enemy.dazed -= 1;
    if (run.hp <= 0) break;
  }
  checkBattleEnd(battle);
  if (!battle.over) {
    const drawEvents = beginPlayerTurn(run, battle);
    if (battle.dazed > 0 && battle.hand.length > 0) {
      battle.discardPile.push(battle.hand.pop()); // the hex costs a card
    }
    events.push(...drawEvents);
  }
  return events;
}

export function checkBattleEnd(battle) {
  if (battle.enemies.every((e) => e.dead)) { battle.over = true; battle.won = true; }
}
