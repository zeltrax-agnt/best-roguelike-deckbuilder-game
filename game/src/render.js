// render.js — draws every screen as DOM: title, the branching map, battles with a fanned
// hand and readable enemy intents, reward / rest / shop / event rooms, and the run's end.
// It knows nothing about rules; main.js hands it state plus click handlers.

import { CARD_TYPES, RELICS, cardDef } from './cards.js';
import { currentIntent } from './enemies.js';
import { ROOM_KINDS, reachableRooms } from './map.js';
import { canPlay } from './battle.js';
import { isMuted } from './audio.js';

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

// ---------- character art: hand-drawn SVG silhouettes, one per creature ----------
function eyes(x1, x2, y, r = 4) {
  return `<circle cx="${x1}" cy="${y}" r="${r}" fill="#ffe082"/><circle cx="${x2}" cy="${y}" r="${r}" fill="#ffe082"/>`;
}
export function enemyArt(shape, hue) {
  const body = `fill="${hue}" fill-opacity="0.92"`;
  const dark = 'fill="#10182b" fill-opacity="0.55"';
  const shapes = {
    gull: `<ellipse cx="70" cy="78" rx="46" ry="34" ${body}/><path d="M30 70 Q-6 30 22 18 Q44 44 52 66Z" ${dark}/><path d="M110 70 Q146 30 118 18 Q96 44 88 66Z" ${dark}/><circle cx="70" cy="46" r="22" ${body}/><path d="M88 48 L116 56 L88 62Z" fill="#ffb74d"/>${eyes(62, 78, 42)}`,
    crab: `<ellipse cx="70" cy="84" rx="50" ry="32" ${body}/><circle cx="18" cy="52" r="20" ${body}/><circle cx="122" cy="52" r="20" ${body}/><path d="M30 108 l-18 16 M52 114 l-8 18 M88 114 l8 18 M110 108 l18 16" stroke="${hue}" stroke-width="7" stroke-linecap="round"/>${eyes(56, 84, 66, 5)}<path d="M52 92 Q70 102 88 92" stroke="#10182b" stroke-width="4" fill="none"/>`,
    eel: `<path d="M14 108 Q50 40 78 84 Q104 124 128 46 Q132 30 118 26 Q96 66 74 40 Q44 6 24 66 Q12 100 14 108Z" ${body}/><path d="M118 26 L136 14 L132 38Z" fill="#ffe082"/>${eyes(112, 124, 40, 3.5)}`,
    wraith: `<path d="M70 12 Q112 12 112 62 L112 122 L94 104 L78 124 L62 104 L46 124 L28 104 L28 62 Q28 12 70 12Z" ${body}/><ellipse cx="70" cy="58" rx="26" ry="30" ${dark}/>${eyes(60, 80, 52, 5)}<ellipse cx="70" cy="78" rx="7" ry="11" fill="#10182b"/>`,
    brute: `<path d="M24 124 L30 60 Q34 24 70 22 Q106 24 110 60 L116 124Z" ${body}/><circle cx="42" cy="46" r="11" ${dark}/><circle cx="96" cy="40" r="13" ${dark}/><circle cx="70" cy="30" r="10" ${dark}/><rect x="6" y="78" width="26" height="44" rx="12" ${body}/><rect x="108" y="78" width="26" height="44" rx="12" ${body}/>${eyes(58, 82, 66, 5)}<path d="M54 92 h32" stroke="#10182b" stroke-width="5" stroke-linecap="round"/>`,
    bell: `<path d="M70 16 Q104 16 106 74 L116 104 L24 104 L34 74 Q36 16 70 16Z" ${body}/><rect x="62" y="4" width="16" height="16" rx="4" fill="#ffe082"/><circle cx="70" cy="114" r="12" fill="#ffe082"/>${eyes(58, 82, 62, 5)}<path d="M40 88 Q70 98 100 88" stroke="#10182b" stroke-width="4" fill="none"/>`,
    keeper: `<path d="M46 128 L54 52 Q70 38 86 52 L94 128Z" ${body}/><circle cx="70" cy="34" r="19" ${body}/><path d="M44 26 Q70 2 96 26 L100 34 L40 34Z" ${dark}/><rect x="98" y="66" width="26" height="34" rx="5" fill="#26324d" stroke="#ffe082" stroke-width="3"/><circle cx="111" cy="83" r="8" fill="#ffecb3"/>${eyes(63, 77, 32, 3.5)}`,
    mother: `<path d="M70 6 Q126 22 122 84 Q120 118 96 128 L84 106 L70 130 L56 106 L44 128 Q20 118 18 84 Q14 22 70 6Z" ${body}/><path d="M22 60 Q-8 84 8 112 Q26 92 34 74Z" ${dark}/><path d="M118 60 Q148 84 132 112 Q114 92 106 74Z" ${dark}/><ellipse cx="70" cy="56" rx="30" ry="34" ${dark}/>${eyes(58, 82, 50, 6)}<path d="M52 82 Q70 70 88 82" stroke="#ffe082" stroke-width="4" fill="none"/>`,
  };
  return `<svg viewBox="0 0 140 140" class="art">${shapes[shape] || shapes.wraith}</svg>`;
}

