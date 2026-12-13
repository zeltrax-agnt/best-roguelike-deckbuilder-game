// DOM rendering for every MOONSOUP screen. Reads state, returns HTML;
// clicks are handled by main.js through data-action attributes.
import { FLAVOURS, HEROES, RELICS, cardById } from './cards.js';
import { chefPortrait, enemyPortrait, icon, lanternRow, stallsScenery } from './art.js';
import { cardValues, currentIntent, describeCard, forecastDamage, intentLabel, livingEnemies } from './combat.js';
import { MAP_ROWS, actOf, openNodes } from './state.js';

const ART_BG = {
  spicy: 'linear-gradient(160deg,#ffe0d6,#ffb59a)', sour: 'linear-gradient(160deg,#f2ffd6,#cdea8a)',
  sweet: 'linear-gradient(160deg,#ffe3f2,#ffb3d9)', umami: 'linear-gradient(160deg,#f7e8d0,#e0bc8a)',
  fresh: 'linear-gradient(160deg,#d6fff2,#8ae8d0)',
};

export function cardHtml(inst, attrs = '', extraClass = '', keyHint = '') {
  const v = cardValues(inst);
  const flav = FLAVOURS[v.flav];
  return `<div class="card r-${v.rarity} ${inst.up ? 'up' : ''} ${extraClass}" ${attrs} title="${v.name}">
    <div class="cost">${v.cost}</div>
    ${keyHint ? `<div class="key">${keyHint}</div>` : ''}
    <div class="cname">${v.name}</div>
    <div class="art" style="background:${ART_BG[v.flav]}">${icon(v.art)}</div>
    <div class="typeline"><span>${v.type.toUpperCase()}</span>
      <span class="flav" style="background:${flav.color}">${flav.label}</span></div>
    <div class="ctext">${describeCard(inst)}</div>
  </div>`;
}

function topbar(state) {
  const relics = state.relics.map((id) => {
    const r = RELICS.find((x) => x.id === id);
    return `<div class="relic" title="${r.name}: ${r.text}">${icon(r.art)}</div>`;
  }).join('');
  const floor = state.atRow < 0 ? 'STALL GATE' : `${actOf(state.atRow)} · STALL ${state.atRow + 1}/${MAP_ROWS + 1}`;
  return `<div id="topbar">
    <div class="logo">MOONSOUP<small>NIGHT-MARKET DECKBUILDER</small></div>
    ${state.hero ? `<div class="pill"><span class="ic">${icon('heart')}</span>
      <span class="hpbar"><i style="width:${Math.max(0, (state.hp / state.maxHp) * 100)}%"></i><b>${state.hp} / ${state.maxHp} HP</b></span></div>
    <div class="pill"><span class="ic">${icon('coin')}</span>${state.gold} gold</div>
    <div class="pill"><span class="ic">${icon('noodle')}</span>${state.deck.length} cards</div>
    <div class="pill">${floor}</div>` : '<div class="pill">3 chefs · 44 cards · 12 relics · one hungry Moon</div>'}
    <div id="relicrow">${relics}</div>
    <div class="seedtag">SEED ${state.seed}</div>
  </div>`;
}

function scenery() {
  return `<div class="sky"><div class="stars"></div><div class="moon"></div>
    <div class="stalls">${stallsScenery()}</div><div class="ground"></div></div>
    <div class="lanterns">${lanternRow()}</div>`;
}

function statusPills(items) {
  const shown = items.filter(([, n]) => n > 0);
  if (!shown.length) return '<div class="statusrow"></div>';
  return `<div class="statusrow">${shown.map(([ic, n, label]) =>
    `<span class="status" title="${label}">${icon(ic)}${n}</span>`).join('')}</div>`;
}

export function enemyX(index, count) {
  if (count === 1) return 800;
  if (count === 2) return [600, 900][index];
  return [470, 740, 1010][index];
}

