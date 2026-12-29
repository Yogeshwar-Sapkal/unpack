// Checks that every day's wishes can really be granted. Run: node tests/puzzle.js
const fs = require('fs');
const path = require('path');
const assert = require('assert');
const src = ['rules.js', 'puzzle.js'].map(f => fs.readFileSync(path.join(__dirname, '..', 'js', f), 'utf8')).join('\n');
const { ROOMS, makePuzzle, wishMet, snap, isHome } = new Function(src + '; return { ROOMS, makePuzzle, wishMet, snap, isHome };')();

const room = ROOMS[11];
const seen = new Set();
let onFloor = 0;
for (let day = 0; day < 3000; day++) {
  const { solution, wishes } = makePuzzle(room, `seed-${day}`);
  assert.strictEqual(wishes.length, 7);
  seen.add(JSON.stringify(wishes));
  for (const [id, p] of Object.entries(solution)) {
    const t = snap(room, room.items.find(i => i.id === id), p.x, p.y);
    assert.deepStrictEqual({ x: t.x, y: t.y, on: t.on }, p, `seed ${day}: ${id} cannot rest where the answer puts it`);
    const item = room.items.find(i => i.id === id);
    if (item.home) assert(isHome(room, item, p), `seed ${day}: ${id} not in its sensible spot`);
  }
  for (const w of wishes) assert(wishMet(room, w, solution), `seed ${day}: unmet ${JSON.stringify(w)}`);
  // Nothing should be granted just by unpacking onto the floor.
  const floor = Object.fromEntries(room.items.map((i, n) => [i.id, { x: room.spots[n][0], y: room.spots[n][1], on: 'floor' }]));
  onFloor += wishes.filter(w => wishMet(room, w, floor)).length;
}
assert.strictEqual(onFloor, 0);
// No item may land in its sensible spot straight out of the box.
for (const r of Object.values(ROOMS)) {
  r.items.forEach((item, n) => {
    if (item.home) assert(!isHome(r, item, { x: r.spots[n][0], y: r.spots[n][1], on: 'floor' }), `${item.id} unpacks already placed`);
  });
}
assert(seen.size > 2990, `only ${seen.size} different puzzles`);
console.log(`All puzzles solvable; ${seen.size} different ones out of 3000.`);