export function keeperArt() {
  return `<svg viewBox="0 0 140 140" class="art">
    <path d="M48 130 L56 56 Q70 44 84 56 L92 130Z" fill="#2e7d6b"/>
    <path d="M56 56 L70 130 L84 56 Q70 48 56 56Z" fill="#256656"/>
    <circle cx="70" cy="38" r="18" fill="#f2c49b"/>
    <path d="M46 32 Q70 6 94 32 L98 40 L42 40Z" fill="#ffb74d"/>
    <circle cx="64" cy="38" r="3" fill="#26324d"/><circle cx="76" cy="38" r="3" fill="#26324d"/>
    <path d="M63 48 Q70 53 77 48" stroke="#26324d" stroke-width="3" fill="none" stroke-linecap="round"/>
    <path d="M88 66 Q108 72 110 88" stroke="#f2c49b" stroke-width="8" fill="none" stroke-linecap="round"/>
    <rect x="98" y="86" width="28" height="36" rx="6" fill="#26324d" stroke="#ffd54f" stroke-width="3"/>
    <circle cx="112" cy="104" r="9" fill="#fff3c4"/><circle cx="112" cy="104" r="17" fill="#ffd54f" fill-opacity="0.25"/>
    <path d="M52 70 Q38 84 40 100" stroke="#f2c49b" stroke-width="8" fill="none" stroke-linecap="round"/>
  </svg>`;
}

function backdrop() {
  return `<div class="backdrop">
    <div class="moon"></div>
    <svg class="lighthouse" viewBox="0 0 200 420" preserveAspectRatio="xMidYMax meet">
      <path d="M78 420 L88 130 L112 130 L122 420Z" fill="#1b2742"/>
      <path d="M84 300 L116 300 L119 356 L81 356Z" fill="#e8eef7" fill-opacity="0.85"/>
      <path d="M87 196 L113 196 L115 248 L85 248Z" fill="#e8eef7" fill-opacity="0.85"/>
      <rect x="80" y="96" width="40" height="36" rx="4" fill="#ffd54f"/>
      <path d="M74 96 L100 66 L126 96Z" fill="#10182b"/>
      <polygon points="100,114 200,60 200,170" fill="#ffd54f" fill-opacity="0.13"/>
      <polygon points="100,114 0,60 0,170" fill="#ffd54f" fill-opacity="0.09"/>
    </svg>
    <div class="sea"></div><div class="fog f1"></div><div class="fog f2"></div>
  </div>`;
}

