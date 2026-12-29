'use strict';
const KEY = 'little-boxes-v1';
const NS = 'http://www.w3.org/2000/svg';
const $ = id => document.getElementById(id);
const room = $('room');
const ART = { 6: ROOM_ART, 11: ROOM_11_ART };

const freshRoom = () => ({ unpacked: 0, items: {}, order: [], evening: false, snapshot: null, day: null, n: 0, solved: false });
const fresh = () => ({ room: '6', muted: false, rooms: { 6: freshRoom(), 11: freshRoom() } });

// Keep only what is still valid, so an old or damaged save never breaks a room.
function cleanRoom(id, r) {
  if (!r || !Array.isArray(r.order) || !r.items) return freshRoom();
  const room = ROOMS[id];
  const order = r.order.filter(i => room.items.some(item => item.id === i) && r.items[i] && room.surfaces[r.items[i].on]);
  return { ...freshRoom(), ...r, order, unpacked: order.length };
}
function load() {
  try {
    const s = JSON.parse(localStorage.getItem(KEY));
    // The first version saved only the age 6 room, at the top level.
    const rooms = s.rooms || { 6: s };
    const out = { room: ROOMS[s.room] ? String(s.room) : '6', muted: !!s.muted,
                  rooms: { 6: cleanRoom(6, rooms[6]), 11: cleanRoom(11, rooms[11]) } };
    if (!out.rooms[6].snapshot) out.room = '6';
    return out;
  } catch { return fresh(); }
}
function save() {
  try { localStorage.setItem(KEY, JSON.stringify(state)); } catch { /* storage blocked: play without saving */ }
}

const today = () => new Date().toLocaleDateString('en-CA');

let state = load();
let drag = null;
// The room on screen: its description, its saved progress and its wishes.
let room_, here, puzzle, nodes = {};
let layer, box, shadow, glows, bubbles;
const byId = id => room_.items.find(i => i.id === id);

// A new day brings new wishes, but never throws away a puzzle you're in the middle of.
function newDay() {
  const r = state.rooms[11];
  if (r.day === today()) return false;
  if (r.day && !r.solved && r.unpacked > 0) return false;
  state.rooms[11] = { ...freshRoom(), snapshot: r.snapshot, day: today() };
  return true;
}

function el(tag, attrs = {}, html = '') {
  const n = document.createElementNS(NS, tag);
  for (const [k, v] of Object.entries(attrs)) n.setAttribute(k, v);
  if (html) n.innerHTML = html;
  return n;
}

// Draws a room from scratch.
function enter(id) {
  state.room = String(id);
  room_ = ROOMS[id];
  here = state.rooms[id];
  nodes = {};
  drag = null;
  puzzle = room_.daily ? makePuzzle(room_, `${here.day}#${here.n}`) : null;
  room.innerHTML = `<defs><radialGradient id="lampGlow"><stop offset="0" stop-color="#ffdc8a" stop-opacity=".75"/><stop offset="1" stop-color="#ffdc8a" stop-opacity="0"/></radialGradient></defs><g id="scene">${ART[id]}</g>
    <g id="glows"></g><ellipse id="shadow" rx="0" ry="0"/><g id="items"></g>
    <rect id="dusk" x="-10" y="-10" width="380" height="740"/>
    <g id="stars" fill="#fff6c8" pointer-events="none">${NIGHT_ART[id]}</g>
    <circle id="lamplight" r="95"/>
    <g id="bubbles"></g>
    <g id="box" role="button" tabindex="0"></g>`;
  room.setAttribute('aria-label', `Ollie's room, age ${room_.age}`);
  layer = $('items'); box = $('box'); shadow = $('shadow'); glows = $('glows'); bubbles = $('bubbles');
  box.addEventListener('click', () => { Sound.start(); unbox(); });
  box.addEventListener('keydown', e => {
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); Sound.start(); unbox(); }
  });
  render();
}

