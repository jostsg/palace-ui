import { test, after } from 'node:test';
import assert from 'node:assert/strict';
import { render, close } from './render.js';

after(close);

const kinds = ['btn btn-primary', 'btn btn-secondary', 'btn btn-outline', 'btn btn-danger', 'btn btn-danger-fill', 'cta cta-primary', 'cta cta-secondary', 'btn btn-sm btn-primary'];

// Focus by keyboard, so :focus-visible matches; hover with the mouse; press with the mouse button.
const state = async (cls, { focus = false, hover = false, press = false } = {}) => {
  const page = await render(`<p style="padding:40px"><button id=a>A</button> <button id=b class="${cls}">Go</button></p>`);
  if (focus) { await page.focus('#a'); await page.keyboard.press('Tab'); }
  if (hover || press) await page.hover('#b');
  if (press) await page.mouse.down();
  await page.evaluate(() => Promise.allSettled(document.getAnimations().map((a) => a.finished)));
  const s = await page.$eval('#b', (el) => {
    const cs = getComputedStyle(el); const after = getComputedStyle(el, '::after');
    return { transform: cs.transform, boxShadow: cs.boxShadow, outlineStyle: cs.outlineStyle, background: cs.backgroundColor, color: cs.color, mark: after.content === 'none' ? null : after.backgroundImage.match(/rgb\([^)]*\)/)[0] };
  });
  if (press) await page.mouse.up();
  await page.close();
  return s;
};

const violet = 'rgb(91, 76, 255)';
const black = 'rgb(10, 10, 10)';
const filled = ['btn-primary', 'btn-secondary', 'btn-danger-fill', 'cta-primary'];

for (const cls of kinds) {
  const name = cls.split(' ').at(-1);
  test(`a focused .${name} shows the viewfinder, with no ring, no lift and no shadow`, async () => {
    const s = await state(cls, { focus: true });
    assert.deepEqual([s.transform, s.boxShadow, s.outlineStyle], ['none', 'none', 'none']);
    assert.equal(s.mark, filled.includes(name) ? black : violet, 'black on a fill, purple elsewhere');
  });

  test(`a focused and hovered .${name} keeps hover's lift and shadow untouched, the viewfinder purple`, async () => {
    const hover = await state(cls, { hover: true });
    const both = await state(cls, { focus: true, hover: true });
    assert.notEqual(hover.transform, 'none');
    assert.deepEqual([both.transform, both.boxShadow], [hover.transform, hover.boxShadow]);
    assert.equal(both.mark, violet);
  });

  test(`a pressed .${name} is back down with hover's colours`, async () => {
    const hover = await state(cls, { hover: true });
    const press = await state(cls, { press: true });
    assert.deepEqual([press.transform, press.boxShadow], ['none', 'none']);
    assert.deepEqual([press.background, press.color], [hover.background, hover.color]);
  });
}

test('a bare <button> keeps the focus ring 2px out', async () => {
  const page = await render('<button id=a>A</button>');
  await page.keyboard.press('Tab');
  const s = await page.$eval('#a', (el) => { const c = getComputedStyle(el); return [c.outlineStyle, c.outlineOffset, getComputedStyle(el, '::after').content]; });
  await page.close();
  assert.deepEqual(s, ['solid', '2px', 'none']);
});

test('in forced-colors mode a focused .btn shows a ring instead of the viewfinder', async () => {
  const page = await render('<button id=b class="btn btn-primary">Go</button>');
  await page.emulateMedia({ forcedColors: 'active' });
  await page.keyboard.press('Tab');
  assert.equal(await page.$eval('#b', (el) => getComputedStyle(el).outlineStyle), 'solid');
  await page.close();
});

test('on a touch screen (hover: none) a tapped button does not stay lifted', async () => {
  const page = await render('<p style="padding:40px"><button id=b class="btn btn-primary">Go</button></p>', { isMobile: true, hasTouch: true });
  assert.equal(await page.evaluate(() => matchMedia('(hover: none)').matches), true);
  await page.tap('#b');
  await page.evaluate(() => Promise.allSettled(document.getAnimations().map((a) => a.finished)));
  assert.deepEqual(await page.$eval('#b', (el) => { const c = getComputedStyle(el); return [c.transform, c.boxShadow]; }), ['none', 'none']);
  await page.close();
});

test('a focused button inside .input-action stays where it is', async () => {
  const page = await render('<div class=input-action><input type=password id=i><button id=b class="btn btn-sm btn-outline">Show</button></div>');
  await page.focus('#i');
  await page.keyboard.press('Tab');
  const s = await page.$eval('#b', (el) => [document.activeElement === el, getComputedStyle(el).position]);
  await page.close();
  assert.deepEqual(s, [true, 'absolute']);
});

test('.btn-danger-fill: the error fill, a black label and border; dark with a red label on hover', async () => {
  const page = await render('<p style="padding:40px"><button id=b class="btn btn-danger-fill">Delete</button></p>');
  const get = () => page.$eval('#b', (el) => { const cs = getComputedStyle(el); return [cs.backgroundColor, cs.color, cs.borderTopColor, cs.boxShadow]; });
  const rest = await get();
  await page.hover('#b');
  await page.evaluate(() => Promise.allSettled(document.getAnimations().map((a) => a.finished)));
  const hover = await get();
  await page.close();
  assert.deepEqual(rest, ['rgb(255, 68, 68)', 'rgb(10, 10, 10)', 'rgb(10, 10, 10)', 'none']);
  assert.deepEqual(hover, ['rgb(10, 10, 10)', 'rgb(255, 68, 68)', 'rgb(10, 10, 10)', 'rgb(255, 68, 68) 3px 3px 0px 0px']);
});

test('a disabled .btn-danger-fill takes the shared disabled look', async () => {
  const page = await render('<button id=b class="btn btn-danger-fill" disabled>Delete</button><button id=p class="btn btn-primary" disabled>Save</button>');
  const looks = await page.evaluate(() => ['b', 'p'].map((id) => { const cs = getComputedStyle(document.getElementById(id)); return [cs.backgroundColor, cs.color, cs.borderTopColor]; }));
  await page.close();
  assert.deepEqual(looks[0], looks[1]);
});

test('a focused field keeps an outline in forced-colors mode, and none otherwise', async () => {
  const page = await render('<input id=t type=text><select id=s><option>x</select><input id=n type=number><textarea id=a></textarea><input id=e type=email>');
  const styles = async () => {
    const out = [];
    for (const id of ['t', 's', 'n', 'a', 'e']) {
      await page.focus('#' + id);
      await page.evaluate(() => Promise.allSettled(document.getAnimations().map((a) => a.finished)));
      out.push(await page.$eval('#' + id, (el) => getComputedStyle(el).outlineStyle));
    }
    return out;
  };
  const normal = await styles();
  await page.emulateMedia({ forcedColors: 'active' });
  const forced = await styles();
  await page.close();
  assert.deepEqual(normal, ['none', 'none', 'none', 'none', 'none']);
  assert.deepEqual(forced, ['solid', 'solid', 'solid', 'solid', 'solid']);
});