// ---------- shared pieces ----------
export function cardHtml(entry, opts = {}) {
  const def = cardDef(entry);
  const type = CARD_TYPES[def.type];
  const cls = ['card', def.type, opts.big ? 'big' : '', opts.disabled ? 'disabled' : '',
    opts.selected ? 'selected' : '', entry.up ? 'upgraded' : ''].join(' ');
  const style = `--type:${type.color};--deep:${type.deep};${opts.style || ''}`;
  return `<div class="${cls}" style="${style}" ${opts.attrs || ''} role="button" tabindex="0"
      aria-label="${esc(def.name)}, cost ${def.cost}, ${esc(def.text)}">
    <div class="cost">${def.cost}</div>
    <div class="card-name">${esc(def.name)}</div>
    <div class="card-art">${def.icon}</div>
    <div class="card-type">${type.label}${def.rarity === 'rare' ? ' ★' : ''}</div>
    <div class="card-text">${esc(def.text)}</div>
    ${opts.key ? `<div class="card-key">${opts.key}</div>` : ''}
  </div>`;
}

function topBar(G) {
  const run = G.run;
  const relics = run.relics.map((id) =>
    `<span class="relic" title="${esc(RELICS[id].name)}: ${esc(RELICS[id].text)}">${RELICS[id].icon}</span>`).join('');
  return `<div class="topbar">
    <div class="brand">🏮 EMBERWICK</div>
    <div class="stat hp">❤️ ${run.hp}/${run.maxHp}</div>
    <div class="stat gold">🪙 ${run.gold}</div>
    <div class="stat">🃏 Deck ${run.deck.length}</div>
    <div class="stat">🗼 Floor ${Math.max(0, run.floor)}/9</div>
    <div class="relics">${relics || '<span class="dim">no relics yet</span>'}</div>
    <div class="stat dim">seed ${esc(run.seedLabel)}</div>
    <button class="icon-btn" data-act="mute" title="Mute (M)">${isMuted() ? '🔇' : '🔊'}</button>
  </div>`;
}

function hpBar(hp, maxHp, block) {
  const pct = Math.max(0, Math.round((hp / maxHp) * 100));
  return `<div class="hpbar"><div class="hpfill" style="width:${pct}%"></div>
    <span>${hp}/${maxHp}${block > 0 ? ` &nbsp;🛡️${block}` : ''}</span></div>`;
}

function statusChips(list) {
  const chips = list.filter(([, n]) => n > 0)
    .map(([label, n]) => `<span class="chip">${label} ${n}</span>`).join('');
  return chips ? `<div class="chips">${chips}</div>` : '';
}

// ---------- screens ----------
function titleScreen(G) {
  return `${backdrop()}<div class="title-screen">
    <div class="title-keeper">${keeperArt()}</div>
    <h1>EMBERWICK</h1>
    <p class="tagline">The fog took the lighthouse. Climb nine floors of haunted rooms,<br>
    build a deck of lantern-light, and face <b>Vesper, the Fog Mother</b>.</p>
    <button class="big-btn" data-act="start">▶ &nbsp;Light the Lamp — Start Run</button>
    <div class="howto">
      <span>🃏 Click a card (or keys 1–8) to play it</span>
      <span>⚔️ Enemy intents show what hits next — block it or race it</span>
      <span>🗺️ Pick your road: elites pay relics, rests heal or upgrade</span>
      <span>⏎ E / Space ends your turn &nbsp;·&nbsp; M mutes</span>
    </div>
    <p class="dim">seed ${esc(G.run.seedLabel)} — add ?seed=word to the address for a shareable run</p>
  </div>`;
}

