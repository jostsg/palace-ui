import { test, after } from 'node:test';
import assert from 'node:assert/strict';
import { render, close } from './render.js';

after(close);

const POSTER = `<main class="container-narrow"><section class="poster" id=poster>
  <p class="eyebrow" id=eyebrow>The shared 3D printer</p>
  <h1 class="h1-hero">Claim it before you print</h1>
  <p id=text>by <strong>Simon</strong> at 13:05</p><p><em id=em>2 waiting</em></p>
  <div class="steps">
    <div class="step"><span class="step-num" id=n1>1</span><p id=s1>Scan the QR code</p></div>
    <div class="step"><span class="step-num" id=n2>2</span><p>Claim it</p></div>
    <div class="step"><span class="step-num" id=n3>3</span><p>Print</p></div>
  </div>
</section></main>`;

test('.poster: a black block with a pink hard shadow, white text, a cyan eyebrow', async () => {
  const page = await render(POSTER, { width: 402 });
  const css = (sel, prop) => page.$eval(sel, (el, p) => getComputedStyle(el)[p], prop);
  assert.equal(await css('#poster', 'backgroundColor'), 'rgb(10, 10, 10)');
  assert.match(await css('#poster', 'boxShadow'), /rgb\(255, 45, 155\) 6px 6px 0px/);
  assert.equal(await css('#text', 'color'), 'rgb(255, 255, 255)');
  assert.equal(await css('#text', 'fontSize'), '16px');
  assert.equal(await css('.h1-hero', 'fontSize'), '40px', 'big on a phone too');
  assert.equal(await css('#eyebrow', 'color'), 'rgb(0, 229, 255)');
  assert.equal(await css('#eyebrow', 'fontSize'), '11px', 'an eyebrow stays small');
  assert.equal(await css('#em', 'color'), 'rgb(0, 229, 255)', 'the highlight: cyan');
  assert.equal(await css('#em', 'fontStyle'), 'normal');
  await page.close();
});

test('.poster .steps: numbers in pink, purple and cyan squares, the step text white and bold', async () => {
  const page = await render(POSTER, { width: 402 });
  const css = (sel, prop) => page.$eval(sel, (el, p) => getComputedStyle(el)[p], prop);
  assert.equal(await css('#n1', 'backgroundColor'), 'rgb(255, 45, 155)');
  assert.equal(await css('#n2', 'backgroundColor'), 'rgb(91, 76, 255)');
  assert.equal(await css('#n3', 'backgroundColor'), 'rgb(0, 229, 255)');
  assert.equal(await css('#n3', 'color'), 'rgb(10, 10, 10)', 'dark on cyan');
  assert.equal(await css('#n1', 'width'), await css('#n1', 'height'), 'square');
  assert.equal(await css('#s1', 'color'), 'rgb(255, 255, 255)');
  assert.equal(await css('#s1', 'fontWeight'), '700');
  await page.close();
});
