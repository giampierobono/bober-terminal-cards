import { afterEach, describe, expect, it } from 'vitest';
import { BoberTileCard, resolveLevel, type BoberTileConfig } from '../src/cards/tile';
import type { HomeAssistant } from '../src/shared/types';
import { ent, hass, mountCard } from './helpers';

async function mount(config: Partial<BoberTileConfig>, h: HomeAssistant): Promise<BoberTileCard> {
  return mountCard<BoberTileCard>('bober-tile', config, h);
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

  it('matches YAML 1.1 booleans and numbers in state lists', () => {
    const c = {
      type: 'bober-tile',
      entity: 'sensor.x',
      bad_states: [true, 3],
      good_states: [false],
    } as unknown as BoberTileConfig;
    expect(resolveLevel(c, ent('on'))).toBe('bad');
    expect(resolveLevel(c, ent('3'))).toBe('bad');
    expect(resolveLevel(c, ent('off'))).toBe('ok');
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
    expect(root.querySelector('.value')!.textContent).toBe('42%');
    expect(root.querySelector('.sub')!.textContent).toBe('last hour');
    expect(root.querySelector('ha-card')!.classList.contains('level-ok')).toBe(true);
  });

  it('rounds numeric states with decimals and leaves other states alone', async () => {
    const card = await mount(
      { entity: 'sensor.x', decimals: 0, unit: '°C' },
      hass({ 'sensor.x': ent('67.34') }),
    );
    expect(card.shadowRoot!.querySelector('.value')!.textContent).toBe('67°C');
    card.hass = hass({ 'sensor.x': ent('3.25', { unit_of_measurement: 'kW' }) });
    card.setConfig({ type: 'custom:bober-tile', entity: 'sensor.x', decimals: 1 });
    await card.updateComplete;
    expect(card.shadowRoot!.querySelector('.value')!.textContent).toBe('3.3 kW');
    card.hass = hass({ 'sensor.x': ent('heating') });
    await card.updateComplete;
    expect(card.shadowRoot!.querySelector('.value')!.textContent).toBe('heating');
  });

  it.each([
    [-1, '67'],
    [1.5, '67.3'],
    [200, '67.34000000000000000000'],
    [NaN, '67.34'],
  ])('clamps decimals %s without throwing', async (decimals, text) => {
    const card = await mount({ entity: 'sensor.x', decimals }, hass({ 'sensor.x': ent('67.34') }));
    expect(card.shadowRoot!.querySelector('.value')!.textContent).toBe(text);
  });

  it('formats with the locale and the entity precision', async () => {
    const card = await mount(
      { entity: 'sensor.x', decimals: 1 },
      hass(
        { 'sensor.x': ent('3.25', { unit_of_measurement: 'kW' }) },
        { locale: { language: 'it', number_format: 'language' } },
      ),
    );
    expect(card.shadowRoot!.querySelector('.value')!.textContent).toBe('3,3 kW');
    const reg = await mount(
      { entity: 'sensor.x' },
      hass(
        { 'sensor.x': ent('3.25', { unit_of_measurement: 'kW' }) },
        { entities: { 'sensor.x': { entity_id: 'sensor.x', display_precision: 0 } } },
      ),
    );
    expect(reg.shadowRoot!.querySelector('.value')!.textContent).toBe('3 kW');
  });

  it('rejects an invalid level with a readable error', () => {
    const el = document.createElement('bober-tile') as BoberTileCard;
    expect(() => el.setConfig({ type: 'custom:bober-tile', level: 'red' } as never)).toThrow(
      'level must be one of ok, warn, bad, off (got "red")',
    );
    expect(() => el.setConfig({ type: 'custom:bober-tile', level: 'bad' })).not.toThrow();
  });

  it('bounds decimals in the editor schema', () => {
    const field = BoberTileCard.getConfigForm().schema.find((f) => f.name === 'decimals');
    expect(field!.selector).toEqual({ number: { mode: 'box', min: 0, max: 6, step: 1 } });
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
    expect(card.getGridOptions()).toEqual({ columns: 6, rows: 2 });
  });
});
