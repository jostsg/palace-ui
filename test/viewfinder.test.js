import { test, after } from 'node:test';
import assert from 'node:assert/strict';
import { render, close } from './render.js';

after(close);

const violet = 'rgb(91, 76, 255)';
const cyan = 'rgb(0, 229, 255)';
const white = 'rgb(255, 255, 255)';
const dark = 'rgb(10, 10, 10)';
const pink = 'rgb(255, 45, 155)';
const red = 'rgb(196, 0, 0)';
const settle = (page) => page.evaluate(() => Promise.allSettled(document.getAnimations().map((a) => a.finished)));

// Tab from #a onto #t, so :focus-visible matches. The brackets are eight gradient layers, on
// ::after, on the element, or on the label around it: `on` says where, `mark` in which colour.
const focused = async (html, { hover = false, forced = false } = {}) => {
  const page = await render(`<div style="padding:40px"><button id=a>a</button> ${html}</div>`);
  if (forced) await page.emulateMedia({ forcedColors: 'active' });
  await page.focus('#a');
  await page.keyboard.press('Tab');
  if (hover) await page.hover('#t');
  await settle(page);
  const s = await page.$eval('#t', (el) => {
    const layers = (e, pseudo) => { const c = getComputedStyle(e, pseudo); return pseudo && c.content === 'none' ? [] : c.backgroundImage.match(/linear-gradient\(rgb\([^)]*\) 0(px|%)?, rgb\([^)]*\) 0(px|%)?\)/g) ?? []; };
    const label = el.closest('label');
    const places = { after: layers(el, '::after'), self: layers(el), label: label ? layers(label, '::after') : [] };
    const on = Object.keys(places).filter((k) => places[k].length === 8);
    const cs = getComputedStyle(el);
    return { active: document.activeElement === el, on: on.join(), mark: on.length ? places[on[0]][0].match(/rgb\([^)]*\)/)[0] : null, outline: cs.outlineStyle, transform: cs.transform };
  });
  await page.close();
  return s;
};

const menu = (inner) => `<nav class="navbar navbar-light"><details class=navbar-menu open>${inner}</details></nav>`;
const everything = [
  ['a text link', '<p>Or <a id=t href="#">use a passkey</a>.</p>', 'self', violet],
  ['a text link on the poster', '<div class=poster><a id=t href="#">See it</a></div>', 'self', cyan],
  ['a link with a class', '<a id=t class=check-action href="#">Change</a>', 'after', violet],
  ['the navbar brand', '<nav class=navbar><a id=t class=navbar-brand href="#">Palace</a></nav>', 'after', cyan],
  ['the light navbar brand', '<nav class="navbar navbar-light"><a id=t class=navbar-brand href="#">Palace</a></nav>', 'after', violet],
  ['the navbar menu summary', menu('<summary id=t>Ada</summary>'), 'self', violet],
  ['a menu item', menu('<summary tabindex=-1>Ada</summary><div class=navbar-menu-panel><a id=t class=navbar-menu-attention href="#">Settings</a></div>'), 'self', violet],
  ['a bare button', '<button id=t>Go</button>', 'after', violet],
  ['a bare button on the poster', '<div class=poster><button id=t>Go</button></div>', 'after', cyan],
  ['a summary', '<details><summary id=t>More</summary></details>', 'after', violet],
  ['a disclosure', '<details class=disclosure><summary id=t>More</summary></details>', 'after', violet],
  ['a disclosure on the dark panel', '<div class=code-reveal><details class=disclosure><summary id=t>More</summary></details></div>', 'after', cyan],
  ['a checkbox in its label', '<label><input type=checkbox id=t> Laps</label>', 'label', violet],
  ['a radio button in its label', '<label><input type=radio id=t> Laps</label>', 'label', violet],
  ['a switch', '<label class=switch>Laps<input type=checkbox role=switch id=t></label>', 'after', violet],
  ['an action item', '<div class=action-stack><button class=action-item id=t>Ask</button></div>', 'self', white],
  ['a red action item', '<div class=action-stack><a href="#" class="action-item action-danger" id=t>Leave</a></div>', 'self', dark],
  ['a text field', '<input type=text id=t>', 'self', violet],
  ['a text field on the dark panel', '<div class=code-reveal><input type=text id=t></div>', 'self', violet],
  ['an invalid field', '<input type=email id=t aria-invalid=true>', 'self', red],
  ['a number field', '<input type=number id=t>', 'self', violet],
  ['a select', '<select id=t><option>x</select>', 'self', violet],
  ['a textarea', '<textarea id=t></textarea>', 'self', violet],
];
for (const [name, html, on, mark] of everything) {
  test(`${name} focuses with the viewfinder, no ring; a ring in forced colours`, async () => {
    const s = await focused(html);
    const f = await focused(html, { forced: true });
    assert.deepEqual([s.active, s.on, s.mark, s.outline], [true, on, mark, 'none']);
    assert.equal(f.outline, 'solid');
  });
}

test('hover does not take the viewfinder away', async () => {
  for (const [name, html, on, mark] of everything) {
    const s = await focused(html, { hover: true });
    assert.deepEqual([s.on, s.mark], [on, mark], name);
  }
});

test('a checkbox beside its label keeps a ring: nothing to draw brackets on', async () => {
  const s = await focused('<label for=t>Laps</label><input type=checkbox id=t>');
  assert.deepEqual([s.on, s.outline], ['', 'solid']);
});

test('a focused spotlight target keeps its cyan ring, with the viewfinder inside', async () => {
  const s = await focused('<nav class="navbar navbar-light"><div class=spotlight><a id=t class="btn btn-sm btn-outline spotlight-target" href="#">Help</a></div></nav>');
  assert.deepEqual([s.on, s.outline], ['after', 'solid']);
});

test('a focused select keeps its caret', async () => {
  const page = await render('<select id=t><option>x</select>');
  await page.focus('#t');
  await settle(page);
  assert.equal(await page.$eval('#t', (el) => getComputedStyle(el).backgroundImage.match(/linear-gradient/g).length), 10);
  await page.close();
});

test('focusing a text link moves no word, also when it wraps', async () => {
  for (const width of [800, 260]) {
    const page = await render('<p style="padding:40px"><button id=a>a</button> Or <a id=t href="#">use a passkey on this device</a> <span id=n>instead</span>.</p>', { width });
    // The words themselves, not the link's box: the box grows by the brackets' padding.
    const at = () => page.evaluate(() => { const r = document.createRange(); r.selectNodeContents(document.querySelector('#t')); return JSON.stringify([[...r.getClientRects()], document.querySelector('#n').getBoundingClientRect(), document.querySelector('p').offsetHeight]); });
    const rest = await at();
    await page.focus('#a');
    await page.keyboard.press('Tab');
    await settle(page);
    const focus = await at();
    await page.close();
    assert.equal(focus, rest, `${width}px`);
  }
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
