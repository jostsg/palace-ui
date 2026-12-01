import { test, after } from 'node:test';
import assert from 'node:assert/strict';
import { render, close } from './render.js';

after(close);

test('.stat-plain sets the stat in the text colour; the card accent still colours its stickers', async () => {
  const page = await render(`
    <div class=card-static style="--accent: var(--p-accent-2)">
      <div id=plain class="stat stat-plain">Printing</div>
      <div id=accent class=stat>Printing</div>
      <div class=stat-label>By <span id=s class=tag-sticker>Anna</span></div>
    </div>`);
  const [plain, accent, sticker] = await page.evaluate(() => ['plain', 'accent', 's'].map((id) => {
    const cs = getComputedStyle(document.getElementById(id));
    return id === 's' ? cs.backgroundColor : cs.color;
  }));
  await page.close();
  assert.equal(plain, 'rgb(10, 10, 10)');
  assert.equal(accent, 'rgb(91, 76, 255)');
  assert.equal(sticker, 'rgb(91, 76, 255)');
});
