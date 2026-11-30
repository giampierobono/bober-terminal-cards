import '../src/index';

import type { CSSResultGroup } from 'lit';
import { describe, expect, it } from 'vitest';

/** Variables a theme may set (see the Bober Terminal theme). */
const THEME = new Set(['green', 'cyan', 'amber', 'red', 'dim', 'text', 'bright', 'font']);
/** Variables the cards set on their own elements (not theme variables). */
const INTERNAL = new Set(['icon-size', 'n', 'seg-min', 'min']);

function cssText(s: CSSResultGroup): string {
  if (Array.isArray(s)) return s.map(cssText).join('\n');
  return (s as { cssText?: string }).cssText ?? '';
}

const cards = window.customCards!.map((c) => c.type);

describe('card theme variables', () => {
  it('discovers every registered card', () => {
    expect(cards).toEqual(
      expect.arrayContaining([
        'bober-terminal-action',
        'bober-terminal-button',
        'bober-terminal-control',
        'bober-terminal-header',
        'bober-terminal-kv',
        'bober-terminal-tile',
      ]),
    );
  });

  it.each(cards)('%s only uses defined --bober-* variables', (type) => {
    const ctor = customElements.get(type) as unknown as { styles: CSSResultGroup };
    const used = [...cssText(ctor.styles).matchAll(/var\(--bober-([a-z-]+)/g)].map((m) => m[1]);
    expect(used.length).toBeGreaterThan(0);
    expect(used.filter((v) => !THEME.has(v) && !INTERNAL.has(v))).toEqual([]);
  });
});
