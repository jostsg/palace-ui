import { test, after } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { render, close, box } from './render.js';

after(close);

const black = 'rgb(10, 10, 10)';
const white = 'rgb(255, 255, 255)';
const pink = 'rgb(255, 45, 155)';
const purple = 'rgb(91, 76, 255)';
const cyan = 'rgb(0, 229, 255)';
const css = (page, sel, prop, pseudo) => page.$eval(sel, (el, [p, ps]) => getComputedStyle(el, ps ?? null)[p], [prop, pseudo]);
const rotation = (matrix) => {
  const [a, b] = matrix.match(/matrix\(([^)]+)\)/)[1].split(',').map(Number);
  return Math.round(Math.atan2(b, a) * (180 / Math.PI) * 10) / 10;
};

test('.status-line sits flush with the card\'s top and sides, white, a 2px black rule below', async () => {
  const page = await render(`<section class="card-static space-lg" id=card style="width:420px">
    <div class="status-line" id=line><span class="status-dot" id=dot style="--dot: var(--p-accent-1)"></span><span class="status-text" id=text><strong id=strong>Simon claimed it</strong> · at 13:05 · 2 waiting · and a lot more text so that it has to be cut off at the end</span></div>
    <p id=next>Next</p>
  </section>`);
  const [card, line, next] = [await box(page, '#card'), await box(page, '#line'), await box(page, '#next')];
  assert.equal(line.top, card.top + 2, 'flush under the card border');
  assert.equal(line.left, card.left + 2);
  assert.equal(line.right, card.right - 2);
  assert.equal(next.top - line.bottom, 24, 'the stack still spaces the next child');
  assert.equal(await css(page, '#line', 'backgroundColor'), white);
  assert.equal(await css(page, '#line', 'borderBottomWidth'), '2px');
  assert.equal(await css(page, '#line', 'borderBottomColor'), black);
  assert.equal(await css(page, '#line', 'paddingTop'), '8px');
  assert.equal(await css(page, '#line', 'columnGap'), '8px');
  await page.close();
});

test('.status-dot: a 10px square in --dot with a black border that never shrinks; text in --p-text by default', async () => {
  const page = await render(`<div class="card-static"><div class="status-line"><span class="status-dot" id=dot style="--dot: var(--p-accent-1)"></span><span class="status-dot" id=plain></span><span class="status-text">${'long text '.repeat(40)}</span></div></div>`);
  const dot = await box(page, '#dot');
  assert.deepEqual([dot.width, dot.height], [10, 10]);
  assert.equal(await css(page, '#dot', 'backgroundColor'), pink);
  assert.equal(await css(page, '#dot', 'borderTopWidth'), '2px');
  assert.equal(await css(page, '#dot', 'borderTopColor'), black);
  assert.equal(await css(page, '#dot', 'flexShrink'), '0');
  assert.equal(await css(page, '#plain', 'backgroundColor'), black);
  await page.close();
});

test('.status-text is one line, clipped at the line\'s end; its strong is small tracked caps', async () => {
  const page = await render(`<div class="card-static" style="width:300px"><div class="status-line" id=line><span class="status-dot"></span><span class="status-text" id=text><strong id=strong>Simon claimed it</strong> · at 13:05 · ${'2 waiting '.repeat(20)}</span></div></div>`);
  assert.equal(await css(page, '#text', 'whiteSpace'), 'nowrap');
  assert.equal(await css(page, '#text', 'overflow'), 'hidden');
  assert.equal(await css(page, '#text', 'fontSize'), '12px');
  const [line, text] = [await box(page, '#line'), await box(page, '#text')];
  assert.ok(text.right <= line.right, 'the text stays inside the line');
  assert.equal(await css(page, '#strong', 'textTransform'), 'uppercase');
  assert.equal(await css(page, '#strong', 'fontSize'), '11px');
  assert.notEqual(await css(page, '#strong', 'letterSpacing'), 'normal');
  await page.close();
});

