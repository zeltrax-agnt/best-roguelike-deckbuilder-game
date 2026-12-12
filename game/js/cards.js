// cards.js — the 42-card pool for Brass & Bloom, grouped by plan:
// pruning attacks, glasshouse defence, spore (poison) engines, and
// clockwork draw/energy combos. Every card is plain data; combat.js
// interprets the effect fields, so new cards need no new code.
'use strict';

const CARD_POOL = [
  // --- starter deck pieces (also draftable) ---
  { id:'prune',    name:'Pruning Shears', cost:1, type:'attack', rarity:'starter', icon:'✂', dmg:8,
    text:'Deal 8 damage.' },
  { id:'pane',     name:'Glass Pane',     cost:1, type:'skill',  rarity:'starter', icon:'▦', block:7,
    text:'Gain 7 Block.' },
  { id:'windup',   name:'Wind-Up Key',    cost:0, type:'skill',  rarity:'starter', icon:'⚿', gainEnergy:1, exhaust:true,
    text:'Gain 1 Energy. Exhaust.' },
  // --- attacks: direct pruning ---
  { id:'thornlash',name:'Thorn Lash',     cost:1, type:'attack', rarity:'common', icon:'🌿', dmg:5, hits:2,
    text:'Deal 5 damage twice.' },
  { id:'hedge',    name:'Hedge Trimmer',  cost:2, type:'attack', rarity:'common', icon:'✂', dmg:9, aoe:true,
    text:'Deal 9 damage to ALL enemies.' },
  { id:'sawblade', name:'Sawblade Bloom', cost:2, type:'attack', rarity:'uncommon', icon:'⚙', dmg:14,
    text:'Deal 14 damage.' },
  { id:'guillotine',name:'Topiary Guillotine', cost:3, type:'attack', rarity:'rare', icon:'🪓', dmg:26,
    text:'Deal 26 damage. The hedge never saw it coming.' },
  { id:'pinprick', name:'Pinprick',       cost:0, type:'attack', rarity:'common', icon:'📌', dmg:4, draw:1,
    text:'Deal 4 damage. Draw 1 card.' },
  { id:'glassshard',name:'Glass Shard',   cost:1, type:'attack', rarity:'common', icon:'◆', dmg:8, vuln:1,
    text:'Deal 8 damage. Apply 1 Vulnerable.' },
  { id:'steamjet', name:'Steam Jet',      cost:1, type:'attack', rarity:'common', icon:'♨', dmg:6, weak:1,
    text:'Deal 6 damage. Apply 1 Weak.' },
  { id:'overwind', name:'Overwind',       cost:1, type:'attack', rarity:'uncommon', icon:'🌀', dmg:10, selfDmg:3,
    text:'Deal 10 damage. Take 3 damage.' },
  { id:'brassfist',name:'Brass Fist',     cost:2, type:'attack', rarity:'uncommon', icon:'✊', dmg:8, block:8,
    text:'Deal 8 damage. Gain 8 Block.' },
  { id:'seedbomb', name:'Seed Bomb',      cost:2, type:'attack', rarity:'uncommon', icon:'💣', dmg:7, aoe:true, poison:2,
    text:'Deal 7 damage and 2 Poison to ALL enemies.' },
  { id:'harvest',  name:'Harvest Moon',   cost:2, type:'attack', rarity:'rare', icon:'🌙', dmg:6, perPoison:2,
    text:'Deal 6 damage, +2 for each Poison on the target.' },
  { id:'clockstrike',name:'Clockstrike',  cost:1, type:'attack', rarity:'uncommon', icon:'🕛', dmg:5, bonusIfFullEnergy:7,
    text:'Deal 5 damage. If you have 3 Energy, deal 7 more.' },
  { id:'ripvine',  name:'Ripvine',        cost:1, type:'attack', rarity:'common', icon:'🍃', dmg:6, drawIfKill:2,
    text:'Deal 6 damage. If it kills, draw 2 cards.' },
  // --- skills: glass, sap and shade ---
  { id:'ironbark', name:'Ironbark',       cost:2, type:'skill', rarity:'common', icon:'🪵', block:14,
    text:'Gain 14 Block.' },
  { id:'mistveil', name:'Mist Veil',      cost:1, type:'skill', rarity:'common', icon:'🌫', block:5, weakAll:1,
    text:'Gain 5 Block. ALL enemies gain 1 Weak.' },
  { id:'sapshield',name:'Sap Shield',     cost:1, type:'skill', rarity:'uncommon', icon:'🍯', block:7, retain:true,
    text:'Gain 7 Block. Retain.' },
  { id:'photosynth',name:'Photosynthesis',cost:1, type:'skill', rarity:'uncommon', icon:'☀', heal:6, exhaust:true,
    text:'Heal 6 HP. Exhaust.' },
  { id:'deepbreath',name:'Deep Breath',   cost:0, type:'skill', rarity:'common', icon:'🍃', draw:2, exhaust:true,
    text:'Draw 2 cards. Exhaust.' },
  { id:'compost',  name:'Compost Heap',   cost:1, type:'skill', rarity:'uncommon', icon:'♻', exhaustHand:true, gainEnergy:2, draw:1,
    text:'Exhaust your hand. Gain 2 Energy. Draw 1.' },
  { id:'graft',    name:'Grafting',       cost:1, type:'skill', rarity:'uncommon', icon:'🌱', str:2, exhaust:true,
    text:'Gain 2 Strength. Exhaust.' },
  { id:'pollinate',name:'Pollinate',      cost:0, type:'skill', rarity:'common', icon:'🐝', vulnAll:1, exhaust:true,
    text:'ALL enemies gain 1 Vulnerable. Exhaust.' },
  { id:'shadecloth',name:'Shade Cloth',   cost:1, type:'skill', rarity:'common', icon:'⛱', block:4, draw:1,
    text:'Gain 4 Block. Draw 1 card.' },
  { id:'rootwall', name:'Root Wall',      cost:3, type:'skill', rarity:'rare', icon:'🌳', block:24, thorns:3,
    text:'Gain 24 Block and 3 Thorns.' },
  { id:'dewcollect',name:'Dew Collector', cost:1, type:'skill', rarity:'common', icon:'💧', block:3, gainEnergy:1,
    text:'Gain 3 Block and 1 Energy.' },
  { id:'secondwind',name:'Second Wind',   cost:1, type:'skill', rarity:'uncommon', icon:'🌬', blockPerExhaust:3,
    text:'Gain 3 Block for each card in your Exhaust pile.' },
  { id:'seedvault',name:'Seed Vault',     cost:2, type:'skill', rarity:'rare', icon:'🫘', draw:3, block:6,
    text:'Draw 3 cards. Gain 6 Block.' },
  // --- spore / poison engine ---
  { id:'sporepuff',name:'Spore Puff',     cost:1, type:'skill', rarity:'common', icon:'🍄', poison:4,
    text:'Apply 4 Poison.' },
  { id:'mildew',   name:'Mildew Cloud',   cost:2, type:'skill', rarity:'uncommon', icon:'☁', poisonAll:3,
    text:'Apply 3 Poison to ALL enemies.' },
  { id:'venomsap', name:'Venom Sap',      cost:1, type:'attack', rarity:'common', icon:'🧪', dmg:4, poison:3,
    text:'Deal 4 damage. Apply 3 Poison.' },
  { id:'catalyst', name:'Catalyst',       cost:1, type:'skill', rarity:'rare', icon:'⚗', doublePoison:true, exhaust:true,
    text:'Double the target’s Poison. Exhaust.' },
  { id:'blight',   name:'Blight Bloom',   cost:2, type:'attack', rarity:'uncommon', icon:'🥀', dmg:5, poison:5, exhaust:true,
    text:'Deal 5 damage. Apply 5 Poison. Exhaust.' },
  // --- powers: the clockwork keeps ticking ---
  { id:'mainspring',name:'Mainspring',    cost:2, type:'power', rarity:'rare', icon:'⚙', power:'mainspring',
    text:'Power: at the start of your turn, gain 1 Energy.' },
  { id:'thorncoat',name:'Thorn Coat',     cost:1, type:'power', rarity:'uncommon', icon:'🌵', power:'thorns', thorns:3,
    text:'Power: gain 3 Thorns. Attackers take 3.' },
  { id:'sporeheart',name:'Spore Heart',   cost:2, type:'power', rarity:'uncommon', icon:'💚', power:'sporeheart',
    text:'Power: at the end of your turn, ALL enemies gain 2 Poison.' },
  { id:'glasscannon',name:'Glass Cannon',  cost:2, type:'power', rarity:'rare', icon:'🔭', power:'glasscannon', str:3,
    text:'Power: gain 3 Strength, lose 6 Max HP.' },
  { id:'everbloom',name:'Everbloom',      cost:3, type:'power', rarity:'rare', icon:'🌸', power:'everbloom', regen:4,
    text:'Power: heal 4 HP at the start of your turn.' },
  { id:'clockworkmind',name:'Clockwork Mind', cost:1, type:'power', rarity:'uncommon', icon:'🧠', power:'mind',
    text:'Power: draw 1 extra card each turn.' },
  { id:'fertilizer',name:'Fertilizer',    cost:1, type:'power', rarity:'common', icon:'🧴', power:'fert', str:1,
    text:'Power: gain 1 Strength.' },
  { id:'beehive',  name:'Beehive Hat',    cost:2, type:'power', rarity:'uncommon', icon:'🐝', power:'beehive',
    text:'Power: whenever you play a Skill, deal 3 to a random enemy.' },
];

