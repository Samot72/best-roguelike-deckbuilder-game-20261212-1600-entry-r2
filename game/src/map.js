// The route: twelve carriages from your berth to the locomotive, three
// lanes wide, branching like junctions. Pure data + a seeded generator;
// main.js renders it and walks it. Node kinds: combat, elite, rest,
// shop, event, boss. The last carriage is always the Engine Heart, and
// the two before it always offer a berth and a trolley.

export function mulberry32(seed) {
  let a = seed >>> 0;
  return function rng() {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export const FLOORS = 12;

function kindFor(floor, rng) {
  if (floor === 1) return 'combat';
  const roll = rng();
  if (floor >= 5 && roll < 0.14) return 'elite';
  if (roll < 0.52) return 'combat';
  if (roll < 0.66) return 'event';
  if (roll < 0.82) return 'rest';
  return 'shop';
}

// Returns rows[floor] = [{id, floor, lane, kind, next:[ids]}].
// Floor 0 is the start berth, floor FLOORS is the boss.
export function generateMap(rng) {
  const rows = [];
  let id = 0;
  rows.push([{ id: id++, floor: 0, lane: 1, kind: 'start', next: [] }]);
  for (let floor = 1; floor < FLOORS; floor++) {
    const lanes = floor === FLOORS - 1 ? [1] : [0, 1, 2].filter(() => rng() > 0.18);
    if (!lanes.includes(1)) lanes.push(1);
    const row = lanes.sort().map((lane) => ({
      id: id++, floor, lane, kind: kindFor(floor, rng), next: [],
    }));
    rows.push(row);
  }
  rows.push([{ id: id++, floor: FLOORS, lane: 1, kind: 'boss', next: [] }]);

  // Guarantee a rest and a shop in the two carriages before the boss so
  // every run can prepare, and at least one elite worth hunting mid-run.
  const preBoss = rows[FLOORS - 2];
  if (preBoss.length) preBoss[0].kind = 'rest';
  if (preBoss.length > 1) preBoss[preBoss.length - 1].kind = 'shop';
  const mid = rows[6];
  if (mid.length && !rows.flat().some((n) => n.kind === 'elite')) mid[0].kind = 'elite';

  // Wire each node to the nearest one or two nodes in the next carriage.
  for (let floor = 0; floor < FLOORS; floor++) {
    const nextRow = rows[floor + 1];
    for (const node of rows[floor]) {
      const sorted = [...nextRow].sort(
        (a, b) => Math.abs(a.lane - node.lane) - Math.abs(b.lane - node.lane));
      node.next = sorted.slice(0, floor === 0 ? nextRow.length : (rng() > 0.45 ? 2 : 1))
        .map((n) => n.id);
    }
    // No orphan carriages: every next node needs an incoming rail.
    for (const target of nextRow) {
      if (!rows[floor].some((n) => n.next.includes(target.id))) {
        const nearest = [...rows[floor]].sort(
          (a, b) => Math.abs(a.lane - target.lane) - Math.abs(b.lane - target.lane))[0];
        nearest.next.push(target.id);
      }
    }
  }
  return rows;
}

export function nodeById(rows, id) {
  for (const row of rows) for (const n of row) if (n.id === id) return n;
  return null;
}