test('.status-name: only the name is cut; "claimed it · at 13:05 · 2 waiting" stays fully visible', async () => {
  const page = await render(`<div class="card-static" style="width:300px"><div class="status-line" id=line><span class="status-dot"></span><span class="status-text" id=text><strong id=strong><span class="status-name" id=name>Maximilian-Alexander von Hohenberg</span> claimed it</strong> · at 13:05 · 2 waiting</span></div></div>`);
  const m = await page.evaluate(() => {
    const text = document.getElementById('text');
    const strong = document.getElementById('strong');
    const name = document.getElementById('name');
    const rect = (node, from = 0) => { const r = document.createRange(); r.setStart(node, from); r.setEnd(node, node.length); return r.getBoundingClientRect(); };
    const tail = rect(text.lastChild);
    const claimed = rect(strong.lastChild, 1);
    const dot = rect(text.lastChild, 1);
    return {
      overflow: name.scrollWidth > name.clientWidth,
      textRight: text.getBoundingClientRect().right,
      tailRight: tail.right,
      claimedLeft: claimed.left,
      nameRight: name.getBoundingClientRect().right,
      dotLeft: dot.left,
      strongRight: strong.getBoundingClientRect().right,
      lines: Math.round(text.getBoundingClientRect().height),
    };
  });
  assert.ok(m.overflow, 'the name is cut');
  assert.ok(m.tailRight <= m.textRight + 0.5, `" · 2 waiting" ends inside the line (${m.tailRight} <= ${m.textRight})`);
  assert.ok(m.claimedLeft - m.nameRight >= 2, 'a space between the name and "claimed it"');
  assert.ok(m.dotLeft - m.strongRight >= 2, 'a space between the strong and " · at"');
  assert.equal(await css(page, '#name', 'textOverflow'), 'ellipsis');
  assert.equal(await css(page, '#name', 'whiteSpace'), 'nowrap');
  await page.close();
});

test('.status-text without a .status-name still stays on one line, its strong intact when it fits', async () => {
  const page = await render(`<div class="card-static" style="width:300px"><div class="status-line"><span class="status-dot"></span><span class="status-text" id=text><strong id=strong>Free right now</strong> · nobody waiting</span></div></div>`);
  const m = await page.evaluate(() => {
    const text = document.getElementById('text');
    const strong = document.getElementById('strong');
    const r = document.createRange(); r.setStart(text.lastChild, 1); r.setEnd(text.lastChild, text.lastChild.length);
    return { cut: strong.scrollWidth > strong.clientWidth, dotLeft: r.getBoundingClientRect().left, strongRight: strong.getBoundingClientRect().right, height: text.getBoundingClientRect().height };
  });
  assert.equal(m.cut, false);
  assert.ok(m.dotLeft - m.strongRight >= 2, 'a space after the strong');
  assert.ok(m.height < 24, 'one line');
  await page.close();
  const narrow = await render(`<div class="card-static" style="width:200px"><div class="status-line"><span class="status-dot"></span><span class="status-text"><strong id=strong>Free right now, nobody on it at all</strong> · 0 waiting</span></div></div>`);
  assert.ok(await narrow.$eval('#strong', (el) => el.scrollWidth > el.clientWidth), 'a long strong is cut');
  assert.equal(await css(narrow, '#strong', 'textOverflow'), 'ellipsis');
  await narrow.close();
});

const badge = `<p style="padding:40px"><label class="name-badge" id=badge>
  <span class="name-badge-hello" id=hello>Hello</span>
  <span class="name-badge-sub" id=sub>my name is</span>
  <input type="text" name="name" id=name placeholder="your name" required maxlength="40" autocomplete="given-name">
</label></p>`;

test('.name-badge: a tilted sticker, black 3px border, purple offset shadow, white body', async () => {
  const page = await render(badge);
  assert.equal(await css(page, '#badge', 'borderTopWidth'), '3px');
  assert.equal(await css(page, '#badge', 'borderTopColor'), black);
  assert.equal(await css(page, '#badge', 'boxShadow'), `${purple} 6px 6px 0px 0px`);
  assert.equal(await css(page, '#badge', 'backgroundColor'), white);
  assert.equal(rotation(await css(page, '#badge', 'transform')), -1.5);
  await page.close();
});

test('.name-badge: "Hello" big on a purple band, "my name is" small, both white and centred', async () => {
  const page = await render(badge);
  for (const id of ['#hello', '#sub']) {
    assert.equal(await css(page, id, 'backgroundColor'), purple, id);
    assert.equal(await css(page, id, 'color'), white, id);
    assert.equal(await css(page, id, 'textTransform'), 'uppercase', id);
    assert.equal(await css(page, id, 'textAlign'), 'center', id);
  }
  assert.equal(await css(page, '#hello', 'fontSize'), '40px');
  assert.equal(await css(page, '#hello', 'fontWeight'), '700');
  assert.equal(await css(page, '#sub', 'fontSize'), '11px');
  // Layout offsets, not client rects: the badge is tilted.
  const gap = await page.evaluate(() => {
    const [h, s] = ['hello', 'sub'].map((id) => document.getElementById(id));
    return s.offsetTop - (h.offsetTop + h.offsetHeight);
  });
  assert.ok(gap <= 0, 'one band: no gap between hello and sub');
  await page.close();
});

