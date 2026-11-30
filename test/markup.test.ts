import { MARKUP_CLASSES } from 'bober-core/markup';
import { describe, expect, it } from 'vitest';

import { boberStyles } from '../src/shared/styles';

// Markup parsing and the vocabulary list are tested in bober-core; this covers the
// terminal's CSS for that vocabulary.

describe('markup vocabulary', () => {
  const flat = boberStyles.cssText.replace(/\s+/g, ' ');
  it('styles every class in boberStyles', () => {
    for (const c of MARKUP_CLASSES) expect(flat).toMatch(new RegExp(`\\.${c} \\{`));
  });
  it('defines the size and layout classes', () => {
    expect(flat).toContain('.t-xs { font-size: 0.8em; }');
    expect(flat).toContain('.t-s { font-size: 0.9em; }');
    expect(flat).toContain('.t-m { font-size: 1.15em; }');
    expect(flat).toContain('.t-l { font-size: 1.5em; }');
    expect(flat).toContain('.t-xl { font-size: 2.2em; }');
    expect(flat).toContain('.t-row { display: flex; flex-wrap: wrap; column-gap: 1.2em; }');
    expect(flat).toContain('.t-line { display: block; }');
    expect(flat).toContain('.t-gap { margin-top: 6px; }');
    expect(flat).toContain('.t-track { letter-spacing: 0.16em; }');
  });
});
