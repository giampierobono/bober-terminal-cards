import { render } from 'lit';
import { describe, expect, it } from 'vitest';

import { renderIcon } from '../src/shared/icon';
import { iconStyles, nameStyles } from '../src/shared/styles';

function mount(t: ReturnType<typeof renderIcon>): HTMLElement {
  const el = document.createElement('div');
  render(t, el);
  return el;
}

describe('renderIcon', () => {
  it('renders an ha-icon sized through --bober-icon-size', () => {
    const icon = mount(
      renderIcon('mdi:fan', 16, { cls: 'spin', style: { color: 'red' } }),
    ).querySelector<HTMLElement>('ha-icon')!;
    expect((icon as unknown as { icon: string }).icon).toBe('mdi:fan');
    expect(icon.getAttribute('class')).toBe('spin');
    expect(icon.style.getPropertyValue('--bober-icon-size')).toBe('16px');
    expect(icon.style.color).toBe('red');
  });

  it('renders nothing or an empty grid placeholder without an icon', () => {
    expect(mount(renderIcon(undefined, 16)).innerHTML.replace(/<!--.*?-->/g, '')).toBe('');
    expect(
      mount(renderIcon('', 16, { placeholder: true })).innerHTML.replace(/<!--.*?-->/g, ''),
    ).toBe('<span></span>');
  });

  it('shares icon and name styles', () => {
    const icon = iconStyles.cssText.replace(/\s+/g, ' ');
    expect(icon).toContain('--mdc-icon-size: var(--bober-icon-size, 24px)');
    const name = nameStyles.cssText.replace(/\s+/g, ' ');
    expect(name).toContain('.name {');
    expect(name).toContain('color: var(--bober-bright, #e6fff3)');
  });
});
