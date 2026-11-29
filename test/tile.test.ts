import { afterEach, describe, expect, it } from 'vitest';
import { BoberTileCard, resolveLevel, type BoberTileConfig } from '../src/cards/tile';
import type { HassEntity, HomeAssistant } from '../src/shared/types';

const ent = (state: string, attributes: Record<string, unknown> = {}): HassEntity => ({
  entity_id: 'sensor.x',
  state,
  attributes,
  last_changed: '',
  last_updated: '',
});
const hass = (states: Record<string, HassEntity>): HomeAssistant => ({
  states,
  callService: async () => undefined,
});

async function mount(config: Partial<BoberTileConfig>, h: HomeAssistant): Promise<BoberTileCard> {
  const card = document.createElement('bober-tile') as BoberTileCard;
  card.setConfig({ type: 'bober-tile', ...config });
  card.hass = h;
  document.body.appendChild(card);
  await card.updateComplete;
  return card;
}

afterEach(() => {
  document.body.innerHTML = '';
});

describe('resolveLevel', () => {
  it.each([
    [{ warn: 70, bad: 90 }, '95', 'bad'],
    [{ warn: 70, bad: 90 }, '75', 'warn'],
    [{ warn: 70, bad: 90 }, '10', 'ok'],
    [{ warn: 20, bad: 10, invert: true }, '5', 'bad'],
    [{ warn: 20, bad: 10, invert: true }, '15', 'warn'],
    [{ bad_states: ['problem'] }, 'problem', 'bad'],
    [{ good_states: ['fine'] }, 'fine', 'ok'],
    [{}, 'unavailable', 'off'],
    [{ level: 'warn' }, '1', 'warn'],
  ])('resolveLevel %o %s -> %s', (cfg, state, level) => {
    const c = { type: 'bober-tile', entity: 'sensor.x', ...cfg } as BoberTileConfig;
    expect(resolveLevel(c, ent(state))).toBe(level);
  });

  it('is ok without entity and off when entity is missing', () => {
    expect(resolveLevel({ type: 'bober-tile' })).toBe('ok');
    expect(resolveLevel({ type: 'bober-tile', entity: 'sensor.x' }, undefined)).toBe('off');
  });
});

describe('bober-tile', () => {
  it('shows N/A and a dim value when the entity is missing', async () => {
    const card = await mount({ entity: 'sensor.x' }, hass({}));
    const root = card.shadowRoot!;
    expect(root.querySelector('.tag')!.textContent).toContain('N/A');
    expect(root.querySelector('.value')!.textContent).toBe('--');
    expect(root.querySelector('.value')!.classList.contains('d')).toBe(true);
  });

  it('renders label, value with unit and sub', async () => {
    const card = await mount(
      { entity: 'sensor.x', sub: 'last hour' },
      hass({ 'sensor.x': ent('42', { unit_of_measurement: '%', friendly_name: 'CPU' }) }),
    );
    const root = card.shadowRoot!;
    expect(root.querySelector('.label')!.textContent).toBe('CPU');
    expect(root.querySelector('.value')!.textContent).toBe('42 %');
    expect(root.querySelector('.sub')!.textContent).toBe('last hour');
    expect(root.querySelector('ha-card')!.classList.contains('level-ok')).toBe(true);
  });

  it('keeps the same icon element when only the value changes', async () => {
    const card = await mount(
      { entity: 'sensor.x', icon: 'mdi:fan', icon_anim: 'spin' },
      hass({ 'sensor.x': ent('1') }),
    );
    const icon = card.shadowRoot!.querySelector('ha-icon');
    expect(icon).not.toBeNull();
    expect(icon!.classList.contains('spin')).toBe(true);
    card.hass = hass({ 'sensor.x': ent('2') });
    await card.updateComplete;
    expect(card.shadowRoot!.querySelector('.value')!.textContent).toBe('2');
    expect(card.shadowRoot!.querySelector('ha-icon')).toBe(icon);
  });

  it('exposes sizes', async () => {
    const card = await mount({}, hass({}));
    expect(card.getCardSize()).toBe(2);
    expect(card.getGridOptions()).toEqual({ columns: 3, rows: 2 });
  });
});
