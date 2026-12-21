import { test, after } from 'node:test';
import assert from 'node:assert/strict';
import { render, close } from './render.js';

after(close);

const violet = 'rgb(91, 76, 255)';
const cyan = 'rgb(0, 229, 255)';
const white = 'rgb(255, 255, 255)';
const dark = 'rgb(10, 10, 10)';
const pink = 'rgb(255, 45, 155)';
const settle = (page) => page.evaluate(() => Promise.allSettled(document.getAnimations().map((a) => a.finished)));

// Tab from #a onto #t, so :focus-visible matches; optionally hover it too.
const focused = async (html, { hover = false } = {}) => {
  const page = await render(`<p style="padding:40px"><button id=a>a</button> ${html}</p>`);
  await page.focus('#a');
  await page.keyboard.press('Tab');
  if (hover) await page.hover('#t');
  await settle(page);
  const s = await page.$eval('#t', (el) => {
    const cs = getComputedStyle(el);
    return { active: document.activeElement === el, outline: cs.outlineStyle, outlineWidth: cs.outlineWidth, outlineOffset: cs.outlineOffset, background: cs.backgroundColor, color: cs.color, underline: cs.borderBottomColor, outlineColor: cs.outlineColor };
  });
  await page.close();
  return s;
};

const sticker = (fill, text) => ({ active: true, outline: `${fill} solid 3px 0px`, background: fill, color: text, underline: 'rgba(0, 0, 0, 0)' });
const pick = ({ active, outline, outlineColor, outlineWidth, outlineOffset, background, color, underline }) => ({ active, outline: `${outlineColor} ${outline} ${outlineWidth} ${outlineOffset}`, background, color, underline });

test('a focused text link is a violet sticker with white text and a 3px edge in the same colour', async () => {
  assert.deepEqual(pick(await focused('Or <a id=t href="#">use a passkey</a> instead.')), sticker(violet, white));
});

test('a focused text link does not move or change size', async () => {
  const page = await render('<p style="padding:40px"><button id=a>a</button> Or <a id=t href="#">use a passkey</a> instead.</p>');
  const at = () => page.$eval('#t', (el) => JSON.stringify(el.getBoundingClientRect()));
  const rest = await at();
  await page.focus('#a');
  await page.keyboard.press('Tab');
  await settle(page);
  const focus = await at();
  await page.close();
  assert.equal(focus, rest);
});

test('a focused and hovered text link keeps the sticker: focus wins over hover pink', async () => {
  assert.deepEqual(pick(await focused('<a id=t href="#">use a passkey</a>', { hover: true })), sticker(violet, white));
});

test('a focused .disclosure summary is a violet sticker, hovered too', async () => {
  const html = '<details class=disclosure><summary id=t>Get a code</summary><p>x</p></details>';
  assert.deepEqual(pick(await focused(html)), sticker(violet, white));
  assert.deepEqual(pick(await focused(html, { hover: true })), sticker(violet, white));
});

test('on .code-reveal, .poster and .navbar the sticker is cyan with dark text', async () => {
  for (const wrap of ['div class=code-reveal', 'div class=poster', 'nav class=navbar']) {
    const tag = wrap.split(' ')[0];
    const html = wrap.startsWith('div class=code-reveal')
      ? `<${wrap}><details class=disclosure><summary id=t>Show password</summary><p>x</p></details></${tag}>`
      : `<${wrap}><a id=t href="#">See the printer</a></${tag}>`;
    assert.deepEqual(pick(await focused(html)), sticker(cyan, dark), wrap);
  }
});

test('on .navbar-light the sticker is violet again', async () => {
  assert.deepEqual(pick(await focused('<nav class="navbar navbar-light"><a id=t href="#">Help</a></nav>')), sticker(violet, white));
});

test('a link with a class keeps the ring, in the surface focus colour', async () => {
  const light = await focused('<a id=t class=spotlight-target href="#">Help</a>');
  const onDark = await focused('<div class=code-reveal><a id=t class=spotlight-target href="#">Help</a></div>');
  assert.deepEqual([light.outline, light.outlineColor, light.background], ['solid', violet, 'rgba(0, 0, 0, 0)']);
  assert.deepEqual([onDark.outline, onDark.outlineColor], ['solid', cyan]);
});

test('on a dark surface a bare button has a cyan ring, and a .btn cyan viewfinder brackets', async () => {
  const s = await focused('<div class=poster><button id=t>Go</button></div>');
  assert.deepEqual([s.outline, s.outlineColor], ['solid', cyan]);
  const b = await focused('<div class=poster><button id=t class="btn btn-outline">Go</button></div>');
  assert.equal(b.outline, 'none');
  const page = await render('<div class=poster><button id=t class="btn btn-outline">Go</button></div>');
  await page.keyboard.press('Tab');
  assert.match(await page.$eval('#t', (el) => getComputedStyle(el, '::after').backgroundImage), /rgb\(0, 229, 255\)/);
  await page.close();
});

test('a pressed text link and .disclosure summary flash pink with dark text', async () => {
  for (const html of ['<a id=t href="#">use a passkey</a>', '<details class=disclosure><summary id=t>Get a code</summary></details>', '<div class=code-reveal><details class=disclosure><summary id=t>Show password</summary></details></div>']) {
    const page = await render(`<p style="padding:40px">${html}</p>`);
    await page.hover('#t');
    await page.mouse.down();
    await settle(page);
    const s = await page.$eval('#t', (el) => { const cs = getComputedStyle(el); return [cs.backgroundColor, cs.color]; });
    await page.mouse.up();
    await page.close();
    assert.deepEqual(s, [pink, dark], html);
  }
});

test('a navbar menu panel link keeps its own focus: an inset violet outline, no fill', async () => {
  const page = await render('<nav class=navbar><details class=navbar-menu open><summary>Ada</summary><div class=navbar-menu-panel><button id=a>a</button><a id=t href="#">Settings</a></div></details></nav>');
  await page.focus('#a');
  await page.keyboard.press('Tab');
  await settle(page);
  const s = await page.$eval('#t', (el) => { const cs = getComputedStyle(el); return [cs.outlineStyle, cs.outlineColor, cs.outlineOffset, cs.backgroundColor]; });
  await page.close();
  assert.deepEqual(s, ['solid', violet, '-2px', 'rgba(0, 0, 0, 0)']);
});
