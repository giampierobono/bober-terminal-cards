import { type BoberTileConfig } from 'bober-core/cards/tile';
import type { HassConnection, HomeAssistant } from 'bober-core/types';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { BoberTileCard } from '../src/cards/tile';
import { ent, flush, hass, mountCard } from './helpers';

async function mount(config: Partial<BoberTileConfig>, h: HomeAssistant): Promise<BoberTileCard> {
  return mountCard<BoberTileCard>('bober-terminal-tile', config, h);
}

afterEach(() => {
  document.body.replaceChildren();
  vi.restoreAllMocks();
});

type Callback = (msg: unknown) => void;

/** A mocked `hass.connection`: one callback per subscribed template. */
function mockConnection() {
  const subs = new Map<string, Callback>();
  const connection: HassConnection = {
    subscribeMessage: (cb: Callback, msg: Record<string, unknown>) => {
      subs.set(msg.template as string, cb);
      return Promise.resolve(() => Promise.resolve());
    },
  };
  return { connection, subs };
}

describe('before setConfig', () => {
  it('connects without throwing', () => {
    const card = document.createElement('bober-terminal-tile');
    expect(() => document.body.appendChild(card)).not.toThrow();
  });
});

describe('bober-terminal-tile', () => {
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
    card.setConfig({ type: 'custom:bober-terminal-tile', entity: 'sensor.x', decimals: 1 });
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

  describe('templates', () => {
    const T = {
      label: "{{ 'WAN' }}",
      level: "{{ 'bad' }}",
      value: "{{ 'DOWN' }}",
      sub: "{{ 'internet link' }}",
      icon: "{{ 'mdi:fan' }}",
      icon_color: "{{ '#ffb000' }}",
      icon_anim: "{{ 'spin' }}",
    };
    const text = (card: HTMLElement, sel: string) =>
      card.shadowRoot!.querySelector(sel)!.textContent.trim();

    it('renders every templated option from its subscription', async () => {
      const { connection, subs } = mockConnection();
      const card = await mount(
        { entity: 'sensor.x', ...T } as Partial<BoberTileConfig>,
        hass({ 'sensor.x': ent('on') }, { connection }),
      );
      await flush();
      expect([...subs.keys()].sort()).toEqual(Object.values(T).sort());
      const results: Record<string, string> = {
        label: 'WAN',
        level: 'bad',
        value: 'DOWN',
        sub: 'internet link',
        icon: 'mdi:fan',
        icon_color: '#ffb000',
        icon_anim: 'spin',
      };
      for (const [key, tpl] of Object.entries(T)) subs.get(tpl)!({ result: results[key] });
      await card.updateComplete;
      expect(text(card, '.label')).toBe('WAN');
      expect(text(card, '.tag')).toBe('● FAIL');
      expect(card.shadowRoot!.querySelector('ha-card')!.classList).toContain('level-bad');
      expect(text(card, '.value')).toBe('DOWN');
      expect(card.shadowRoot!.querySelector('.value')!.classList).toContain('r');
      expect(text(card, '.sub')).toBe('internet link');
      const icon = card.shadowRoot!.querySelector<HTMLElement>('ha-icon')!;
      expect((icon as unknown as { icon: string }).icon).toBe('mdi:fan');
      expect(icon.classList).toContain('spin');
      expect(icon.style.color).toBe('#ffb000');
    });

    it('unsubscribes a template that a new config drops', async () => {
      const unsub = vi.fn(() => Promise.resolve());
      const subscribe = vi.fn(() => Promise.resolve(unsub));
      const connection = { subscribeMessage: subscribe } as unknown as HassConnection;
      const card = await mount(
        { entity: 'sensor.x', value: T.value },
        hass({ 'sensor.x': ent('1') }, { connection }),
      );
      await flush();
      expect(subscribe).toHaveBeenCalledTimes(1);
      card.setConfig({ type: 'custom:bober-terminal-tile', entity: 'sensor.x', value: 'PLAIN' });
      await card.updateComplete;
      await flush();
      expect(unsub).toHaveBeenCalledTimes(1);
      expect(subscribe).toHaveBeenCalledTimes(1);
      expect(text(card, '.value')).toBe('PLAIN');
    });

    it('treats an unknown level result as off and accepts a level template', async () => {
      const { connection, subs } = mockConnection();
      const el = new BoberTileCard();
      expect(() => {
        el.setConfig({ type: 'custom:bober-terminal-tile', level: T.level as never });
      }).not.toThrow();
      const card = await mount(
        { entity: 'sensor.x', level: T.level as never },
        hass({ 'sensor.x': ent('1') }, { connection }),
      );
      await flush();
      subs.get(T.level)!({ result: 'purple' });
      await card.updateComplete;
      expect(text(card, '.tag')).toBe('● N/A');
    });

    it('shows nothing for a template before its first result, without hass.connection too', async () => {
      const card = await mount(
        { entity: 'sensor.x', value: T.value },
        hass({ 'sensor.x': ent('1') }),
      );
      expect(text(card, '.value')).toBe('');
      expect(card.shadowRoot!.querySelector('ha-icon')).toBeNull();
    });
  });

  it('stub type is custom:bober-terminal-tile', () => {
    expect(BoberTileCard.getStubConfig(hass({})).type).toBe('custom:bober-terminal-tile');
  });
});