function itemNode(item) {
  const g = el('g', { class: 'item', 'data-id': item.id, 'aria-label': item.name });
  const w = Math.max(item.w, 48), h = Math.max(item.h, 48); // comfortable touch area
  g.innerHTML = `<g class="art">${ITEM_ART[item.id]}</g><rect x="${-w / 2}" y="${-h}" width="${w}" height="${h}" fill="transparent"/>`;
  return g;
}

function place(node, x, y) { node.setAttribute('transform', `translate(${x} ${y})`); }

const allOut = () => here.unpacked >= room_.items.length;
const wishesMet = () => puzzle ? puzzle.wishes.filter(w => wishMet(room_, w, here.items)).length : 0;
const complete = () => allOut() && room_.items.every(i => isHome(room_, i, here.items[i.id]))
  && (!puzzle || wishesMet() === puzzle.wishes.length);

function render() {
  for (const id of here.order) {
    if (!nodes[id]) { nodes[id] = itemNode(byId(id)); layer.appendChild(nodes[id]); }
    place(nodes[id], here.items[id].x, here.items[id].y);
  }
  box.innerHTML = allOut() ? FLAT_BOX_ART : BOX_ART + '<rect x="110" y="634" width="140" height="84" fill="transparent"/>';
  box.classList.toggle('hop', here.unpacked === 0);
  box.setAttribute('aria-label', allOut() ? 'The box is empty' : `Unpack the box, ${room_.items.length - here.unpacked} left`);
  box.style.pointerEvents = allOut() ? 'none' : '';
  box.setAttribute('tabindex', allOut() ? '-1' : '0');
  if (allOut()) box.blur();
  // The things peeking out sink as the box empties.
  const peek = box.querySelector('.peek');
  if (peek) peek.setAttribute('transform', `translate(0 ${here.unpacked * 1.6})`);
  hints();
  $('nightBtn').hidden = !complete();
  $('nightBtn').textContent = here.evening ? 'Good morning' : 'Goodnight';
  room.classList.toggle('evening', here.evening);
  $('wishBtn').hidden = !puzzle;
  if (puzzle) $('wishBtn').textContent = `Wishes ${wishesMet()}/${puzzle.wishes.length}`;
  $('nextBtn').hidden = !(room_.age === 6 && here.snapshot);
  const lamp = here.items[room_.lamp];
  $('lamplight').setAttribute('cx', lamp ? lamp.x : -200);
  $('lamplight').setAttribute('cy', lamp ? lamp.y - 24 : -200);
  $('muteBtn').innerHTML = `<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#5a4634" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9h4l5-4v14l-5-4H4z"/>${state.muted ? '<path d="M17 9l5 6M22 9l-5 6"/>' : '<path d="M16.5 9q2 3 0 6M19 6.5q4 5.500 0 11"/>'}</svg>`;
  $('muteBtn').setAttribute('aria-label', state.muted ? 'Turn sound on' : 'Mute sound');
}

// Once the box is empty, anything that wants a particular spot wiggles and says where.
function hints() {
  bubbles.innerHTML = '';
  for (const item of room_.items) {
    const node = nodes[item.id];
    if (!node) continue;
    const lost = allOut() && !isHome(room_, item, here.items[item.id]) && !(drag && drag.id === item.id);
    node.firstChild.classList.toggle('wiggle', lost);
    if (!lost) continue;
    const p = here.items[item.id];
    bubbles.appendChild(el('g', { class: 'bubble', 'data-for': item.id, transform: `translate(${clamp(p.x, 20, 340)} ${p.y - item.h - 24})` },
      `<circle r="18" fill="#fff" stroke="#c99a6b" stroke-width="2"/><path d="M-5 16l5 8 5-8z" fill="#fff"/>${HINT_ART[item.home.hint]}`));
  }
}

function unbox() {
  if (allOut()) return;
  const item = room_.items[here.unpacked];
  const [x, y] = room_.spots[here.unpacked];
  // Wall things land on the floor too, ready to be hung.
  here.items[item.id] = { x: clamp(x, item.w / 2, 360 - item.w / 2), y, on: 'floor' };
  here.order.push(item.id);
  here.unpacked++;
  Sound.unbox();
  render();
  nodes[item.id].firstChild.classList.add('pop');
  nodes[item.id].firstChild.addEventListener('animationend', e => e.target.classList.remove('pop'), { once: true });
  save();
}

