import { test, after } from 'node:test';
import assert from 'node:assert/strict';
import { render, box, close } from './render.js';

after(close);

const pic = '<svg viewBox="0 0 32 20"></svg>';
const markup = `<div class="container-narrow"><div class="card-static space-sm" style="width:360px">
  <ol class="picture-steps" id=strip>
    <li id=a><div class="picture-step-frame" id=fa>${pic}<b class="step-tag" id=tag>swap</b></div><span id=cap>Lift the lid</span></li>
    <li id=b><div class="picture-step-frame">${pic}</div><span>Spool in</span></li>
    <li id=c><div class="picture-step-frame">${pic}</div><span>Close the lid</span></li>
    <li id=d><div class="picture-step-frame" id=fd>${pic}</div><span>Edit</span></li>
  </ol>
  <ol class="picture-steps picture-steps-cont picture-steps-wide" id=wide>
    <li id=w><div class="picture-step-frame" id=fw>${pic}</div><span id=wcap>On the screen: Continue</span></li>
  </ol>
</div></div>`;
const css = (page, sel, prop, pseudo) => page.$eval(sel, (el, [p, ps]) => getComputedStyle(el, ps ?? null)[p], [prop, pseudo]);

test('.picture-steps: three frames a row inside a container, no bullets, no indent', async () => {
  const page = await render(markup);
  assert.equal(await css(page, '#strip', 'listStyleType'), 'none');
  assert.equal(await css(page, '#strip', 'paddingLeft'), '0px', 'beats the container list indent');
  const [a, b, c, d] = await Promise.all(['#a', '#b', '#c', '#d'].map((s) => box(page, s)));
  assert.equal(a.top, b.top); assert.equal(b.top, c.top);
  assert.ok(d.top > a.bottom, 'the fourth starts a new row');
  assert.equal(Math.round(a.width), Math.round(c.width));
  assert.equal(await css(page, '#b', 'marginTop'), '0px', 'no list spacing between frames');
});

test('a frame: bordered, the picture fills it; a black number in the corner', async () => {
  const page = await render(markup);
  assert.equal(await css(page, '#fa', 'borderTopWidth'), '2px');
  const [f, s] = [await box(page, '#fa'), await box(page, '#fa svg')];
  assert.ok(Math.abs(f.width - s.width) <= 4, 'picture as wide as the frame');
  assert.match(await css(page, '#fa', 'content', '::before'), /counter\(/);
  assert.equal(await css(page, '#fa', 'backgroundColor', '::before'), 'rgb(10, 10, 10)');
});

test('.step-tag: a small label in the top right corner, black on white, caps', async () => {
  const page = await render(markup);
  const [f, t] = [await box(page, '#fa'), await box(page, '#tag')];
  assert.ok(Math.abs(f.right - t.right) <= 2 && Math.abs(f.top - t.top) <= 2);
  assert.equal(await css(page, '#tag', 'textTransform'), 'uppercase');
  assert.equal(await css(page, '#tag', 'backgroundColor'), 'rgb(255, 255, 255)');
});

test('the caption under the frame is small text', async () => {
  const page = await render(markup);
  assert.ok((await box(page, '#cap')).top >= (await box(page, '#fa')).bottom);
  assert.equal(await css(page, '#cap', 'fontSize'), '13px');
});

test('.picture-steps-cont carries the numbering on; .picture-steps-wide puts picture and words side by side', async () => {
  const page = await render(markup);
  const n = (sel) => page.$eval(sel, (el) => getComputedStyle(el.closest('ol')).counterReset);
  assert.equal(await n('#fw'), 'none');
  const [f, c] = [await box(page, '#fw'), await box(page, '#wcap')];
  assert.ok(c.left >= f.right, 'words to the right of the picture');
  assert.ok(f.width < (await box(page, '#wide')).width / 2);
});

test('container lists keep bullets and indent, but any class that sets its own wins', async () => {
  const page = await render(`<div class="container"><ul id=plain><li>a</li></ul><ol class="x" id=own><li>b</li></ol></div>`);
  await page.addStyleTag({ content: '.x { padding-left: 0; list-style: none; }' });
  assert.equal(await css(page, '#plain', 'paddingLeft'), '20px');
  assert.equal(await css(page, '#plain', 'listStyleType'), 'disc');
  assert.equal(await css(page, '#own', 'paddingLeft'), '0px');
  assert.equal(await css(page, '#own', 'listStyleType'), 'none');
});