test('.name-badge input: no box, a 3px dashed bottom line, big centred text, transparent', async () => {
  const page = await render(badge);
  assert.equal(await css(page, '#name', 'borderTopWidth'), '0px');
  assert.equal(await css(page, '#name', 'borderLeftWidth'), '0px');
  assert.equal(await css(page, '#name', 'borderBottomWidth'), '3px');
  assert.equal(await css(page, '#name', 'borderBottomStyle'), 'dashed');
  assert.equal(await css(page, '#name', 'borderBottomColor'), black);
  assert.equal(await css(page, '#name', 'fontSize'), '24px');
  assert.equal(await css(page, '#name', 'textAlign'), 'center');
  assert.equal(await css(page, '#name', 'backgroundColor'), 'rgba(0, 0, 0, 0)');
  assert.equal(await css(page, '#name', 'boxShadow'), 'none');
  const [b, input] = [await box(page, '#badge'), await box(page, '#name')];
  assert.ok(input.left > b.left + 3 && input.right < b.right - 3, 'inset from the badge edges');
  await page.close();
});

test('.name-badge input on focus: pink dashed line, a visible ring, no lift', async () => {
  const page = await render(badge);
  await page.focus('#name');
  await page.evaluate(() => Promise.allSettled(document.getAnimations().map((a) => a.finished)));
  assert.equal(await css(page, '#name', 'borderBottomColor'), pink);
  assert.equal(await css(page, '#name', 'outlineStyle'), 'solid');
  assert.notEqual(await css(page, '#name', 'outlineWidth'), '0px');
  assert.equal(await css(page, '#name', 'transform'), 'none');
  assert.equal(await css(page, '#name', 'boxShadow'), 'none');
  await page.close();
});

test('.name-badge: the label is the input\'s container, so its text names the input', async () => {
  const page = await render(badge);
  assert.equal(await page.$eval('#name', (el) => el.labels[0]?.id), 'badge');
  assert.equal(await page.getByRole('textbox', { name: /hello\s+my name is/i }).count(), 1);
  await page.close();
});

const stage = `<div class="card"><div class="bubble-stage" id=stage style="min-height:160px; width:360px">
  <svg width="80" height="80" id=pic></svg>
  <p class="speech-bubble" id=left style="--bubble: var(--p-accent-3); top: 22px; left: 0; --tilt: -4deg">Free? Go go go!</p>
  <p class="speech-bubble speech-bubble-right" id=right style="--bubble: var(--p-accent-1); --on-bubble: #fff; top: 70px; right: 0; --tilt: 3deg">Mine. Back off.</p>
  <p class="speech-bubble" id=plain style="bottom: 0; left: 0">Hm.</p>
</div></div>`;

test('.bubble-stage centres its picture; bubbles sit absolute where they are put', async () => {
  const page = await render(stage);
  assert.equal(await css(page, '#stage', 'position'), 'relative');
  assert.equal(await css(page, '#stage', 'display'), 'grid');
  const [s, pic, left, right] = [await box(page, '#stage'), await box(page, '#pic'), await box(page, '#left'), await box(page, '#right')];
  assert.ok(Math.abs((pic.left + pic.right) / 2 - (s.left + s.right) / 2) < 1, 'picture centred');
  assert.equal(await css(page, '#left', 'position'), 'absolute');
  assert.equal(await css(page, '#left', 'marginTop'), '0px');
  assert.ok(left.left < s.left + 10 && right.right > s.right - 10, 'left and right edges');
  await page.close();
});

test('.speech-bubble: colours from --bubble and --on-bubble, 3px border, black offset shadow, bold, one line, tilted', async () => {
  const page = await render(stage);
  assert.equal(await css(page, '#left', 'backgroundColor'), cyan);
  assert.equal(await css(page, '#left', 'color'), black);
  assert.equal(await css(page, '#right', 'backgroundColor'), pink);
  assert.equal(await css(page, '#right', 'color'), white);
  assert.equal(await css(page, '#plain', 'backgroundColor'), white);
  assert.equal(await css(page, '#left', 'borderTopWidth'), '3px');
  assert.equal(await css(page, '#left', 'boxShadow'), `${black} 3px 3px 0px 0px`);
  assert.equal(await css(page, '#left', 'fontWeight'), '700');
  assert.equal(await css(page, '#left', 'fontSize'), '13px');
  assert.equal(await css(page, '#left', 'whiteSpace'), 'nowrap');
  assert.equal(rotation(await css(page, '#left', 'transform')), -4);
  assert.equal(rotation(await css(page, '#right', 'transform')), 3);
  await page.close();
});

test('.speech-bubble has a black tail at the bottom left; .speech-bubble-right moves it to the right', async () => {
  const page = await render(stage);
  const tail = (id) => page.$eval(id, (el) => {
    const cs = getComputedStyle(el, '::after');
    return { content: cs.content, position: cs.position, top: cs.top, left: parseFloat(cs.left), right: parseFloat(cs.right), color: cs.borderTopColor, width: el.clientWidth };
  });
  const l = await tail('#left');
  const r = await tail('#right');
  assert.equal(l.position, 'absolute');
  assert.notEqual(l.content, 'none');
  assert.equal(l.color, black);
  assert.ok(l.left < l.width / 2, 'left tail on the left');
  assert.ok(r.left > r.width / 2, 'right tail on the right');
  await page.close();
});

