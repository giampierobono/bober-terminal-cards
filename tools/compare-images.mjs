#!/usr/bin/env node
// Compares two directories of PNGs pixel by pixel.
// Usage: node tools/compare-images.mjs <dirA> <dirB>
// Prints one line per file, `name: 0` or `name: <n> px`; exits 1 if any file differs.
/* global document, Image -- browser globals used only inside page.evaluate callbacks */
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

import { chromium } from 'playwright-core';

const [dirA, dirB] = process.argv.slice(2);
if (!dirA || !dirB) {
  console.error('Usage: node tools/compare-images.mjs <dirA> <dirB>');
  process.exit(2);
}

const pngs = (dir) => readdirSync(dir).filter((f) => f.endsWith('.png'));
const namesA = pngs(dirA);
const namesB = new Set(pngs(dirB));
const names = [...new Set([...namesA, ...namesB])].sort();

const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_PATH ?? '/usr/bin/chromium',
});
const page = await browser.newPage();
await page.setContent('<canvas id="c"></canvas>');

/** Draws both base64 PNGs on a canvas and counts the pixels that differ (or reports a size mismatch). */
const diff = (b64a, b64b) =>
  page.evaluate(
    async ([x, y]) => {
      const load = async (data) => {
        const img = new Image();
        img.src = `data:image/png;base64,${data}`;
        await img.decode();
        const canvas = document.getElementById('c');
        canvas.width = img.width;
        canvas.height = img.height;
        const ctx = canvas.getContext('2d', { willReadFrequently: true });
        ctx.drawImage(img, 0, 0);
        return {
          w: img.width,
          h: img.height,
          px: ctx.getImageData(0, 0, img.width, img.height).data,
        };
      };
      const a = await load(x);
      const b = await load(y);
      if (a.w !== b.w || a.h !== b.h) return { size: `${a.w}x${a.h} vs ${b.w}x${b.h}` };
      let n = 0;
      for (let i = 0; i < a.px.length; i += 4) {
        if (
          a.px[i] !== b.px[i] ||
          a.px[i + 1] !== b.px[i + 1] ||
          a.px[i + 2] !== b.px[i + 2] ||
          a.px[i + 3] !== b.px[i + 3]
        )
          n++;
      }
      return { n };
    },
    [b64a, b64b],
  );

let differing = 0;
for (const name of names) {
  if (!namesA.includes(name) || !namesB.has(name)) {
    console.log(`${name}: missing in ${namesA.includes(name) ? dirB : dirA}`);
    differing++;
    continue;
  }
  const r = await diff(
    readFileSync(join(dirA, name)).toString('base64'),
    readFileSync(join(dirB, name)).toString('base64'),
  );
  console.log(r.size ? `${name}: size ${r.size}` : r.n === 0 ? `${name}: 0` : `${name}: ${r.n} px`);
  if (r.size || r.n) differing++;
}
await browser.close();
process.exit(differing ? 1 : 0);
