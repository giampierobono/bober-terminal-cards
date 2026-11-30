/// <reference types="vite/client" />
import '../src/index';

import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';

import { describe, expect, it } from 'vitest';

const modules = import.meta.glob<{ CONFIG_KEYS: readonly string[] }>('../src/cards/*.ts', {
  eager: true,
});

const docPath = (type: string): string => resolve(__dirname, '..', 'docs', 'cards', `${type}.md`);

describe('card docs', () => {
  const types = (window.customCards ?? []).map((c) => c.type);

  it('registers 25 cards', () => {
    expect(types).toHaveLength(25);
  });

  it('has a doc for every registered type', () => {
    const missing = types.filter((t) => !existsSync(docPath(t)));
    expect(missing).toEqual([]);
  });

  it('exports CONFIG_KEYS for every card module', () => {
    const files = Object.keys(modules).map(
      (p) => `bober-terminal-${p.split('/').pop()!.replace('.ts', '')}`,
    );
    expect(files.sort()).toEqual([...types].sort());
  });

  for (const [path, mod] of Object.entries(modules)) {
    const type = `bober-terminal-${path.split('/').pop()!.replace('.ts', '')}`;
    it(`${type} doc mentions every config key`, () => {
      const text = readFileSync(docPath(type), 'utf8');
      const absent = mod.CONFIG_KEYS.filter(
        (k) => !new RegExp(`^\\| \`${k}\`\\s*\\|`, 'm').test(text),
      );
      expect(absent).toEqual([]);
    });
  }
});

describe('doc links', () => {
  const root = resolve(__dirname, '..');
  const cardDocs = readdirSync(resolve(root, 'docs', 'cards')).map((f) =>
    resolve(root, 'docs', 'cards', f),
  );
  const files = [resolve(root, 'README.md'), ...cardDocs];

  /** Relative link and image targets (`](x)` and `src="x"`), without anchors or web URLs. */
  const targets = (text: string): string[] =>
    [...text.matchAll(/\]\(([^)\s]+)\)|\ssrc="([^"]+)"/g)]
      .map((m) => m[1] || m[2])
      .filter((t) => !/^([a-z]+:|#)/i.test(t))
      .map((t) => t.split('#')[0]);

  it('finds the links', () => {
    expect(targets(readFileSync(files[0], 'utf8')).length).toBeGreaterThan(25);
  });

  for (const file of files) {
    it(`${file.slice(root.length + 1)} links to files that exist`, () => {
      const missing = targets(readFileSync(file, 'utf8')).filter(
        (t) => !existsSync(resolve(dirname(file), t)),
      );
      expect(missing).toEqual([]);
    });
  }
});

describe('README colour variables', () => {
  const sources = import.meta.glob<string>('../src/**/*.ts', {
    eager: true,
    query: '?raw',
    import: 'default',
  });
  const readme = readFileSync(resolve(__dirname, '..', 'README.md'), 'utf8');
  const section = readme.split(/^## /m).find((s) => s.startsWith('Customising colours')) ?? '';

  it('has the Customising colours section', () => {
    expect(section).not.toBe('');
  });

  it('names every --bober-* variable used in src/', () => {
    const used = new Set(
      Object.values(sources).flatMap((text) => text.match(/--bober-[a-z]+(?:-[a-z]+)*/g) ?? []),
    );
    expect(used.size).toBeGreaterThan(8);
    const absent = [...used].filter((name) => !section.includes(`\`${name}\``));
    expect(absent).toEqual([]);
  });
});
