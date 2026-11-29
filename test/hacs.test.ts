import { readFileSync } from 'node:fs';

import { expect, it } from 'vitest';

it('hacs.json matches the bundle name', () => {
  expect(JSON.parse(readFileSync('hacs.json', 'utf8'))).toEqual({
    name: 'Bober Terminal Cards',
    filename: 'bober-terminal-cards.js',
    render_readme: true,
    homeassistant: '2025.5.0',
  });
});
