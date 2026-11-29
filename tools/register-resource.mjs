#!/usr/bin/env node
// Creates or updates the Lovelace module resource for the dev bundle, with a
// fresh cache-busting query on every run. Needs HA_URL and HA_TOKEN.
import { readFile } from 'node:fs/promises';

import { createConnection, createLongLivedTokenAuth } from 'home-assistant-js-websocket';

import { planResource, RESOURCE_PREFIX, resourceUrl } from './resource-plan.mjs';

const { HA_URL, HA_TOKEN } = process.env;
if (!HA_URL || !HA_TOKEN) {
  console.error('register-resource: HA_URL and HA_TOKEN must be set (see .env.example).');
  process.exit(1);
}

const pkg = JSON.parse(await readFile(new URL('../package.json', import.meta.url), 'utf8'));
const url = resourceUrl(pkg.version, Math.floor(Date.now() / 1000));

let conn;
try {
  conn = await createConnection({
    auth: createLongLivedTokenAuth(HA_URL.replace(/\/$/, ''), HA_TOKEN),
  });
} catch (err) {
  console.error(`register-resource: cannot connect to ${HA_URL} (error ${err}).`);
  process.exit(1);
}

try {
  const resources = await conn.sendMessagePromise({ type: 'lovelace/resources' });
  const msg = planResource(resources, url);
  await conn.sendMessagePromise(msg);
  const verb = msg.type.endsWith('create') ? 'created' : 'updated';
  console.log(`register-resource: ${verb} ${url}`);
  const after = await conn.sendMessagePromise({ type: 'lovelace/resources' });
  const ours = after.filter((r) => r.url.startsWith(RESOURCE_PREFIX));
  if (ours.length !== 1) {
    console.error(
      `register-resource: expected 1 ${RESOURCE_PREFIX} resource, found ${ours.length}.`,
    );
    process.exitCode = 1;
  }
} catch (err) {
  console.error('register-resource: failed:', err?.message ?? err);
  process.exitCode = 1;
} finally {
  conn.close();
}
