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

const tab = (page, id) => page.$eval(id, (el) => { const c = getComputedStyle(el); const a = getComputedStyle(el, '::after'); return { transform: c.transform, boxShadow: c.boxShadow, color: c.color, background: c.backgroundColor, outline: c.outlineStyle, mark: a.content === 'none' ? null : a.backgroundImage.match(/rgb\([^)]*\)/)[0] }; });
const settle = (page) => page.evaluate(() => Promise.allSettled(document.getAnimations().map((a) => a.finished)));

test('.tabs: hover lifts a tab with a black shadow and keeps its colours; the current tab stays down', async () => {
  const page = await render(TABS);
  await page.hover('#b'); await settle(page);
  const b = await tab(page, '#b');
  assert.notEqual(b.transform, 'none');
  assert.equal(b.boxShadow, 'rgb(10, 10, 10) 3px 3px 0px 0px');
  assert.deepEqual([b.color, b.background], ['rgb(10, 10, 10)', 'rgb(255, 255, 255)']);
  await page.hover('#a'); await settle(page);
  const a = await tab(page, '#a');
  assert.deepEqual([a.transform, a.boxShadow, a.color], ['none', 'none', 'rgb(255, 255, 255)']);
  await page.close();
});

test('.tabs: pressed is back down, with no ring and no pink flash', async () => {
  const page = await render(TABS);
  await page.hover('#b'); await page.mouse.down(); await settle(page);
  const b = await tab(page, '#b');
  await page.mouse.up();
  assert.deepEqual([b.transform, b.boxShadow, b.outline, b.color, b.background], ['none', 'none', 'none', 'rgb(10, 10, 10)', 'rgb(255, 255, 255)']);
  await page.close();
});

test('.tabs: focus is the viewfinder, not a ring or a text-link sticker; black on the current tab', async () => {
  const page = await render(TABS);
  await page.keyboard.press('Tab');
  const a = await tab(page, '#a');
  await page.keyboard.press('Tab');
  const b = await tab(page, '#b');
  assert.deepEqual([b.background, b.outline, b.mark], ['rgb(255, 255, 255)', 'none', 'rgb(91, 76, 255)']);
  assert.deepEqual([a.background, a.mark], ['rgb(91, 76, 255)', 'rgb(10, 10, 10)']);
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

const SECRET = `<main style="padding: 16px; width: 288px"><div class="code-reveal"><div id=f class="code-copy"><code><span id=m class="code-mask" aria-hidden="true">••••••••</span><span id=v class="code-value">correct-horse-battery</span></code><label id=eye class="code-show"><input id=cb type="checkbox" aria-label="Show password"><svg width="20" height="20"></svg></label><button id=btn type="button" aria-label="Copy">x</button></div></div></main>`;

test('.code-copy secret: dots until the eye is ticked, then the value; works without JavaScript (the page has no script)', async () => {
  const page = await render(SECRET, { width: 320 });
  const shown = () => page.evaluate(() => [getComputedStyle(document.getElementById('m')).display, getComputedStyle(document.getElementById('v')).display]);
  assert.deepEqual(await shown(), ['inline', 'none']);
  await page.click('#eye');
  assert.deepEqual(await shown(), ['none', 'inline']);
  await page.click('#eye');
  assert.deepEqual(await shown(), ['inline', 'none']);
  await page.close();
});

const SECRET2 = SECRET.replace('<svg width="20" height="20"></svg>', '<svg id=open width="20" height="20"></svg><svg id=shut width="20" height="20"></svg>');

test('.code-copy secret: with two icons the eye shows its state, the first while hidden, the second (struck through) while shown', async () => {
  const page = await render(SECRET2, { width: 320 });
  const icons = () => page.evaluate(() => ['open', 'shut'].map((id) => getComputedStyle(document.getElementById(id)).display));
  assert.deepEqual(await icons(), ['block', 'none']);
  await page.click('#eye');
  assert.deepEqual(await icons(), ['none', 'block']);
  await page.click('#eye');
  assert.deepEqual(await icons(), ['block', 'none']);
  await page.close();
});

test('.code-copy secret: one icon stays shown in both states', async () => {
  const page = await render(SECRET.replace('<svg ', '<svg id=only '), { width: 320 });
  await page.click('#eye');
  assert.notEqual(await page.$eval('#only', (el) => getComputedStyle(el).display), 'none');
  await page.close();
});

test('.code-copy secret: the eye is a control-high cyan square like the copy button, one line', async () => {
  const page = await render(SECRET, { width: 320 });
  const [eye, btn, f] = await Promise.all(['#eye', '#btn', '#f'].map((s) => box(page, s)));
  assert.equal(eye.width, btn.width); assert.equal(eye.height, btn.height); assert.equal(eye.top, btn.top);
  assert.equal(f.height, btn.height + 2, 'the field is one row');
  const c = await page.$eval('#eye', (el) => getComputedStyle(el).color);
  assert.equal(c, await page.$eval('#btn', (el) => getComputedStyle(el).color));
  await page.close();
});

test('.code-copy secret: keyboard focus on the eye shows the viewfinder on the eye', async () => {
  const page = await render(SECRET, { width: 320 });
  await page.focus('#cb'); await page.keyboard.press('Tab'); await page.keyboard.press('Shift+Tab');
  const s = await page.$eval('#eye', (el) => [el.matches(':has(input:focus-visible)'), getComputedStyle(el, '::after').backgroundImage.includes('rgb(0, 229, 255)')]);
  assert.deepEqual(s, [true, true]);
  await page.keyboard.press('Space');
  assert.equal(await page.$eval('#v', (el) => getComputedStyle(el).display), 'inline');
  await page.close();
});