function mapScreen(G) {
  const map = G.map;
  const reach = new Set(reachableRooms(map).map((r) => r.id));
  const W = 980, H = 498;
  const pos = (room) => ({
    x: 60 + room.x * (W - 120),
    y: H - 44 - (room.floor + 1) * (H - 80) / 10,
  });
  let lines = '';
  for (const floor of map.floors) for (const room of floor) {
    for (const nextId of room.next) {
      const a = pos(room), b = pos(map.byId[nextId]);
      const lit = room.id === map.currentId;
      lines += `<line x1="${a.x}" y1="${a.y}" x2="${b.x}" y2="${b.y}" class="road${lit ? ' lit' : ''}"/>`;
    }
  }
  let nodes = '';
  for (const floor of map.floors) for (const room of floor) {
    const p = pos(room);
    const kind = ROOM_KINDS[room.kind];
    const state = room.id === map.currentId ? 'current' : reach.has(room.id) ? 'reachable'
      : room.done ? 'done' : 'locked';
    nodes += `<div class="node ${state}" style="left:${p.x}px;top:${p.y}px;--kind:${kind.color}"
      ${state === 'reachable' ? `data-room="${room.id}" role="button" tabindex="0"` : ''}
      title="${kind.label}">${kind.icon}<span>${kind.label}</span></div>`;
  }
  return `${backdrop()}${topBar(G)}<div class="map-wrap">
    <h2>🗺️ The road up the lighthouse — choose your next room</h2>
    <div class="map" style="width:${W}px;height:${H}px">
      <svg width="${W}" height="${H}">${lines}</svg>${nodes}
    </div>
    <p class="map-hint">⚔️ battle &nbsp; 👹 elite (relic!) &nbsp; 🔥 rest &nbsp; 🪙 shop &nbsp; ❓ event &nbsp; 💀 the Fog Mother waits at the top</p>
  </div>`;
}

function battleScreen(G) {
  const run = G.run, b = G.battle;
  const enemies = b.enemies.map((enemy, i) => {
    if (enemy.dead) return `<div class="enemy dead" data-enemy="${i}"><div class="ghost">💨</div></div>`;
    const intent = currentIntent(enemy);
    const targetable = G.selectedCard !== null;
    return `<div class="enemy ${enemy.boss ? 'boss' : ''} ${targetable ? 'targetable' : ''}" data-enemy="${i}">
      <div class="intent ${intent.kind}">${intent.label}</div>
      <div class="enemy-art">${enemyArt(enemy.shape, enemy.hue)}</div>
      <div class="enemy-name">${esc(enemy.name)}</div>
      ${hpBar(enemy.hp, enemy.maxHp, enemy.block)}
      ${statusChips([['🔥 Burn', enemy.burn], ['💀 Exposed', enemy.exposed], ['🌀 Dazed', enemy.dazed], ['⬆️ Ember', enemy.ember]])}
    </div>`;
  }).join('');

  const hand = b.hand.map((entry, i) => {
    const mid = (b.hand.length - 1) / 2;
    const rot = (i - mid) * 3.2;
    const lift = Math.abs(i - mid) * 7;
    return cardHtml(entry, {
      key: i + 1,
      disabled: !canPlay(b, entry) || G.busy,
      selected: G.selectedCard === i,
      style: `transform:rotate(${rot}deg) translateY(${lift}px);z-index:${i + 1}`,
      attrs: `data-card="${i}"`,
    });
  }).join('');

  const orbs = Array.from({ length: Math.max(b.maxEnergy, b.energy) }, (_, i) =>
    `<span class="orb ${i < b.energy ? 'full' : ''}"></span>`).join('');

  return `${backdrop()}${topBar(G)}
  <div class="battle">
    <div class="fighter player" data-player="1">
      <div class="player-art">${keeperArt()}</div>
      <div class="enemy-name">You, the Keeper</div>
      ${hpBar(run.hp, run.maxHp, b.block)}
      ${statusChips([['🔥 Ember', b.ember], ['🌙 Flow', b.flow], ['🌀 Dazed', b.dazed]])}
    </div>
    <div class="enemies">${enemies}</div>
    ${G.message ? `<div class="banner">${esc(G.message)}</div>` : ''}
    <div class="energy-box">
      <div class="orbs">${orbs}</div>
      <div class="energy-num">⚡ ${b.energy}/${b.maxEnergy}</div>
      <div class="pile">🃏 Draw ${b.drawPile.length}</div>
    </div>
    <div class="hand">${hand || '<div class="dim hand-empty">hand empty</div>'}</div>
    <div class="turn-box">
      <div class="pile">🗑️ Discard ${b.discardPile.length}${b.exhaustPile.length ? ` · 💨 ${b.exhaustPile.length}` : ''}</div>
      <button class="end-turn" data-act="end" ${G.busy || b.over ? 'disabled' : ''}>END TURN ⏎</button>
      <div class="turn-num">Turn ${b.turn}</div>
    </div>
  </div>`;
}

