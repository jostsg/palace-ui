import { test, after } from 'node:test';
import assert from 'node:assert/strict';
import { render, close, box } from './render.js';

after(close);

const violet = 'rgb(91, 76, 255)';
const cyan = 'rgb(0, 229, 255)';
const markup = (open = '') => `<details class=disclosure id=d ${open}><summary id=s>Show password</summary><p id=c>correct-horse</p><p id=p>Keep it here.</p></details>`;

const focusSummary = async (page) => {
  await page.focus('#a');
  await page.keyboard.press('Tab');
  await page.evaluate(() => Promise.allSettled(document.getAnimations().map((a) => a.finished)));
  return page.$eval('#s', (el) => {
    const cs = getComputedStyle(el);
    return [document.activeElement === el, cs.outlineStyle, cs.outlineWidth, cs.outlineOffset, cs.outlineColor];
  });
};

test('a .disclosure summary is a small uppercase label in the link colour, with a caret and no native marker', async () => {
  const page = await render(markup());
  const s = await page.$eval('#s', (el) => {
    const cs = getComputedStyle(el);
    const before = getComputedStyle(el, '::before');
    return {
      size: cs.fontSize, weight: cs.fontWeight, transform: cs.textTransform, color: cs.color, display: cs.display,
      caret: before.content !== 'none' && before.borderLeftStyle === 'solid', height: el.offsetHeight,
    };
  });
  await page.close();
  assert.deepEqual({ ...s, height: s.height >= 24 }, { size: '11px', weight: '700', transform: 'uppercase', color: violet, display: 'flex', caret: true, height: true });
});

test('a .disclosure caret turns down when open', async () => {
  const page = await render(markup());
  const caret = () => page.$eval('#s', (el) => getComputedStyle(el, '::before').transform);
  const closed = await caret();
  await page.click('#s');
  await page.evaluate(() => Promise.allSettled(document.getAnimations().map((a) => a.finished)));
  const open = await caret();
  await page.close();
  assert.equal(closed, 'none');
  assert.match(open, /^matrix\((6\.\d+e-17|0), 1, -1, (6\.\d+e-17|0), 0, 0\)$/);
});

test('a focused .disclosure summary has the violet summary ring', async () => {
  const page = await render(`<button id=a>a</button>${markup()}`);
  const f = await focusSummary(page);
  await page.close();
  assert.deepEqual(f, [true, 'solid', '2px', '2px', violet]);
});

test('an open .disclosure spaces its content 8px from the summary and apart', async () => {
  const page = await render(markup('open'));
  const [s, c, p] = [await box(page, '#s'), await box(page, '#c'), await box(page, '#p')];
  await page.close();
  assert.deepEqual([c.top - s.bottom, p.top - c.bottom], [8, 8]);
});

test('a closed .disclosure shows only its summary', async () => {
  const page = await render(markup());
  const shown = await page.$eval('#c', (el) => el.checkVisibility());
  await page.close();
  assert.equal(shown, false);
});

test('inside .code-reveal a .disclosure summary is cyan with a cyan ring, and the panel spaces it', async () => {
  const page = await render(`<button id=a>a</button><div class=code-reveal><code id=k>printer@example.com</code><details class=disclosure id=d open><summary id=s>Show password</summary><code id=c>correct-horse</code></details></div>`);
  const color = await page.$eval('#s', (el) => getComputedStyle(el).color);
  const f = await focusSummary(page);
  const [k, d, s, c] = [await box(page, '#k'), await box(page, '#d'), await box(page, '#s'), await box(page, '#c')];
  await page.close();
  assert.equal(color, cyan);
  assert.deepEqual(f, [true, 'solid', '2px', '2px', cyan]);
  assert.deepEqual([d.top - k.bottom, c.top - s.bottom], [8, 8]);
});
