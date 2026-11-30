/// <reference types="vite/client" />
import '../src/index';

import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';

import { describe, expect, it } from 'vitest';

const modules = import.meta.glob<{ CONFIG_KEYS: readonly string[] }>('../src/cards/*.ts', {
  eager: true,
});

/** Card types whose doc is still to be written; part 2 of the docs empties this list. */
const PENDING: readonly string[] = [
  'bober-kv',
  'bober-matrix',
  'bober-number',
  'bober-panel',
  'bober-restart-button',
  'bober-select',
  'bober-setpoint',
  'bober-switchboard',
  'bober-tile',
  'bober-uplink',
  'bober-vacuum',
  'bober-wg-peers',
];

const docPath = (type: string): string => resolve(__dirname, '..', 'docs', 'cards', `${type}.md`);

describe('card docs', () => {
  const types = (window.customCards ?? []).map((c) => c.type);

  it('registers 25 cards', () => {
    expect(types).toHaveLength(25);
  });

  it('keeps PENDING to registered types without a doc', () => {
    for (const type of PENDING) {
      expect(types, type).toContain(type);
      expect(existsSync(docPath(type)), `${type} has a doc: remove it from PENDING`).toBe(false);
    }
  });

  it('has a doc for every registered type', () => {
    const missing = types.filter((t) => !PENDING.includes(t) && !existsSync(docPath(t)));
    expect(missing).toEqual([]);
  });

  it('exports CONFIG_KEYS for every card module', () => {
    const files = Object.keys(modules).map(
      (p) => `bober-${p.split('/').pop()!.replace('.ts', '')}`,
    );
    expect(files.sort()).toEqual([...types].sort());
  });

  for (const [path, mod] of Object.entries(modules)) {
    const type = `bober-${path.split('/').pop()!.replace('.ts', '')}`;
    if (PENDING.includes(type)) continue;
    it(`${type} doc mentions every config key`, () => {
      const text = readFileSync(docPath(type), 'utf8');
      const absent = mod.CONFIG_KEYS.filter((k) => !text.includes(`\`${k}\``));
      expect(absent).toEqual([]);
    });
  }
});