function rewardScreen(G) {
  const r = G.reward;
  const cards = r.cards.map((entry, i) =>
    cardHtml(entry, { big: true, key: i + 1, attrs: `data-reward="${i}"` })).join('');
  const relic = r.relic ? `<div class="relic-offer">${RELICS[r.relic].icon} Relic found:
    <b>${esc(RELICS[r.relic].name)}</b> — ${esc(RELICS[r.relic].text)}</div>` : '';
  return `${battleScreen(G)}<div class="overlay"><div class="panel">
    <h2>🏆 Victory! &nbsp;<span class="gold-text">+${r.gold} gold</span></h2>
    ${relic}
    <p>Add one card to your deck — or keep it lean and skip.</p>
    <div class="reward-cards">${cards}</div>
    <button class="ghost-btn" data-act="skip-reward">Skip — keep my deck lean</button>
  </div></div>`;
}

function roomScreen(G) {
  const room = G.room;
  let inner = '';
  if (room.kind === 'rest') {
    inner = `<h2>🔥 A quiet landing</h2><p>The lamp hums. Rest, or hone a card by its light?</p>
      <div class="choice-row">
        <button class="choice" data-act="rest-heal">❤️ Rest<br><span>Heal ${room.heal} HP</span></button>
        <button class="choice" data-act="rest-upgrade">⬆️ Hone<br><span>Upgrade a random card (+)</span></button>
      </div>`;
  } else if (room.kind === 'event') {
    inner = `<h2>${room.event.icon} ${esc(room.event.title)}</h2><p>${esc(room.event.text)}</p>
      <div class="choice-row">${room.event.choices.map((c, i) =>
        `<button class="choice" data-event="${i}">${esc(c.label)}<br><span>${esc(c.hint)}</span></button>`).join('')}
      </div>`;
  } else if (room.kind === 'shop') {
    const s = room.shop;
    const cardOffers = s.cards.map((offer, i) => `<div class="shop-item">
        ${cardHtml(offer.entry, { attrs: `data-shop-card="${i}"`, disabled: offer.sold || G.run.gold < offer.price })}
        <div class="price">${offer.sold ? 'SOLD' : `🪙 ${offer.price}`}</div></div>`).join('');
    inner = `<h2>🪙 The Gull-Merchant's Stall</h2><p>“Shiny things for shiny coins, keeper.” &nbsp; You have <b class="gold-text">🪙 ${G.run.gold}</b></p>
      <div class="shop-row">${cardOffers}
        <div class="shop-item"><button class="choice tall" data-act="shop-relic" ${s.relicSold || G.run.gold < s.relicPrice ? 'disabled' : ''}>
          ${RELICS[s.relic].icon} ${esc(RELICS[s.relic].name)}<br><span>${esc(RELICS[s.relic].text)}</span></button>
          <div class="price">${s.relicSold ? 'SOLD' : `🪙 ${s.relicPrice}`}</div></div>
        <div class="shop-item"><button class="choice tall" data-act="shop-remove" ${s.removed || G.run.gold < 50 ? 'disabled' : ''}>
          ✂️ Thin the deck<br><span>Remove a random basic card</span></button>
          <div class="price">${s.removed ? 'DONE' : '🪙 50'}</div></div>
      </div>
      <button class="big-btn small" data-act="leave-room">Leave the stall →</button>`;
  }
  return `${backdrop()}${topBar(G)}<div class="room-wrap"><div class="panel room-panel">${inner}</div></div>`;
}

