import { test, after } from 'node:test';
import assert from 'node:assert/strict';
import { render, close } from './render.js';

after(close);

const props = ['-webkit-text-fill-color', 'color', 'text-transform', 'letter-spacing', 'line-height', 'background-color', 'height'];

const looks = async (html) => {
  const page = await render(html);
  const out = await page.evaluate((props) => Object.fromEntries(
    [...document.querySelectorAll('[id]')].map((el) => {
      const cs = getComputedStyle(el);
      return [el.id, Object.fromEntries(props.map((p) => [p, p === 'height' ? el.offsetHeight : cs.getPropertyValue(p)]))];
    }),
  ), props);
  await page.close();
  return out;
};

for (const kind of ['tag', 'tag tag-sm', 'badge', 'tag-sticker']) {
  test(`a .${kind.replace(' ', '.')} inside a heading looks as it does outside one`, async () => {
    const tag = (id) => `<span id=${id} class="${kind}">Practice</span>`;
    const l = await looks(`
      <p>${tag('body')}</p>
      <h1>Track ${tag('h1')}</h1><div class=h1>Track ${tag('dotH1')}</div>
      <h2>Track ${tag('h2')}</h2><h3>Track ${tag('h3')}</h3>
      <div class=card style="--accent: var(--p-accent-1)"><h2>Track ${tag('card')}</h2></div>`);
    for (const id of ['h1', 'dotH1', 'h2', 'h3', 'card']) assert.deepEqual(l[id], l.body, id);
  });
}

test('a tag inside an h1 has a visible fill', async () => {
  const l = await looks('<h1>Track <span id=t class=tag>Practice</span></h1>');
  assert.notEqual(l.t['-webkit-text-fill-color'], 'rgba(0, 0, 0, 0)');
});

// Wrapping text with a sticker in it: the lines above and below must clear the
// sticker's box, tilt included, and the sticker keeps its own size.
const text = 'Claimed by someone with a rather long name <span class=tag-sticker id=s>Anna</span> and done around 15:40 or later today';
for (const [name, html] of [
  ['p', `<p id=t>${text}</p>`],
  ['.card p', `<div class=card><p id=t>${text}</p></div>`],
  ['.container li', `<div class=container style="padding:0"><ul><li id=t>${text}</li></ul></div>`],
  ['.stat-label', `<div id=t class=stat-label>${text}</div>`],
  ['.field-hint', `<p id=t class=field-hint>${text}</p>`],
]) {
  test(`a sticker inside wrapping ${name} clears the lines above and below`, async () => {
    const page = await render(`<div style="width:200px">${html}</div><span class=tag-sticker id=alone>Anna</span>`);
    const r = await page.evaluate(() => {
      const s = document.getElementById('s').getBoundingClientRect();
      const lines = [...document.getElementById('t').childNodes].filter((n) => n.nodeType === 3).flatMap((n) => {
        const range = document.createRange();
        range.selectNodeContents(n);
        return [...range.getClientRects()];
      });
      return {
        above: Math.min(...lines.filter((l) => l.bottom <= s.top + 3).map((l) => s.top - l.bottom)),
        below: Math.min(...lines.filter((l) => l.top >= s.bottom - 3).map((l) => l.top - s.bottom)),
        height: document.getElementById('s').offsetHeight,
        alone: document.getElementById('alone').offsetHeight,
      };
    });
    await page.close();
    assert.ok(Number.isFinite(r.above) && Number.isFinite(r.below), 'the sticker sits between two lines');
    assert.ok(r.above >= 2 && r.below >= 2, `above ${r.above}px, below ${r.below}px`);
    assert.equal(r.height, r.alone);
  });
}