function toRoom(e) {
  return new DOMPoint(e.clientX, e.clientY).matrixTransform(room.getScreenCTM().inverse());
}

function showGlows(item) {
  glows.innerHTML = '';
  for (const s of Object.values(room_.surfaces)) {
    if (!fits(item, s)) continue;
    glows.appendChild(s.y1 === s.y2
      ? el('line', { class: 'glow', x1: s.x1, x2: s.x2, y1: s.y1 + 3, y2: s.y1 + 3 })
      : el('rect', { class: 'glow', x: s.x1, y: s.y1 - 8, width: s.x2 - s.x1, height: s.y2 - s.y1 + 16, rx: 12 }));
  }
}

room.addEventListener('pointerdown', e => {
  Sound.start();
  const node = e.target.closest('.item');
  if (!node || drag) return;
  e.preventDefault();
  const id = node.dataset.id, p = toRoom(e), pos = here.items[id];
  drag = { id, pointer: e.pointerId, start: p, from: { ...pos }, x: pos.x, y: pos.y, moved: false,
           lift: e.pointerType === 'touch' ? 36 : 0 };
  room.setPointerCapture(e.pointerId);
});

room.addEventListener('pointermove', e => {
  if (!drag || e.pointerId !== drag.pointer) return;
  const p = toRoom(e), item = byId(drag.id), node = nodes[drag.id];
  const dx = p.x - drag.start.x, dy = p.y - drag.start.y;
  if (!drag.moved) {
    if (Math.hypot(dx, dy) < 6) return;
    drag.moved = true;
    node.classList.add('dragging');
    layer.appendChild(node);
    showGlows(item);
    hints();
    Sound.lift();
  }
  // On touch the item rides above the finger so it stays visible.
  drag.x = clamp(drag.from.x + dx, item.w / 2, 360 - item.w / 2);
  drag.y = clamp(drag.from.y + dy - drag.lift, item.h, 715);
  place(node, drag.x, drag.y);
  const t = snap(room_, item, drag.x, drag.y);
  shadow.setAttribute('cx', t.x);
  shadow.setAttribute('cy', t.y);
  shadow.setAttribute('rx', item.w / 2);
  shadow.setAttribute('ry', 5);
});

function endDrag(e) {
  if (!drag || e.pointerId !== drag.pointer) return;
  const d = drag;
  drag = null;
  if (!d.moved) return;
  const item = byId(d.id);
  nodes[d.id].classList.remove('dragging');
  glows.innerHTML = '';
  shadow.setAttribute('rx', 0);
  // A cancelled touch puts the item back where it was.
  if (e.type === 'pointercancel') { render(); return; }
  const t = snap(room_, item, d.x, d.y);
  const wasHome = isHome(room_, item, here.items[d.id]), metBefore = wishesMet();
  here.items[d.id] = { x: t.x, y: t.y, on: t.on };
  here.order = here.order.filter(i => i !== d.id).concat(d.id);
  if ((item.home && !wasHome && isHome(room_, item, here.items[d.id])) || wishesMet() > metBefore) Sound.settle();
  else Sound.drop();
  if (!complete()) here.evening = false;
  render();
  save();
}
room.addEventListener('pointerup', endDrag);
room.addEventListener('pointercancel', endDrag);

$('muteBtn').addEventListener('click', () => {
  state.muted = !state.muted;
  Sound.setMuted(state.muted);
  Sound.start();
  render();
  save();
});

$('nightBtn').addEventListener('click', () => {
  Sound.start();
  here.evening = !here.evening;
  if (here.evening) {
    Sound.goodnight();
    here.solved = true;
    here.snapshot = { items: structuredClone(here.items), order: [...here.order] };
  }
  render();
  save();
});