function endScreen(G) {
  const won = G.screen === 'won';
  const s = G.stats;
  return `${backdrop()}<div class="title-screen">
    <div class="end-icon">${won ? '🌅' : '💀'}</div>
    <h1 class="${won ? 'win-title' : ''}">${won ? 'THE LAMP BURNS AGAIN' : 'THE FOG TAKES YOU'}</h1>
    <p class="tagline">${won
      ? 'Vesper dissolves into morning mist. Ships will find the harbour tonight because of you.'
      : 'Your lantern gutters out on the stairs… but another keeper is already rowing ashore.'}</p>
    <div class="run-stats">
      <span>🗼 Floors climbed <b>${s.floors}</b></span>
      <span>⚔️ Battles won <b>${s.battles}</b></span>
      <span>🃏 Deck size <b>${G.run.deck.length}</b></span>
      <span>🪙 Gold <b>${G.run.gold}</b></span>
      <span>✨ Relics <b>${G.run.relics.length}</b></span>
      <span>🎲 Seed <b>${esc(G.run.seedLabel)}</b></span>
    </div>
    <button class="big-btn" data-act="restart">↻ &nbsp;New Run</button>
  </div>`;
}

export function render(G, stage, handlers) {
  const screens = {
    title: titleScreen, map: mapScreen, battle: battleScreen,
    reward: rewardScreen, room: roomScreen, won: endScreen, lost: endScreen,
  };
  stage.innerHTML = screens[G.screen](G);
  stage.querySelectorAll('[data-act]').forEach((el) =>
    el.addEventListener('click', () => handlers.action(el.dataset.act)));
  stage.querySelectorAll('[data-card]').forEach((el) =>
    el.addEventListener('click', () => handlers.card(Number(el.dataset.card))));
  stage.querySelectorAll('[data-enemy]').forEach((el) =>
    el.addEventListener('click', () => handlers.enemy(Number(el.dataset.enemy))));
  stage.querySelectorAll('[data-room]').forEach((el) =>
    el.addEventListener('click', () => handlers.room(el.dataset.room)));
  stage.querySelectorAll('[data-reward]').forEach((el) =>
    el.addEventListener('click', () => handlers.reward(Number(el.dataset.reward))));
  stage.querySelectorAll('[data-event]').forEach((el) =>
    el.addEventListener('click', () => handlers.event(Number(el.dataset.event))));
  stage.querySelectorAll('[data-shop-card]').forEach((el) =>
    el.addEventListener('click', () => handlers.shopCard(Number(el.dataset.shopCard))));
}

// Floating combat text + hit shake, spawned over the freshly rendered battle.
export function spawnFloater(stage, anchorSelector, text, cls) {
  const anchor = stage.querySelector(anchorSelector);
  if (!anchor) return;
  const stageBox = stage.getBoundingClientRect();
  const box = anchor.getBoundingClientRect();
  const scale = stageBox.width / 1280;
  const el = document.createElement('div');
  el.className = `floater ${cls}`;
  el.textContent = text;
  el.style.left = `${(box.left - stageBox.left) / scale + box.width / scale / 2 + (Math.random() * 40 - 20)}px`;
  el.style.top = `${(box.top - stageBox.top) / scale + 30}px`;
  stage.appendChild(el);
  setTimeout(() => el.remove(), 1150);
}
export function shake(stage, selector) {
  const el = stage.querySelector(selector);
  if (el) { el.classList.remove('shake'); void el.offsetWidth; el.classList.add('shake'); }
}
