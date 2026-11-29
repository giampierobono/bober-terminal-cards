import { afterEach, describe, expect, it } from 'vitest';

import { BoberActionCard } from '../src/cards/action';
import { hass, mountCard } from './helpers';

afterEach(() => {
  document.body.innerHTML = '';
});

describe('bober-action', () => {
  it('throws without tap_action', () => {
    const el = new BoberActionCard();
    expect(() => el.setConfig({ type: 'custom:bober-action', name: 'X' } as never)).toThrow(
      'tap_action is required',
    );
  });

  it('renders icon and name text', async () => {
    const card = await mountCard<BoberActionCard>(
      'bober-action',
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

  it('has a compact grid size', async () => {
    const card = await mountCard<BoberActionCard>(
      'bober-action',
      { name: 'X', tap_action: { action: 'none' } },
      hass({}),
    );
    expect(card.getGridOptions()).toEqual({ columns: 6, rows: 1 });
  });
});
