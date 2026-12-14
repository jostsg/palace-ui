import { test, after } from 'node:test';
import assert from 'node:assert/strict';
import { render, close } from './render.js';

after(close);

const purple = 'rgb(91, 76, 255)';
const white = 'rgb(255, 255, 255)';
const markup = `<div class="card-static space-md" style="width:420px">
  <div class="feature-row" id=feature><span class="feature-icon" id=icon><svg width="44" height="44"></svg></span><div><p class="eyebrow" id=eyebrow>Claimed</p><strong id=fname>Simon</strong><small id=fline>Since 14:17</small></div></div>
  <ol class="ranked-list" id=list>
    <li id=first><strong>Mara</strong><small>Waiting since 15:05</small></li>
    <li id=me aria-current="true"><strong>You</strong><small id=meline>Waiting since 16:43</small></li>
    <li id=third><strong>Ben</strong><small>Waiting since 16:50</small></li>
  </ol>
</div>`;
const css = (page, sel, prop, pseudo) => page.$eval(sel, (el, [p, ps]) => getComputedStyle(el, ps ?? null)[p], [prop, pseudo]);

test('.feature-row: a purple block with a border, white text, a cyan eyebrow; the icon has no box', async () => {
  const page = await render(markup);
  assert.equal(await css(page, '#feature', 'backgroundColor'), purple);
  assert.equal(await css(page, '#feature', 'borderTopWidth'), '2px');
  assert.equal(await css(page, '#fname', 'color'), white);
  assert.equal(await css(page, '#fname', 'textTransform'), 'uppercase');
  assert.equal(await css(page, '#eyebrow', 'color'), 'rgb(0, 229, 255)');
  assert.equal(await css(page, '#fline', 'display'), 'block');
  assert.equal(await css(page, '#icon', 'borderTopWidth'), '0px');
  assert.equal(await css(page, '#icon', 'backgroundColor'), 'rgba(0, 0, 0, 0)');
});

test('.ranked-list: numbered by itself, big faint numbers, thin rules, no list bullets', async () => {
  const page = await render(markup);
  assert.equal(await css(page, '#list', 'listStyleType'), 'none');
  assert.equal(await css(page, '#list', 'borderTopWidth'), '2px');
  assert.match(await css(page, '#first', 'content', '::before'), /counter\(/);
  assert.equal(await css(page, '#third', 'borderTopWidth'), '1px');
  assert.equal(await css(page, '#first', 'borderTopWidth'), '0px');
});

test('.ranked-list does not look clickable: no coloured shadow, no hover change, normal cursor', async () => {
  const page = await render(markup);
  assert.equal(await css(page, '#list', 'boxShadow'), 'none');
  assert.equal(await css(page, '#first', 'cursor'), 'auto');
  const before = await css(page, '#first', 'backgroundColor');
  await page.hover('#first');
  assert.equal(await css(page, '#first', 'backgroundColor'), before);
});

test('the current item (aria-current, "you") is the black row with white text: not pink, it is no action', async () => {
  const page = await render(markup);
  assert.equal(await css(page, '#me', 'backgroundColor'), 'rgb(10, 10, 10)');
  assert.equal(await css(page, '#meline', 'color'), white);
  assert.equal(await css(page, '#me', 'color', '::before'), white);
});

test('in a ranked item the line sits under the name, beside the number; items are not indented', async () => {
  const page = await render(`<div class="container"><ol class="ranked-list" id=list><li id=item><strong id=n>Mara</strong><small id=l>Waiting since 15:05</small></li></ol></div>`);
  const [n, l, item, list] = await Promise.all(['#n', '#l', '#item', '#list'].map((s) => page.$eval(s, (el) => el.getBoundingClientRect().toJSON())));
  assert.equal(Math.round(l.left), Math.round(n.left), 'the line starts where the name does');
  assert.ok(l.top >= n.bottom - 1, 'below the name');
  assert.equal(Math.round(item.left), Math.round(list.left) + 2, 'no indent inside the 2px border');
});

test('.feature-row takes its colours from --row and --on-row (cyan with dark text for "free"); purple by default', async () => {
  const page = await render(`<div class="card-static space-md" style="width:420px">
    <div class="feature-row" id=free style="--row: var(--p-accent-3); --on-row: var(--p-text)"><span class="feature-icon"><svg width="44" height="44"></svg></span><div><strong id=who>You?</strong><small id=line>Nobody on it, nobody waiting.</small></div></div>
  </div>`);
  assert.equal(await css(page, '#free', 'backgroundColor'), 'rgb(0, 229, 255)');
  assert.equal(await css(page, '#who', 'color'), 'rgb(10, 10, 10)');
  assert.equal(await css(page, '#line', 'color'), 'rgb(10, 10, 10)');
  await page.close();
});

const folded = `<ol class="ranked-list" id=list>
  <li data-rank="1" id=r1><strong>Mara</strong><small>Waiting since 11:02</small></li>
  <li class="ranked-fold" id=fold><details id=details><summary id=summary>3 more</summary><ol class="ranked-list" id=inner>
    <li data-rank="2" id=r2><strong>Ben</strong><small>Waiting since 11:15</small></li>
    <li data-rank="3"><strong>Kim</strong><small>Waiting since 11:40</small></li>
  </ol></details></li>
  <li data-rank="7" id=r7 aria-current="true"><strong>You</strong><small>Waiting since 12:58</small></li>
</ol>`;

test('data-rank gives an item its number (a list with folds keeps the real positions)', async () => {
  const page = await render(folded);
  assert.equal(await css(page, '#r1', 'content', '::before'), '"1"');
  assert.equal(await css(page, '#r7', 'content', '::before'), '"7"');
  await page.close();
});

test('.ranked-fold: a row without a number that opens in place (details); the folded items sit flush inside', async () => {
  const page = await render(folded);
  assert.equal(await css(page, '#fold', 'content', '::before'), 'none');
  assert.equal(await css(page, '#summary', 'color'), purple);
  assert.equal(await page.$eval('#r2', (el) => el.checkVisibility()), false, 'closed: hidden');
  await page.click('#summary');
  assert.equal(await page.$eval('#r2', (el) => el.checkVisibility()), true, 'open: shown');
  assert.equal(await css(page, '#r2', 'content', '::before'), '"2"');
  assert.equal(await css(page, '#inner', 'borderLeftWidth'), '0px', 'no second frame');
  assert.equal(await css(page, '#inner', 'borderTopWidth'), '1px', 'a thin rule under "3 more", like between rows');
  const [outer, inner] = await Promise.all(['#list', '#inner'].map((s) => page.$eval(s, (el) => el.getBoundingClientRect().toJSON())));
  assert.ok(Math.abs(inner.left - outer.left) <= 2 && Math.abs(inner.right - outer.right) <= 2, 'full width');
  await page.close();
});

test('.ranked-ghost: where you would land, dashed and faint', async () => {
  const page = await render(`<ol class="ranked-list"><li data-rank="1"><strong>Mara</strong></li><li class="ranked-ghost" data-rank="2" id=ghost><strong>You?</strong><small>Claim spot #2 and you're here</small></li></ol>`);
  assert.equal(await css(page, '#ghost', 'outlineStyle'), 'dashed');
  assert.ok(Number(await css(page, '#ghost', 'opacity')) < 1);
  assert.equal(await css(page, '#ghost', 'content', '::before'), '"2"');
  await page.close();
});
