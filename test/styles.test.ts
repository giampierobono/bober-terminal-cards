import { describe, expect, it } from 'vitest';

import { boberStyles } from '../src/shared/styles';

describe('boberStyles', () => {
  const css = boberStyles.cssText;
  it('uses theme variables with fallbacks and respects reduced motion', () => {
    expect(css).toContain('var(--bober-green, #00ff9c)');
    expect(css).toContain('prefers-reduced-motion: reduce');
    expect(css).toContain('content-visibility: auto');
    expect(css).not.toMatch(/ha-card::after[^}]*animation/);
  });
  it('stops every animation and transition under reduced motion', () => {
    const flat = css.replace(/\s+/g, ' ');
    const block = flat.slice(flat.indexOf('@media (prefers-reduced-motion: reduce)'));
    expect(block).toMatch(
      /^@media \(prefers-reduced-motion: reduce\) \{[^@]*\*, \*::before, \*::after \{ animation: none !important; transition-duration: 0s !important; \}/,
    );
  });
  it('shows a green focus ring and aligns text to the start', () => {
    const flat = css.replace(/\s+/g, ' ');
    expect(flat).toMatch(/:focus-visible \{ outline: 1px solid var\(--bober-green, #00ff9c\);/);
    expect(flat).toContain('text-align: start;');
    expect(flat).not.toContain('text-align: left');
  });
  it('defines renamed keyframes and utility classes', () => {
    for (const k of ['blink', 'alarm', 'spin', 'float', 'pulse']) {
      expect(css).toContain(`@keyframes bober-${k}`);
    }
    for (const c of ['.title', '.row.head', '.btn.pwr.on', '.hold', '.spin', '.ell']) {
      expect(css).toContain(c);
    }
    expect(css).not.toContain('hk-');
  });
});
