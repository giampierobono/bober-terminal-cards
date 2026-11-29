#!/usr/bin/env node
// Opens a dashboard path in headless Chromium, measures load time and idle fps
// under 4x CPU throttling, collects console errors, saves a full-page
// screenshot and prints one JSON line. Read-only: it never clicks anything.
// Usage: node tools/perf.mjs <dashboard-path> [--mobile] [--seconds 5] [--out shot.png]
// Needs HA_URL, HA_TOKEN and CHROMIUM_PATH (e.g. /usr/bin/chromium).
/* global document, requestAnimationFrame -- browser globals used only inside page.evaluate callbacks (localStorage and performance are Node globals too) */
import { parseArgs } from 'node:util';

import { chromium } from 'playwright-core';

const { HA_URL, HA_TOKEN, CHROMIUM_PATH } = process.env;
if (!HA_URL || !HA_TOKEN || !CHROMIUM_PATH) {
  console.error('perf: HA_URL, HA_TOKEN and CHROMIUM_PATH must be set.');
  process.exit(1);
}

const { values, positionals } = parseArgs({
  allowPositionals: true,
  options: {
    mobile: { type: 'boolean', default: false },
    seconds: { type: 'string', default: '5' },
    out: { type: 'string' },
  },
});
const path = positionals[0];
const seconds = Number(values.seconds);
if (!path || !path.startsWith('/') || !(seconds > 0)) {
  console.error(
    'usage: node tools/perf.mjs <dashboard-path> [--mobile] [--seconds 5] [--out shot.png]',
  );
  process.exit(1);
}
const base = HA_URL.replace(/\/$/, '');
const slug = path.replace(/^\/+|\/+$/g, '').replace(/[^a-z0-9]+/gi, '-') || 'root';
const out = values.out ?? `perf-${slug}${values.mobile ? '-mobile' : ''}.png`;
const RENDER_TIMEOUT_MS = 60_000;

// Evaluated in the page: true once an ha-card exists anywhere in the shadow DOM tree.
function hasDeepCard() {
  const stack = [document];
  while (stack.length) {
    const root = stack.pop();
    if (root.querySelector('ha-card')) return true;
    for (const el of root.querySelectorAll('*')) if (el.shadowRoot) stack.push(el.shadowRoot);
  }
  return false;
}

function fail(message) {
  console.error(`perf: ${message}`);
  process.exitCode = 1;
}

const browser = await chromium.launch({ executablePath: CHROMIUM_PATH, headless: true });
try {
  const context = await browser.newContext(
    values.mobile
      ? {
          viewport: { width: 390, height: 844 },
          deviceScaleFactor: 3,
          isMobile: true,
          hasTouch: true,
        }
      : { viewport: { width: 1440, height: 900 } },
  );
  await context.addInitScript(
    ({ hassUrl, token }) => {
      localStorage.setItem(
        'hassTokens',
        JSON.stringify({
          hassUrl,
          clientId: `${hassUrl}/`,
          access_token: token,
          token_type: 'Bearer',
          expires_in: 1800,
          refresh_token: '',
          expires: Date.now() + 10 * 365 * 24 * 3600 * 1000,
        }),
      );
    },
    { hassUrl: base, token: HA_TOKEN },
  );
  const page = await context.newPage();
  const consoleErrors = [];
  let banner = false;
  page.on('console', (msg) => {
    const text = msg.text();
    if (text.includes('BOBER-TERMINAL-CARDS')) banner = true;
    if (msg.type() === 'error' || msg.type() === 'warning')
      consoleErrors.push(`${msg.type()}: ${text}`);
  });
  page.on('pageerror', (err) => consoleErrors.push(`pageerror: ${err.message}`));

  const start = Date.now();
  const response = await page.goto(`${base}${path}`, { waitUntil: 'domcontentloaded' });
  if (!response || !response.ok()) {
    throw new Error(`navigation to ${path} failed (HTTP ${response?.status() ?? 'none'}).`);
  }
  try {
    await page.waitForFunction(hasDeepCard, null, { timeout: RENDER_TIMEOUT_MS, polling: 100 });
  } catch {
    const url = page.url();
    const reason = url.includes('/auth/authorize')
      ? 'login page shown, the token was not accepted'
      : `no ha-card rendered within ${RENDER_TIMEOUT_MS / 1000}s (at ${url})`;
    throw new Error(reason);
  }
  const loadMs = Date.now() - start;
  await page.waitForTimeout(1500);

  const cdp = await context.newCDPSession(page);
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
  const frames = await page.evaluate(
    (ms) =>
      new Promise((resolve) => {
        let count = 0;
        const end = performance.now() + ms;
        const tick = (now) => {
          if (now >= end) return resolve(count);
          count += 1;
          requestAnimationFrame(tick);
        };
        requestAnimationFrame(tick);
      }),
    seconds * 1000,
  );
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: 1 });
  const fps = Math.round((frames / seconds) * 10) / 10;

  await page.screenshot({ path: out, fullPage: true });
  console.log(
    JSON.stringify({
      path,
      mobile: values.mobile,
      fps,
      loadMs,
      banner,
      consoleErrors,
      screenshot: out,
    }),
  );
} catch (err) {
  fail(err?.message ?? String(err));
} finally {
  await browser.close();
}
