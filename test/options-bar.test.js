import { test, after } from 'node:test';
import assert from 'node:assert/strict';
import { render, close } from './render.js';

after(close);
const css = (page, sel, prop, pseudo) => page.$eval(sel, (el, [p, ps]) => getComputedStyle(el, ps ?? null)[p], [prop, pseudo]);
const BAR = `<main class="container-narrow"><details class="options-bar" id=bar>
  <summary id=sum><span class="options-bar-label"><strong>Can't wait?</strong><small>3 options</small></span>
    <span class="options-bar-tiles"><span class="action-tile" id=mini>x</span></span>
    <span class="options-bar-key" id=key><svg id=arrow width="21" height="21"></svg></span></summary>
  <div class="action-stack" id=stack>
    <button class="action-item" id=b1><span class="action-tile">x</span><span><strong>Ask to go first</strong></span></button>
    <a class="action-item action-danger" href="#" id=link><span class="action-tile">x</span><span><strong>Give up my spot</strong></span></a>
  </div>
</details></main>`;

test('.options-bar: one frame and shadow; the purple key sits on the top-right corner; the options inside are flush', async () => {
  const page = await render(BAR, { width: 402 });
  assert.match(await css(page, '#bar', 'boxShadow'), /4px 4px 0px/);
  assert.equal(await css(page, '#key', 'backgroundColor'), 'rgb(91, 76, 255)');
  const [bar, key] = await Promise.all(['#bar', '#key'].map((s) => page.$eval(s, (el) => el.getBoundingClientRect().toJSON())));
  assert.ok(key.right > bar.right && key.top < bar.top, 'over the corner');
  await page.click('#sum');
  await page.waitForTimeout(250);
  assert.equal(await css(page, '#stack', 'boxShadow'), 'none');
  assert.equal(await css(page, '#stack', 'borderLeftWidth'), '0px');
  assert.match(await css(page, '#arrow', 'rotate'), /180/);
  assert.equal(await css(page, '.options-bar-tiles', 'visibility'), 'hidden', 'open: the mini icons step aside');
  await page.close();
});
test('option tiles stay white; a link option keeps its black divider on hover', async () => {
  const page = await render(BAR, { width: 402 });
  await page.click('#sum');
  assert.equal(await css(page, '#b1 .action-tile', 'backgroundColor'), 'rgb(255, 255, 255)');
  await page.hover('#link');
  assert.equal(await css(page, '#link', 'borderTopColor'), 'rgb(10, 10, 10)');
  assert.equal(await css(page, '#link .action-tile', 'backgroundColor'), 'rgb(255, 255, 255)');
  await page.close();
});
test('folded: an icon bigger than its small tile is fitted and centred, not cut off at the bottom', async () => {
  const page = await render(BAR.replace('<span class="action-tile" id=mini>x</span>', '<span class="action-tile" id=mini><svg id=icon width="30" height="30" viewBox="0 0 16 16"></svg></span>'), { width: 402 });
  const [tile, icon] = await Promise.all(['#mini', '#icon'].map((s) => page.$eval(s, (el) => el.getBoundingClientRect().toJSON())));
  const border = parseFloat(await css(page, '#mini', 'borderTopWidth'));
  assert.ok(icon.height <= tile.height - 2 * border, 'fits inside the frame');
  assert.ok(Math.abs((icon.top - tile.top) - (tile.bottom - icon.bottom)) <= 0.5, 'centred');
  await page.close();
});