function battleHtml(state) {
  const b = state.battle;
  const living = livingEnemies(state);
  const focusIndex = b.selected >= 0 ? b.selected : b.hover;
  const focus = focusIndex >= 0 ? b.hand[focusIndex] : null;
  const focusVal = focus ? cardValues(focus) : null;
  const showForecast = focusVal && focusVal.dmg > 0 && focusVal.cost <= b.energy;

  const heroBlock = `<div class="actor" style="left:52px">
    <div class="body">${chefPortrait(state.hero, state.hp < state.maxHp * 0.3 ? 'hurt' : 'happy')}</div>
    <div class="shadow"></div>
    <div class="nameplate"><div class="nm">${state.hero.name.split(' the ')[0]}</div>
      <div class="hpbar"><i style="width:${Math.max(0, (state.hp / state.maxHp) * 100)}%"></i><b>${state.hp}/${state.maxHp}</b></div></div>
    ${statusPills([['shield', b.block, 'Block'], ['flame', b.spice, 'Spice: attacks deal more'], ['drop', b.playerTender, 'Tender: you take +50%']])}
  </div>`;

  const enemies = b.enemies.map((enemy, i) => {
    if (enemy.hp <= 0) return '';
    const intent = intentLabel(currentIntent(enemy));
    const forecast = showForecast
      ? `<div class="forecast">-${forecastDamage(state, focus, enemy)}${focusVal.hits > 1 ? ` x${focusVal.hits}` : ''} <small>FORECAST</small></div>`
      : '';
    return `<div class="actor ${enemy.hitFlash ? 'hit' : ''} ${b.selected >= 0 ? 'targetable' : ''}"
        style="left:${enemyX(living.indexOf(enemy), living.length)}px${enemy.boss ? ';bottom:222px' : ''}" data-action="target" data-i="${i}">
      <div class="intent ${intent.cls}">${icon(intent.icon)}${intent.text}<small>${intent.sub}</small></div>
      ${forecast}
      <div class="body" style="${enemy.boss ? 'transform:scale(1.18);transform-origin:bottom center' : ''}">${enemyPortrait(enemy)}</div>
      <div class="shadow"></div>
      <div class="nameplate"><div class="nm">${enemy.name}${enemy.boss ? (enemy.phase2 ? ' · PHASE 2' : ' · PHASE 1') : ''}</div>
        <div class="hpbar"><i style="width:${Math.max(0, (enemy.hp / enemy.maxHp) * 100)}%"></i><b>${enemy.hp}/${enemy.maxHp} HP</b></div></div>
      ${statusPills([['shield', enemy.block, 'Block'], ['flame', enemy.simmer, 'Simmer: burns each turn'], ['drop', enemy.tender, 'Tender: takes +50%'], ['mint', enemy.weak, 'Weak: attacks -25%'], ['up', enemy.strength, 'Spice: attacks hit harder']])}
    </div>`;
  }).join('');

  const chain = b.chain >= 2 ? `<div id="chainbanner">FLAVOUR CHAIN x${b.chain}
      <span class="pips">${[1, 2, 3, 4, 5].map((n) => `<i class="${n <= b.chain ? 'on' : ''}"></i>`).join('')}</span>
      <span style="font-size:16px">+${b.chain * (2 + (state.relics.includes('chili-charm') ? 1 : 0))} DMG</span></div>` : '';
  const phase = b.phaseBanner ? `<div id="phasebanner"><span class="in">${b.phaseBanner}<small>new intents · +18 HP · spice up — finish her!</small></span></div>` : '';

  const hand = b.hand.map((inst, i) => {
    const v = cardValues(inst);
    const rot = (i - (b.hand.length - 1) / 2) * 3.2;
    const lift = Math.abs(i - (b.hand.length - 1) / 2) * 7;
    return cardHtml(inst,
      `data-action="card" data-i="${i}" style="transform:rotate(${rot}deg) translateY(${lift}px)"`,
      `${v.cost > b.energy ? 'unplayable' : ''} ${b.selected === i ? 'sel' : ''}`,
      `${i + 1}`);
  }).join('');

  const floats = b.floats.map((f) => {
    const x = f.target === 'hero' ? 130 : enemyX(Math.max(0, living.indexOf(f.target)), Math.max(1, living.length)) + 70;
    return `<div class="floatnum" style="left:${x}px;bottom:430px;color:${f.color}">${f.text}</div>`;
  }).join('');

  return `${scenery()}
  <div id="scene">${heroBlock}${enemies}${chain}${phase}
    ${b.phaseBanner ? '' : `<div id="msg">${state.msg}</div>`}${floats}</div>
  <div id="handbar">
    <div id="energy"><div><div class="n">${b.energy}/${b.maxEnergy}</div><div class="t">LADLES</div>
      <div class="ladles">${Array.from({ length: b.maxEnergy }, (_, i) => `<i class="${i < b.energy ? 'on' : ''}"></i>`).join('')}</div></div></div>
    <div class="pile" id="drawpile"><div class="stack">${b.drawPile.length}</div><div class="cap">DECK</div></div>
    <div id="hand">${hand}</div>
    <div class="pile" id="exhaustpile"><div class="stack">${b.exhaust.length}</div><div class="cap">EXHAUST</div></div>
    <div class="pile" id="discardpile"><div class="stack">${b.discard.length}</div><div class="cap">DISCARD</div></div>
    <button class="bigbtn" id="endturn" data-action="end-turn">END<br>TURN</button>
    <div id="turnhint">keys 1-9 play · E ends turn<br>turn ${b.turn}</div>
  </div>`;
}

