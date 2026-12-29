// Plays the whole room in a phone-sized browser. Run: node tests/play.js [screenshot-dir]
const { chromium } = require('playwright');
const http = require('http');
const fs = require('fs');
const path = require('path');
const assert = require('assert');

const root = path.join(__dirname, '..');
const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.webmanifest': 'application/manifest+json' };
const server = http.createServer((req, res) => {
  const file = path.join(root, req.url.split('?')[0].replace(/\/$/, '/index.html'));
  fs.readFile(file, (err, data) => {
    res.writeHead(err ? 404 : 200, { 'Content-Type': types[path.extname(file)] || 'text/plain' });
    res.end(err ? '' : data);
  });
});

(async () => {
  await new Promise(r => server.listen(0, r));
  const shots = process.argv[2];
  const browser = await chromium.launch();
  const context = await browser.newContext({ viewport: { width: 390, height: 780 }, deviceScaleFactor: 2, hasTouch: true, isMobile: true });
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  page.on('console', m => m.type() === 'error' && errors.push(m.text()));
  await page.goto(`http://localhost:${server.address().port}/`);
  const cdp = await context.newCDPSession(page);

  const screen = (x, y) => page.evaluate(([x, y]) => {
    const p = new DOMPoint(x, y).matrixTransform(document.getElementById('room').getScreenCTM());
    return { x: p.x, y: p.y };
  }, [x, y]);
  const save = () => page.evaluate(() => JSON.parse(localStorage.getItem('little-boxes-v1')));
  const get = async () => { const s = await save(); return s.rooms[s.room]; };
  const touch = (type, p) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: p ? [p] : [] });
  // Drags an item so that its bottom centre lands on (x, y) in room units.
  async function drag(id, x, y) {
    const pos = (await get()).items[id];
    const h = await page.evaluate(id => room_.items.find(i => i.id === id).h, id);
    const grab = await screen(pos.x, pos.y - h / 2);
    const end = await screen(x, y - h / 2 + 36); // undo the above-the-finger lift
    await touch('touchStart', grab);
    for (let i = 1; i <= 6; i++) await touch('touchMove', { x: grab.x + (end.x - grab.x) * i / 6, y: grab.y + (end.y - grab.y) * i / 6 });
    await page.waitForTimeout(150); // a finger rests before lifting; an instant release reads as a swipe
    await touch('touchMove', end);
    await touch('touchEnd');
    return (await get()).items[id];
  }
  const tapBox = async () => { const p = await screen(180, 690); await page.touchscreen.tap(p.x, p.y); await page.waitForTimeout(400); };
  const shot = name => shots && page.screenshot({ path: path.join(shots, name) });

  await shot('1-start.png');
  for (let i = 0; i < 10; i++) await tapBox();
  assert.strictEqual((await get()).unpacked, 10, 'box gives all ten items');
  assert.strictEqual(await page.locator('.bubble').count(), 3, 'three items ask for a spot');
  assert(await page.locator('#nightBtn').isHidden(), 'not finished yet');
  await shot('2-unpacked.png');

  assert.strictEqual((await drag('poster', 100, 320)).on, 'wall');
  assert.notStrictEqual((await drag('rocket', 250, 150)).on, 'wall', 'only the poster hangs on the wall');
  assert.strictEqual((await drag('rocket', 320, 190)).on, 'shelfTop');
  await drag('books', 215, 190);
  await drag('trex', 210, 290);
  await drag('crayons', 225, 462);
  await drag('rabbit', 95, 470);
  await drag('blocks', 320, 290);
  assert.strictEqual((await drag('pyjamas', 45, 470)).on, 'bed');
  assert.strictEqual((await drag('nightlight', 174, 488)).on, 'table');
  assert.strictEqual(await page.locator('.bubble').count(), 1);
  assert.strictEqual((await drag('boots', 325, 550)).on, 'floor');
  assert(await page.locator('#nightBtn').isVisible(), 'room is finished');
  await shot('3-finished.png');

  await page.locator('#nightBtn').tap();
  await page.waitForTimeout(2300);
  await shot('4-evening.png');
  await page.locator('#albumBtn').tap();
  assert.strictEqual(await page.locator('#pictures .item').count(), 10);
  await shot('5-album.png');
  await page.locator('#closeAlbum').tap();

  await page.locator('#muteBtn').tap();
  await page.reload();
  const saved = await get();
  assert((await save()).muted && saved.evening && saved.unpacked === 10, 'progress survives a reload');
  assert.strictEqual(await page.locator('#items .item').count(), 10);

  await page.evaluate(() => navigator.serviceWorker.ready);
  await context.setOffline(true);
  await page.reload();
  assert.strictEqual(await page.locator('#items .item').count(), 10, 'works offline');
  await context.setOffline(false);

  // Mouse on a laptop-sized window.
  await page.setViewportSize({ width: 1366, height: 700 });
  const from = await screen(saved.items.rabbit.x, saved.items.rabbit.y - 30);
  const to = await screen(100, 580);
  await page.mouse.move(from.x, from.y);
  await page.mouse.down();
  await page.mouse.move(to.x, to.y, { steps: 6 });
  await page.mouse.up();
  assert.strictEqual((await get()).items.rabbit.on, 'floor', 'mouse drag works');
  await shot('6-laptop.png');

  // Age 11: open it, unpack, and grant the day's wishes by touch.
  await page.setViewportSize({ width: 390, height: 780 });
  await page.locator('#nextBtn').tap();
  assert(await page.locator('#wishes').isVisible(), 'wishes are shown first');
  await shot('7-wishes.png');
  await page.locator('#closeWishes').tap();
  for (let i = 0; i < 12; i++) await tapBox();
  assert.strictEqual((await get()).unpacked, 12);
  await shot('8-age11-unpacked.png');
  const { solution } = await page.evaluate(() => puzzle);
  for (const [id, p] of Object.entries(solution)) await drag(id, p.x, p.y);
  await drag('telescope', 60, 560);
  await drag('bag', 325, 560);
  await shot('9-age11-finished.png');
  assert.strictEqual(await page.locator('#wishBtn').textContent(), 'Wishes 7/7');
  assert(await page.locator('#nightBtn').isVisible(), 'age 11 can be finished');
  await page.locator('#wishBtn').tap();
  await shot('10-granted.png');
  await page.locator('#closeWishes').tap();
  await page.locator('#nightBtn').tap();
  await page.locator('#albumBtn').tap();
  await shot('11-album.png');
  await page.locator('#closeAlbum').tap();

  // The next day brings new wishes and keeps the picture.
  const before = JSON.stringify(await page.evaluate(() => puzzle.wishes));
  await page.clock.setFixedTime(new Date(Date.now() + 86400000));
  await page.reload();
  const next = await get();
  assert(next.unpacked === 0 && next.snapshot, 'new day, new boxes, picture kept');
  assert.notStrictEqual(JSON.stringify(await page.evaluate(() => puzzle.wishes)), before, 'the wishes change');

  // A save from the first version keeps its progress.
  await page.evaluate(s => { localStorage.setItem('little-boxes-v1', JSON.stringify(s)); }, saved);
  await page.reload();
  assert.strictEqual((await get()).unpacked, 10, 'old saves carry over');

  await page.setViewportSize({ width: 1366, height: 700 });
  await page.locator('#albumBtn').click();
  await page.locator('#resetBtn').click();
  await page.locator('#resetBtn').click();
  assert.strictEqual((await get()).unpacked, 0, 'start again empties the room');
  assert((await get()).snapshot, 'and keeps the picture');

  assert.deepStrictEqual(errors, []);
  console.log('All checks passed.');
  await browser.close();
  server.close();
})().catch(e => { console.error(e); process.exit(1); });
