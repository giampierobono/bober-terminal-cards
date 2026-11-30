import { readFileSync } from 'node:fs';

import { expect, it } from 'vitest';

import config from '../vite.config';

it('__VERSION__ in the build comes from package.json', () => {
  const pkg = JSON.parse(readFileSync('package.json', 'utf8')) as { version: string };
  expect(config.define?.__VERSION__).toBe(JSON.stringify(pkg.version));
});
