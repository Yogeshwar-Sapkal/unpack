'use strict';
// Where things can go. Pure data and functions, no page access.
// A surface is the area an item's bottom centre may rest on: a line when y1 === y2.
const SURFACES = {
  shelfTop: { kind: 'shelf', x1: 182, x2: 348, y1: 190, y2: 190 },
  shelfLow: { kind: 'shelf', x1: 182, x2: 348, y1: 290, y2: 290 },
  bed:      { kind: 'bed',   x1: 18,  x2: 144, y1: 470, y2: 470 },
  table:    { kind: 'table', x1: 152, x2: 196, y1: 488, y2: 488 },
  desk:     { kind: 'desk',  x1: 200, x2: 290, y1: 462, y2: 462 },
  wall:     { kind: 'wall',  x1: 4,   x2: 356, y1: 130, y2: 420 },
  floor:    { kind: 'floor', x1: 4,   x2: 356, y1: 545, y2: 632 },
};

const ANYWHERE = ['shelf', 'bed', 'table', 'desk', 'floor'];
// Order here is the order they come out of the box.
const ITEMS = [
  { id: 'rabbit',     name: 'Biscuit the rabbit', w: 42, h: 63, on: ANYWHERE },
  { id: 'blocks',     name: 'building blocks',    w: 46, h: 40, on: ANYWHERE },
  { id: 'pyjamas',    name: 'pyjamas',            w: 48, h: 24, on: ANYWHERE, home: { kind: 'bed', hint: 'bed' } },
  { id: 'trex',       name: 'toy T-rex',          w: 54, h: 45, on: ANYWHERE },
  { id: 'poster',     name: 'dinosaur poster',    w: 64, h: 85, on: ['wall'] },
  { id: 'books',      name: 'picture books',      w: 46, h: 30, on: ANYWHERE },
  { id: 'nightlight', name: 'night light',        w: 36, h: 40, on: ANYWHERE, home: { kind: 'table', hint: 'table' } },
  { id: 'crayons',    name: 'crayons',            w: 38, h: 39, on: ANYWHERE },
  { id: 'boots',      name: 'rain boots',         w: 52, h: 38, on: ANYWHERE, home: { kind: 'floor', hint: 'door', minX: 278, maxY: 590 } },
  { id: 'rocket',     name: 'paper rocket',       w: 38, h: 52, on: ANYWHERE },
];

// Where items land when they come out of the box.
const UNBOX_SPOTS = [
  [110, 570], [250, 570], [110, 628], [250, 628], [40, 570],
  [40, 628], [320, 570], [180, 628], [180, 570], [320, 628],
];

const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));

// The nearest resting place this item is allowed to use.
function snap(item, x, y) {
  let best = null;
  for (const [name, s] of Object.entries(SURFACES)) {
    if (!item.on.includes(s.kind)) continue;
    const half = item.w / 2;
    // Small surfaces still take slightly wider items, centred.
    if (item.w > s.x2 - s.x1 + 12) continue;
    const lo = s.x1 + half, hi = s.x2 - half;
    const sx = lo > hi ? (s.x1 + s.x2) / 2 : clamp(x, lo, hi);
    const sy = clamp(y, s.y1, s.y2);
    const d = Math.hypot(sx - x, sy - y);
    if (!best || d < best.d) best = { x: Math.round(sx), y: Math.round(sy), on: name, d };
  }
  return best;
}

function isHome(item, pos) {
  const h = item.home;
  if (!h) return true;
  if (!pos || SURFACES[pos.on].kind !== h.kind) return false;
  return (h.minX === undefined || pos.x >= h.minX) && (h.maxY === undefined || pos.y <= h.maxY);
}
