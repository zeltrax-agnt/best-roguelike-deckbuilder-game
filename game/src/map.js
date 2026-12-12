// map.js — the road up the lighthouse: a branching map of rooms that ends at the boss.
// Nine floors. Each floor has 3-4 rooms; lines show where each room leads, so the player
// chooses a route (safe rests, greedy elites, a shop before the top) instead of walking a corridor.

export const ROOM_KINDS = {
  battle: { icon: '⚔️', label: 'Battle',  color: '#ff7a59' },
  elite:  { icon: '👹', label: 'Elite',   color: '#ff5252' },
  rest:   { icon: '🔥', label: 'Rest',    color: '#ffb74d' },
  shop:   { icon: '🪙', label: 'Shop',    color: '#ffd54f' },
  event:  { icon: '❓', label: 'Event',   color: '#4dd0c4' },
  boss:   { icon: '💀', label: 'BOSS',    color: '#f48fb1' },
  start:  { icon: '🏮', label: 'Shore',   color: '#a5d6a7' },
};

const FLOOR_PLANS = [
  ['battle', 'battle', 'battle'],
  ['battle', 'event', 'battle', 'shop'],
  ['event', 'battle', 'rest'],
  ['battle', 'elite', 'battle', 'event'],
  ['shop', 'battle', 'event'],
  ['elite', 'battle', 'rest', 'battle'],
  ['battle', 'event', 'elite'],
  ['rest', 'rest', 'shop'],
];

export function generateMap(rng) {
  const floors = [];
  const start = { id: 'start', kind: 'start', floor: -1, x: 0.5, next: [], done: true };
  floors.push([start]);
  FLOOR_PLANS.forEach((plan, floor) => {
    const shuffled = rng.shuffle(plan.slice());
    const rooms = shuffled.map((kind, i) => ({
      id: `f${floor}-${i}`, kind, floor,
      x: (i + 0.5) / shuffled.length + rng.range(-0.03, 0.03),
      next: [], done: false,
    }));
    floors.push(rooms);
  });
  const boss = { id: 'boss', kind: 'boss', floor: FLOOR_PLANS.length, x: 0.5, next: [], done: false };
  floors.push([boss]);

  // Link each room to the 1-2 nearest rooms on the floor above; then guarantee every
  // room above has at least one way in, so no node is stranded.
  for (let f = 0; f < floors.length - 1; f++) {
    const here = floors[f], above = floors[f + 1];
    for (const room of here) {
      const sorted = above.slice().sort((a, b) => Math.abs(a.x - room.x) - Math.abs(b.x - room.x));
      room.next.push(sorted[0].id);
      if (sorted[1] && rng.chance(0.45)) room.next.push(sorted[1].id);
    }
    for (const room of above) {
      if (!here.some((r) => r.next.includes(room.id))) {
        const nearest = here.slice().sort((a, b) => Math.abs(a.x - room.x) - Math.abs(b.x - room.x))[0];
        nearest.next.push(room.id);
      }
    }
  }
  const byId = {};
  for (const floor of floors) for (const room of floor) byId[room.id] = room;
  return { floors, byId, currentId: 'start' };
}

export function reachableRooms(map) {
  return map.byId[map.currentId].next.map((id) => map.byId[id]);
}
