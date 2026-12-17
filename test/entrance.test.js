import { test, after } from 'node:test';
import assert from 'node:assert/strict';
import { render, close, box } from './render.js';

after(close);

const black = 'rgb(10, 10, 10)';
const white = 'rgb(255, 255, 255)';
const pink = 'rgb(255, 45, 155)';
const css = (page, sel, prop, pseudo) => page.$eval(sel, (el, [p, ps]) => getComputedStyle(el, ps ?? null)[p], [prop, pseudo]);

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