function heroesHtml(state) {
  const cards = HEROES.map((hero) => `<div class="herocard panel" data-action="hero" data-id="${hero.id}">
    <div class="portrait">${chefPortrait(hero)}</div>
    <h3>${hero.name}</h3><div class="role">${hero.role}</div>
    <div class="passive">${hero.passive}</div>
    <div class="deckchips">${hero.deck.map((id) => `<span>${cardById(id).name}</span>`).join('')}</div>
    <div class="herostats"><span>${hero.hp} HP</span><span>${hero.energy} LADLES</span><span>10-CARD DECK</span></div>
  </div>`).join('');
  return `${scenery()}<div class="screen">
    <div class="screentitle" style="margin-top:6px">MOONSOUP</div>
    <div class="screensub">Climb the lantern street, chain flavours, and serve the Moon herself — she is <b>two-phase</b> hungry.</div>
    <div id="herorow">${cards}</div>
    <div class="screensub" style="margin-top:14px;font-size:15px">Pick your chef · seed ${state.seed} · every run drafts a different deck</div>
  </div>`;
}

const NODE_ICON = { fight: 'fight', elite: 'elite', rest: 'rest', shop: 'shop', event: 'event', treasure: 'treasure', boss: 'moon' };
const NODE_LABEL = { elite: 'ELITE', boss: 'THE MOON · 2 PHASES' };

function mapHtml(state) {
  const open = openNodes(state);
  const pos = (node) => ({
    x: 9 + node.col * 27.3,
    y: 93 - (node.row / MAP_ROWS) * 85,
  });
  let lines = '';
  state.map.forEach((row, r) => {
    if (r >= MAP_ROWS) return;
    row.forEach((node) => {
      const a = pos(node);
      node.next.forEach((ni) => {
        const b = pos(state.map[r + 1][ni]);
        const taken = node.done && state.map[r + 1][ni].done;
        lines += `<line x1="${a.x}%" y1="${a.y}%" x2="${b.x}%" y2="${b.y}%" stroke="${taken ? '#ffd76a' : 'rgba(255,233,168,.4)'}" stroke-width="${taken ? 5 : 3}" stroke-dasharray="${taken ? '0' : '7 7'}"/>`;
      });
    });
  });
  const nodes = state.map.map((row, r) => row.map((node, i) => {
    const p = pos(node);
    const isOpen = r === state.atRow + 1 && open.includes(i);
    const isHere = r === state.atRow && i === state.atCol;
    return `<div class="node ${node.type === 'boss' ? 'bossnode' : ''} ${node.done ? 'done' : ''} ${isHere ? 'here' : ''} ${isOpen ? 'open' : ''}"
        style="left:${p.x}%;top:${p.y}%" data-action="node" data-row="${r}" data-i="${i}" title="${node.type}">${icon(NODE_ICON[node.type])}</div>
      ${NODE_LABEL[node.type] ? `<div class="nodelabel" style="left:${p.x}%;top:calc(${p.y}% + ${node.type === 'boss' ? 52 : 24}px)">${NODE_LABEL[node.type]}</div>` : ''}`;
  }).join('')).join('');
  const bands = [0, 4, 8].map((row, i) => {
    const y = 93 - ((row + 1.5) / MAP_ROWS) * 85;
    return `<div class="actband" style="top:${y - 7}%">ACT ${['I', 'II', 'III'][i]}</div>`;
  }).join('');
  return `${scenery()}<div class="screen">
    <div id="mapside" class="panel">
      <h3>The Lantern Street</h3>
      <p>${state.msg}</p>
      <div class="legend">
        <div>${icon('fight')} Fight a spirit</div>
        <div>${icon('elite')} Elite — relic + big tips</div>
        <div>${icon('rest')} Rest — heal or upgrade</div>
        <div>${icon('shop')} Shop — cards &amp; relics</div>
        <div>${icon('event')} Event — strange luck</div>
        <div>${icon('treasure')} Treasure — free relic</div>
        <div>${icon('moon')} The Moon — two phases</div>
      </div>
      <p style="margin-top:13px">${state.hero.name}<br>${state.deck.length} cards · ${state.relics.length} relics · seed ${state.seed}</p>
    </div>
    <div id="mapwrap">
      <svg style="position:absolute;inset:0;width:100%;height:100%">${lines}</svg>
      ${bands}${nodes}
    </div>
  </div>`;
}

