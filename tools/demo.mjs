#!/usr/bin/env node
// Throwaway Home Assistant demo instance for screenshots and empty-instance checks.
// Usage: node tools/demo.mjs up|down   (DEMO_EMPTY=1 skips the demo integration; DEMO_IMAGE=<image> tests another HA version)
// Container "bober-demo" on 127.0.0.1:8124 (bridge network). Never touches any other container.
import { execFileSync, spawnSync } from 'node:child_process';
import { randomBytes } from 'node:crypto';
import { cpSync, existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { createServer } from 'node:net';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

import { createConnection, createLongLivedTokenAuth } from 'home-assistant-js-websocket';

const NAME = 'bober-demo';
const PORT = 8124;
const BASE = `http://127.0.0.1:${PORT}`;
const FALLBACK_IMAGE = 'ghcr.io/home-assistant/home-assistant:stable';
const ROOT = fileURLToPath(new URL('..', import.meta.url));
const DIR = join(tmpdir(), NAME);
const DEMO_PKG = '/usr/src/homeassistant/homeassistant/components/demo';
const CAMERA_FRAMES = [0, 1, 2, 3];
const MARKER = '.bober-demo';
const THEME = 'Bober Terminal';
const CLIENT_ID = `${BASE}/`;

const docker = (...args) => execFileSync('docker', args, { encoding: 'utf8' }).trim();

function containerState() {
  const r = spawnSync('docker', ['inspect', NAME, '--format', '{{.State.Status}}'], {
    encoding: 'utf8',
  });
  return r.status === 0 ? r.stdout.trim() : null;
}

function portFree() {
  return new Promise((resolve) => {
    const srv = createServer();
    srv.once('error', () => resolve(false));
    srv.listen(PORT, '127.0.0.1', () => srv.close(() => resolve(true)));
  });
}

/** The image of the demo: `DEMO_IMAGE` if set (to test an older version), else the author's HA image. */
function haImage() {
  if (process.env.DEMO_IMAGE) return process.env.DEMO_IMAGE;
  const r = spawnSync('docker', ['inspect', 'homeassistant', '--format', '{{.Config.Image}}'], {
    encoding: 'utf8',
  });
  return r.status === 0 && r.stdout.trim() ? r.stdout.trim() : FALLBACK_IMAGE;
}

async function waitFor(fn, what, timeoutMs = 600_000) {
  const end = Date.now() + timeoutMs;
  while (Date.now() < end) {
    try {
      if (await fn()) return;
    } catch {
      // not ready yet
    }
    await new Promise((r) => setTimeout(r, 2000));
  }
  throw new Error(`timed out waiting for ${what}`);
}

async function post(path, body, form = false) {
  const res = await fetch(`${BASE}${path}`, {
    method: 'POST',
    headers: { 'content-type': form ? 'application/x-www-form-urlencoded' : 'application/json' },
    body: form ? new URLSearchParams(body).toString() : JSON.stringify(body),
  });
  if (!res.ok) throw new Error(`POST ${path} failed (HTTP ${res.status})`);
  return res.json();
}

function secret(name, value) {
  writeFileSync(join(DIR, name), value, { mode: 0o600 });
}

async function onboard() {
  const password = randomBytes(18).toString('base64url');
  secret('password', password);
  const { auth_code: code } = await post('/api/onboarding/users', {
    client_id: CLIENT_ID,
    name: 'demo',
    username: 'demo',
    password,
    language: 'en',
  });
  const tokens = await post(
    '/auth/token',
    { grant_type: 'authorization_code', code, client_id: CLIENT_ID },
    true,
  );
  const auth = { Authorization: `Bearer ${tokens.access_token}` };
  const steps = {
    core_config: {},
    analytics: {},
    integration: { client_id: CLIENT_ID, redirect_uri: CLIENT_ID },
  };
  for (const [step, body] of Object.entries(steps)) {
    const res = await fetch(`${BASE}/api/onboarding/${step}`, {
      method: 'POST',
      headers: { ...auth, 'content-type': 'application/json' },
      body: JSON.stringify(body),
    });
    if (!res.ok) throw new Error(`onboarding ${step} failed (HTTP ${res.status})`);
  }
  return tokens.access_token;
}

// The demo integration creates no areas: add a few so the strategy gets area views.
const AREA_OF_DOMAIN = {
  light: 'Living Room',
  fan: 'Living Room',
  cover: 'Living Room',
  media_player: 'Living Room',
  climate: 'Kitchen',
  vacuum: 'Kitchen',
  camera: 'Kitchen',
  sensor: 'Kitchen',
};

async function addAreas(conn) {
  const ids = {};
  const existing = await conn.sendMessagePromise({ type: 'config/area_registry/list' });
  for (const area of existing) ids[area.name] = area.area_id;
  for (const name of new Set(['Bedroom', ...Object.values(AREA_OF_DOMAIN)])) {
    if (ids[name]) continue;
    const area = await conn.sendMessagePromise({ type: 'config/area_registry/create', name });
    ids[name] = area.area_id;
  }
  // The demo integration registers entities gradually: wait for known demo entities.
  await waitFor(
    async () => {
      const states = await conn.sendMessagePromise({ type: 'get_states' });
      const ids = states.map((st) => st.entity_id);
      return ['vacuum.', 'cover.', 'light.'].every((p) => ids.some((id) => id.startsWith(p)));
    },
    'demo entities',
    120_000,
  );
  const entries = await conn.sendMessagePromise({ type: 'config/entity_registry/list' });
  const doneDevices = new Set();
  for (const { entity_id: entityId, device_id: deviceId } of entries) {
    const name = AREA_OF_DOMAIN[entityId.split('.')[0]] ?? 'Bedroom';
    if (deviceId) {
      if (doneDevices.has(deviceId)) continue;
      doneDevices.add(deviceId);
      await conn.sendMessagePromise({
        type: 'config/device_registry/update',
        device_id: deviceId,
        area_id: ids[name],
      });
    } else {
      await conn.sendMessagePromise({
        type: 'config/entity_registry/update',
        entity_id: entityId,
        area_id: ids[name],
      });
    }
  }
}

async function configure(accessToken) {
  const conn = await createConnection({ auth: createLongLivedTokenAuth(BASE, accessToken) });
  const send = conn.sendMessagePromise.bind(conn);
  // Integrations load after onboarding: retry "Unknown command" for a while, and name the
  // command in a failure.
  conn.sendMessagePromise = async (msg) => {
    for (let i = 0; ; i++) {
      try {
        return await send(msg);
      } catch (err) {
        const text = err?.message ?? err?.code ?? JSON.stringify(err);
        if (!/unknown command/i.test(text) || i >= 15)
          throw new Error(`${msg.type}: ${text}`, { cause: err });
        await new Promise((r) => setTimeout(r, 2000));
      }
    }
  };
  try {
    const long = await conn.sendMessagePromise({
      type: 'auth/long_lived_access_token',
      client_name: 'bober-demo',
      lifespan: 365,
    });
    secret('token', long);
    if (process.env.DEMO_IMAGE) {
      await conn.sendMessagePromise({
        type: 'lovelace/resources/create',
        res_type: 'module',
        url: '/local/bober-terminal-cards.js',
      });
    }
    await conn.sendMessagePromise({
      type: 'lovelace/dashboards/create',
      url_path: 'bober-terminal',
      title: 'Bober',
      icon: 'mdi:console',
      mode: 'storage',
      require_admin: false,
      show_in_sidebar: true,
    });
    await conn.sendMessagePromise({
      type: 'lovelace/config/save',
      url_path: 'bober-terminal',
      config: { strategy: { type: 'custom:bober-terminal' } },
    });
    // Older Home Assistant versions do not know this command; the set_theme calls below cover them.
    await conn
      .sendMessagePromise({
        type: 'frontend/set_user_data',
        key: 'core',
        value: { selectedTheme: { theme: THEME, dark: true } },
      })
      .catch((err) => console.log(`user data not set (${err?.message ?? err})`));
    // Default theme for every browser, since a fresh browser profile may ignore the user data.
    for (const mode of [undefined, 'dark']) {
      await conn.sendMessagePromise({
        type: 'call_service',
        domain: 'frontend',
        service: 'set_theme',
        service_data: { name: THEME, mode },
      });
    }
    if (process.env.DEMO_EMPTY !== '1') await addAreas(conn);
  } finally {
    conn.close();
  }
}

async function up() {
  const state = containerState();
  if (state === 'running') {
    if (!existsSync(join(DIR, 'token'))) {
      throw new Error('a previous demo did not finish; run npm run demo:down');
    }
    console.log(`demo already running: ${BASE}/bober-terminal`);
    return;
  }
  if (state) docker('rm', '-f', NAME);
  if (!(await portFree())) throw new Error(`port ${PORT} is taken by something else, refusing.`);
  const bundle = join(ROOT, 'dist', 'bober-terminal-cards.js');
  const themes = join(ROOT, '..', 'bober-terminal-theme', 'themes');
  if (!existsSync(bundle))
    throw new Error('dist/bober-terminal-cards.js missing, run npm run build.');
  if (!existsSync(themes)) throw new Error(`theme folder not found: ${themes}`);

  if (existsSync(DIR) && !existsSync(join(DIR, MARKER))) {
    throw new Error(`${DIR} exists and is not a demo directory, refusing.`);
  }
  removeDir();
  mkdirSync(join(DIR, 'config', 'www'), { recursive: true, mode: 0o700 });
  writeFileSync(join(DIR, MARKER), 'bober-demo\n');
  cpSync(bundle, join(DIR, 'config', 'www', 'bober-terminal-cards.js'));
  cpSync(join(ROOT, 'tools', 'demo', 'www'), join(DIR, 'config', 'www'), { recursive: true });
  cpSync(join(ROOT, 'tools', 'demo', 'camera'), join(DIR, 'camera'), { recursive: true });
  cpSync(themes, join(DIR, 'config', 'themes'), { recursive: true });
  let yaml = readFileSync(join(ROOT, 'tools', 'demo', 'configuration.yaml'), 'utf8');
  if (process.env.DEMO_EMPTY === '1') {
    const without = yaml.replace(/^demo:\n\n?/m, '');
    if (without === yaml) throw new Error('could not remove demo: from configuration.yaml');
    yaml = without;
  }
  if (process.env.DEMO_IMAGE) {
    // Older Home Assistant versions do not know `resource_mode`: the resource is added through
    // the websocket API instead (see configure).
    const storage = yaml.replace(/^lovelace:\n(?: {2}.*\n)+/m, '');
    if (storage === yaml) throw new Error('could not remove lovelace: from configuration.yaml');
    yaml = storage;
  }
  writeFileSync(join(DIR, 'config', 'configuration.yaml'), yaml);

  const abort = () => {
    down();
    process.exit(130);
  };
  process.once('SIGINT', abort);
  process.once('SIGTERM', abort);
  try {
    docker(
      'run',
      '-d',
      '--name',
      NAME,
      '--restart',
      'no',
      '-p',
      `127.0.0.1:${PORT}:8123`,
      '-v',
      `${join(DIR, 'config')}:/config`,
      // The demo camera cycles four stock frames (a TV cartoon): replace them with generated ones.
      ...CAMERA_FRAMES.flatMap((i) => [
        '-v',
        `${join(DIR, 'camera', `demo_${i}.jpg`)}:${DEMO_PKG}/demo_${i}.jpg:ro`,
      ]),
      '-e',
      'TZ=UTC',
      haImage(),
    );
    console.log('container started, waiting for Home Assistant (can take minutes)...');
    await waitFor(async () => (await fetch(`${BASE}/api/onboarding`)).ok, 'Home Assistant');
    await configure(await onboard());
    console.log(`demo ready: ${BASE}/bober-terminal (token in ${join(DIR, 'token')})`);
  } catch (err) {
    down();
    throw err;
  } finally {
    process.off('SIGINT', abort);
    process.off('SIGTERM', abort);
  }
}

function removeDir() {
  try {
    rmSync(DIR, { recursive: true, force: true });
  } catch {
    // files created by the container may be root-owned; remove them with the same image
    spawnSync('docker', [
      'run',
      '--rm',
      '--entrypoint',
      'rm',
      '-v',
      `${DIR}:/d`,
      haImage(),
      '-rf',
      '/d/config',
    ]);
    rmSync(DIR, { recursive: true, force: true });
  }
}

function down() {
  if (containerState()) docker('rm', '-f', NAME);
  if (existsSync(DIR) && !existsSync(join(DIR, MARKER))) {
    console.error(`demo: ${DIR} is not a demo directory, left untouched.`);
  } else {
    removeDir();
  }
  console.log('demo removed.');
}

const cmd = process.argv[2];
try {
  if (cmd === 'up') await up();
  else if (cmd === 'down') down();
  else throw new Error('usage: node tools/demo.mjs up|down');
} catch (err) {
  console.error(`demo: ${err?.message ?? err}`);
  process.exitCode = 1;
}
