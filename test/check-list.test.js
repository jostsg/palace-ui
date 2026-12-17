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

test('.check-action: a row\'s one action, a black link at the row\'s end; the row keeps its height', async () => {
  const page = await render(`<main class="container-narrow"><ul class="check-list">
    <li class="check-done" id=plain><strong>Passkey</strong><small>One tap where you added it</small></li>
    <li class="check-done" id=row><strong>Email</strong><small>lea@example.com</small><a class="check-action" id=a href="#">Change</a></li>
    <li class="check-done" id=wrapped><strong>Passkey</strong><small>One tap where you added it</small><x-driver><a class="check-action" id=c href="#">Change</a></x-driver></li>
    <li class="check-done" id=long><strong>Email</strong><small>a-rather-long-address-at-a-long@company-name.example</small><a class="check-action" id=b href="#">Change</a></li>
  </ul></main>`);
  const box = (id) => page.$eval(id, (el) => el.getBoundingClientRect().toJSON());
  const [plain, row, a] = await Promise.all([box('#plain'), box('#row'), box('#a')]);
  assert.equal(row.height, plain.height, 'no extra line');
  assert.ok(row.right - a.right <= 16 + 3 + 0.5, 'at the end, inside the padding');
  assert.ok(Math.abs((a.top + a.height / 2) - (row.top + row.height / 2)) <= 1, 'centred');
  const [wrapped, c] = await Promise.all([box('#wrapped'), box('#c')]);
  assert.equal(wrapped.height, plain.height, 'in a wrapper: the same');
  assert.ok(wrapped.right - c.right <= 16 + 3 + 0.5, 'in a wrapper: at the end too');
  const [small, b] = await Promise.all([box('#long small'), box('#b')]);
  assert.ok(small.right <= b.left, 'a long address wraps, never runs under the link');
  const [color, border] = await page.$eval('#a', (el) => [getComputedStyle(el).color, getComputedStyle(el).borderBottomColor]);
  assert.equal(color, 'rgb(10, 10, 10)', 'black: purple on green is 4:1, too little');
  assert.equal(border, 'rgb(10, 10, 10)');
  await page.close();
});
