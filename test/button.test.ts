import '../src/cards/button';

import { afterEach, describe, expect, it } from 'vitest';

import type { BoberButtonCard } from '../src/cards/button';
import { collectActions, ent, hass, mountCard, pointer } from './helpers';

const light = (state: string) => hass({ 'light.a': ent(state, {}, 'light.a') });
const mount = (cfg: Record<string, unknown>, h = light('off')) =>
  mountCard<BoberButtonCard>('bober-terminal-button', { name: 'Lamp', ...cfg }, h);
const haCard = (c: BoberButtonCard) => c.shadowRoot!.querySelector('ha-card')!;

afterEach(() => {
  document.body.replaceChildren();
});

describe('bober-terminal-button', () => {
  it('is lit while the entity is on', async () => {
    expect(haCard(await mount({ entity: 'light.a' }, light('on'))).classList.contains('lit')).toBe(
      true,
    );
    document.body.replaceChildren();
    expect(haCard(await mount({ entity: 'light.a' }, light('off'))).classList.contains('lit')).toBe(
      false,
    );
  });

  it('small uses the stacked layout, large is the default', async () => {
    const small = await mount({ size: 'small' });
    expect(haCard(small).classList.contains('small')).toBe(true);
    expect(small.getGridOptions()).toEqual({ columns: 3, rows: 2 });
    const large = await mount({});
    expect(haCard(large).classList.contains('small')).toBe(false);
    expect(large.getGridOptions()).toEqual({ columns: 6, rows: 1 });
  });

  it('defaults tap to toggle with an entity, none without', async () => {
    const withEntity = await mount({ entity: 'light.a' });
    const events = collectActions(withEntity);
    pointer(haCard(withEntity), 'pointerdown');
    pointer(haCard(withEntity), 'pointerup');
    expect(events).toHaveLength(1);
    expect(events[0].detail.config.tap_action).toEqual({ action: 'toggle' });
    const bare = await mount({});
    const none = collectActions(bare);
    pointer(haCard(bare), 'pointerdown');
    pointer(haCard(bare), 'pointerup');
    expect(none).toHaveLength(0);
  });

  it('renders the name as text', async () => {
    const card = await mount({ name: 'A<i>b</i>', icon: 'mdi:lamp' });
    expect(card.shadowRoot!.querySelector('.name')!.textContent).toBe('A<i>b</i>');
    expect(card.shadowRoot!.querySelector('ha-icon')).not.toBeNull();
  });

  it('icon_color overrides the icon colour, and the editor offers the field', async () => {
    const card = await mount({ icon: 'mdi:lamp', icon_color: '#ffb000' });
    const icon = card.shadowRoot!.querySelector<HTMLElement>('ha-icon')!;
    expect(icon.style.color).toBe('#ffb000');
    document.body.replaceChildren();
    const plain = await mount({ icon: 'mdi:lamp' });
    expect(plain.shadowRoot!.querySelector<HTMLElement>('ha-icon')!.style.color).toBe('');
    const names = (customElements.get('bober-terminal-button') as typeof BoberButtonCard)
      .getConfigForm()
      .schema.map((f) => f.name);
    expect(names).toContain('icon_color');
  });

  it('stub type is custom:bober-terminal-button', () => {
    expect(
      (customElements.get('bober-terminal-button') as typeof BoberButtonCard).getStubConfig(
        hass({}),
      ).type,
    ).toBe('custom:bober-terminal-button');
  });
});
