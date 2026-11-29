import { describe, expect, it } from 'vitest';
import '../src/cards/action';
import '../src/cards/button';
import '../src/cards/control';
import '../src/cards/kv';
import '../src/cards/tile';
import { BoberActionCard } from '../src/cards/action';
import { BoberButtonCard } from '../src/cards/button';
import { BoberControlCard } from '../src/cards/control';
import { BoberKvCard } from '../src/cards/kv';
import { BoberTileCard } from '../src/cards/tile';
import type { CSSResultGroup } from 'lit';

const ALLOWED = new Set(['green', 'cyan', 'amber', 'red', 'dim', 'text', 'bright', 'font']);

function cssText(s: CSSResultGroup): string {
  if (Array.isArray(s)) return s.map(cssText).join('\n');
  return (s as { cssText?: string }).cssText ?? '';
}

describe('card theme variables', () => {
  it.each([
    ['action', BoberActionCard],
    ['button', BoberButtonCard],
    ['control', BoberControlCard],
    ['kv', BoberKvCard],
    ['tile', BoberTileCard],
  ])('%s only uses defined --bober-* variables', (_n, ctor) => {
    const used = [...cssText(ctor.styles).matchAll(/var\(--bober-([a-z-]+)/g)].map((m) => m[1]);
    expect(used.length).toBeGreaterThan(0);
    expect(used.filter((v) => !ALLOWED.has(v))).toEqual([]);
  });
});
