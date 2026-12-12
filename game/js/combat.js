// combat.js — turn-based fights: energy, hand, draw/discard/exhaust
// piles, block, statuses (Poison, Weak, Vulnerable, Strength, Thorns)
// and telegraphed enemy intents the player plans around.
'use strict';

function shuffled(list, rng) {
  const a = list.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function startCombat(kind) {
  const run = S.run;
  const types = encounterForFloor(S.rng, run.floor, kind);
  S.combat = {
    kind, turn: 1, energy: 3, maxEnergy: 3, block: 0,
    str: 0, weak: 0, vuln: 0, thorns: 0, regen: 0,
    powers: [], playedThisTurn: 0, firstAttackUsed: false,
    enemies: types.map(t => spawnEnemy(t, S.rng, run.floor)),
    drawPile: shuffled(run.deck, S.rng), hand: [], discard: [], exhaust: [],
    target: 0, over: false, log: [],
  };
  const c = S.combat;
  if (hasRelic(run, 'brassheart')) c.block += 8;
  if (hasRelic(run, 'seedpouch')) c.energy += 1;
  if (hasRelic(run, 'thornring')) c.thorns += 2;
  if (hasRelic(run, 'sporejar')) c.enemies.forEach(e => { e.poison += 3; });
  c.enemies.forEach(rollIntent);
  drawCards(hasRelic(run, 'glassboots') ? 6 : 5);
  combatLog(kind === 'boss' ? 'Mother Gearbloom wakes. Prune her, or be pruned.'
    : kind === 'elite' ? 'An elite blocks the glasshouse path!'
    : 'Pests among the panes! Read their intents, then play.');
  S.screen = 'combat';
}

function combatLog(text) {
  if (S.combat) { S.combat.log.unshift(text); S.combat.log = S.combat.log.slice(0, 3); }
}

function floater(where, text, cls) {
  const id = Math.random().toString(36).slice(2, 7);
  S.floaters.push({ where, text, cls: cls || '', id });
  setTimeout(() => { S.floaters = S.floaters.filter(f => f.id !== id); render(); }, 1100);
}

function drawCards(n) {
  const c = S.combat;
  for (let i = 0; i < n; i++) {
    if (c.hand.length >= 10) return;
    if (!c.drawPile.length) {
      if (!c.discard.length) return;
      c.drawPile = shuffled(c.discard, S.rng);
      c.discard = [];
      combatLog('Discard reshuffled into the draw pile.');
    }
    c.hand.push(c.drawPile.pop());
  }
}

function livingEnemies() {
  return S.combat.enemies.filter(e => e.hp > 0);
}

function selectedEnemy() {
  const c = S.combat;
  if (!c.enemies[c.target] || c.enemies[c.target].hp <= 0) {
    c.target = c.enemies.findIndex(e => e.hp > 0);
  }
  return c.enemies[c.target];
}

function damageEnemy(enemy, raw, ignoreBlock) {
  const c = S.combat;
  let amount = raw;
  if (enemy.vuln > 0) amount = Math.floor(amount * 1.5);
  let dealt = amount;
  if (!ignoreBlock && enemy.block > 0) {
    const absorbed = Math.min(enemy.block, amount);
    enemy.block -= absorbed;
    dealt = amount - absorbed;
  }
  enemy.hp -= dealt;
  enemy.flash = Date.now();
  floater('enemy' + c.enemies.indexOf(enemy), dealt > 0 ? '-' + dealt : 'Blocked', dealt > 0 ? 'dmg' : 'blk');
  if (enemy.boss && enemy.phase === 1 && enemy.hp <= enemy.maxHp / 2 && enemy.hp > 0) {
    enemy.phase = 2;
    enemy.str += 2;
    rollIntent(enemy);
    combatLog('Mother Gearbloom OVERBLOOMS — new intents, +2 Strength!');
    sfx('hurt');
  }
  if (enemy.hp <= 0 && !enemy.counted) {
    enemy.counted = true;
    S.run.kills += 1;
    combatLog(enemy.name + ' is compost now.');
  }
  return dealt;
}

function damagePlayer(raw) {
  const c = S.combat, run = S.run;
  let amount = raw;
  if (c.vuln > 0) amount = Math.floor(amount * 1.5);
  const absorbed = Math.min(c.block, amount);
  c.block -= absorbed;
  const dealt = amount - absorbed;
  run.hp -= dealt;
  floater('player', dealt > 0 ? '-' + dealt : 'Blocked', dealt > 0 ? 'hurt' : 'blk');
  if (dealt > 0) sfx('hurt'); else sfx('block');
  return dealt;
}

function healPlayer(n) {
  S.run.hp = Math.min(S.run.maxHp, S.run.hp + n);
  floater('player', '+' + n + ' HP', 'heal');
}

function playCard(handIndex) {
  const c = S.combat;
  if (!c || c.over) return;
  const entry = c.hand[handIndex];
  if (!entry) return;
  const d = cardDef(entry);
  const freeByClock = hasRelic(S.run, 'clockflower') && (c.playedThisTurn + 1) % 3 === 0;
  const cost = freeByClock ? 0 : d.cost;
  if (cost > c.energy) { combatLog('Not enough Energy for ' + d.name + '.'); render(); return; }
  c.energy -= cost;
  c.playedThisTurn += 1;
  c.hand.splice(handIndex, 1);
  sfx('play');
  const target = selectedEnemy();
  applyCardEffects(d, target);
  if (d.type === 'power') {
    c.powers.push(d);
    if (d.power === 'glasscannon') { S.run.maxHp -= 6; S.run.hp = Math.min(S.run.hp, S.run.maxHp); }
    if (d.power === 'everbloom') c.regen += d.regen || 0;
  } else if (d.exhaust) c.exhaust.push(entry);
  else c.discard.push(entry);
  if (d.type === 'skill' && c.powers.some(p => p.power === 'beehive') && livingEnemies().length) {
    const victim = livingEnemies()[Math.floor(S.rng() * livingEnemies().length)];
    damageEnemy(victim, 3);
    combatLog('Beehive Hat stings ' + victim.name + ' for 3.');
  }
  if (d.type === 'attack') c.firstAttackUsed = true;
  if (!checkCombatEnd()) render();
}

function applyCardEffects(d, target) {
  const c = S.combat;
  const targets = d.aoe ? livingEnemies() : (target ? [target] : []);
  if (d.dmg) {
    let base = d.dmg + c.str;
    if (c.weak > 0) base = Math.floor(base * 0.75);
    if (d.bonusIfFullEnergy && c.energy + d.cost >= 3) base += d.bonusIfFullEnergy;
    if (!c.firstAttackUsed && hasRelic(S.run, 'sunlens')) base += 6;
    const hits = d.hits || 1;
    for (const t of targets) {
      let extra = d.perPoison ? d.perPoison * t.poison : 0;
      for (let h = 0; h < hits; h++) if (t.hp > 0) damageEnemy(t, base + (h === 0 ? extra : 0));
      if (d.drawIfKill && t.hp <= 0) drawCards(d.drawIfKill);
    }
    sfx('hit');
  }
  if (d.exhaustHand) {
    // Compost Heap: the old hand burns first, then the draw lands fresh.
    c.exhaust.push(...c.hand);
    c.hand = [];
    combatLog('The heap smoulders — hand exhausted for energy.');
  }
  if (d.block) { c.block += d.block; floater('player', '+' + d.block + ' Block', 'blk'); }
  if (d.blockPerExhaust) c.block += d.blockPerExhaust * c.exhaust.length;
  if (d.gainEnergy) c.energy += d.gainEnergy;
  if (d.draw) drawCards(d.draw);
  if (d.heal) healPlayer(d.heal);
  if (d.str) c.str += d.str;
  if (d.thorns) c.thorns += d.thorns;
  if (d.selfDmg) damagePlayer(d.selfDmg);
  if (d.poison && target) target.poison += d.poison;
  if (d.poisonAll) livingEnemies().forEach(e => { e.poison += d.poisonAll; });
  if (d.weak && target) target.weak += d.weak;
  if (d.weakAll) livingEnemies().forEach(e => { e.weak += d.weakAll; });
  if (d.vuln && target) target.vuln += d.vuln;
  if (d.vulnAll) livingEnemies().forEach(e => { e.vuln += d.vulnAll; });
  if (d.doublePoison && target) { target.poison *= 2; combatLog('Catalyst! ' + target.name + ' now has ' + target.poison + ' Poison.'); }
  combatLog('Played ' + d.name + (targets.length && d.dmg ? ' → ' + targets.map(t => t.name).join(', ') : '') + '.');
}

function endTurn() {
  const c = S.combat;
  if (!c || c.over) return;
  if (c.powers.some(p => p.power === 'sporeheart')) {
    livingEnemies().forEach(e => { e.poison += 2; });
    combatLog('Spore Heart: all enemies gain 2 Poison.');
  }
  const kept = c.hand.filter(e => cardDef(e).retain);
  c.discard.push(...c.hand.filter(e => !cardDef(e).retain));
  c.hand = kept;
  enemyTurn();
  if (checkCombatEnd()) return;
  c.turn += 1;
  c.playedThisTurn = 0;
  c.energy = c.maxEnergy + (c.powers.some(p => p.power === 'mainspring') ? 1 : 0);
  c.block = hasRelic(S.run, 'ironpot') ? Math.floor(c.block / 2) : 0;
  if (c.regen) healPlayer(c.regen);
  if (c.weak > 0) c.weak -= 1;
  if (c.vuln > 0) c.vuln -= 1;
  drawCards(5 + (c.powers.some(p => p.power === 'mind') ? 1 : 0) - c.hand.length);
  sfx('turn');
  render();
}

function enemyTurn() {
  const c = S.combat;
  for (const enemy of c.enemies) {
    if (enemy.hp <= 0) continue;
    if (enemy.poison > 0) {
      damageEnemy(enemy, enemy.poison, true);
      combatLog(enemy.name + ' takes ' + enemy.poison + ' Poison damage.');
      enemy.poison -= 1;
      if (enemy.hp <= 0) continue;
    }
    enemy.block = 0;
    const m = enemy.intent;
    if (!m) continue;
    if (m.kind === 'attack' || m.kind === 'multi') {
      const hits = m.hits || 1;
      for (let h = 0; h < hits; h++) {
        let amt = m.amt + enemy.str;
        if (enemy.weak > 0) amt = Math.floor(amt * 0.75);
        damagePlayer(amt);
        if (c.thorns > 0) damageEnemy(enemy, c.thorns, true);
        if (S.run.hp <= 0) return;
      }
      combatLog(enemy.name + ' uses ' + m.label + '.');
    } else if (m.kind === 'block') {
      enemy.block += m.amt;
      combatLog(enemy.name + ' gains ' + m.amt + ' Block.');
    } else if (m.kind === 'buff') {
      enemy.str += m.amt;
      combatLog(enemy.name + ' gains ' + m.amt + ' Strength.');
    } else if (m.kind === 'debuff') {
      if (/Vuln/.test(m.label)) c.vuln += m.amt; else c.weak += m.amt;
      combatLog(enemy.name + ' afflicts you: ' + m.label + '.');
    }
    if (enemy.weak > 0) enemy.weak -= 1;
    if (enemy.vuln > 0) enemy.vuln -= 1;
    rollIntent(enemy);
  }
}

function checkCombatEnd() {
  const c = S.combat;
  if (!c || c.over) return false;
  if (S.run.hp <= 0) {
    c.over = true;
    S.screen = 'lose';
    sfx('lose');
    render();
    return true;
  }
  if (!livingEnemies().length) {
    c.over = true;
    if (hasRelic(S.run, 'dewdrop')) healPlayer(4);
    onCombatWon(c.kind);
    return true;
  }
  return false;
}
