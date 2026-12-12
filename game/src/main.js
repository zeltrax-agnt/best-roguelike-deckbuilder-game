// main.js — Emberwick's run director: owns the run state, routes between map / battle /
// reward / rooms, translates clicks and keys into battle.js calls, and animates the events
// the engine returns (damage numbers, shakes, sounds). ?seed= shares a run; ?shot= stages
// the screenshot states (cover / map / reward / boss).

import { STARTER_DECK, RELICS, RELIC_POOL, cardDef } from './cards.js';
import { encounterFor, makeEnemy } from './enemies.js';
import { generateMap } from './map.js';
import { startBattle, beginPlayerTurn, playCard, endPlayerTurn, needsTarget, canPlay } from './battle.js';
import { randomRewardCards, makeShop, makeEvent, applyEventChoice, upgradeRandomCard, removeRandomBasic } from './rooms.js';
import { render, spawnFloater, shake } from './render.js';
import { makeRng, seedFromUrl } from './rng.js';
import { sfx, toggleMute } from './audio.js';

const stage = document.getElementById('stage');
const params = new URLSearchParams(location.search);
const { seed, label } = seedFromUrl();

function freshRun() {
  return {
    rng: makeRng(seed), seedLabel: label,
    hp: 72, maxHp: 72, gold: 99, floor: 0,
    deck: STARTER_DECK.map((id) => ({ id, up: false })),
    relics: [],
  };
}

const G = {
  screen: 'title', run: freshRun(), map: null, battle: null,
  reward: null, room: null, selectedCard: null, busy: false,
  message: '', stats: { floors: 0, battles: 0 }, pendingKind: 'battle',
};
G.map = generateMap(G.run.rng);

function draw() { render(G, stage, handlers); }
function banner(text, ms = 1600) {
  G.message = text; draw();
  if (ms) setTimeout(() => { if (G.message === text) { G.message = ''; draw(); } }, ms);
}

// ---------- battle flow ----------
function enterBattle(kind) {
  const depth = G.run.floor;
  const enemies = encounterFor(G.run.rng, depth, kind).map((id) => makeEnemy(G.run.rng, id, depth));
  G.battle = startBattle(G.run, enemies);
  G.pendingKind = kind;
  G.selectedCard = null;
  G.screen = 'battle';
  beginPlayerTurn(G.run, G.battle);
  draw();
  banner(kind === 'boss' ? '💀 Vesper, the Fog Mother' : kind === 'elite' ? '👹 Elite — a relic awaits!' : '⚔️ The fog stirs…', 1500);
}

function animateEvents(events) {
  for (const ev of events) {
    if (ev.type === 'damage') {
      const i = G.battle.enemies.indexOf(ev.target);
      spawnFloater(stage, `[data-enemy="${i}"]`, ev.blocked && ev.amount === 0 ? '🛡️ blocked' : `-${ev.amount}`, '');
      shake(stage, `[data-enemy="${i}"] .enemy-art`);
      sfx.hit();
    } else if (ev.type === 'playerDamage') {
      spawnFloater(stage, '[data-player]', ev.amount > 0 ? `-${ev.amount}` : '🛡️ blocked', 'player');
      shake(stage, '[data-player] .player-art');
      if (ev.amount > 0) sfx.hurt(); else sfx.block();
    } else if (ev.type === 'block') {
      spawnFloater(stage, '[data-player]', `🛡️ +${ev.amount}`, 'block'); sfx.block();
    } else if (ev.type === 'heal') {
      spawnFloater(stage, '[data-player]', `❤️ +${ev.amount}`, 'heal');
    } else if (ev.type === 'energy') {
      spawnFloater(stage, '[data-player]', `⚡ +${ev.amount}`, 'status');
    } else if (ev.type === 'status') {
      const sel = ev.target ? `[data-enemy="${G.battle.enemies.indexOf(ev.target)}"]` : '[data-player]';
      spawnFloater(stage, sel, ev.text, 'status');
    } else if (ev.type === 'death') {
      spawnFloater(stage, `[data-enemy="${G.battle.enemies.indexOf(ev.target)}"]`, '💨', 'status');
      sfx.death();
    } else if (ev.type === 'enemyBlock') {
      spawnFloater(stage, `[data-enemy="${G.battle.enemies.indexOf(ev.target)}"]`, `🛡️ +${ev.amount}`, 'block');
    }
  }
}

function afterBattleCheck() {
  if (G.run.hp <= 0) {
    G.screen = 'lost'; sfx.lose(); draw(); return true;
  }
  if (G.battle && G.battle.over && G.battle.won) {
    G.stats.battles += 1;
    if (G.pendingKind === 'boss') {
      G.screen = 'won'; sfx.win(); draw(); return true;
    }
    const gold = G.pendingKind === 'elite' ? 55 + G.run.rng.int(30) : 22 + G.run.rng.int(22);
    G.run.gold += gold;
    G.reward = {
      cards: randomRewardCards(G.run.rng, 3), gold,
      relic: G.pendingKind === 'elite' ? grantRelic(false) : null,
    };
    if (G.reward.relic) applyRelic(G.reward.relic);
    G.screen = 'reward';
    sfx.reward(); sfx.coin();
    draw();
    return true;
  }
  return false;
}

