import { test, after } from 'node:test';
import assert from 'node:assert/strict';
import { render, close } from './render.js';

after(close);

const pink = 'rgb(255, 45, 155)';
const nav = (light = '') => `<nav class="navbar ${light}">
  <a href="/" class="navbar-brand">App</a>
  <div class="navbar-right">
    <a id=help class="btn btn-sm btn-outline hide-narrow" href="/help">How it works</a>
    <a id=cta class="btn btn-sm btn-primary hide-narrow" href="/passkey">Add a passkey</a>
    <details class="navbar-menu" id=menu open>
      <summary id=s><span class="visually-hidden">Account: </span>Lea</summary>
      <div class="navbar-menu-panel">
        <a id=item class="hide-wide navbar-menu-attention" href="/passkey">Add a passkey</a>
        <a id=plain href="/info">Info</a>
      </div>
    </details>
  </div>
</nav>`;
const shown = (page, sel) => page.$eval(sel, (el) => getComputedStyle(el).display !== 'none');

test('.hide-narrow shows above 480px and hides at 480px and below; .hide-wide the other way round, also on menu items', async () => {
  const wide = await render(nav(), { width: 800 });
  assert.equal(await shown(wide, '#help'), true);
  assert.equal(await shown(wide, '#item'), false);
  const narrow = await render(nav(), { width: 480 });
  assert.equal(await shown(narrow, '#help'), false);
  assert.equal(await shown(narrow, '#cta'), false);
  assert.equal(await shown(narrow, '#item'), true);
  assert.equal(await narrow.$eval('#item', (el) => getComputedStyle(el).display), 'block', 'a menu item keeps its block layout');
});

test('a primary button in the navbar keeps its pink fill, dark or light navbar; other buttons stay quiet', async () => {
  for (const light of ['', 'navbar-light']) {
    const page = await render(nav(light), { width: 800 });
    const cta = await page.$eval('#cta', (el) => [getComputedStyle(el).backgroundColor, getComputedStyle(el).borderTopColor]);
    assert.deepEqual(cta, [pink, pink], light || 'dark');
    assert.equal(await page.$eval('#help', (el) => getComputedStyle(el).backgroundColor), 'rgba(0, 0, 0, 0)');
  }
});

test('a .navbar-menu-attention item gets a square pink dot, and so does the menu that holds it', async () => {
  const page = await render(nav('navbar-light'), { width: 480 });
  for (const [sel, pseudo] of [['#s', '::before'], ['#item', '::after']]) {
    const dot = await page.$eval(sel, (el, p) => {
      const cs = getComputedStyle(el, p);
      return { content: cs.content, bg: cs.backgroundColor, w: cs.width, h: cs.height, r: cs.borderTopLeftRadius };
    }, pseudo);
    assert.notEqual(dot.content, 'none', sel);
    assert.equal(dot.bg, pink, sel);
    assert.equal(dot.w, dot.h, `${sel} square`);
    assert.equal(dot.r, '0px', `${sel} no radius`);
  }
  assert.equal(await page.$eval('#plain', (el) => getComputedStyle(el, '::after').content), 'none', 'only the marked item');
});

test('no dot on the menu while the marked item is hidden (.hide-wide on a wide screen): the call to action sits in the navbar then', async () => {
  const page = await render(nav('navbar-light'), { width: 800 });
  assert.equal(await page.$eval('#s', (el) => getComputedStyle(el, '::before').content), 'none');
});

test('no marked item, no dot', async () => {
  const page = await render(nav().replace('hide-wide navbar-menu-attention', 'hide-wide'), { width: 480 });
  assert.equal(await page.$eval('#s', (el) => getComputedStyle(el, '::before').content), 'none');
});

test('a secondary (purple) button in the navbar keeps its fill too: the second rank, beside the pink main action', async () => {
  const purple = 'rgb(91, 76, 255)';
  for (const light of ['', 'navbar-light']) {
    const page = await render(`<nav class="navbar ${light}"><div class="navbar-right"><a id=sec class="btn btn-sm btn-secondary" href="#">Add a passkey</a></div></nav>`, { width: 800 });
    const sec = await page.$eval('#sec', (el) => [getComputedStyle(el).backgroundColor, getComputedStyle(el).borderTopColor]);
    assert.deepEqual(sec, [purple, purple], light || 'dark');
  }
});
