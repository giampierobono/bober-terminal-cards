#!/usr/bin/env node
// Screenshots and GIFs for the READMEs, taken from the throwaway demo instance only.
// Usage: npm run screenshots   (demo up, shoot, demo down, even on failure)
//    or: npm run demo:up && node tools/screenshots.mjs [--only cards|strategy|gifs|theme]; npm run demo:down
// Needs CHROMIUM_PATH (default /usr/bin/chromium) and ffmpeg for the GIFs. It never taps a card.
// Output: docs/images/*.png|gif here, and ../bober-terminal-theme/docs/images/themes-*.png.
/* global document, window, getComputedStyle -- browser globals used only inside page.evaluate callbacks */
import { spawnSync } from 'node:child_process';
import { mkdirSync, readdirSync, readFileSync, renameSync, rmSync, statSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';

import { createConnection, createLongLivedTokenAuth } from 'home-assistant-js-websocket';
import { chromium } from 'playwright-core';

const BASE = 'http://127.0.0.1:8124';
const DEMO_DIR = join(tmpdir(), 'bober-demo');
const ROOT = fileURLToPath(new URL('..', import.meta.url));
const IMAGES = join(ROOT, 'docs', 'images');
const THEME_IMAGES = join(ROOT, '..', 'bober-terminal-theme', 'docs', 'images');
const CHROMIUM = process.env.CHROMIUM_PATH ?? '/usr/bin/chromium';
const GALLERY_PATH = 'bober-terminal-gallery';
const DESKTOP = { width: 1280, height: 800 };
const AREA_HEIGHT = 600;
const MOBILE = { width: 390, height: 844 };

const { values } = parseArgs({
  options: { only: { type: 'string' }, demo: { type: 'boolean', default: false } },
});
const wanted = (part) => !values.only || values.only === part;

let token = ''; // read once the demo is up

// One card per registered type, on demo entities. Wide cards get a wider section.
const E = {
  temp: 'sensor.outside_temperature',
  hum: 'sensor.outside_humidity',
};
const containers = {
  containers_entity: 'sensor.docker_containers',
  stats_entity: 'sensor.docker_container_stats',
};
const CARDS = [
  [
    'header',
    2,
    {
      health_entity: 'binary_sensor.demo_healthy',
      command: './status --all',
      tagline: 'demo instance',
      meta: 'bober-terminal-cards',
      checks: [{ entity: 'binary_sensor.basement_floor_wet', ok: 'off', message: 'WATER LEAK' }],
    },
  ],
  [
    'tile',
    1,
    {
      entity: E.temp,
      label: 'OUTSIDE',
      icon: 'mdi:thermometer',
      warn: 25,
      bad: 35,
      sub: 'demo sensor',
    },
  ],
  [
    'action',
    1,
    {
      name: 'Open dashboard',
      icon: 'mdi:console',
      tap_action: { action: 'navigate', navigation_path: '/' },
    },
  ],
  ['button', 1, { entity: 'light.kitchen_lights', name: 'Kitchen' }],
  ['control', 1, { entity: E.temp, name: 'Outside' }],
  [
    'kv',
    1,
    {
      title: 'STATUS',
      rows: [
        { entity: E.temp, label: 'Temperature', unit: '°C' },
        { entity: E.hum, label: 'Humidity', unit: '%' },
        { entity: 'sensor.power_consumption', label: 'Power', unit: 'W' },
        { entity: 'binary_sensor.movement_backyard', label: 'Backyard', bad: ['on'] },
        { entity: 'lock.front_door', label: 'Front door', good: ['locked'] },
      ],
    },
  ],
  [
    'matrix',
    2,
    {
      title: 'CLIMATE',
      columns: ['NOW', 'BATTERY', 'CO2'],
      rows: [
        {
          label: 'TEMP',
          entities: [E.temp, 'sensor.outside_temperature_battery', 'sensor.carbon_dioxide'],
          decimals: 1,
        },
        {
          label: 'HUMID',
          entities: [E.hum, 'sensor.carbon_dioxide_battery', null],
          unit: '%',
        },
      ],
    },
  ],
  [
    'gallery',
    2,
    {
      title: 'SNAPSHOTS',
      images: [
        { entity: 'image.demo_shot_1', label: 'front' },
        { entity: 'image.demo_shot_2', label: 'garden' },
        { entity: 'image.demo_shot_3', label: 'garage' },
      ],
    },
  ],
  ['select', 1, { entity: 'select.speed', name: 'Speed' }],
  ['number', 1, { entity: 'number.volume', name: 'Volume' }],
  ['fan', 1, { entity: 'fan.living_room_fan' }],
  [
    'setpoint',
    1,
    { entity: E.temp, title: 'TEMPERATURE', target: 18, min: 0, max: 40, tolerance: 3, unit: '°C' },
  ],
  [
    'countdown',
    1,
    {
      title: 'CYCLE',
      remaining_entity: 'sensor.demo_cycle_remaining',
      total_entity: 'sensor.demo_cycle_total',
      status_entity: 'sensor.demo_cycle_status',
      rows: [{ label: 'Power', entity: 'sensor.power_consumption', unit: 'W' }],
    },
  ],
  [
    'vacuum',
    1,
    {
      entity: 'vacuum.demo_vacuum_0_ground_floor',
      title: 'VACUUM',
      locate: true,
      battery_entity: 'sensor.carbon_dioxide_battery',
    },
  ],
  [
    'switchboard',
    1,
    {
      title: 'SWITCHBOARD',
      rows: [
        {
          label: 'LIGHTS',
          buttons: [
            { label: 'KITCHEN', entity: 'light.kitchen_lights' },
            { label: 'CEILING', entity: 'light.ceiling_lights' },
            { label: 'BED', entity: 'light.bed_light' },
          ],
        },
        {
          label: 'MISC',
          buttons: [
            { label: 'DECOR', entity: 'switch.decorative_lights' },
            { label: 'AC', entity: 'switch.ac' },
            { label: 'WET', entity: 'binary_sensor.basement_floor_wet' },
          ],
        },
      ],
    },
  ],
  [
    'covers',
    1,
    {
      title: 'COVERS',
      rows: [
        { label: 'LIVING ROOM', entity: 'cover.living_room_window' },
        { label: 'HALL', entity: 'cover.hall_window' },
      ],
    },
  ],
  [
    'gauges',
    2,
    {
      title: 'GAUGES',
      items: [
        { entity: E.temp, label: 'TEMP', max: 40, unit: '°C', warn: 25, bad: 35 },
        { entity: E.hum, label: 'HUMIDITY', max: 100, unit: '%', warn: 70, bad: 90 },
        {
          entity: 'sensor.power_consumption',
          label: 'POWER',
          max: 500,
          unit: 'W',
          warn: 300,
          bad: 450,
        },
        { entity: 'sensor.carbon_dioxide', label: 'CO2', max: 100, unit: 'ppm', warn: 70, bad: 90 },
      ],
      footer: [{ label: 'ENERGY', entity: 'sensor.total_energy_kwh', unit: 'kWh', decimals: 1 }],
    },
  ],
  [
    'uplink',
    2,
    {
      title: 'UPLINK',
      routes: [
        {
          ok_entity: 'binary_sensor.demo_healthy',
          label: 'WAN',
          from: { title: 'HOME', text: 'demo' },
          to: { title: 'INTERNET', text: 'online' },
        },
      ],
    },
  ],
  ['camera', 1, { entity: 'camera.demo_camera', label: 'CAM' }],
  [
    'panel',
    1,
    {
      title: 'STATUS',
      size: 'l',
      source: "{{ states('sensor.outside_temperature') }} °C",
      body: '<div class="t-row"><span class="t-xl g">{{ states(\'sensor.outside_temperature\') }}</span> <span class="d">temperature</span></div>',
    },
  ],
  ['clock', 2, { time_format: 'HH:mm', date_format: 'ddd D MMMM', body: 'demo instance' }],
  ['docker-table', 2, { title: 'PROC.TABLE', ...containers }],
  ['wg-peers', 2, { entity: 'sensor.wireguard_peers' }],
  ['lan-devices', 2, { entity: 'sensor.lan_devices' }],
  ['event-log', 2, { entity: 'sensor.event_log', rows: 25, quiet: ['binary_sensor.example_door'] }],
  [
    'restart-button',
    2,
    {
      name: 'Web',
      icon: 'mdi:restart',
      container_name: 'web',
      ...containers,
      // Harmless on a demo instance, and never tapped by this script.
      tap_action: {
        action: 'perform-action',
        perform_action: 'persistent_notification.create',
        data: { message: 'demo restart' },
        confirmation: { text: 'Restart web?' },
      },
    },
  ],
].map(([type, span, config]) => ({
  type,
  span,
  card: { type: `custom:bober-terminal-${type}`, ...config },
}));

const galleryConfig = {
  title: 'Bober gallery',
  views: [
    {
      title: 'Gallery',
      path: 'gallery',
      type: 'sections',
      max_columns: 2,
      sections: CARDS.map(({ span, card }) => ({
        type: 'grid',
        column_span: span,
        cards: [card],
      })),
    },
  ],
};

async function prepareInstance() {
  const conn = await createConnection({ auth: createLongLivedTokenAuth(BASE, token) });
  try {
    try {
      await conn.sendMessagePromise({
        type: 'lovelace/dashboards/create',
        url_path: GALLERY_PATH,
        title: 'Gallery',
        icon: 'mdi:view-grid',
        mode: 'storage',
        require_admin: false,
        show_in_sidebar: true,
      });
    } catch {
      // already created by an earlier run
    }
    await conn.sendMessagePromise({
      type: 'lovelace/config/save',
      url_path: GALLERY_PATH,
      config: galleryConfig,
    });
    // Make the fan and the vacuum look alive.
    const call = (domain, service, data) =>
      conn.sendMessagePromise({ type: 'call_service', domain, service, service_data: data });
    await call('fan', 'turn_on', { entity_id: 'fan.living_room_fan', percentage: 66 });
    await call('vacuum', 'start', { entity_id: 'vacuum.demo_vacuum_0_ground_floor' });
  } finally {
    conn.close();
  }
}

function hasDeepCard() {
  const stack = [document];
  while (stack.length) {
    const root = stack.pop();
    if (root.querySelector('ha-card')) return true;
    for (const el of root.querySelectorAll('*')) if (el.shadowRoot) stack.push(el.shadowRoot);
  }
  return false;
}

async function newContext(
  browser,
  { mobile = false, reducedMotion = true, video, sidebar = true } = {},
) {
  const size = mobile ? MOBILE : DESKTOP;
  const context = await browser.newContext({
    viewport: size,
    deviceScaleFactor: video ? 1 : 2,
    isMobile: mobile,
    hasTouch: mobile,
    reducedMotion: reducedMotion ? 'reduce' : 'no-preference',
    locale: 'en-US',
    timezoneId: 'UTC',
    ...(video ? { recordVideo: { dir: video, size } } : {}),
  });
  await context.addInitScript(
    ({ hassUrl, accessToken, hideSidebar }) => {
      if (hideSidebar) localStorage.setItem('dockedSidebar', '"always_hidden"');
      localStorage.setItem(
        'hassTokens',
        JSON.stringify({
          hassUrl,
          clientId: `${hassUrl}/`,
          access_token: accessToken,
          token_type: 'Bearer',
          expires_in: 1800,
          refresh_token: '',
          expires: Date.now() + 10 * 365 * 24 * 3600 * 1000,
        }),
      );
      localStorage.setItem(
        'selectedTheme',
        JSON.stringify({ theme: 'Bober Terminal', dark: true }),
      );
    },
    { hassUrl: BASE, accessToken: token, hideSidebar: !sidebar },
  );
  return context;
}

const THEME_BACKGROUND = '#020504';

// The body background is transparent under the theme, so read the theme variable instead.
const themeBackground = () =>
  getComputedStyle(document.documentElement).getPropertyValue('--primary-background-color').trim();

async function waitForTheme(page) {
  await page
    .waitForFunction(
      (want) =>
        getComputedStyle(document.documentElement)
          .getPropertyValue('--primary-background-color')
          .trim() === want,
      THEME_BACKGROUND,
      {
        timeout: 30_000,
      },
    )
    .catch(() => {});
  await assertTheme(page);
}

async function assertTheme(page) {
  const got = await page.evaluate(themeBackground);
  if (got !== THEME_BACKGROUND) {
    throw new Error(`theme not applied: --primary-background-color is "${got}"`);
  }
}

async function open(page, path, { cards = true } = {}) {
  await page.goto(`${BASE}${path}`, { waitUntil: 'domcontentloaded' });
  if (cards) await page.waitForFunction(hasDeepCard, null, { timeout: 90_000, polling: 200 });
  // The launch splash stays on top until the first panel is ready.
  await page.waitForFunction(() => !document.querySelector('#ha-launch-screen'), null, {
    timeout: 60_000,
  });
  await waitForTheme(page);
  await page.waitForTimeout(3500);
}

async function paths(page) {
  return page.evaluate(() => window.customCards?.map((c) => c.type) ?? []);
}

async function cardShots(browser) {
  const context = await newContext(browser, { sidebar: false });
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', (err) => errors.push(err.message));
  await open(page, `/${GALLERY_PATH}/gallery`);
  const types = await paths(page);
  const missing = types.filter((t) => !CARDS.some(({ card }) => card.type === `custom:${t}`));
  if (missing.length) throw new Error(`no gallery config for: ${missing.join(', ')}`);
  console.log(`registered card types: ${types.length}`);
  for (const { type, card } of CARDS) {
    const host = page.locator(`bober-terminal-${type}`).first();
    await host.scrollIntoViewIfNeeded();
    await page.waitForTimeout(700);
    const text = (await host.innerText().catch(() => '')) ?? '';
    await host.screenshot({ path: join(IMAGES, `${type}.png`) });
    console.log(`${card.type}: ${text.replace(/\s+/g, ' ').slice(0, 70)}`);
  }
  if (errors.length) console.log('page errors:', errors.slice(0, 5));
  await context.close();
}

async function strategyShots(browser) {
  const desktop = await newContext(browser);
  const page = await desktop.newPage();
  await open(page, '/bober-terminal');
  await page.screenshot({ path: join(IMAGES, 'strategy-home.png') });
  const views = await page.evaluate(() => {
    const out = new Set();
    const stack = [document];
    while (stack.length) {
      const root = stack.pop();
      for (const el of root.querySelectorAll('*')) {
        if (el.shadowRoot) stack.push(el.shadowRoot);
        if (el.tagName === 'A' && el.getAttribute('href')?.startsWith('/bober-terminal/'))
          out.add(el.getAttribute('href'));
      }
    }
    return [...out];
  });
  console.log('strategy links:', views.join(' '));
  const areas = ['area-living_room', 'area-kitchen'];
  const names = ['strategy-area.png', 'strategy-area-2.png'];
  for (const [i, area] of areas.entries()) {
    await open(page, `/bober-terminal/${area}`);
    // Shorter than the other shots: keeps the PNG under 600 KB without any lossy step.
    await page.screenshot({
      path: join(IMAGES, names[i]),
      clip: { x: 0, y: 0, width: DESKTOP.width, height: AREA_HEIGHT },
    });
  }
  await desktop.close();
  const mobile = await newContext(browser, { mobile: true });
  const m = await mobile.newPage();
  await open(m, '/bober-terminal');
  await m.screenshot({ path: join(IMAGES, 'strategy-mobile.png') });
  await open(m, `/bober-terminal/${areas[0]}`);
  await m.screenshot({ path: join(IMAGES, 'strategy-area-mobile.png') });
  await mobile.close();
}

function toGif(video, out, { start = 0, seconds, width = 800, fps = 15, colors = 128 }) {
  const filters = `fps=${fps},scale=${width}:-1:flags=lanczos`;
  const palette = join(tmpdir(), 'bober-palette.png');
  const common = ['-y', '-v', 'error', '-ss', String(start), '-t', String(seconds), '-i', video];
  const a = spawnSync('ffmpeg', [
    ...common,
    '-vf',
    `${filters},palettegen=max_colors=${colors}`,
    palette,
  ]);
  const b = spawnSync('ffmpeg', [
    ...common,
    '-i',
    palette,
    '-lavfi',
    `${filters}[x];[x][1:v]paletteuse=dither=bayer:bayer_scale=4`,
    out,
  ]);
  rmSync(palette, { force: true });
  if (a.status !== 0 || b.status !== 0) throw new Error(`ffmpeg failed for ${out}`);
  console.log(`${out}: ${(statSync(out).size / 1024).toFixed(0)} KB`);
}

async function recorded(browser, work, path, action) {
  const dir = join(tmpdir(), `bober-video-${work}`);
  rmSync(dir, { recursive: true, force: true });
  mkdirSync(dir, { recursive: true });
  const context = await newContext(browser, { reducedMotion: false, video: dir, sidebar: false });
  const t0 = Date.now();
  const page = await context.newPage();
  await open(page, path);
  const mark = () => (Date.now() - t0) / 1000;
  const info = await action(page, mark);
  const video = page.video();
  await context.close();
  const file = join(dir, `${work}.webm`);
  renameSync(await video.path(), file);
  return { file, ...info };
}

async function gifs(browser) {
  // The sweep is drawn once per page load: reload to record it.
  const sweep = await recorded(browser, 'sweep', '/bober-terminal', async (page, mark) => {
    await page.reload({ waitUntil: 'domcontentloaded' });
    await page.waitForFunction(hasDeepCard, null, { timeout: 60_000 });
    const start = mark() - 0.1;
    await page.waitForTimeout(5000);
    return { start };
  });
  toGif(sweep.file, join(IMAGES, 'header-sweep.gif'), { start: sweep.start, seconds: 5 });

  const tour = await recorded(browser, 'tour', `/${GALLERY_PATH}/gallery`, async (page, mark) => {
    await page.mouse.move(640, 400);
    const start = mark();
    for (let i = 0; i < 16; i += 1) {
      await page.mouse.wheel(0, 420);
      await page.waitForTimeout(800);
    }
    return { start, seconds: mark() - start };
  });
  toGif(tour.file, join(IMAGES, 'cards-tour.gif'), {
    start: tour.start,
    seconds: tour.seconds,
    fps: 10,
    colors: 48,
    width: 640,
  });
}

async function themeShots(browser) {
  const shots = [
    ['/lovelace/0', 'themes-dashboard.png', false],
    ['/config/general', 'themes-settings.png', false, true],
    ['/lovelace/0', 'themes-mobile.png', true],
  ];
  for (const [path, name, mobile, hideMap] of shots) {
    const context = await newContext(browser, { mobile });
    const page = await context.newPage();
    await open(page, path);
    if (hideMap) {
      // The Home information page draws a map of the host's location: remove it before shooting.
      await page.evaluate(() => {
        const stack = [document];
        while (stack.length) {
          const root = stack.pop();
          for (const el of root.querySelectorAll('*')) {
            if (el.shadowRoot) stack.push(el.shadowRoot);
            if (/^ha-(locations-editor|map)$/.test(el.localName)) el.remove();
          }
        }
      });
      await page.waitForTimeout(800);
      // Privacy guard: never save an image that still shows the host's location.
      const maps = await page.evaluate(() => {
        let n = 0;
        const stack = [document];
        while (stack.length) {
          const root = stack.pop();
          for (const el of root.querySelectorAll('*')) {
            if (el.shadowRoot) stack.push(el.shadowRoot);
            if (
              /^ha-(map|locations-editor)$/.test(el.localName) ||
              /(^|\s)leaflet-/.test(el.getAttribute('class') ?? '')
            )
              n += 1;
          }
        }
        return n;
      });
      if (maps > 0) throw new Error(`${maps} map element(s) remain on ${path}: not saving ${name}`);
    }
    await assertTheme(page);
    await page.screenshot({ path: join(THEME_IMAGES, name) });
    await context.close();
  }
}

// Lossless recompression of the PNGs (best effort: needs python3 with Pillow).
function optimise() {
  const code = [
    'import sys, os',
    'from PIL import Image',
    'for f in sys.argv[1:]:',
    '    im = Image.open(f); im.load(); tmp = f + ".tmp"',
    '    im.save(tmp, format="PNG", optimize=True, compress_level=9)',
    '    os.replace(tmp, f) if os.path.getsize(tmp) < os.path.getsize(f) else os.remove(tmp)',
  ].join('\n');
  const files = [IMAGES, THEME_IMAGES].flatMap((dir) =>
    readdirSync(dir)
      .filter((f) => f.endsWith('.png'))
      .map((f) => join(dir, f)),
  );
  const r = spawnSync('python3', ['-I', '-c', code, ...files], { stdio: 'inherit' });
  if (r.status !== 0) console.warn('PNG optimisation skipped (python3 with Pillow needed).');
}

const demo = (cmd) =>
  spawnSync('node', [join(ROOT, 'tools', 'demo.mjs'), cmd], { stdio: 'inherit' });

if (values.demo && demo('up').status !== 0) {
  demo('down');
  process.exit(1);
}
try {
  const browser = await chromium.launch({ executablePath: CHROMIUM, headless: true });
  try {
    mkdirSync(IMAGES, { recursive: true });
    mkdirSync(THEME_IMAGES, { recursive: true });
    token = readFileSync(join(DEMO_DIR, 'token'), 'utf8').trim();
    await prepareInstance();
    if (wanted('cards')) await cardShots(browser);
    if (wanted('strategy')) await strategyShots(browser);
    if (wanted('gifs')) await gifs(browser);
    if (wanted('theme')) await themeShots(browser);
    optimise();
  } finally {
    await browser.close();
  }
} catch (err) {
  console.error(err);
  process.exitCode = 1;
} finally {
  // `npm run screenshots` always removes the demo, even after a failure.
  if (values.demo) demo('down');
}