function grantRelic(applyNow = true) {
  const unowned = RELIC_POOL.filter((id) => !G.run.relics.includes(id));
  if (!unowned.length) { G.run.gold += 40; return null; }
  const id = G.run.rng.pick(unowned);
  G.run.relics.push(id);
  if (applyNow) applyRelic(id);
  return id;
}
function applyRelic(id) {
  if (id === 'saltcharm') { G.run.maxHp += 10; G.run.hp += 10; }
}

function tryPlayCard(index, targetIndex) {
  const battle = G.battle;
  const entry = battle.hand[index];
  if (!entry || G.busy || !canPlay(battle, entry)) return;
  const living = battle.enemies.filter((e) => !e.dead);
  if (needsTarget(entry) && targetIndex === undefined && living.length > 1) {
    G.selectedCard = G.selectedCard === index ? null : index;
    draw();
    if (G.selectedCard !== null) banner('🎯 Choose a target', 0);
    return;
  }
  const target = targetIndex !== undefined ? battle.enemies[targetIndex] : living[0];
  G.selectedCard = null;
  G.message = '';
  const events = playCard(G.run, battle, index, target);
  sfx.playCard();
  draw();
  animateEvents(events);
  setTimeout(() => { if (!afterBattleCheck()) draw(); }, 420);
}

function endTurn() {
  if (G.busy || !G.battle || G.battle.over) return;
  G.busy = true;
  G.selectedCard = null;
  const events = endPlayerTurn(G.run, G.battle);
  draw();
  animateEvents(events);
  sfx.turn();
  setTimeout(() => {
    G.busy = false;
    if (!afterBattleCheck()) draw();
  }, 650);
}

// ---------- rooms ----------
function enterRoom(roomId) {
  const room = G.map.byId[roomId];
  G.map.currentId = roomId;
  room.done = true;
  G.run.floor = room.floor + 1;
  G.stats.floors = Math.max(G.stats.floors, G.run.floor);
  if (room.kind === 'battle' || room.kind === 'elite' || room.kind === 'boss') {
    enterBattle(room.kind);
  } else if (room.kind === 'rest') {
    G.room = { kind: 'rest', heal: Math.round(G.run.maxHp * 0.3) };
    G.screen = 'room'; draw();
  } else if (room.kind === 'shop') {
    G.room = { kind: 'shop', shop: makeShop(G.run.rng, G.run) };
    G.screen = 'room'; draw();
  } else {
    G.room = { kind: 'event', event: makeEvent(G.run.rng) };
    G.screen = 'room'; draw();
  }
}
function backToMap(message) {
  G.screen = 'map'; G.room = null; G.reward = null;
  draw();
  if (message) banner(message, 2200);
}

// ---------- input ----------
const handlers = {
  action(name) {
    if (name === 'start') { sfx.reward(); G.screen = 'map'; draw(); }
    else if (name === 'restart') location.search = '';
    else if (name === 'mute') { toggleMute(); draw(); }
    else if (name === 'end') endTurn();
    else if (name === 'skip-reward') backToMap('Deck kept lean. Onward ↑');
    else if (name === 'rest-heal') {
      G.run.hp = Math.min(G.run.maxHp, G.run.hp + G.room.heal);
      sfx.reward(); backToMap(`❤️ Rested: +${G.room.heal} HP`);
    } else if (name === 'rest-upgrade') {
      upgradeRandomCard(G.run); sfx.reward(); backToMap('⬆️ A card is honed by lamplight (+)');
    } else if (name === 'leave-room') backToMap();
    else if (name === 'shop-relic') {
      const s = G.room.shop;
      if (!s.relicSold && G.run.gold >= s.relicPrice) {
        G.run.gold -= s.relicPrice; s.relicSold = true;
        if (!G.run.relics.includes(s.relic)) { G.run.relics.push(s.relic); applyRelic(s.relic); }
        sfx.coin(); draw();
      }
    } else if (name === 'shop-remove') {
      const s = G.room.shop;
      if (!s.removed && G.run.gold >= 50) {
        G.run.gold -= 50; s.removed = true; removeRandomBasic(G.run);
        sfx.coin(); draw();
      }
    }
  },
  card(index) { if (G.screen === 'battle') tryPlayCard(index); },
  enemy(index) {
    if (G.screen === 'battle' && G.selectedCard !== null && !G.battle.enemies[index].dead) {
      tryPlayCard(G.selectedCard, index);
    }
  },
  room(id) { sfx.turn(); enterRoom(id); },
  reward(index) {
    const entry = G.reward.cards[index];
    G.run.deck.push(entry);
    sfx.reward();
    backToMap(`🃏 ${cardDef(entry).name} added to your deck (${G.run.deck.length} cards)`);
  },
  event(index) {
    const text = applyEventChoice(G.run, G.room.event.choices[index], () => grantRelic(true));
    sfx.reward();
    backToMap(text);
  },
  shopCard(index) {
    const offer = G.room.shop.cards[index];
    if (!offer.sold && G.run.gold >= offer.price) {
      G.run.gold -= offer.price; offer.sold = true;
      G.run.deck.push(offer.entry);
      sfx.coin(); draw();
    }
  },
};

