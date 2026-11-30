import { afterEach, describe, expect, it } from 'vitest';

import { BoberActionCard } from '../src/cards/action';
import { hass, mountCard } from './helpers';

afterEach(() => {
  document.body.replaceChildren();
});

describe('bober-terminal-action', () => {
  it('throws without tap_action', () => {
    const el = new BoberActionCard();
    expect(() =>
      el.setConfig({ type: 'custom:bober-terminal-action', name: 'X' } as never),
    ).toThrow('tap_action is required');
  });

  it('renders icon and name text', async () => {
    const card = await mountCard<BoberActionCard>(
      'bober-terminal-action',
      { name: '<b>Kick</b>', icon: 'mdi:exit-run', tap_action: { action: 'none' } },
      hass({}),
    );
    const root = card.shadowRoot!;
    expect(root.querySelector('.name')!.textContent).toBe('<b>Kick</b>');
    expect(root.querySelector('.name b')).toBeNull();
    expect((root.querySelector('ha-icon') as unknown as { icon: string }).icon).toBe(
      'mdi:exit-run',
    );
  });

  it('colours the icon with icon_color, red by default', async () => {
    const coloured = await mountCard<BoberActionCard>(
      'bober-terminal-action',
      { name: 'X', icon: 'mdi:refresh', icon_color: '#00e5ff', tap_action: { action: 'none' } },
      hass({}),
    );
    const icon = coloured.shadowRoot!.querySelector<HTMLElement>('ha-icon')!;
    expect(icon.style.color).toBe('#00e5ff');
    const plain = await mountCard<BoberActionCard>(
      'bober-terminal-action',
      { name: 'Y', icon: 'mdi:refresh', tap_action: { action: 'none' } },
      hass({}),
    );
    expect(plain.shadowRoot!.querySelector<HTMLElement>('ha-icon')!.style.color).toBe('');
  });

  it('has a compact grid size', async () => {
    const card = await mountCard<BoberActionCard>(
      'bober-terminal-action',
      { name: 'X', tap_action: { action: 'none' } },
      hass({}),
    );
    expect(card.getGridOptions()).toEqual({ columns: 6, rows: 1 });
  });
});
