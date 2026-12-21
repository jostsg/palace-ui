import { test, after } from 'node:test';
import assert from 'node:assert/strict';
import { render, box, close } from './render.js';

after(close);

const TABS = `<main style="padding: 16px"><nav class="tabs" aria-label="Help"><a id=a href="#" aria-current="page">Rules</a><a id=b href="#">How it works</a><a id=c href="#">FAQ</a></nav></main>`;

test('.tabs: the current page is purple with white text, the others white with black text', async () => {
  const page = await render(TABS);
  const c = (id) => page.$eval(id, (el) => { const s = getComputedStyle(el); return [s.backgroundColor, s.color, s.borderTopColor]; });
  assert.deepEqual(await c('#a'), ['rgb(91, 76, 255)', 'rgb(255, 255, 255)', 'rgb(10, 10, 10)']);
  assert.deepEqual(await c('#b'), ['rgb(255, 255, 255)', 'rgb(10, 10, 10)', 'rgb(10, 10, 10)']);
  await page.close();
});

test('.tabs: one row, control height, no label wraps at 320px', async () => {
  const page = await render(TABS, { width: 320 });
  const [a, b, c] = await Promise.all(['#a', '#b', '#c'].map((s) => box(page, s)));
  assert.equal(a.top, b.top); assert.equal(b.top, c.top);
  for (const t of [a, b, c]) assert.equal(t.height, 44);
  assert.ok(c.right <= 304, 'fits the row');
  await page.close();
});

test('.tabs: focus is a ring, not a text-link sticker', async () => {
  const page = await render(TABS);
  await page.keyboard.press('Tab'); await page.keyboard.press('Tab');
  const s = await page.$eval('#b', (el) => { const c = getComputedStyle(el); return [el.matches(':focus-visible'), c.backgroundColor, c.outlineStyle]; });
  assert.deepEqual(s, [true, 'rgb(255, 255, 255)', 'solid']);
  await page.close();
});

const FIELD = (value, wrap = (x) => x) => `<main style="padding: 16px; width: 288px">${wrap(`<div class="code-reveal"><div id=f class="code-copy"><code id=v>${value}</code><button id=btn type="button" aria-label="Copy">x</button></div></div>`)}</main>`;

test('.code-copy: a long value stays on one line, ends in an ellipsis, and the field stays inside its panel', async () => {
  const page = await render(FIELD('a-very-long-shared-printer-account@example.com'), { width: 320 });
  const v = await page.$eval('#v', (el) => { const c = getComputedStyle(el); return [c.whiteSpace, c.textOverflow, el.scrollWidth > el.clientWidth]; });
  assert.deepEqual(v, ['nowrap', 'ellipsis', true]);
  const f = await box(page, '#f'); const panel = await box(page, '.code-reveal');
  assert.ok(f.right <= panel.right, 'no overflow');
  assert.equal((await box(page, '#btn')).height, f.height - 2, 'the button fills the field');
  await page.close();
});

test('.code-copy inside a .step shrinks with it instead of widening the page', async () => {
  const page = await render(FIELD('a-very-long-shared-printer-account@example.com', (x) => `<div class="steps"><div class="step"><span class="step-num">1</span><div>${x}</div></div></div>`), { width: 320 });
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), 320);
  await page.close();
});

test('.code-copy button: cyan, green when done', async () => {
  const page = await render(FIELD('x'));
  assert.equal(await page.$eval('#btn', (el) => getComputedStyle(el).color), 'rgb(0, 229, 255)');
  await page.$eval('#btn', (el) => el.classList.add('is-done'));
  await page.evaluate(() => Promise.allSettled(document.getAnimations().map((a) => a.finished)));
  assert.equal(await page.$eval('#btn', (el) => getComputedStyle(el).color), 'rgb(0, 255, 136)');
  await page.close();
});