document.addEventListener('keydown', (e) => {
  const key = e.key.toLowerCase();
  if (key === 'm') { toggleMute(); draw(); return; }
  if (G.screen === 'title' && (key === 'enter' || key === ' ')) { handlers.action('start'); return; }
  if ((G.screen === 'won' || G.screen === 'lost') && key === 'enter') { handlers.action('restart'); return; }
  if (G.screen === 'battle') {
    if (key === 'e' || key === ' ') { e.preventDefault(); endTurn(); }
    const n = Number(key);
    if (n >= 1 && n <= 9) tryPlayCard(n - 1);
    if (key === 'escape') { G.selectedCard = null; G.message = ''; draw(); }
  } else if (G.screen === 'reward') {
    const n = Number(key);
    if (n >= 1 && n <= 3) handlers.reward(n - 1);
  }
});

// Scale the fixed 1280x720 stage to fit any window, keeping cards perfectly proportioned.
function fitStage() {
  const scale = Math.min(innerWidth / 1280, innerHeight / 720);
  stage.style.transform = `scale(${scale})`;
}
addEventListener('resize', fitStage);
fitStage();

// ---------- screenshot staging (?shot=cover|map|reward|boss) ----------
// Rich mid-run states, dealt instantly from the seed, so a screenshot shows the whole game:
// hand, energy, intents, piles, relics, the branching road, the reward choice, the boss.
function stageShot(kind) {
  const run = G.run;
  run.hp = 58; run.maxHp = 72; run.gold = 137; run.floor = 5;
  run.deck = ['jab', 'jab', 'guard', 'guard', 'flare', 'wick', 'harpoon', 'beam', 'bulwark',
    'emberheart', 'gullstrike', 'chart', 'twinlamp', 'saltward'].map((id) => ({ id, up: id === 'harpoon' }));
  run.relics = ['tidepearl', 'gullfeather'];
  G.stats = { floors: 5, battles: 4 };

  if (kind === 'map') {
    let room = G.map.byId[G.map.currentId];
    for (let i = 0; i < 4; i++) {
      const next = room.next.map((id) => G.map.byId[id]);
      room = next[Math.min(1, next.length - 1)];
      room.done = true;
      G.map.currentId = room.id;
    }
    run.floor = room.floor + 1;
    G.screen = 'map';
    draw();
    return;
  }

  const bossShot = kind === 'boss';
  if (bossShot) { run.hp = 41; run.floor = 9; run.relics = ['tidepearl', 'gullfeather', 'embercoil']; }
  const enemyIds = bossShot ? ['fogmother'] : ['wraith', 'bell'];
  const enemies = enemyIds.map((id) => makeEnemy(run.rng, id, 5));
  if (bossShot) { enemies[0].hp = 96; enemies[0].moveIndex = 2; } // intent: Attack 18
  else { enemies[0].hp = 19; enemies[0].burn = 3; enemies[0].exposed = 1; enemies[0].moveIndex = 2;
         enemies[1].hp = 31; enemies[1].block = 6; enemies[1].moveIndex = 1; }
  G.battle = startBattle(run, enemies);
  G.pendingKind = bossShot ? 'boss' : 'battle';
  G.screen = 'battle';
  beginPlayerTurn(run, G.battle);
  const b = G.battle;
  b.turn = bossShot ? 6 : 3;
  b.energy = 3; b.block = bossShot ? 10 : 5; b.ember = 1;
  b.hand = (bossShot
    ? ['sunlens', 'stormdoor', 'gullstrike', 'kindle', 'twinlamp']
    : ['harpoon', 'bulwark', 'gullstrike', 'emberheart', 'twinlamp'])
    .map((id) => ({ id, up: id === 'harpoon' }));
  b.drawPile = run.deck.slice(0, 6).map((c) => ({ ...c }));
  b.discardPile = run.deck.slice(6, 9).map((c) => ({ ...c }));
  G.message = bossShot ? '💀 Vesper, the Fog Mother — turn 6' : '⚔️ Turn 3 — block the Wraith, burn the Bellringer';
  draw();
  if (kind === 'reward') {
    G.reward = {
      cards: [{ id: 'sunlens', up: false }, { id: 'tideflow', up: false }, { id: 'chainflare', up: false }],
      gold: 42, relic: 'stormglass',
    };
    G.screen = 'reward';
    draw();
  } else {
    spawnFloater(stage, '[data-enemy="0"]', bossShot ? '-14' : '-9', '');
    spawnFloater(stage, '[data-player]', '🛡️ +5', 'block');
  }
}

const shot = params.get('shot');
if (shot) {
  stageShot(shot === 'battle' ? 'cover' : shot);
  requestAnimationFrame(() => { window.__shotReady = true; });
} else draw();
