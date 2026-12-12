// map.js — the greenhouse route: nine branching floors of rooms that
// end at Mother Gearbloom. Every floor offers a real choice of risk:
// battle, elite, rest, shop, or a strange event among the panes.
'use strict';

const ROOM_META = {
  battle: { icon:'⚔', label:'Battle', color:'#e05252' },
  elite:  { icon:'👑', label:'Elite',  color:'#f2a541' },
  rest:   { icon:'🔥', label:'Rest',   color:'#5fd48a' },
  shop:   { icon:'🪙', label:'Shop',   color:'#f7c948' },
  event:  { icon:'❓', label:'Event',  color:'#9a7fe0' },
  boss:   { icon:'🌸', label:'BOSS',   color:'#ff7fa5' },
};

const MAP_FLOORS = 9;

function generateMap(rng) {
  const floors = [];
  for (let f = 0; f < MAP_FLOORS; f++) {
    const width = f === 0 ? 3 : 3 + (rng() < 0.45 ? 1 : 0);
    const row = [];
    for (let i = 0; i < width; i++) {
      row.push({ id:`f${f}n${i}`, floor:f, col:i, type:roomTypeFor(rng, f), next:[], done:false });
    }
    floors.push(row);
  }
  floors.push([{ id:'boss', floor:MAP_FLOORS, col:0, type:'boss', next:[], done:false }]);
  for (let f = 0; f < floors.length - 1; f++) {
    const row = floors[f], nextRow = floors[f + 1];
    for (const node of row) {
      const targets = new Set();
      const centre = Math.round(node.col * (nextRow.length - 1) / Math.max(1, row.length - 1));
      targets.add(Math.min(nextRow.length - 1, Math.max(0, centre)));
      if (rng() < 0.55) targets.add(Math.min(nextRow.length - 1, Math.max(0, centre + (rng() < 0.5 ? -1 : 1))));
      node.next = [...targets].map(i => nextRow[i].id);
    }
    // guarantee every next node is reachable from somewhere
    for (const n of nextRow) {
      if (!row.some(r => r.next.includes(n.id))) {
        row[Math.floor(rng() * row.length)].next.push(n.id);
      }
    }
  }
  return floors;
}

function roomTypeFor(rng, floor) {
  if (floor === 0) return 'battle';
  if (floor === MAP_FLOORS - 1) return 'rest';
  const roll = rng();
  if (floor >= 2 && roll < 0.16) return 'elite';
  if (roll < 0.30) return 'event';
  if (roll < 0.42) return 'rest';
  if (roll < 0.54) return 'shop';
  return 'battle';
}

function findNode(map, id) {
  for (const row of map) for (const n of row) if (n.id === id) return n;
  return null;
}

function reachableNodes(run) {
  if (!run.currentNode) return run.map[0];
  const cur = findNode(run.map, run.currentNode);
  return cur.next.map(id => findNode(run.map, id)).filter(Boolean);
}

function nodePosition(node, rowWidth) {
  const x = rowWidth === 1 ? 50 : 14 + node.col * (72 / (rowWidth - 1));
  const y = 94 - node.floor * (88 / MAP_FLOORS);
  return { x, y };
}
