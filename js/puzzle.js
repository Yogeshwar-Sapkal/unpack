'use strict';
// Ollie's daily wishes. A hidden arrangement is made first and the wishes are read
// off it, so every set of wishes can be granted.
const WISH_MIX = { next: 2, left: 1, above: 2, on: 1, apart: 1 };

function randomFrom(seed) {
  let h = 2166136261;
  for (const c of seed) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  return () => {
    h = (h + 0x6D2B79F5) | 0;
    let t = Math.imul(h ^ (h >>> 15), 1 | h);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
function shuffle(list, rand) {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// Places the movable things on furniture without overlapping.
function arrange(room, rand) {
  const rows = Object.fromEntries(Object.entries(room.surfaces)
    .filter(([, s]) => s.y1 === s.y2).map(([name]) => [name, []]));
  const width = list => list.reduce((sum, i) => sum + i.w, 0);
  const movable = room.items.filter(i => i.on.includes('desk') && !i.home);
  // The desk lamp is always on the desk.
  for (const item of room.items.filter(i => i.home && i.home.kind === 'desk')) rows.desk.push(item);
  for (const item of shuffle(movable, rand)) {
    const open = Object.keys(rows).filter(n => width(rows[n]) + item.w <= room.surfaces[n].x2 - room.surfaces[n].x1);
    rows[open[Math.floor(rand() * open.length)]].push(item);
  }
  const at = {};
  for (const [name, row] of Object.entries(rows)) {
    const s = room.surfaces[name];
    let spare = s.x2 - s.x1 - width(row);
    const gap = () => { const g = Math.min(spare, Math.floor(rand() * 9)); spare -= g; return g; };
    let x = s.x1 + Math.floor(rand() * Math.max(0, spare - 8 * row.length));
    spare -= x - s.x1;
    for (const item of shuffle(row, rand)) {
      x += gap();
      at[item.id] = { x: Math.round(x + item.w / 2), y: s.y1, on: name };
      x += item.w;
    }
  }
  // Things that hang on the wall get a height of their own.
  room.items.filter(i => i.on.length === 1 && i.on[0] === 'wall').forEach((item, n) => {
    at[item.id] = { x: 60 + n * 70, y: 160 + Math.floor(rand() * 250), on: 'wall' };
  });
  return at;
}

function wishMet(room, wish, at) {
  const a = at[wish.a], b = at[wish.b];
  const off = p => p && p.on !== 'floor';
  if (wish.type === 'on') return !!a && room.surfaces[a.on].kind === wish.kind;
  if (!off(a) || !off(b)) return false;
  const together = a.on === b.on && a.on !== 'wall';
  const size = id => room.items.find(i => i.id === id).w;
  switch (wish.type) {
    case 'next':  return together && Math.abs(a.x - b.x) <= (size(wish.a) + size(wish.b)) / 2 + 22;
    case 'left':  return together && a.x < b.x;
    case 'above': return a.y <= b.y - 40;
    case 'apart': return a.on !== b.on;
    default:      return false;
  }
}

function candidates(room, at) {
  const ids = Object.keys(at);
  const out = [];
  for (const a of ids) {
    if (at[a].on !== 'wall' && !room.items.find(i => i.id === a).home) {
      out.push({ type: 'on', a, kind: room.surfaces[at[a].on].kind });
    }
    for (const b of ids) {
      if (a === b) continue;
      for (const type of ['next', 'left', 'above', 'apart']) {
        const wish = { type, a, b };
        // Two wall things can't share furniture, so "apart" would mean nothing.
        if (type === 'apart' && (at[a].on === 'wall' || at[b].on === 'wall')) continue;
        if (wishMet(room, wish, at)) out.push(wish);
      }
    }
  }
  return out;
}

function makePuzzle(room, seed) {
  const rand = randomFrom(seed);
  for (let attempt = 0; attempt < 200; attempt++) {
    const solution = arrange(room, rand);
    const pool = shuffle(candidates(room, solution), rand);
    const wishes = [], pairs = new Set(), uses = {};
    for (const [type, count] of Object.entries(WISH_MIX)) {
      let have = 0;
      for (const w of pool) {
        if (have === count) break;
        const ids = [w.a, w.b].filter(Boolean);
        const pair = [...ids].sort().join('+');
        if (w.type !== type || pairs.has(pair) || ids.some(id => uses[id] >= 3)) continue;
        pairs.add(pair);
        ids.forEach(id => { uses[id] = (uses[id] || 0) + 1; });
        wishes.push(w);
        have++;
      }
    }
    if (wishes.length === Object.values(WISH_MIX).reduce((a, b) => a + b)) {
      return { solution, wishes: shuffle(wishes, rand) };
    }
  }
  throw new Error('No puzzle for ' + seed);
}

function wishText(room, w) {
  const name = id => room.items.find(i => i.id === id).name;
  const A = name(w.a).replace(/^./, c => c.toUpperCase());
  if (w.type === 'on') return `${A} on ${w.kind === 'shelf' ? 'a shelf' : 'the ' + w.kind}`;
  return {
    next: `${A} right next to ${name(w.b)}`,
    left: `${A} to the left of ${name(w.b)}, on the same furniture`,
    above: `${A} higher up than ${name(w.b)}`,
    apart: `${A} and ${name(w.b)} on different furniture`,
  }[w.type];
}
