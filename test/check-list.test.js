import { test, after } from 'node:test';
import assert from 'node:assert/strict';
import { render } from './render.js';
import { close } from './render.js';

after(close);

const LIST = `<ul class="check-list">
  <li class="check-done" id=done><strong>Email</strong><small>lea@example.com</small></li>
  <li id=todo><strong>Passkey</strong><small>One tap on this device</small></li>
</ul>`;

test('.check-list: a done row is a green box with a shadow and a ✓; a row not done yet is dashed and grey', async () => {
  const page = await render(LIST);
  const s = (id, prop, pseudo = null) => page.$eval(id, (el, [p, ps]) => getComputedStyle(el, ps)[p], [prop, pseudo]);
  assert.equal(await s('#done', 'backgroundColor'), 'rgb(0, 255, 136)');
  assert.match(await s('#done', 'boxShadow'), /4px 4px 0px/);
  assert.equal(await s('#done', 'borderTopStyle'), 'solid');
  assert.equal(await s('#done', 'content', '::before'), '"✓"');
  assert.equal(await s('#todo', 'borderTopStyle'), 'dashed');
  assert.equal(await s('#todo', 'boxShadow'), 'none');
  assert.equal(await s('#todo', 'content', '::before'), '""');
  assert.equal(await s('#todo', 'listStyleType'), 'none');
  await page.close();
});

test('.check-list in a page container: no list indent, the rows flush with the card', async () => {
  const page = await render(`<main class="container-narrow"><div class="card-static" id=card>${LIST}</div></main>`);
  const [card, row] = await Promise.all([page.$eval('#card', (el) => el.getBoundingClientRect().left), page.$eval('#done', (el) => el.getBoundingClientRect().left)]);
  assert.equal(await page.$eval('.check-list', (el) => getComputedStyle(el).paddingLeft), '0px');
  assert.equal(await page.$eval('#todo', (el) => getComputedStyle(el).marginTop), '0px');
  assert.equal(row - card, 24 + 2, 'card padding and border only');
  await page.close();
});

test('.kbd-lg shows a code digit by digit, large; .input-code is a large, spaced, centred field', async () => {
  const page = await render('<kbd class="kbd-lg" id=k>4</kbd><input type="text" class="input-code" id=i inputmode="numeric">');
  assert.equal(await page.$eval('#k', (el) => getComputedStyle(el).fontSize), '24px');
  const [size, align, spacing] = await page.$eval('#i', (el) => [getComputedStyle(el).fontSize, getComputedStyle(el).textAlign, getComputedStyle(el).letterSpacing]);
  assert.equal(size, '32px');
  assert.equal(align, 'center');
  assert.notEqual(spacing, 'normal');
  await page.close();
});

test('.check-list in a space-* card: the card spaces it from what comes before', async () => {
  const page = await render(`<main class="container-narrow"><div class="card-static space-lg"><div class="tag-sticker tag-sticker-lg">Ways to sign in</div>${LIST}</div></main>`);
  assert.equal(await page.$eval('.check-list', (el) => getComputedStyle(el).marginTop), '24px');
  assert.equal(await page.$eval('.check-list', (el) => getComputedStyle(el).marginBottom), '0px');
  await page.close();
});
