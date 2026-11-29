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
