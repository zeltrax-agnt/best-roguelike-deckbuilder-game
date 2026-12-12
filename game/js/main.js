// main.js — run flow for Brass & Bloom: seeded runs, room routing,
// rewards, shop, rest, events, keyboard/mouse input, and composed
// demo states (?shot=…) used to photograph the real game.
'use strict';

const S = {
  screen: 'title', run: null, combat: null, reward: null, shop: null,
  event: null, message: '', upgrading: false, showDeck: false,
  floaters: [], rng: Math.random,
};

function hashSeed(text) {
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) { h ^= text.charCodeAt(i); h = Math.imul(h, 16777619); }
  return h >>> 0;
}

function seededRng(seedText) {
  let a = hashSeed(seedText);
  return function () {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function newRun(seedText) {
  const seed = seedText || Math.random().toString(36).slice(2, 8).toUpperCase();
  S.rng = seededRng(seed);
  S.run = {
    seed, hp: 80, maxHp: 80, gold: 60, deck: starterDeck(), relics: [],
    map: generateMap(S.rng), currentNode: null, floor: 0, visitedFloors: [], kills: 0,
  };
  S.combat = null; S.reward = null; S.message = ''; S.upgrading = false;
  S.screen = 'map';
  render();
}

function enterNode(nodeId) {
  const run = S.run;
  const node = findNode(run.map, nodeId);
  if (!node) return;
  run.currentNode = nodeId;
  run.floor = node.floor;
  if (!run.visitedFloors.includes(node.floor)) run.visitedFloors.push(node.floor);
  node.done = true;
  S.message = '';
  if (node.type === 'battle' || node.type === 'elite' || node.type === 'boss') startCombat(node.type);
  else if (node.type === 'shop') openShop();
  else if (node.type === 'rest') { S.screen = 'rest'; S.upgrading = false; }
  else if (node.type === 'event') openEvent();
  render();
}

function onCombatWon(kind) {
  const run = S.run;
  sfx('win');
  if (kind === 'boss') { S.screen = 'win'; render(); return; }
  const baseGold = kind === 'elite' ? 65 + Math.floor(S.rng() * 30) : 24 + Math.floor(S.rng() * 22);
  const gold = goldReward(run, baseGold);
  run.gold += gold;
  S.reward = {
    kind, gold, cards: rollCardReward(S.rng, kind === 'elite'),
    relics: kind === 'elite' ? rollRelicChoices(S.rng, run, hasRelic(run, 'pruningsaw') ? 3 : 2) : [],
    relicPicked: -1,
  };
  S.screen = 'reward';
  render();
}

function finishReward(cardIndex) {
  if (cardIndex >= 0 && S.reward.cards[cardIndex]) {
    S.run.deck.push(S.reward.cards[cardIndex]);
    sfx('coin');
  }
  if (S.reward.relics.length && S.reward.relicPicked < 0) {
    // card chosen first; stay on screen until a relic is claimed
    S.reward.cards = [];
    S.message = 'Now claim a relic.';
    render();
    return;
  }
  S.reward = null;
  S.screen = 'map';
  render();
}

function openShop() {
  const cards = rollCardReward(S.rng, false).concat(rollCardReward(S.rng, true).slice(0, 1));
  const relicChoices = rollRelicChoices(S.rng, S.run, 1);
  S.shop = {
    cards: cards.map(entry => ({ entry, price: cardPrice(entry), sold: false })),
    relic: relicChoices.length ? { relic: relicChoices[0], price: 160, sold: false } : null,
  };
  S.screen = 'shop';
}

function buyShopCard(i) {
  const item = S.shop.cards[i];
  const price = shopPrice(S.run, item.price);
  if (!item || item.sold) return;
  if (S.run.gold < price) { S.message = 'Not enough gold for ' + cardDef(item.entry).name + '.'; render(); return; }
  S.run.gold -= price;
  item.sold = true;
  S.run.deck.push(item.entry);
  S.message = 'Bought ' + cardDef(item.entry).name + ' — it joins your deck.';
  sfx('coin');
  render();
}

const EVENTS = [
  { title:'The Singing Watering Can', art:'🫗🎵',
    text:'A brass watering can hums a tune only seedlings understand. It seems to want an audience — or a coin for the fountain.',
    choices:[
      { icon:'🪙', label:'Toss 30 gold', hint:'The tune turns lucky: gain a random relic.', effect:'payRelic' },
      { icon:'🎶', label:'Hum along', hint:'Heal 12 HP. The seedlings approve.', effect:'heal12' },
      { icon:'🚶', label:'Walk on', hint:'Nothing happens. Probably.', effect:'nothing' }] },
  { title:'A Bee With a Ledger', art:'🐝📒',
    text:'A very serious bee offers a loan: 90 gold now, and she will collect… something later. Bees always collect.',
    choices:[
      { icon:'🪙', label:'Take the loan', hint:'+90 gold, lose 8 Max HP to interest.', effect:'beeLoan' },
      { icon:'🍯', label:'Offer honey', hint:'Pay 20 gold, upgrade a random card.', effect:'honeyUpgrade' },
      { icon:'🚶', label:'Decline politely', hint:'She respects it. +5 gold tip.', effect:'tip' }] },
  { title:'The Cracked Pane', art:'🪟🌱',
    text:'Moonlight pours through a cracked pane onto a single impossible seed. It pulses like a tiny clock heart.',
    choices:[
      { icon:'🌱', label:'Plant it in your deck', hint:'Gain a rare card. Take 6 damage from thorns.', effect:'rareCard' },
      { icon:'🔨', label:'Mend the pane', hint:'Gain 10 Max HP.', effect:'maxHp' },
      { icon:'🌙', label:'Bask a while', hint:'Heal 15 HP.', effect:'heal15' }] },
  { title:'Statue of the First Gardener', art:'🗿✂',
    text:'Her shears are still sharp after a hundred years. An inscription reads: “Cut what slows you. Keep what blooms.”',
    choices:[
      { icon:'✂', label:'Prune your deck', hint:'Remove a random starter card.', effect:'pruneDeck' },
      { icon:'⚒', label:'Sharpen on the statue', hint:'Upgrade a random card.', effect:'upgradeRandom' },
      { icon:'🙏', label:'Pay respects', hint:'Gain 2 Strength in your next fight… and 40 gold.', effect:'gold40' }] },
];

function openEvent() {
  const ev = EVENTS[Math.floor(S.rng() * EVENTS.length)];
  S.event = Object.assign({}, ev, { result: '' });
  S.screen = 'event';
}

function applyEventChoice(i) {
  const run = S.run;
  const choice = S.event.choices[i];
  let result = '';
  if (choice.effect === 'payRelic') {
    if (run.gold >= 30) {
      run.gold -= 30;
      const picks = rollRelicChoices(S.rng, run, 1);
      if (picks.length) { gainRelic(run, picks[0].id); result = 'The can sings! You gain ' + picks[0].icon + ' ' + picks[0].name + '.'; }
      else result = 'The can sings, but you already own every relic. It refunds the coin.';
    } else result = 'You cannot afford the fountain’s toll. The can hums sadly.';
  } else if (choice.effect === 'heal12') { run.hp = Math.min(run.maxHp, run.hp + 12); result = 'A warm tune. Healed 12 HP.'; }
  else if (choice.effect === 'beeLoan') { run.gold += 90; run.maxHp -= 8; run.hp = Math.min(run.hp, run.maxHp); result = '+90 gold. The bee stamps your leaf. −8 Max HP.'; }
  else if (choice.effect === 'honeyUpgrade') {
    if (run.gold >= 20) { run.gold -= 20; result = upgradeRandomCard(); }
    else result = 'No honey money. The bee sighs in hexagons.';
  }
  else if (choice.effect === 'tip') { run.gold += 5; result = 'She tips you 5 gold for your manners.'; }
  else if (choice.effect === 'rareCard') {
    const rares = draftableCards().filter(c => c.rarity === 'rare');
    const card = rares[Math.floor(S.rng() * rares.length)];
    run.deck.push(makeCard(card.id));
    run.hp -= 6;
    result = 'Thorns bite (−6 HP), but ' + card.icon + ' ' + card.name + ' joins your deck!';
  }
  else if (choice.effect === 'maxHp') { run.maxHp += 10; run.hp += 10; result = 'The pane holds. +10 Max HP.'; }
  else if (choice.effect === 'heal15') { run.hp = Math.min(run.maxHp, run.hp + 15); result = 'Moonlight mends you. Healed 15 HP.'; }
  else if (choice.effect === 'pruneDeck') { result = pruneStarterCard(); }
  else if (choice.effect === 'upgradeRandom') { result = upgradeRandomCard(); }
  else if (choice.effect === 'gold40') { run.gold += 40; result = 'A cache of old coins behind the statue. +40 gold.'; }
  else result = 'You walk on. The greenhouse ticks.';
  if (run.hp <= 0) { S.screen = 'lose'; sfx('lose'); render(); return; }
  S.event.result = result;
  sfx('coin');
  render();
}

function upgradeRandomCard() {
  const candidates = S.run.deck.filter(e => !e.up);
  if (!candidates.length) return 'Every card already gleams. Nothing to upgrade.';
  const entry = candidates[Math.floor(S.rng() * candidates.length)];
  entry.up = true;
  return '⚒ ' + cardDef(entry).name + ' is sharpened and ready.';
}

function pruneStarterCard() {
  const idx = S.run.deck.findIndex(e => cardById(e.id).rarity === 'starter');
  if (idx < 0) return 'No starter cards left to prune — a lean deck indeed.';
  const removed = S.run.deck.splice(idx, 1)[0];
  return '✂ Removed ' + cardDef(removed).name + ' from your deck.';
}

function handleAction(act, el) {
  ensureAudio();
  const i = el && el.dataset ? Number(el.dataset.i) : -1;
  if (act === 'newrun') newRun();
  else if (act === 'node') enterNode(el.dataset.id);
  else if (act === 'play') playCard(i);
  else if (act === 'target') { if (S.combat.enemies[i].hp > 0) { S.combat.target = i; render(); } }
  else if (act === 'endturn') endTurn();
  else if (act === 'deck') { S.showDeck = !S.showDeck; render(); }
  else if (act === 'reward') finishReward(i);
  else if (act === 'skipreward') finishReward(-1);
  else if (act === 'relic') {
    S.reward.relicPicked = i;
    gainRelic(S.run, S.reward.relics[i].id);
    sfx('coin');
    if (!S.reward.cards.length) finishReward(-1); else render();
  }
  else if (act === 'confirmreward') finishReward(-1);
  else if (act === 'buy') buyShopCard(i);
  else if (act === 'buyrelic') {
    const price = shopPrice(S.run, S.shop.relic.price);
    if (S.run.gold >= price) {
      S.run.gold -= price; S.shop.relic.sold = true;
      gainRelic(S.run, S.shop.relic.relic.id);
      S.message = 'Claimed ' + S.shop.relic.relic.name + '.';
      sfx('coin');
    } else S.message = 'Not enough gold for that relic.';
    render();
  }
  else if (act === 'removecard') {
    const price = shopPrice(S.run, 75);
    if (S.run.gold >= price) { S.run.gold -= price; S.message = pruneStarterCard(); sfx('coin'); }
    else S.message = 'Not enough gold to prune.';
    render();
  }
  else if (act === 'shopheal') {
    const price = shopPrice(S.run, 50);
    if (S.run.gold >= price) { S.run.gold -= price; S.run.hp = Math.min(S.run.maxHp, S.run.hp + 18); S.message = 'Honey tonic: healed 18 HP.'; sfx('coin'); }
    else S.message = 'Not enough gold for tonic.';
    render();
  }
  else if (act === 'leave') { S.screen = 'map'; S.event = null; render(); }
  else if (act === 'restheal') {
    const amt = Math.round(S.run.maxHp * (hasRelic(S.run, 'moonwater') ? 0.5 : 0.3));
    S.run.hp = Math.min(S.run.maxHp, S.run.hp + amt);
    S.screen = 'map'; render();
  }
  else if (act === 'restupgrade') { S.upgrading = true; render(); }
  else if (act === 'upgrade') {
    S.run.deck[i].up = true;
    S.upgrading = false;
    S.screen = 'map';
    render();
  }
  else if (act === 'event') applyEventChoice(i);
}

document.addEventListener('click', ev => {
  const el = ev.target.closest('[data-act]');
  if (el) handleAction(el.dataset.act, el);
});

document.addEventListener('keydown', ev => {
  if (S.screen === 'combat') {
    if (ev.key >= '1' && ev.key <= '9') playCard(Number(ev.key) - 1);
    else if (ev.key === 'e' || ev.key === 'E' || ev.key === ' ') { ev.preventDefault(); endTurn(); }
    else if (ev.key === 'Tab') {
      ev.preventDefault();
      const alive = S.combat.enemies.map((e, idx) => e.hp > 0 ? idx : -1).filter(x => x >= 0);
      const pos = alive.indexOf(S.combat.target);
      S.combat.target = alive[(pos + 1) % alive.length];
      render();
    }
  } else if (S.screen === 'title' && (ev.key === 'Enter' || ev.key === ' ')) newRun();
});

// --- composed demo states for screenshots: real renders of this code,
// arranged mid-run so every system is visible in one frame. ---
function demoRun() {
  newRun('BLOOM42');
  const run = S.run;
  run.hp = 54; run.gold = 137; run.kills = 11;
  run.deck = starterDeck().concat(
    ['thornlash','sporepuff','sapshield','sawblade','mildew','graft','seedvault','catalyst'].map(id => makeCard(id)));
  run.deck[3].up = true; run.deck[10].up = true;
  ['brassheart','sporejar','glassboots','ledger'].forEach(id => gainRelic(run, id));
  return run;
}

function demoCombat(kind) {
  const run = demoRun();
  run.floor = kind === 'boss' ? 9 : 4;
  run.visitedFloors = [0, 1, 2, 3, 4];
  run.currentNode = run.map[Math.min(4, MAP_FLOORS)][0].id;
  startCombat(kind === 'boss' ? 'boss' : 'battle');
  const c = S.combat;
  if (kind === 'boss') {
    run.hp = 38; run.floor = 9;
    c.enemies[0].hp = 118; c.enemies[0].phase = 2; c.enemies[0].str = 2;
    c.enemies[0].poison = 9; c.enemies[0].vuln = 2;
    c.enemies[0].intent = { kind:'multi', amt:5, hits:3, label:'Razor Pollen 5×3' };
    c.hand = ['guillotine','catalyst','sapshield','thornlash','seedvault'].map(id => makeCard(id));
    c.block = 12; c.str = 3; c.thorns = 3; c.turn = 6;
    c.powers = [cardDef(makeCard('mainspring')), cardDef(makeCard('thorncoat'))];
    c.log = ['Mother Gearbloom OVERBLOOMS — new intents, +2 Strength!',
             'Catalyst doubled her Poison to 9. One more push!',
             'Played Sap Shield → +7 Block.'];
  } else {
    c.enemies = ['mantis','moth','beetle'].map(t => spawnEnemy(t, S.rng, 4));
    c.enemies[0].hp = 31; c.enemies[0].intent = { kind:'multi', amt:3, hits:2, label:'Scissor 3×2' };
    c.enemies[1].hp = 24; c.enemies[1].poison = 6; c.enemies[1].intent = { kind:'debuff', amt:1, label:'Pollen: Vulnerable' };
    c.enemies[2].hp = 42; c.enemies[2].block = 9; c.enemies[2].vuln = 2;
    c.enemies[2].intent = { kind:'attack', amt:10, label:'Ember Horn' };
    c.hand = ['thornlash','glassshard','sapshield','sporepuff','sawblade'].map(id => makeCard(id));
    c.block = 9; c.str = 2; c.turn = 3; c.target = 0;
    c.log = ['Glass Mantis sharpens its scissors — 3×2 incoming.',
             'Spore Jar: all pests started Poisoned.',
             'Played Grafting → +2 Strength.'];
  }
  c.drawPile = run.deck.slice(0, 14);
  c.discard = run.deck.slice(0, 6);
  c.exhaust = [makeCard('windup'), makeCard('deepbreath')];
  c.energy = 3;
  S.screen = 'combat';
  render();
}

function bootFromQuery() {
  const shot = new URLSearchParams(location.search).get('shot');
  if (shot === 'cover') demoCombat('battle');
  else if (shot === 'boss') demoCombat('boss');
  else if (shot === 'map') {
    const run = demoRun();
    run.floor = 4; run.visitedFloors = [0, 1, 2, 3];
    run.currentNode = run.map[3][1].id;
    run.map[3][1].done = true;
    S.screen = 'map';
    render();
  } else if (shot === 'reward') {
    const run = demoRun();
    run.floor = 5; run.visitedFloors = [0, 1, 2, 3, 4, 5];
    run.currentNode = run.map[5][0].id;
    S.reward = {
      kind: 'elite', gold: 84,
      cards: ['guillotine','catalyst','everbloom'].map(id => makeCard(id)),
      relics: [relicById('clockflower'), relicById('sunlens')],
      relicPicked: -1,
    };
    S.screen = 'reward';
    render();
  } else {
    S.screen = 'title';
    render();
  }
}

bootFromQuery();
