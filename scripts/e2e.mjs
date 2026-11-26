/**
 * End-to-end acceptance test — clicks through the real user journey.
 *
 *   npm run dev            (in one terminal, or `npm run preview` after a build)
 *   npm run test:e2e       (BASE_URL defaults to http://127.0.0.1:5173)
 *
 * Set SHOTS=<dir> to save screenshots of every scene.
 */
import { chromium, devices } from 'playwright';
import { mkdir } from 'node:fs/promises';
import { createHash } from 'node:crypto';

const BASE = process.env.BASE_URL ?? 'http://127.0.0.1:5173';
const SHOTS = process.env.SHOTS ?? '';
const results = [];
const consoleProblems = [];
const badResponses = [];

const pass = (name) => results.push({ name, ok: true });
const fail = (name, err) => results.push({ name, ok: false, err: String(err?.message ?? err) });

async function check(name, fn) {
  process.stdout.write(`… ${name}\r`);
  try {
    await fn();
    pass(name);
  } catch (err) {
    fail(name, err);
  }
}

function assert(cond, msg) {
  if (!cond) throw new Error(msg);
}

function watch(page, label) {
  page.on('console', (m) => {
    // "[.WebGL-…] GL Driver Message" lines come from headless SwiftShader when
    // screenshots read pixels back — GPU-driver diagnostics, not app output.
    if (m.text().startsWith('[.WebGL-')) return;
    if (m.type() === 'error' || m.type() === 'warning') consoleProblems.push(`[${label}] ${m.type()}: ${m.text()}`);
  });
  page.on('pageerror', (e) => consoleProblems.push(`[${label}] pageerror: ${e.message}`));
  page.on('response', (r) => {
    if (r.status() >= 400) badResponses.push(`${r.status()} ${r.url()}`);
  });
}

const shot = async (page, name) => {
  if (SHOTS) await page.screenshot({ path: `${SHOTS}/${name}.png` });
};

/** Wait until the viewer reports the given scene loaded and idle. */
async function waitScene(page, sceneId) {
  await page.waitForFunction(
    (id) => {
      const el = document.querySelector('[data-testid="pano-viewer"]');
      return el && el.getAttribute('data-scene') === id && el.getAttribute('data-loading') === 'false';
    },
    sceneId,
    { timeout: 30000 },
  );
  await page.waitForTimeout(250);
}

const hash = (page) => page.evaluate(() => window.location.hash);
const title = (page) => page.locator('[data-testid="scene-title"]').innerText();

/** Hash of what is actually on screen in a UI-free band of the panorama. */
async function canvasSignature(page) {
  const vp = page.viewportSize();
  const buf = await page.screenshot({
    clip: { x: vp.width * 0.1, y: vp.height * 0.18, width: vp.width * 0.8, height: vp.height * 0.32 },
  });
  return createHash('sha1').update(buf).digest('hex');
}

