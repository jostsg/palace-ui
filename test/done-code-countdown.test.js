import { test, after } from 'node:test';
import assert from 'node:assert/strict';
import { render, close } from './render.js';

after(close);

const success = 'rgb(0, 255, 136)';
const black = 'rgb(10, 10, 10)';
const css = (page, sel, prop) => page.$eval(sel, (el, p) => getComputedStyle(el)[p], prop);
const TICK = '<svg class="tick" id=tick width="18" height="18" viewBox="0 0 8 8" aria-hidden="true"><rect x="1" y="4" width="1" height="1"/></svg>';

test('.btn.is-done is green with a black label and border, whatever its variant, also on hover', async () => {
  const page = await render(`<button class="btn btn-primary is-done" id=a>${TICK}<span>Copied</span></button>
    <button class="btn btn-sm btn-secondary is-done" id=b>Copied</button>`);
  for (const sel of ['#a', '#b']) {
    assert.equal(await css(page, sel, 'backgroundColor'), success, sel);
    assert.equal(await css(page, sel, 'color'), black, sel);
    assert.equal(await css(page, sel, 'borderTopColor'), black, sel);
  }
  await page.hover('#a');
  await page.evaluate(() => Promise.allSettled(document.getAnimations().map((a) => a.finished)));
  assert.equal(await css(page, '#a', 'backgroundColor'), success, 'hover keeps it green');
  assert.equal(await css(page, '#a', 'color'), black);
  await page.close();
});

test('.btn.is-done centres its tick and label with an 8px gap; the tick follows the label colour; a block stays a flex row', async () => {
  const page = await render(`<div style="width:300px"><button class="btn btn-block is-done" id=a>${TICK}<span>Copied</span></button></div>
    <button class="btn is-done" id=b>x</button>`);
  assert.equal(await css(page, '#a', 'display'), 'flex');
  assert.equal(await css(page, '#b', 'display'), 'inline-flex');
  assert.equal(await css(page, '#a', 'columnGap'), '8px');
  assert.equal(await css(page, '#a', 'justifyContent'), 'center');
  assert.equal(await css(page, '#tick', 'fill'), black);
  assert.equal(await page.$eval('#a', (el) => el.offsetWidth), 300, 'full width');
  await page.close();
});

test('.code-fill-num spans its wrapper: six digits and a .3em gap fill 95 to 100% of any width', async () => {
  const page = await render('<div id=w class="code-fill"><p class="code-fill-num" id=n>482<span style="display:inline-block;width:.3em"></span>193</p></div>');
  for (const width of [280, 358, 600]) {
    await page.$eval('#w', (el, w) => { el.style.width = `${w}px`; }, width);
    const span = await page.$eval('#n', (el) => {
      const r = document.createRange();
      r.selectNodeContents(el);
      return r.getBoundingClientRect().width;
    });
    assert.ok(span <= width + 0.5, `${width}: ${span} fits`);
    assert.ok(span >= width * 0.95, `${width}: ${span} fills`);
  }
  assert.equal(await css(page, '#w', 'containerType'), 'inline-size');
  assert.equal(await css(page, '#n', 'whiteSpace'), 'nowrap');
  assert.equal(await css(page, '#n', 'marginTop'), '0px');
  await page.close();
});

const RING = `<svg class="countdown-ring" id=ring width="22" height="22" viewBox="0 0 24 24" aria-hidden="true">
  <circle class="countdown-ring-track" cx="12" cy="12" r="9" fill="none" stroke-width="2.5"/>
  <circle class="countdown-ring-left" id=left cx="12" cy="12" r="9" fill="none" stroke-width="2.5" pathLength="100" transform="rotate(-90 12 12)"/>
  <path class="countdown-ring-head" d="M12 0.5 L16 3 L12 5.5 Z"/></svg>`;
const BTN = (style = '--countdown: 0.1s') => `<div id=host style="width:300px;${style}"><button class="btn btn-outline btn-block btn-countdown" id=btn>${RING}<span>Check now</span></button></div>`;
const animation = (page, sel) => page.$eval(sel, (el) => el.getAnimations().map((a) => ({ name: a.animationName, duration: a.effect.getTiming().duration, iterations: a.effect.getTiming().iterations })));

test('.btn-countdown is a centred flex row; the ring drains once over 5s by default', async () => {
  const page = await render(BTN(''));
  assert.equal(await css(page, '#btn', 'display'), 'flex');
  assert.equal(await css(page, '#btn', 'columnGap'), '10px');
  assert.equal(await css(page, '#left', 'strokeDasharray'), '100px');
  assert.deepEqual(await animation(page, '#left'), [{ name: 'p-countdown-drain', duration: 5000, iterations: 1 }]);
  assert.deepEqual(await animation(page, '#ring'), [], 'it does not spin while idle');
  await page.close();
});

test('--countdown sets the drain time, also when set on an ancestor', async () => {
  const page = await render(BTN());
  await page.$eval('#host', (el) => el.style.setProperty('--countdown', '12s'));
  assert.equal((await animation(page, '#left'))[0].duration, 12000);
  await page.close();
});

test('the ring drains from full to empty and stays empty', async () => {
  const page = await render(BTN('--countdown: 0.2s'));
  await page.evaluate(() => Promise.allSettled(document.getAnimations().map((a) => a.finished)));
  assert.equal(await css(page, '#left', 'strokeDashoffset'), '100px');
  await page.close();
});

test('the ring spins while the button or an ancestor has .htmx-request', async () => {
  for (const mark of ['#btn', '#host']) {
    const page = await render(BTN());
    await page.$eval(mark, (el) => el.classList.add('htmx-request'));
    const spin = (await animation(page, '#ring')).find((a) => a.name === 'p-countdown-spin');
    assert.ok(spin, `${mark} spins it`);
    assert.equal(spin.iterations, Infinity);
    await page.$eval(mark, (el) => el.classList.remove('htmx-request'));
    assert.deepEqual(await animation(page, '#ring'), [], `${mark} stops it`);
    await page.close();
  }
});

test('reduced motion: a still, full ring, even while a request runs', async () => {
  const page = await render(BTN());
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.$eval('#host', (el) => el.classList.add('htmx-request'));
  assert.deepEqual(await animation(page, '#ring'), []);
  assert.deepEqual(await animation(page, '#left'), []);
  assert.equal(await css(page, '#left', 'strokeDashoffset'), '0px');
  await page.close();
});
