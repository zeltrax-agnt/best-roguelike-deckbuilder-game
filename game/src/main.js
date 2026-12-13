// MOONSOUP boot and input: mouse clicks, card hover forecast, keyboard
// play (1-9, E/Space), and routing between map, battle and room screens.
import { sfx } from './audio.js';
import { cardValues, endTurn, playCard, startBattle } from './combat.js';
import { render } from './render.js';
import { openEvent, openRest, openShop, openTreasure } from './rooms.js';
import { applyShot } from './shots.js';
import { encounterFor, gainRelic, heal, newRun, openNodes, startRun } from './state.js';

const frame = document.getElementById('frame');
const params = new URLSearchParams(location.search);
const seed = Number(params.get('seed')) || Math.floor(Math.random() * 900000 + 100000);
let state = newRun(seed);
const shot = params.get('shot');
if (shot) applyShot(state, shot);

function fitStage() {
  const scale = Math.min(innerWidth / 1280, innerHeight / 720);
  frame.style.transform = `scale(${scale})`;
}
addEventListener('resize', fitStage);
fitStage();

let floatTimer = null;
function draw() {
  frame.innerHTML = render(state);
  if (state.battle && state.battle.floats.length) {
    clearTimeout(floatTimer);
    floatTimer = setTimeout(() => {
      if (state.battle) {
        state.battle.floats = [];
        state.battle.enemies.forEach((e) => { e.hitFlash = false; });
        draw();
      }
    }, 1100);
  }
}

function enterNode(row, index) {
  if (row !== state.atRow + 1 || !openNodes(state).includes(index)) return;
  const node = state.map[row][index];
  node.done = true;
  state.atRow = row;
  state.atCol = index;
  if (node.type === 'fight' || node.type === 'elite' || node.type === 'boss') {
    startBattle(state, node, encounterFor(state, node));
  } else if (node.type === 'shop') openShop(state);
  else if (node.type === 'rest') openRest(state);
  else if (node.type === 'treasure') openTreasure(state);
  else openEvent(state);
  draw();
}

function tryPlay(handIndex, targetIndex = -1) {
  const before = state.battle ? state.battle.chain : 0;
  const hpBefore = state.hp;
  if (playCard(state, handIndex, targetIndex)) {
    sfx.play();
    if (state.battle && state.battle.chain >= 2 && state.battle.chain > before) sfx.chain(state.battle.chain);
    else sfx.hit();
    if (state.screen === 'victory') sfx.win();
    if (state.screen === 'reward') sfx.coin();
  }
  if (state.hp < hpBefore) sfx.hurt();
  draw();
}

const actions = {
  hero: (el) => { startRun(state, el.dataset.id); sfx.coin(); draw(); },
  node: (el) => enterNode(Number(el.dataset.row), Number(el.dataset.i)),
  card: (el) => {
    const i = Number(el.dataset.i);
    const inst = state.battle.hand[i];
    const v = cardValues(inst);
    const needsTarget = (v.dmg || v.simmer || v.tender) && !v.aoe && !v.tenderAll;
    const living = state.battle.enemies.filter((e) => e.hp > 0);
    if (needsTarget && living.length > 1 && state.battle.selected !== i) {
      state.battle.selected = i;
      state.msg = `Pick a target for ${v.name} — the forecast is on each spirit.`;
      draw();
    } else {
      const target = living.length === 1 ? state.battle.enemies.indexOf(living[0]) : -1;
      tryPlay(i, target);
    }
  },
  target: (el) => {
    if (state.battle && state.battle.selected >= 0) {
      tryPlay(state.battle.selected, Number(el.dataset.i));
    }
  },
  'end-turn': () => {
    const hpBefore = state.hp;
    endTurn(state);
    if (state.hp < hpBefore) sfx.hurt(); else sfx.block();
    if (state.screen === 'defeat') sfx.lose();
    if (state.screen === 'reward') sfx.coin();
    draw();
  },
  'reward-card': (el) => {
    const id = state.reward.cards[Number(el.dataset.i)];
    state.deck.push({ id, up: false });
    if (state.reward.relic) gainRelic(state, state.reward.relic);
    state.msg = 'Drafted. The street climbs on — pick the next stall.';
    state.screen = 'map';
    sfx.coin();
    draw();
  },
  'reward-skip': () => {
    if (state.reward.relic) gainRelic(state, state.reward.relic);
    state.msg = 'Lean deck, sharp flavours. Pick the next stall.';
    state.screen = 'map';
    draw();
  },
  'shop-card': (el) => {
    const item = state.shop.cards[Number(el.dataset.i)];
    if (!item.sold && state.gold >= item.price) {
      state.gold -= item.price;
      item.sold = true;
      state.deck.push({ id: item.id, up: false });
      sfx.coin();
    }
    draw();
  },
  'shop-relic': () => {
    if (state.shop.relic && state.gold >= state.shop.relicPrice) {
      state.gold -= state.shop.relicPrice;
      gainRelic(state, state.shop.relic);
      state.shop.relic = null;
      sfx.coin();
    }
    draw();
  },
  'shop-heal': () => {
    if (state.gold >= state.shop.healPrice) {
      state.gold -= state.shop.healPrice;
      heal(state, 18);
      sfx.coin();
    }
    draw();
  },
  'shop-remove': () => { state.shop.removing = !state.shop.removing; draw(); },
  'shop-remove-card': (el) => {
    if (state.gold >= state.shop.removePrice && state.deck.length > 5) {
      state.gold -= state.shop.removePrice;
      state.deck.splice(Number(el.dataset.i), 1);
      state.shop.removing = false;
      sfx.coin();
    }
    draw();
  },
  'rest-heal': () => {
    heal(state, Math.round(state.maxHp * 0.3));
    state.msg = 'Rested and steaming. Pick the next stall.';
    state.screen = 'map';
    draw();
  },
  'rest-upgrade': () => { state.restUpgrading = true; draw(); },
  'rest-upgrade-card': (el) => {
    const card = state.deck[Number(el.dataset.i)];
    if (card && !card.up) {
      card.up = true;
      state.restUpgrading = false;
      state.msg = 'Recipe sharpened. Pick the next stall.';
      state.screen = 'map';
      sfx.coin();
    }
    draw();
  },
  'event-choice': (el) => {
    state.event.result = state.event.choices[Number(el.dataset.i)].run(state);
    sfx.coin();
    draw();
  },
  'to-map': () => {
    state.msg = 'Back on the street. Pick the next glowing stall.';
    state.screen = 'map';
    draw();
  },
  restart: () => {
    state = newRun(Math.floor(Math.random() * 900000 + 100000));
    draw();
  },
};

frame.addEventListener('click', (event) => {
  const el = event.target.closest('[data-action]');
  if (el && actions[el.dataset.action]) actions[el.dataset.action](el);
});

frame.addEventListener('mouseover', (event) => {
  if (!state.battle || state.screen !== 'battle') return;
  const el = event.target.closest('[data-action="card"]');
  const hover = el ? Number(el.dataset.i) : -1;
  if (hover !== state.battle.hover) {
    state.battle.hover = hover;
    draw();
  }
});

addEventListener('keydown', (event) => {
  if (state.screen !== 'battle' || !state.battle) return;
  if (event.key >= '1' && event.key <= '9') {
    const i = Number(event.key) - 1;
    if (state.battle.hand[i]) actions.card({ dataset: { i: String(i) } });
  } else if (event.key.toLowerCase() === 'e' || event.key === ' ') {
    event.preventDefault();
    actions['end-turn']();
  }
});

draw();
