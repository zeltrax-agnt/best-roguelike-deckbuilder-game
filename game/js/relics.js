// relics.js — fourteen brass-and-bloom relics. Each hooks one clear
// moment (combat start, card played, kill, rest, shop) so a run bends
// around what it finds.
'use strict';

const RELIC_POOL = [
  { id:'brassheart', icon:'⚙', name:'Brass Heart',      text:'Start each combat with 8 Block.' },
  { id:'sunlens',    icon:'☀', name:'Sun Lens',         text:'Your first Attack each combat deals +6.' },
  { id:'dewdrop',    icon:'💧', name:'Dewdrop Vial',     text:'Heal 4 HP after each combat.' },
  { id:'seedpouch',  icon:'🫘', name:'Seed Pouch',       text:'Start each combat with 1 extra Energy.' },
  { id:'thornring',  icon:'🌵', name:'Thorn Ring',       text:'Gain 2 Thorns in every combat.' },
  { id:'sporejar',   icon:'🍄', name:'Spore Jar',        text:'ALL enemies start combat with 3 Poison.' },
  { id:'ledger',     icon:'📒', name:'Gardener’s Ledger',text:'Earn 25% more gold.' },
  { id:'glassboots', icon:'👢', name:'Glass Boots',      text:'Draw 6 cards on turn 1 instead of 5.' },
  { id:'beeswax',    icon:'🍯', name:'Beeswax Seal',     text:'Gain 12 Max HP. Heal 12 now.' },
  { id:'moonwater',  icon:'🌙', name:'Moonwater',        text:'Resting heals 50% instead of 30%.' },
  { id:'pruningsaw', icon:'🪚', name:'Pruning Saw',      text:'Elites drop an extra relic choice.' },
  { id:'clockflower',icon:'🌸', name:'Clockflower',      text:'Every 3rd card you play each turn is free.' },
  { id:'ironpot',    icon:'🪴', name:'Iron Flowerpot',   text:'Block no longer expires at turn start (keep half).' },
  { id:'goldenbee',  icon:'🐝', name:'Golden Bee',       text:'Shop prices are 25% lower.' },
];

function relicById(id) {
  return RELIC_POOL.find(r => r.id === id);
}

function hasRelic(run, id) {
  return run.relics.includes(id);
}

function rollRelicChoices(rng, run, count) {
  const left = RELIC_POOL.filter(r => !run.relics.includes(r.id));
  const picks = [];
  while (picks.length < Math.min(count, left.length)) {
    const r = left[Math.floor(rng() * left.length)];
    if (!picks.includes(r)) picks.push(r);
  }
  return picks;
}

function gainRelic(run, id) {
  if (hasRelic(run, id)) return;
  run.relics.push(id);
  if (id === 'beeswax') { run.maxHp += 12; run.hp = Math.min(run.maxHp, run.hp + 12); }
}

function goldReward(run, base) {
  return Math.round(base * (hasRelic(run, 'ledger') ? 1.25 : 1));
}

function shopPrice(run, base) {
  return Math.round(base * (hasRelic(run, 'goldenbee') ? 0.75 : 1));
}
