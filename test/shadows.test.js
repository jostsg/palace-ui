import { test, after } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { render, close } from './render.js';

after(close);

const css = readFileSync(new URL('../palace.css', import.meta.url), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');

test('every box-shadow offset in palace.css is a --p-shadow-* token', () => {
  const bad = [];
  for (const [, value] of css.matchAll(/box-shadow:\s*([^;}]+)/g)) {
    const v = value.trim();
    if (v === 'none' || v.startsWith('inset ') || /^var\(--p-shadow-(xs|sm|md|lg|xl)\)/.test(v)) continue;
    bad.push(v);
  }
  assert.deepEqual(bad, []);
});

test('the shadow sizes are xs 1px, sm 2px, md 3px, lg 4px, xl 6px', () => {
  for (const [name, px] of [['xs', 1], ['sm', 2], ['md', 3], ['lg', 4], ['xl', 6]]) {
    assert.match(css, new RegExp(`--p-shadow-${name}:\\s*${px}px ${px}px 0;`));
  }
});

test('.card-static keeps the large text shadow at rest and on hover', () => {
  for (const sel of ['\\.card-static', '\\.card-static:hover']) {
    const rule = css.match(new RegExp(`${sel}\\s*\\{([^}]*)\\}`))[1];
    assert.match(rule, /box-shadow:\s*var\(--p-shadow-lg\) var\(--p-text\);/);
  }
});

test('.navbar-menu-panel takes the large accent shadow', () => {
  const rule = css.match(/\.navbar-menu-panel\s*\{([^}]*)\}/)[1];
  assert.match(rule, /box-shadow:\s*var\(--p-shadow-lg\) var\(--p-accent-2\);/);
});

test('a .status casts its shadow on the page and none inside a card or another shadowed box', async () => {
  const page = await render(`
    <div id=page class="status status-info">a</div>
    <div class=card><div id=card class="status status-error">b</div></div>
    <div class=card-static><div id=static class="status">c</div></div>
    <div class=card-dialog><div id=cardDialog class="status">c</div></div>
    <dialog open><div id=dialog class="status status-success">d</div></dialog>
    <div class=navbar-menu-panel><div id=menu class="status status-warning">e</div></div>`);
  const shadows = await page.evaluate(() => Object.fromEntries(
    [...document.querySelectorAll('.status')].map((el) => [el.id, getComputedStyle(el).boxShadow]),
  ));
  await page.close();
  assert.deepEqual(shadows, { page: 'rgb(10, 10, 10) 4px 4px 0px 0px', card: 'none', static: 'none', cardDialog: 'none', dialog: 'none', menu: 'none' });
});

test('.card-dialog has the dialog\'s border and shadow, alone and on a .card-static, at rest and on hover', async () => {
  const page = await render(`
    <dialog open id=d style="position:static">d</dialog>
    <div id=alone class=card-dialog>a</div>
    <div id=both class="card-static card-dialog">b</div>`);
  const look = (id) => page.$eval('#' + id, (el) => {
    const cs = getComputedStyle(el);
    return [cs.borderTopWidth, cs.borderTopStyle, cs.borderTopColor, cs.boxShadow, cs.transform];
  });
  const dialog = await look('d');
  for (const id of ['alone', 'both']) {
    assert.deepEqual(await look(id), dialog, id);
    await page.hover('#' + id);
    await page.evaluate(() => Promise.allSettled(document.getAnimations().map((a) => a.finished)));
    assert.deepEqual(await look(id), dialog, `${id} on hover`);
  }
  await page.close();
  assert.equal(dialog[3], 'rgb(91, 76, 255) 4px 4px 0px 0px');
});
