import { test, after } from 'node:test';
import assert from 'node:assert/strict';
import { render, close } from './render.js';

after(close);

const SPOT = `<nav class="navbar navbar-light">
  <a href="/" class="navbar-brand">App</a>
  <div class="navbar-right">
    <form class="spotlight" method="post" action="/help/seen">
      <button type="submit" class="spotlight-dim" id=dim tabindex="-1" aria-hidden="true"></button>
      <a class="btn btn-sm btn-outline spotlight-target" id=target href="/help">How it works</a>
      <div class="spotlight-call space-sm" id=call role="status"><p>The Bambu login and the house rules live up here. Always.</p><button type="submit" class="btn btn-sm btn-outline">Got it</button></div>
    </form>
  </div>
</nav>
<main class="container-narrow"><button class="btn btn-primary" id=page>Claim</button></main>`;

test('.spotlight: the page goes dark, the control and its bubble stay lit above it', async () => {
  const page = await render(SPOT, { width: 390 });
  const dim = await page.$eval('#dim', (el) => { const s = getComputedStyle(el); const r = el.getBoundingClientRect(); return { pos: s.position, bg: s.backgroundColor, w: r.width, h: r.height }; });
  assert.equal(dim.pos, 'fixed');
  assert.equal(dim.bg, 'rgba(10, 10, 10, 0.7)', '--p-overlay, like a dialog backdrop');
  assert.equal(dim.w, 390);
  // What a tap hits: the page's own button is under the dark layer, the lit control and the bubble are not.
  const hit = (sel) => page.$eval(sel, (el) => { const r = el.getBoundingClientRect(); const top = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2); return top === el || el.contains(top) ? 'self' : top?.id; });
  assert.equal(await hit('#page'), 'dim');
  assert.equal(await hit('#target'), 'self');
  assert.equal(await hit('#call'), 'self');
  await page.close();
});

test('.spotlight-target: white with black text even in a light navbar, a cyan ring', async () => {
  const page = await render(SPOT, { width: 390 });
  const t = await page.$eval('#target', (el) => { const s = getComputedStyle(el); return [s.backgroundColor, s.color, s.outlineStyle, s.outlineColor, s.outlineWidth]; });
  assert.deepEqual(t, ['rgb(255, 255, 255)', 'rgb(10, 10, 10)', 'solid', 'rgb(0, 229, 255)', '6px']);
  await page.close();
});

test('.spotlight-call hangs under the control, inside a phone screen', async () => {
  const page = await render(SPOT, { width: 390 });
  const [t, c] = await Promise.all(['#target', '#call'].map((s) => page.$eval(s, (el) => el.getBoundingClientRect().toJSON())));
  assert.ok(c.top - t.bottom >= 12, `below the control, about space-md (tilted): ${c.top - t.bottom}`);
  assert.equal(c.left >= 0 && c.right <= 390, true, 'on screen');
  await page.close();
});