function cardById(id) {
  return CARD_POOL.find(c => c.id === id);
}

// A deck entry is {id, up} so upgrades survive between rooms.
function makeCard(id, upgraded) {
  return { id, up: !!upgraded, uid: Math.random().toString(36).slice(2, 9) };
}

function cardDef(entry) {
  const base = cardById(entry.id);
  if (!entry.up) return base;
  const d = Object.assign({}, base);
  d.name = base.name + '+';
  if (d.dmg) d.dmg += 3;
  if (d.block) d.block += 3;
  if (d.poison) d.poison += 2;
  if (d.poisonAll) d.poisonAll += 2;
  if (d.heal) d.heal += 3;
  if (d.draw) d.draw += 1;
  d.text = upgradeText(base);
  return d;
}

function upgradeText(base) {
  return base.text
    .replace(/Deal (\d+)/, (m, n) => 'Deal ' + (+n + 3))
    .replace(/Gain (\d+) Block/, (m, n) => 'Gain ' + (+n + 3) + ' Block')
    .replace(/(\d+) Poison/, (m, n) => (+n + 2) + ' Poison')
    .replace(/Heal (\d+)/, (m, n) => 'Heal ' + (+n + 3))
    .replace(/Draw (\d+)/, (m, n) => 'Draw ' + (+n + 1));
}

function starterDeck() {
  const ids = ['prune','prune','prune','prune','pane','pane','pane','pane','windup','thornlash'];
  return ids.map(id => makeCard(id));
}

function draftableCards() {
  return CARD_POOL.filter(c => c.rarity !== 'starter');
}

function rarityWeight(rarity, elite) {
  if (rarity === 'rare') return elite ? 22 : 7;
  if (rarity === 'uncommon') return elite ? 44 : 34;
  return elite ? 34 : 59;
}

function rollCardReward(rng, elite) {
  const pool = draftableCards();
  const picks = [];
  while (picks.length < 3) {
    let total = 0;
    for (const c of pool) total += rarityWeight(c.rarity, elite);
    let roll = rng() * total;
    let chosen = pool[0];
    for (const c of pool) { roll -= rarityWeight(c.rarity, elite); if (roll <= 0) { chosen = c; break; } }
    if (!picks.some(p => p.id === chosen.id)) picks.push(makeCard(chosen.id));
  }
  return picks;
}

function cardPrice(entry) {
  const r = cardById(entry.id).rarity;
  return r === 'rare' ? 150 : r === 'uncommon' ? 90 : 55;
}
