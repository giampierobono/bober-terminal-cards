#!/usr/bin/env node
// Copies the built bundle into the directory Home Assistant serves as
// /local/bober-terminal/. Needs BOBER_DEV_TARGET.
import { copyFile, mkdir, stat } from 'node:fs/promises';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

import { BUNDLE_NAME } from './resource-plan.mjs';

const target = process.env.BOBER_DEV_TARGET;
if (!target) {
  console.error('deploy-dev: BOBER_DEV_TARGET must be set (see .env.example).');
  process.exit(1);
}

const src = fileURLToPath(new URL(`../dist/${BUNDLE_NAME}`, import.meta.url));
try {
  await stat(src);
} catch {
  console.error(`deploy-dev: ${src} not found, run "npm run build" first.`);
  process.exit(1);
}

await mkdir(target, { recursive: true });
const dest = join(target, BUNDLE_NAME);
await copyFile(src, dest);
console.log(`deploy-dev: copied ${BUNDLE_NAME} to ${dest}`);
