import { test, after } from 'node:test';
import assert from 'node:assert/strict';
import { render, close } from './render.js';

after(close);

test('.divider draws a dashed top border', async () => {
  const page = await render('<hr id=d class="divider">');
  const style = await page.$eval('#d', (el) => {
    const s = getComputedStyle(el);
    return [s.borderTopStyle, s.marginTop];
  });
  await page.close();
  assert.deepEqual(style, ['dashed', '24px']);
});
