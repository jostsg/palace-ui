import { test, after } from 'node:test';
import assert from 'node:assert/strict';
import { render, close } from './render.js';

after(close);
const css = (page, sel, prop, pseudo) => page.$eval(sel, (el, [p, ps]) => getComputedStyle(el, ps ?? null)[p], [prop, pseudo]);
const fig = '<svg width="48" height="48"></svg>';
const STRIP = `<main class="container-narrow"><section class="card-static space-lg">
  <ol class="queue-strip" id=strip>
    <li id=a><span class="queue-fig">${fig}</span><strong><span class="queue-n">1</span>Mara</strong><small>11:02</small></li>
    <li aria-current="true" id=me><span class="queue-fig" id=mefig>${fig}</span><strong id=melabel><span class="queue-n">2</span>You</strong><small>11:15</small></li>
    <li class="queue-maybe" id=maybe><span class="queue-fig">${fig}</span><strong><span class="queue-n">3</span>You?</strong><small>Claim spot #3</small></li>
    <li class="queue-ghost" aria-hidden="true" id=ghost><span class="queue-fig" id=ghostfig>${fig}</span><strong>&nbsp;</strong><small>&nbsp;</small></li>
  </ol>
</section></main>`;

test('.queue-strip: people on one floor, every spot the same width, edge to edge in the card, scrolls sideways', async () => {
  const page = await render(STRIP, { width: 402 });
  const [w1, w2, w3] = await Promise.all(['#a', '#me', '#ghost'].map((s) => page.$eval(s, (el) => el.getBoundingClientRect().width)));
  assert.equal(w1, w2); assert.equal(w2, w3);
  const bottoms = await page.$$eval('.queue-fig', (els) => els.map((e) => Math.round(e.getBoundingClientRect().bottom)));
  assert.equal(new Set(bottoms).size, 1, 'one baseline');
  assert.equal(await css(page, '#strip', 'overflowX'), 'auto');
  const [strip, card] = await Promise.all(['#strip', '.card-static'].map((s) => page.$eval(s, (el) => el.getBoundingClientRect().toJSON())));
  assert.ok(Math.abs(strip.left - (card.left + 2)) <= 1 && Math.abs(strip.right - (card.right - 2)) <= 1, 'edge to edge inside the border');
  await page.close();
});
test('you: a black label and a ▼ over your figure; a ghost is faint; "You?" is half there', async () => {
  const page = await render(STRIP, { width: 402 });
  assert.equal(await css(page, '#melabel', 'backgroundColor'), 'rgb(10, 10, 10)');
  assert.equal(await css(page, '#mefig', 'content', '::before'), '"▼"');
  assert.ok(Number(await css(page, '#ghostfig svg', 'opacity')) < 0.2);
  const maybe = Number(await page.$eval('#maybe svg', (el) => getComputedStyle(el).opacity));
  assert.ok(maybe > 0.2 && maybe < 0.6);
  await page.close();
});
test('no lines above and below: one ground under all the spots, running out into the fading edges', async () => {
  const page = await render(STRIP, { width: 402 });
  assert.equal(await css(page, '#strip', 'borderTopWidth'), '0px');
  assert.equal(await css(page, '#strip', 'borderBottomWidth'), '0px');
  assert.match(await css(page, '#strip', 'backgroundImage'), /linear-gradient/);
  assert.match(await css(page, '#strip', 'backgroundSize'), /^100% 4px/, 'the whole width of the strip');
  assert.equal(await css(page, '#mefig', 'borderBottomColor'), 'rgba(0, 0, 0, 0)', 'no ground piece per spot');
  const [strip, fig] = await Promise.all(['#strip', '#mefig'].map((s) => page.$eval(s, (el) => el.getBoundingClientRect().toJSON())));
  const y = parseFloat((await css(page, '#strip', 'backgroundPositionY')).split(',')[0]);
  assert.ok(Math.abs(strip.top + y + 4 - fig.bottom) <= 1, `the ground is under the feet (${strip.top + y + 4} vs ${fig.bottom})`);
  await page.close();
});