function rewardHtml(state) {
  const r = state.reward;
  const relic = r.relic ? RELICS.find((x) => x.id === r.relic) : null;
  return `${scenery()}<div class="screen"><div class="choicewrap"><div class="choicepanel panel">
    <h2>${r.elite ? 'ELITE SERVED!' : 'CUSTOMER SERVED!'}</h2>
    <div class="sub">+${r.gold} gold${relic ? ` · relic gained: <b>${relic.name}</b> (${relic.text})` : ''} — draft 1 of 3 cards for your deck</div>
    <div class="draftrow">${r.cards.map((id, i) => cardHtml({ id, up: false }, `data-action="reward-card" data-i="${i}"`)).join('')}</div>
    <div style="margin-top:20px"><button class="ghostbtn" data-action="reward-skip">Skip — keep the deck lean</button></div>
  </div></div></div>`;
}

function shopHtml(state) {
  const s = state.shop;
  const items = s.cards.map((item, i) => `<div class="shopitem">
      ${item.sold ? '<div class="panel" style="height:262px;display:grid;place-items:center;font-size:22px;font-weight:900">SOLD</div>'
        : cardHtml({ id: item.id, up: false }, '')}
      <div class="price">${item.sold ? '—' : `${item.price} gold`}</div>
      <button class="ghostbtn" data-action="shop-card" data-i="${i}" ${item.sold || state.gold < item.price ? 'disabled style="opacity:.45"' : ''}>Buy card</button>
    </div>`).join('');
  const relic = s.relic ? RELICS.find((x) => x.id === s.relic) : null;
  return `${scenery()}<div class="screen"><div class="choicewrap"><div class="choicepanel panel">
    <h2>THE FOX'S STALL</h2>
    <div class="sub">You have <b>${state.gold} gold</b>. Everything must go — the Moon is waiting.</div>
    <div class="shoprow">${items}
      <div class="shopitem panel">
        <div style="height:120px;display:grid;place-items:center"><div style="width:96px;height:96px">${relic ? icon(relic.art) : icon('coin')}</div></div>
        <div style="font-size:19px;font-weight:900">${relic ? relic.name : 'No relic left'}</div>
        <div style="font-size:14px;font-weight:700;min-height:40px">${relic ? relic.text : ''}</div>
        <div class="price">${relic ? `${s.relicPrice} gold` : '—'}</div>
        <button class="ghostbtn" data-action="shop-relic" ${!relic || state.gold < s.relicPrice ? 'disabled style="opacity:.45"' : ''}>Buy relic</button>
      </div>
    </div>
    <div style="margin-top:18px;display:flex;gap:12px;justify-content:center">
      <button class="ghostbtn" data-action="shop-heal" ${state.gold < s.healPrice ? 'disabled style="opacity:.45"' : ''}>Hot soup: heal 18 (${s.healPrice}g)</button>
      <button class="ghostbtn" data-action="shop-remove" ${state.gold < s.removePrice || state.deck.length <= 5 ? 'disabled style="opacity:.45"' : ''}>Bin a card (${s.removePrice}g)</button>
      <button class="bigbtn" data-action="to-map" style="font-size:18px;padding:10px 22px">Back to street</button>
    </div>
    ${s.removing ? `<div class="sub" style="margin-top:14px">Click a card to remove it forever:</div>
      <div class="deckchips">${state.deck.map((d, i) => `<span data-action="shop-remove-card" data-i="${i}" style="cursor:pointer;font-size:15px;padding:5px 13px">${cardById(d.id).name}${d.up ? '+' : ''}</span>`).join('')}</div>` : ''}
  </div></div></div>`;
}

