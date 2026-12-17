import { test, after } from 'node:test';
import assert from 'node:assert/strict';
import { render, close } from './render.js';

after(close);

const modal = (page) => page.evaluate(() => { const d = document.querySelector('dialog'); d.showModal(); return d.getBoundingClientRect().toJSON(); });

test('dialog on a phone: the page inset on both sides, room for its shadow', async () => {
  const page = await render('<dialog><p>Sure?</p></dialog>', { width: 390 });
  const r = await modal(page);
  assert.equal(r.left, 16);
  assert.equal(390 - r.right, 16, 'the 4px shadow stays on screen');
  await page.close();
});

test('dialog on a wide screen: the narrow container, centred', async () => {
  const page = await render('<dialog><p>Sure?</p></dialog>', { width: 1200 });
  const r = await modal(page);
  assert.equal(r.width, 420);
  assert.equal(r.left, (1200 - 420) / 2);
  await page.close();
});
