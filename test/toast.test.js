import { test, after } from 'node:test';
import assert from 'node:assert/strict';
import { chromium } from 'playwright-core';
import { fileURLToPath } from 'node:url';
import { close } from './render.js';

after(close);

// Own page set-up: the toast's animations end in "hidden", and render() waits for every animation.
const css = fileURLToPath(new URL('../palace.css', import.meta.url));
let browser;
after(() => browser?.close());
async function open(html, width = 390) {
  browser ??= await chromium.launch({ channel: 'chrome', headless: true });
  const page = await browser.newPage({ viewport: { width, height: 700 } });
  await page.setContent(html);
  await page.addStyleTag({ path: css });
  return page;
}
const PAGE = `<main class="container-narrow"><section class="card-static" id=card style="height: 900px">…</section></main>
<p class="status status-info toast" id=t role="status">Asked. Lea and Max got pinged.</p>`;
const rect = (page, sel) => page.$eval(sel, (el) => el.getBoundingClientRect().toJSON());

test('.toast floats over the bottom of the screen, as wide as the narrow container\'s content', async () => {
  const page = await open(PAGE);
  await page.evaluate(() => Promise.all(document.getAnimations().filter((a) => a.animationName === 'p-toast-in').map((a) => a.finished)));
  const [t, card] = [await rect(page, '#t'), await rect(page, '#card')];
  assert.equal(await page.$eval('#t', (el) => getComputedStyle(el).position), 'fixed');
  assert.equal(Math.round(700 - t.bottom), 24, '--p-space-lg above the bottom edge');
  assert.deepEqual([t.left, t.right], [card.left, card.right], 'lined up with the card on a phone');
  const hit = await page.evaluate(() => { const r = document.getElementById('t').getBoundingClientRect(); return document.elementFromPoint(r.x + 5, r.y + 5)?.id; });
  assert.equal(hit, 't', 'above the page');
  assert.equal(await page.$eval('#t', (el) => getComputedStyle(el).boxShadow), 'rgb(10, 10, 10) 4px 4px 0px 0px', "the status's own black shadow");
  await page.close();
});

test('.toast on a wide screen: centred, the narrow container\'s width', async () => {
  const page = await open(PAGE, 1200);
  const t = await rect(page, '#t');
  assert.equal(t.width, 420 - 32);
  assert.equal(Math.round(t.left + t.width / 2), 600);
  await page.close();
});

test('.toast goes on its own: slides in, then after 5 s slides away and hides', async () => {
  const page = await open(PAGE);
  const anims = await page.$eval('#t', (el) => el.getAnimations().map((a) => ({ name: a.animationName, delay: a.effect.getTiming().delay, fill: a.effect.getTiming().fill })));
  assert.deepEqual(anims.map((a) => a.name), ['p-toast-in', 'p-toast-out']);
  assert.equal(anims[1].delay, 5000);
  assert.equal(anims[1].fill, 'forwards');
  await page.$eval('#t', (el) => el.getAnimations().forEach((a) => a.finish()));
  assert.equal(await page.$eval('#t', (el) => getComputedStyle(el).visibility), 'hidden', 'gone, and no longer in the way of taps');
  await page.close();
});