function restHtml(state) {
  return `${scenery()}<div class="screen"><div class="choicewrap"><div class="choicepanel panel">
    <h2>A QUIET STALL</h2>
    <div class="sub">Steam, silence, and a moment to breathe. HP ${state.hp}/${state.maxHp}.</div>
    <div style="display:flex;gap:18px;justify-content:center">
      <button class="bigbtn" data-action="rest-heal">Rest — heal ${Math.round(state.maxHp * 0.3)} HP</button>
      <button class="bigbtn" data-action="rest-upgrade">Sharpen a recipe</button>
    </div>
    ${state.restUpgrading ? `<div class="sub" style="margin-top:18px">Click a card to upgrade it (+damage / +block):</div>
      <div class="deckchips">${state.deck.map((d, i) => `<span data-action="rest-upgrade-card" data-i="${i}" style="cursor:pointer;font-size:15px;padding:5px 13px;${d.up ? 'opacity:.4' : ''}">${cardById(d.id).name}${d.up ? '+' : ''}</span>`).join('')}</div>` : ''}
  </div></div></div>`;
}

function eventHtml(state) {
  const e = state.event;
  return `${scenery()}<div class="screen"><div class="choicewrap"><div class="choicepanel panel" style="max-width:760px">
    <h2>${e.title}</h2><div class="sub">${e.body}</div>
    ${e.result ? `<div class="sub" style="color:#ffd76a;font-size:20px">${e.result}</div>
      <button class="bigbtn" data-action="to-map">Back to street</button>`
      : `<div style="display:grid;gap:12px">${e.choices.map((c, i) =>
        `<button class="ghostbtn" data-action="event-choice" data-i="${i}" style="font-size:18px;padding:14px">${c.label}</button>`).join('')}</div>`}
  </div></div></div>`;
}

function endHtml(state, won) {
  const s = state.stats;
  return `${scenery()}<div class="screen"><div class="endscreen">
    <div class="huge">${won ? 'THE MOON IS FULL' : 'THE POT GOES COLD'}</div>
    <div class="screensub" style="font-size:21px">${won
      ? 'She licks the bowl clean and hangs your stall sign among the stars.'
      : 'The spirits scatter your ladles. The street will remember the smell.'}</div>
    <div class="statgrid">
      <div><b>${s.fights}</b><span>FIGHTS</span></div>
      <div><b>${s.kills}</b><span>SERVED</span></div>
      <div><b>${s.cardsPlayed}</b><span>CARDS PLAYED</span></div>
      <div><b>x${s.chainMax}</b><span>BEST CHAIN</span></div>
      <div><b>${state.deck.length}</b><span>FINAL DECK</span></div>
      <div><b>${state.relics.length}</b><span>RELICS</span></div>
    </div>
    <button class="bigbtn" data-action="restart">New run — new seed</button>
    <div class="screensub" style="margin-top:16px;font-size:15px">${state.hero.name} · seed ${state.seed} · ${s.goldEarned} gold earned</div>
  </div></div>`;
}

export function render(state) {
  let body = '';
  switch (state.screen) {
    case 'heroes': body = heroesHtml(state); break;
    case 'map': body = mapHtml(state); break;
    case 'battle': body = battleHtml(state); break;
    case 'reward': body = rewardHtml(state); break;
    case 'shop': body = shopHtml(state); break;
    case 'rest': body = restHtml(state); break;
    case 'event': body = eventHtml(state); break;
    case 'victory': body = endHtml(state, true); break;
    case 'defeat': body = endHtml(state, false); break;
    default: body = heroesHtml(state);
  }
  return topbar(state) + body;
}
