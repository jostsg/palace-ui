import { test, after } from 'node:test';
import assert from 'node:assert/strict';
import { render, box, close } from './render.js';

after(close);

const SWITCH = `<main style="padding: 16px; width: 300px"><label id=l class="switch">Dark code<input id=s type="checkbox" role="switch"></label></main>`;
const settle = (page) => page.evaluate(() => Promise.allSettled(document.getAnimations().map((a) => a.finished)));
const look = (page) => page.$eval('#s', (el) => {
  const c = getComputedStyle(el);
  return { bg: c.backgroundColor, knob: c.backgroundImage.match(/rgb\([^)]*\)/)[0], at: c.backgroundPositionX, border: c.borderTopColor, transform: c.transform, shadow: c.boxShadow, outline: c.outlineStyle, outlineColor: c.outlineColor };
});

test('.switch: name left, switch right, at least the control height', async () => {
  const page = await render(SWITCH);
  const [l, s] = await Promise.all([box(page, '#l'), box(page, '#s')]);
  assert.ok(l.height >= 44);
  assert.equal(s.right, l.right, 'switch at the right end');
  assert.deepEqual([s.width, s.height], [52, 28]);
  assert.equal(await page.$eval('#l', (el) => getComputedStyle(el).textTransform), 'none', 'sentence case, like a checkbox label');
  await page.close();
});

test('.switch: off is white with a black knob left; on is purple with a white knob right', async () => {
  const page = await render(SWITCH);
  const off = await look(page);
  assert.deepEqual([off.bg, off.knob, off.at, off.border], ['rgb(255, 255, 255)', 'rgb(10, 10, 10)', '3px', 'rgb(10, 10, 10)']);
  await page.click('#l'); await settle(page);
  assert.equal(await page.$eval('#s', (el) => el.checked), true, 'clicking the name toggles it, no JS');
  const on = await look(page);
  assert.deepEqual([on.bg, on.knob, on.at], ['rgb(91, 76, 255)', 'rgb(255, 255, 255)', 'calc(100% - 3px)']);
  await page.close();
});

test('.switch: hover lifts the track with a black shadow; pressed is back down', async () => {
  const page = await render(SWITCH);
  await page.hover('#l'); await settle(page);
  const h = await look(page);
  assert.notEqual(h.transform, 'none');
  assert.equal(h.shadow, 'rgb(10, 10, 10) 3px 3px 0px 0px');
  await page.mouse.down(); await settle(page);
  const p = await look(page);
  await page.mouse.up();
  assert.deepEqual([p.transform, p.shadow], ['none', 'none']);
  await page.close();
});

test('.switch: keyboard focus is the purple viewfinder around the track', async () => {
  const page = await render(SWITCH);
  await page.keyboard.press('Tab');
  const f = await look(page);
  assert.equal(f.outline, 'none');
  assert.match(await page.$eval('#s', (el) => getComputedStyle(el, '::after').backgroundImage), /rgb\(91, 76, 255\)/);
  await page.keyboard.press('Space');
  assert.equal(await page.$eval('#s', (el) => el.checked), true, 'Space switches it');
  await page.close();
});