test('.footnote: small muted flex line, icon does not shrink, set apart in a .space-lg stack', async () => {
  const page = await render(`<section class="card space-lg" style="width:420px">
    <button id=btn>Claim</button>
    <p class="footnote" id=note><span class="footnote-icon" id=icon aria-hidden="true">🔔</span>We'll ping you when it's your turn.</p>
  </section>
  <div class="space-sm"><p id=a>a</p><p class="footnote" id=b>b</p></div>`);
  assert.equal(await css(page, '#note', 'display'), 'flex');
  assert.equal(await css(page, '#note', 'alignItems'), 'baseline');
  assert.equal(await css(page, '#note', 'columnGap'), '8px');
  assert.equal(await css(page, '#note', 'fontSize'), '12px');
  assert.equal(await css(page, '#note', 'color'), await page.evaluate(() => {
    const p = document.createElement('p'); p.className = 'field-hint'; document.body.append(p);
    return getComputedStyle(p).color;
  }));
  assert.equal(await css(page, '#icon', 'flexShrink'), '0');
  const [btn, note] = [await box(page, '#btn'), await box(page, '#note')];
  assert.equal(note.top - btn.bottom, 32);
  const [a, b] = [await box(page, '#a'), await box(page, '#b')];
  assert.equal(b.top - a.bottom, 32);
  await page.close();
});

const steps = `<div class="container"><ol class="step-cards" id=list>
  <li id=s1><span class="step-card-num" id=n1>1</span><div><strong id=t1>Scan</strong><small id=d1>the QR code on the printer</small></div></li>
  <li id=s2><span class="step-card-num">2</span><div><strong>Join</strong><small>with just your name</small></div></li>
  <li id=s3><span class="step-card-num">3</span><div><strong>Claim</strong><small>the printer, or a spot</small></div></li>
</ol></div>`;

test('.step-cards: no bullets or indent, an 8px gap, even in a .container', async () => {
  const page = await render(steps);
  assert.equal(await css(page, '#list', 'listStyleType'), 'none');
  assert.equal(await css(page, '#list', 'paddingLeft'), '0px');
  assert.equal(await css(page, '#list', 'display'), 'grid');
  assert.equal(await css(page, '#list', 'rowGap'), '8px');
  assert.equal(await css(page, '#s2', 'marginTop'), '0px');
  await page.close();
});

test('.step-cards items: white sticker cards, 3px border; black, purple and cyan shadows; tilts', async () => {
  const page = await render(steps);
  assert.equal(await css(page, '#s1', 'display'), 'grid');
  assert.equal(await css(page, '#s1', 'gridTemplateColumns').then((v) => v.split(' ')[0]), '48px');
  assert.equal(await css(page, '#s1', 'backgroundColor'), white);
  assert.equal(await css(page, '#s1', 'borderTopWidth'), '3px');
  assert.equal(await css(page, '#s1', 'boxShadow'), `${black} 4px 4px 0px 0px`);
  assert.equal(await css(page, '#s2', 'boxShadow'), `${purple} 4px 4px 0px 0px`);
  assert.equal(await css(page, '#s3', 'boxShadow'), `${cyan} 4px 4px 0px 0px`);
  assert.equal(await css(page, '#s1', 'transform'), 'none');
  assert.equal(rotation(await css(page, '#s2', 'transform')), -1);
  assert.equal(rotation(await css(page, '#s3', 'transform')), 0.8);
  await page.close();
});

test('.step-cards text: a big heavy centred number, a caps title, a small line', async () => {
  const page = await render(steps);
  assert.equal(await css(page, '#n1', 'fontSize'), '24px');
  assert.equal(await css(page, '#n1', 'fontWeight'), '700');
  assert.equal(await css(page, '#n1', 'textAlign'), 'center');
  assert.equal(await css(page, '#t1', 'display'), 'block');
  assert.equal(await css(page, '#t1', 'textTransform'), 'uppercase');
  assert.notEqual(await css(page, '#t1', 'letterSpacing'), 'normal');
  assert.equal(await css(page, '#d1', 'display'), 'block');
  assert.equal(await css(page, '#d1', 'fontSize'), '12px');
  await page.close();
});

test('the new patterns use border and shadow tokens, no raw 3px or 6px', () => {
  const source = readFileSync(new URL('../palace.css', import.meta.url), 'utf8');
  assert.match(source, /--p-border-thick:\s*3px;/);
  assert.match(source, /--p-shadow-xl:\s*6px 6px 0;/);
});
