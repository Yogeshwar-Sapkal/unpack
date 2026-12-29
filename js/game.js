'use strict';
const KEY = 'little-boxes-v1';
const NS = 'http://www.w3.org/2000/svg';
const $ = id => document.getElementById(id);
const room = $('room');

const fresh = () => ({ unpacked: 0, items: {}, order: [], evening: false, muted: false, snapshot: null });

function load() {
  try {
    const s = JSON.parse(localStorage.getItem(KEY));
    if (!s || !Array.isArray(s.order)) return fresh();
    // Keep only what is still valid, so an old or damaged save never breaks the room.
    const order = s.order.filter(id => ITEMS.some(i => i.id === id) && s.items[id] && SURFACES[s.items[id].on]);
    return { ...fresh(), ...s, order, unpacked: order.length };
  } catch { return fresh(); }
}
function save() {
  try { localStorage.setItem(KEY, JSON.stringify(state)); } catch { /* storage blocked: play without saving */ }
}

let state = load();
let drag = null;
const byId = Object.fromEntries(ITEMS.map(i => [i.id, i]));
const nodes = {};

function el(tag, attrs = {}, html = '') {
  const n = document.createElementNS(NS, tag);
  for (const [k, v] of Object.entries(attrs)) n.setAttribute(k, v);
  if (html) n.innerHTML = html;
  return n;
}

room.innerHTML = `<defs><radialGradient id="lampGlow"><stop offset="0" stop-color="#ffdc8a" stop-opacity=".75"/><stop offset="1" stop-color="#ffdc8a" stop-opacity="0"/></radialGradient></defs><g id="scene">${ROOM_ART}</g>
  <g id="glows"></g><ellipse id="shadow" rx="0" ry="0"/><g id="items"></g>
  <rect id="dusk" x="-10" y="-10" width="380" height="740"/>
  <g id="stars" fill="#fff6c8" pointer-events="none"><rect x="44" y="94" width="92" height="96" fill="#2b3566"/><circle cx="112" cy="116" r="11"/><circle cx="62" cy="110" r="2"/><circle cx="78" cy="152" r="2"/><circle cx="124" cy="164" r="1.6"/><circle cx="96" cy="126" r="1.6"/><path d="M90 94v96M44 142h92" stroke="#cfc4b4" stroke-width="6"/></g>
  <circle id="lamplight" r="95"/>
  <g id="bubbles"></g>
  <g id="box" role="button" tabindex="0"></g>`;

const layer = $('items'), box = $('box'), shadow = $('shadow'), glows = $('glows'), bubbles = $('bubbles');

function itemNode(item) {
  const g = el('g', { class: 'item', 'data-id': item.id, 'aria-label': item.name });
  const w = Math.max(item.w, 48), h = Math.max(item.h, 48); // comfortable touch area
  g.innerHTML = `<g class="art">${ITEM_ART[item.id]}</g><rect x="${-w / 2}" y="${-h}" width="${w}" height="${h}" fill="transparent"/>`;
  return g;
}

function place(node, x, y) { node.setAttribute('transform', `translate(${x} ${y})`); }

const allOut = () => state.unpacked >= ITEMS.length;
const complete = () => allOut() && ITEMS.every(i => isHome(i, state.items[i.id]));

function render() {
  for (const id of state.order) {
    if (!nodes[id]) { nodes[id] = itemNode(byId[id]); layer.appendChild(nodes[id]); }
    place(nodes[id], state.items[id].x, state.items[id].y);
  }
  box.innerHTML = allOut() ? FLAT_BOX_ART : BOX_ART + '<rect x="110" y="634" width="140" height="84" fill="transparent"/>';
  box.classList.toggle('hop', state.unpacked === 0);
  box.setAttribute('aria-label', allOut() ? 'The box is empty' : `Unpack the box, ${ITEMS.length - state.unpacked} left`);
  box.style.pointerEvents = allOut() ? 'none' : '';
  box.setAttribute('tabindex', allOut() ? '-1' : '0');
  if (allOut()) box.blur();
  // The things peeking out sink as the box empties.
  const peek = box.querySelector('.peek');
  if (peek) peek.setAttribute('transform', `translate(0 ${state.unpacked * 2})`);
  hints();
  $('nightBtn').hidden = !complete();
  $('nightBtn').textContent = state.evening ? 'Good morning' : 'Goodnight';
  room.classList.toggle('evening', state.evening);
  const lamp = state.items.nightlight;
  $('lamplight').setAttribute('cx', lamp ? lamp.x : -200);
  $('lamplight').setAttribute('cy', lamp ? lamp.y - 24 : -200);
  $('muteBtn').innerHTML = `<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#5a4634" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9h4l5-4v14l-5-4H4z"/>${state.muted ? '<path d="M17 9l5 6M22 9l-5 6"/>' : '<path d="M16.5 9q2 3 0 6M19 6.5q4 5.500 0 11"/>'}</svg>`;
  $('muteBtn').setAttribute('aria-label', state.muted ? 'Turn sound on' : 'Mute sound');
}

