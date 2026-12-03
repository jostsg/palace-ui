import { test, after } from 'node:test';
import assert from 'node:assert/strict';
import { render, close } from './render.js';

after(close);

const purple = 'rgb(91, 76, 255)';
const red = 'rgb(255, 68, 68)';
const cyan = 'rgb(0, 229, 255)';
const markup = `<div class="card-static" style="width:420px">
  <div class="tag-sticker tag-sticker-lg" id=big>You're next</div>
  <div class="action-stack" id=stack>
    <form><button type="submit" class="action-item" id=poke><span class="action-tile" id=tile>T</span><span><strong id=label>Poke Simon</strong><small id=desc>An hour to answer.</small></span></button></form>
    <a class="action-item action-danger" id=urgent href="#"><span class="action-tile">U</span><span><strong>Urgent claim</strong><small>Take it now.</small></span></a>
    <a class="action-item action-quiet" id=quiet href="#"><span class="action-tile">Q</span><span><strong>Give up my spot</strong><small>Asks first.</small></span></a>
  </div>
</div>`;
const css = (page, sel, prop, pseudo) => page.$eval(sel, (el, [p, ps]) => getComputedStyle(el, ps ?? null)[p], [prop, pseudo]);

test('.tag-sticker-lg is a headline-sized sticker: big type, more padding, still tilted', async () => {
  const page = await render(markup);
  assert.equal(await css(page, '#big', 'fontSize'), '32px');
  assert.ok(parseFloat(await css(page, '#big', 'paddingLeft')) >= 16);
  assert.notEqual(await css(page, '#big', 'transform'), 'none');
});

test('.action-stack: one bordered block with a hard purple shadow; items fused by 2px rules', async () => {
  const page = await render(markup);
  assert.equal(await css(page, '#stack', 'borderTopWidth'), '2px');
  assert.match(await css(page, '#stack', 'boxShadow'), new RegExp(purple.replace(/[()]/g, '\\$&')));
  assert.equal(await css(page, '#urgent', 'borderTopWidth'), '2px', 'rule between items');
  assert.equal(await css(page, '#poke', 'borderTopWidth'), '0px', 'none above the first');
});

test('an .action-item is a full-width row: tile, label in caps, a description in sentence case, an arrow', async () => {
  const page = await render(markup);
  const stackW = await page.$eval('#stack', (el) => el.clientWidth);
  assert.equal(await page.$eval('#poke', (el) => el.offsetWidth), stackW, 'a button fills the row like a link');
  assert.equal(await css(page, '#label', 'textTransform'), 'uppercase');
  assert.equal(await css(page, '#desc', 'textTransform'), 'none');
  assert.equal(await css(page, '#desc', 'display'), 'block');
  assert.notEqual(await css(page, '#poke', 'content', '::after'), 'none');
  const tile = await page.$eval('#tile', (el) => [el.offsetWidth, el.offsetHeight, getComputedStyle(el).backgroundColor]);
  assert.deepEqual(tile, [36, 36, purple]);
});

test('hover fills the row with its colour (purple, red, cyan) and turns the tile white', async () => {
  const page = await render(markup);
  for (const [sel, colour] of [['#poke', purple], ['#urgent', red], ['#quiet', cyan]]) {
    await page.hover(sel);
    await page.evaluate(() => Promise.allSettled(document.getAnimations().map((a) => a.finished)));
    assert.equal(await css(page, sel, 'backgroundColor'), colour, sel);
    assert.equal(await page.$eval(`${sel} .action-tile`, (el) => getComputedStyle(el).backgroundColor), 'rgb(255, 255, 255)', `${sel} tile`);
  }
});

test('a button item drops the button look: no lift, no shadow, no fixed height', async () => {
  const page = await render(markup);
  await page.hover('#poke');
  assert.equal(await css(page, '#poke', 'transform'), 'none');
  assert.equal(await css(page, '#poke', 'boxShadow'), 'none');
});
