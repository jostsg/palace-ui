import { test, after } from 'node:test';
import assert from 'node:assert/strict';
import { render, close } from './render.js';

after(close);

const LINE = (cls) => `<section class="card-static space-lg"><div class="status-line"><span id=d class="status-dot ${cls}"></span><span class="status-text"><strong>X</strong> · y</span></div></section>`;

for (const [cls, colour] of [['is-live', 'rgb(0, 255, 136)'], ['is-pending', 'rgb(255, 204, 0)'], ['is-off', 'rgb(255, 255, 255)']]) {
  test(`.status-dot.${cls} fills the square with its connection colour, black border kept`, async () => {
    const page = await render(LINE(cls));
    const s = await page.$eval('#d', (el) => { const c = getComputedStyle(el); return [c.backgroundColor, c.borderTopColor]; });
    assert.deepEqual(s, [colour, 'rgb(10, 10, 10)']);
    await page.close();
  });
}

test('.status-dot without a state keeps --dot by hand', async () => {
  const page = await render(`<span id=d class="status-dot" style="--dot: #ff2d9b"></span>`);
  assert.equal(await page.$eval('#d', (el) => getComputedStyle(el).backgroundColor), 'rgb(255, 45, 155)');
  await page.close();
});