async function run() {
  if (SHOTS) await mkdir(SHOTS, { recursive: true });
  const browser = await chromium.launch();

  // ─── Desktop ──────────────────────────────────────────────────────
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  watch(page, 'desktop');
  await page.goto(`${BASE}/#/map`);

  await check('TOP VIEW image loads', async () => {
    await page.waitForFunction(() => {
      const img = document.querySelector('.map-image');
      return img && img.complete && img.naturalWidth === 2576;
    });
    const ratio = await page.locator('.map-frame').evaluate((el) => el.clientWidth / el.clientHeight);
    assert(Math.abs(ratio - 2576 / 1449) < 0.01, `aspect ratio ${ratio}`);
  });
  await shot(page, '01-map');

  const zone = page.locator('.zone-shape');
  await check('Green zone highlights on hover', async () => {
    const bb = await zone.boundingBox();
    await page.mouse.move(bb.x + bb.width * 0.6, bb.y + bb.height * 0.88);
    await page.waitForTimeout(400);
    assert(await zone.evaluate((e) => e.classList.contains('is-active')), 'not active on hover');
    const fill = await zone.evaluate((e) => getComputedStyle(e).fill);
    assert(!fill.endsWith(', 0)'), `fill still transparent: ${fill}`);
  });
  await shot(page, '02-map-hover');

  await check('Highlight disappears on mouse leave', async () => {
    await page.mouse.move(20, 450);
    await page.waitForTimeout(400);
    assert(!(await zone.evaluate((e) => e.classList.contains('is-active'))), 'still active');
  });

  await check('Highlight is limited to the plot (not whole image)', async () => {
    const zb = await zone.boundingBox();
    const fb = await page.locator('.map-frame').boundingBox();
    assert(zb.width * zb.height < fb.width * fb.height * 0.05, 'zone too large');
  });

  await check('Three location markers visible', async () => {
    const pins = page.locator('.pin');
    assert((await pins.count()) === 3, `count ${await pins.count()}`);
    for (let i = 0; i < 3; i++) assert(await pins.nth(i).isVisible(), `pin ${i} hidden`);
  });

  for (const n of ['01', '02', '03']) {
    const street = `street-${Number(n)}`;
    await check(`Location marker ${n} opens Street View ${n}`, async () => {
      await page.goto(`${BASE}/#/map`);
      await page.locator(`[data-testid="location-${n}"]`).click();
      assert((await hash(page)) === `#/scene/${street}`, `hash ${await hash(page)}`);
      await waitScene(page, street);
      assert((await title(page)) === `Street View ${n}`, `title ${await title(page)}`);
    });
    await shot(page, `03-${street}`);

    await check(`Street View ${n} has a working ENTER RESIDENCE marker`, async () => {
      const marker = page.locator('.psv-marker .hs--entrance');
      await marker.waitFor({ state: 'visible', timeout: 5000 });
      const text = (await marker.innerText()).toUpperCase();
      assert(text.includes('ENTER RESIDENCE'), `label ${text}`);
      await marker.click();
      await waitScene(page, 'foyer');
      assert((await title(page)) === 'Foyer', `title ${await title(page)}`);
    });
  }
  await shot(page, '04-foyer');

  await check('Doorway hotspot navigates (Foyer → Drawing Room)', async () => {
    const door = page.locator('.psv-marker .hs--door', { hasText: 'Drawing Room' });
    await door.waitFor({ state: 'visible', timeout: 5000 });
    await door.click();
    await waitScene(page, 'drawing');
  });

  await check('All nine interior panoramas accessible via room selector', async () => {
    const rooms = ['foyer', 'living', 'dining', 'kitchen', 'drawing', 'bedroom-1', 'bathroom-1', 'bedroom-2', 'bathroom-2'];
    const sigs = new Set();
    for (const room of rooms) {
      const btn = page.locator(`[data-testid="room-${room}"]`);
      if ((await btn.getAttribute('aria-current')) !== 'true') await btn.click();
      await waitScene(page, room);
      await page.waitForTimeout(200);
      sigs.add(await canvasSignature(page));
      await shot(page, `05-${room}`);
      const markers = await page.locator('.psv-marker .hs--door').count();
      assert(markers > 0, `${room} has no doorway hotspots`);
    }
    assert(sigs.size === rooms.length, `only ${sigs.size} distinct renders`);
  });

  await check('Return to foyer works', async () => {
    await page.locator('[data-testid="btn-foyer"]').click();
    await waitScene(page, 'foyer');
  });

  await check('Back to street works', async () => {
    await page.locator('[data-testid="room-kitchen"]').click();
    await waitScene(page, 'kitchen');
    await page.locator('[data-testid="btn-street"]').click();
    await waitScene(page, 'street-3');
  });

  await check('Mouse drag rotates the view', async () => {
    const before = await canvasSignature(page);
    await page.mouse.move(700, 450);
    await page.mouse.down();
    await page.mouse.move(400, 430, { steps: 12 });
    await page.mouse.up();
    await page.waitForTimeout(900);
    assert(before !== (await canvasSignature(page)), 'no change after drag');
  });

  await check('Reset view works', async () => {
    const dragged = await canvasSignature(page);
    await page.locator('[data-testid="btn-reset"]').click();
    await page.waitForTimeout(1800);
    assert(dragged !== (await canvasSignature(page)), 'no change after reset');
  });

  await check('Scroll zoom works', async () => {
    const before = await canvasSignature(page);
    await page.mouse.move(720, 450);
    await page.mouse.wheel(0, -600);
    await page.waitForTimeout(800);
    assert(before !== (await canvasSignature(page)), 'no change after wheel');
  });

  await check('Fullscreen toggles', async () => {
    await page.locator('[data-testid="btn-fullscreen"]').click();
    await page.waitForTimeout(400);
    const on = await page.evaluate(() => Boolean(document.fullscreenElement));
    assert(on, 'did not enter fullscreen');
    await page.locator('[data-testid="btn-fullscreen"]').click();
    await page.waitForTimeout(400);
    assert(!(await page.evaluate(() => Boolean(document.fullscreenElement))), 'did not exit');
  });

  await check('Return to top view works', async () => {
    await page.locator('[data-testid="btn-map"]').click();
    await page.locator('.map-image').waitFor();
    assert((await hash(page)) === '#/map', `hash ${await hash(page)}`);
    assert((await page.locator('.pin').count()) === 3, 'pins missing after return');
  });

  await check('Perspective view works (and top view keeps markers)', async () => {
    await page.getByRole('tab', { name: 'Perspective' }).click();
    await page.waitForFunction(() => document.querySelector('.map-image')?.getAttribute('src')?.includes('perspective'));
    await page.waitForTimeout(500);
    await shot(page, '06-perspective');
    await page.getByRole('tab', { name: 'Top View' }).click();
    assert((await page.locator('.pin').count()) === 3, 'pins missing on top view');
  });

  await check('Browser back button navigates', async () => {
    await page.locator('[data-testid="location-02"]').click();
    await waitScene(page, 'street-2');
    await page.goBack();
    await page.locator('.map-image').waitFor();
  });

  await check('KBRC logo top-right in map, street and interior', async () => {
    for (const url of ['#/map', '#/scene/street-1', '#/scene/bedroom-2']) {
      await page.goto(`${BASE}/${url}`);
      await page.waitForTimeout(600);
      const logo = page.locator('.brand-logo img');
      const bb = await logo.boundingBox();
      const vp = page.viewportSize();
      assert(bb && bb.x + bb.width > vp.width - 60 && bb.y < 60, `${url} logo at ${JSON.stringify(bb)}`);
      assert(Math.abs(bb.width - bb.height) < 1, 'logo proportion changed');
      const topEl = await page.evaluate(({ x, y }) => document.elementFromPoint(x, y)?.closest('.brand-logo') !== null, {
        x: bb.x + bb.width / 2,
        y: bb.y + bb.height / 2,
      });
      assert(topEl, `${url} logo covered`);
    }
  });
  await page.close();

  // ─── Mobile (touch) ───────────────────────────────────────────────
  const mctx = await browser.newContext({ ...devices['iPhone 13'] });
  const m = await mctx.newPage();
  watch(m, 'mobile');
  await m.goto(`${BASE}/#/map`);
  await m.waitForFunction(() => document.querySelector('.map-image')?.complete);
  await m.waitForTimeout(500);
  await shot(m, '07-mobile-map');

  await check('Mobile: tap toggles the green zone highlight', async () => {
    const z = m.locator('.zone-shape');
    const bb = await z.boundingBox();
    await m.touchscreen.tap(bb.x + bb.width * 0.6, bb.y + bb.height * 0.88);
    await m.waitForTimeout(400);
    assert(await z.evaluate((e) => e.classList.contains('is-active')), 'tap did not activate');
    await shot(m, '08-mobile-zone');
    await m.touchscreen.tap(30, 300);
    await m.waitForTimeout(400);
    assert(!(await z.evaluate((e) => e.classList.contains('is-active'))), 'tap outside did not release');
  });

  await check('Mobile: tap marker → street → enter residence', async () => {
    await m.locator('[data-testid="location-01"]').tap();
    await waitScene(m, 'street-1');
    await shot(m, '09-mobile-street');
    await m.locator('.psv-marker .hs--entrance').tap();
    await waitScene(m, 'foyer');
    await shot(m, '10-mobile-foyer');
  });

  await check('Mobile: touch drag rotates the view', async () => {
    const before = await canvasSignature(m);
    const cdp = await mctx.newCDPSession(m);
    const touch = (type, x, y) =>
      cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y }] });
    await touch('touchStart', 300, 400);
    for (let i = 1; i <= 10; i++) await touch('touchMove', 300 - i * 20, 400);
    await touch('touchEnd');
    await m.waitForTimeout(900);
    assert(before !== (await canvasSignature(m)), 'no change after touch drag');
  });

  await check('Mobile: room selector reachable', async () => {
    const rooms = m.locator('[data-testid="btn-rooms"]');
    if ((await rooms.getAttribute('aria-pressed')) !== 'true') await rooms.tap();
    await m.locator('[data-testid="room-kitchen"]').tap();
    await waitScene(m, 'kitchen');
    await shot(m, '11-mobile-kitchen');
  });
  await mctx.close();
  await browser.close();

  // ─── Report ───────────────────────────────────────────────────────
  for (const r of results) console.log(`${r.ok ? 'PASS' : 'FAIL'}  ${r.name}${r.ok ? '' : `\n      → ${r.err}`}`);
  const consoleOk = consoleProblems.length === 0;
  const netOk = badResponses.length === 0;
  console.log(`${consoleOk ? 'PASS' : 'FAIL'}  No console errors/warnings${consoleOk ? '' : '\n      ' + consoleProblems.join('\n      ')}`);
  console.log(`${netOk ? 'PASS' : 'FAIL'}  No broken URLs${netOk ? '' : '\n      ' + badResponses.join('\n      ')}`);
  const failed = results.filter((r) => !r.ok).length + (consoleOk ? 0 : 1) + (netOk ? 0 : 1);
  console.log(`\n${results.length + 2 - failed}/${results.length + 2} checks passed`);
  process.exit(failed ? 1 : 0);
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
