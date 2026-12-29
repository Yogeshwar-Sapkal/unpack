'use strict';
// Where things can go in each room. Pure data and functions, no page access.
// A surface is the area an item's bottom centre may rest on: a line when y1 === y2.
const ANYWHERE = ['shelf', 'bed', 'table', 'desk', 'floor'];
const line = (kind, x1, x2, y) => ({ kind, x1, x2, y1: y, y2: y });
const area = (kind, x1, x2, y1, y2) => ({ kind, x1, x2, y1, y2 });

// The toy from age 6 and the paper rocket stay with Ollie.
const rabbit = { id: 'rabbit', name: 'Biscuit', w: 42, h: 63, on: ANYWHERE };
const rocket = { id: 'rocket', name: 'paper rocket', w: 38, h: 52, on: ANYWHERE };

// Item order is the order they come out of the box; spots are where they land.
const ROOMS = {
  6: {
    age: 6,
    surfaces: {
      shelfTop: line('shelf', 182, 348, 190),
      shelfLow: line('shelf', 182, 348, 290),
      bed:      line('bed', 18, 144, 470),
      table:    line('table', 152, 196, 488),
      desk:     line('desk', 200, 290, 462),
      wall:     area('wall', 4, 356, 130, 420),
      floor:    area('floor', 4, 356, 545, 632),
    },
    items: [
      rabbit,
      { id: 'blocks',     name: 'building blocks', w: 46, h: 40, on: ANYWHERE },
      { id: 'pyjamas',    name: 'pyjamas',         w: 48, h: 24, on: ANYWHERE, home: { kind: 'bed', hint: 'bed' } },
      { id: 'trex',       name: 'toy T-rex',       w: 54, h: 45, on: ANYWHERE },
      { id: 'poster',     name: 'dinosaur poster', w: 64, h: 85, on: ['wall'] },
      { id: 'books',      name: 'picture books',   w: 46, h: 30, on: ANYWHERE },
      { id: 'nightlight', name: 'night light',     w: 36, h: 40, on: ANYWHERE, home: { kind: 'table', hint: 'table' } },
      { id: 'crayons',    name: 'crayons',         w: 38, h: 39, on: ANYWHERE },
      { id: 'boots',      name: 'rain boots',      w: 52, h: 38, on: ANYWHERE, home: { kind: 'floor', hint: 'door', minX: 278, maxY: 590 } },
      rocket,
    ],
    spots: [[110, 570], [250, 570], [110, 628], [250, 628], [40, 570],
            [40, 628], [320, 570], [180, 628], [180, 570], [320, 628]],
    lamp: 'nightlight',
  },
  11: {
    age: 11,
    surfaces: {
      shelfTop:  line('shelf', 206, 354, 190),
      shelfLow:  line('shelf', 206, 354, 285),
      shelfLeft: line('shelf', 14, 170, 340),
      bed:       line('bed', 10, 128, 470),
      desk:      line('desk', 140, 286, 455),
      wall:      area('wall', 4, 356, 140, 420),
      floor:     area('floor', 4, 356, 545, 632),
    },
    items: [
      rabbit,
      rocket,
      { id: 'telescope',  name: 'telescope',        w: 54, h: 84, on: ['floor'], home: { kind: 'floor', hint: 'window', maxX: 190, maxY: 600 } },
      { id: 'globe',      name: 'globe',            w: 40, h: 52, on: ANYWHERE },
      { id: 'spacebooks', name: 'space books',      w: 44, h: 34, on: ANYWHERE },
      { id: 'planets',    name: 'hanging planets',  w: 56, h: 60, on: ['wall'] },
      { id: 'lamp',       name: 'desk lamp',        w: 36, h: 50, on: ANYWHERE, home: { kind: 'desk', hint: 'desk' } },
      { id: 'walkies',    name: 'walkie-talkies',   w: 42, h: 40, on: ANYWHERE },
      { id: 'starchart',  name: 'star chart',       w: 70, h: 56, on: ['wall'] },
      { id: 'pyjamas',    name: 'pyjamas',          w: 48, h: 24, on: ANYWHERE },
      { id: 'lander',     name: 'moon lander',      w: 46, h: 40, on: ANYWHERE },
      { id: 'bag',        name: 'school bag',       w: 42, h: 48, on: ANYWHERE, home: { kind: 'floor', hint: 'door', minX: 270, maxY: 590 } },
    ],
    spots: [[30, 550], [30, 632], [270, 550], [330, 550], [90, 632], [210, 550],
            [150, 550], [150, 632], [215, 632], [280, 632], [332, 632], [90, 550]],
    lamp: 'lamp',
    daily: true,
  },
};

const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
// Small surfaces still take slightly wider items, centred.
const fits = (item, s) => item.on.includes(s.kind) && item.w <= s.x2 - s.x1 + 12;

// The nearest resting place this item is allowed to use.
function snap(room, item, x, y) {
  let best = null;
  for (const [name, s] of Object.entries(room.surfaces)) {
    if (!fits(item, s)) continue;
    const lo = s.x1 + item.w / 2, hi = s.x2 - item.w / 2;
    const sx = lo > hi ? (s.x1 + s.x2) / 2 : clamp(x, lo, hi);
    const sy = clamp(y, s.y1, s.y2);
    const d = Math.hypot(sx - x, sy - y);
    if (!best || d < best.d) best = { x: Math.round(sx), y: Math.round(sy), on: name, d };
  }
  return best;
}

function isHome(room, item, pos) {
  const h = item.home;
  if (!h) return true;
  if (!pos || room.surfaces[pos.on].kind !== h.kind) return false;
  return (h.minX === undefined || pos.x >= h.minX) && (h.maxX === undefined || pos.x <= h.maxX)
    && (h.maxY === undefined || pos.y <= h.maxY);
}