// Once the box is empty, anything that wants a particular spot wiggles and says where.
function hints() {
  bubbles.innerHTML = '';
  for (const item of ITEMS) {
    const node = nodes[item.id];
    if (!node) continue;
    const lost = allOut() && !isHome(item, state.items[item.id]) && !(drag && drag.id === item.id);
    node.firstChild.classList.toggle('wiggle', lost);
    if (!lost) continue;
    const p = state.items[item.id];
    bubbles.appendChild(el('g', { class: 'bubble', 'data-for': item.id, transform: `translate(${clamp(p.x, 20, 340)} ${p.y - item.h - 24})` },
      `<circle r="18" fill="#fff" stroke="#c99a6b" stroke-width="2"/><path d="M-5 16l5 8 5-8z" fill="#fff"/>${HINT_ART[item.home.hint]}`));
  }
}

function unbox() {
  if (allOut()) return;
  const item = ITEMS[state.unpacked];
  const [x, y] = UNBOX_SPOTS[state.unpacked];
  state.items[item.id] = { x, y, on: 'floor' };
  state.order.push(item.id);
  state.unpacked++;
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
  for (const s of Object.values(SURFACES)) {
    if (!item.on.includes(s.kind) || item.w > s.x2 - s.x1 + 12) continue;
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
  const id = node.dataset.id, p = toRoom(e), pos = state.items[id];
  drag = { id, pointer: e.pointerId, start: p, from: { ...pos }, x: pos.x, y: pos.y, moved: false,
           lift: e.pointerType === 'touch' ? 36 : 0 };
  room.setPointerCapture(e.pointerId);
});

room.addEventListener('pointermove', e => {
  if (!drag || e.pointerId !== drag.pointer) return;
  const p = toRoom(e), item = byId[drag.id], node = nodes[drag.id];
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
  const t = snap(item, drag.x, drag.y);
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
  const item = byId[d.id];
  nodes[d.id].classList.remove('dragging');
  glows.innerHTML = '';
  shadow.setAttribute('rx', 0);
  // A cancelled touch puts the item back where it was.
  if (e.type === 'pointercancel') { render(); return; }
  const t = snap(item, d.x, d.y);
  const wasHome = isHome(item, state.items[d.id]);
  state.items[d.id] = { x: t.x, y: t.y, on: t.on };
  state.order = state.order.filter(i => i !== d.id).concat(d.id);
  if (item.home && !wasHome && isHome(item, state.items[d.id])) Sound.settle(); else Sound.drop();
  if (!complete()) state.evening = false;
  render();
  save();
}
room.addEventListener('pointerup', endDrag);
room.addEventListener('pointercancel', endDrag);

box.addEventListener('click', () => { Sound.start(); unbox(); });
box.addEventListener('keydown', e => {
  if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); Sound.start(); unbox(); }
});

$('muteBtn').addEventListener('click', () => {
  state.muted = !state.muted;
  Sound.setMuted(state.muted);
  Sound.start();
  render();
  save();
});

$('nightBtn').addEventListener('click', () => {
  Sound.start();
  state.evening = !state.evening;
  if (state.evening) {
    Sound.goodnight();
    state.snapshot = { items: structuredClone(state.items), order: [...state.order] };
  }
  render();
  save();
});

function showAlbum() {
  const frame = $('snapshot');
  frame.innerHTML = '';
  if (state.snapshot) {
    const svg = el('svg', { viewBox: '0 0 360 720', role: 'img', 'aria-label': "Ollie's room at 6" }, ROOM_ART);
    for (const id of state.snapshot.order) {
      const node = itemNode(byId[id]);
      place(node, state.snapshot.items[id].x, state.snapshot.items[id].y);
      svg.appendChild(node);
    }
    svg.style.pointerEvents = 'none';
    frame.appendChild(svg);
  } else {
    frame.innerHTML = '<div class="empty">Finish the room and say goodnight to keep a picture of it here.</div>';
  }
  $('caption').textContent = state.snapshot ? 'Age 6' : '';
  $('installBtn').hidden = !(installPrompt && state.snapshot);
  resetArmed(false);
  $('album').hidden = false;
}
$('albumBtn').addEventListener('click', showAlbum);
$('closeAlbum').addEventListener('click', () => { $('album').hidden = true; });

// Starting again takes two taps so it can't happen by accident.
let armed = false;
function resetArmed(on) {
  armed = on;
  $('resetBtn').textContent = on ? 'Tap again to pack everything up' : 'Pack up and start again';
}
$('resetBtn').addEventListener('click', () => {
  if (!armed) return resetArmed(true);
  state = { ...fresh(), muted: state.muted };
  layer.innerHTML = '';
  for (const id of Object.keys(nodes)) delete nodes[id];
  $('album').hidden = true;
  render();
  save();
});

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

document.addEventListener('visibilitychange', () => { if (document.hidden) Sound.pause(); else Sound.start(); });

Sound.setMuted(state.muted);
render();

if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