function showWishes() {
  $('wishList').innerHTML = puzzle.wishes.map(w => {
    const met = wishMet(room_, w, here.items);
    const pic = id => `<svg viewBox="-36 -88 72 92" aria-hidden="true">${ITEM_ART[id]}</svg>`;
    const other = w.b ? pic(w.b) : `<svg viewBox="-16 -18 32 34" aria-hidden="true">${HINT_ART[w.kind]}</svg>`;
    return `<li class="${met ? 'met' : ''}">${pic(w.a)}<span>${wishText(room_, w)}</span>${other}<b aria-label="${met ? 'done' : 'not yet'}">${met ? '✓' : ''}</b></li>`;
  }).join('');
  $('wishes').hidden = false;
}
$('wishBtn').addEventListener('click', showWishes);
$('closeWishes').addEventListener('click', () => { $('wishes').hidden = true; });

// Moves to another room; a room not yet started shows its wishes first.
function goTo(id) {
  newDay();
  $('album').hidden = true;
  $('wishes').hidden = true;
  enter(id);
  save();
  if (puzzle && here.unpacked === 0) showWishes();
}
$('nextBtn').addEventListener('click', () => { Sound.start(); goTo(11); });

function picture(id) {
  const figure = document.createElement('figure');
  const r = state.rooms[id], open = id === 6 || state.rooms[6].snapshot;
  if (r.snapshot) {
    const svg = el('svg', { viewBox: '0 0 360 720', role: 'img', 'aria-label': `Ollie's room at ${id}` }, ART[id]);
    for (const item of r.snapshot.order) {
      const node = itemNode(ROOMS[id].items.find(i => i.id === item));
      place(node, r.snapshot.items[item].x, r.snapshot.items[item].y);
      svg.appendChild(node);
    }
    svg.style.pointerEvents = 'none';
    figure.appendChild(svg);
  } else {
    figure.innerHTML = `<div class="empty">${open ? 'Say goodnight to keep a picture here.' : 'Say goodnight at age 6 to open this room.'}</div>`;
  }
  const button = document.createElement('button');
  button.type = 'button';
  button.textContent = `Age ${id}`;
  button.disabled = !open;
  button.addEventListener('click', () => goTo(id));
  figure.appendChild(button);
  return figure;
}

function showAlbum() {
  $('pictures').replaceChildren(picture(6), picture(11));
  $('installBtn').hidden = !(installPrompt && state.rooms[6].snapshot);
  $('shuffleBtn').hidden = !puzzle;
  disarm();
  $('album').hidden = false;
}
$('albumBtn').addEventListener('click', showAlbum);
$('closeAlbum').addEventListener('click', () => { $('album').hidden = true; });

// Anything that empties a room takes two taps so it can't happen by accident.
let armed = null;
function disarm() {
  armed = null;
  $('resetBtn').textContent = 'Pack up and start again';
  $('shuffleBtn').textContent = 'Give me different wishes';
}
function packUp(n) {
  const id = state.room;
  state.rooms[id] = { ...freshRoom(), snapshot: here.snapshot, day: here.day, n };
  goTo(id);
}
for (const [button, more] of [['resetBtn', 0], ['shuffleBtn', 1]]) {
  $(button).addEventListener('click', () => {
    if (armed === button) return packUp(here.n + more);
    disarm();
    armed = button;
    $(button).textContent = 'Tap again to pack everything up';
  });
}

// Hold back the browser's install banner and offer it from the album instead.
let installPrompt = null;
window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); installPrompt = e; });
$('installBtn').addEventListener('click', async () => {
  if (!installPrompt) return;
  installPrompt.prompt();
  await installPrompt.userChoice;
  installPrompt = null;
  $('installBtn').hidden = true;
});

document.addEventListener('visibilitychange', () => {
  if (document.hidden) return Sound.pause();
  Sound.start();
  if (newDay()) goTo(state.room);
});

Sound.setMuted(state.muted);
newDay();
enter(state.room);
save();

if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
