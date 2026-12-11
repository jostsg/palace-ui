import { test, after } from 'node:test';
import assert from 'node:assert/strict';
import { render, close } from './render.js';

after(close);

test('.text-right right-aligns a quiet line at body size, with no divider, in a card too', async () => {
  const page = await render(`<p class="text-right" id=page>Been here before? <a href="#">Sign in</a></p>
    <div class="card space-lg"><button>Join</button><p class="text-right" id=card>Been here before? <a href="#">Sign in</a></p></div>`);
  for (const id of ['#page', '#card']) {
    const [align, border] = await page.$eval(id, (el) => [getComputedStyle(el).textAlign, getComputedStyle(el).borderTopWidth]);
    assert.equal(align, 'right', id);
    assert.equal(border, '0px', id);
  }
  assert.equal(await page.$eval('#page', (el) => getComputedStyle(el).fontSize), '14px');
  await page.close();
});
