import { describe, expect, it } from 'vitest';

import { iconStyles, nameStyles } from '../src/shared/styles';

// renderIcon is tested in bober-core; this covers the terminal's icon and name CSS.

describe('icon and name styles', () => {
  it('shares icon and name styles', () => {
    const icon = iconStyles.cssText.replace(/\s+/g, ' ');
    expect(icon).toContain('--mdc-icon-size: var(--bober-icon-size, 24px)');
    const name = nameStyles.cssText.replace(/\s+/g, ' ');
    expect(name).toContain('.name {');
    expect(name).toContain('color: var(--bober-bright, #e6fff3)');
  });
});
