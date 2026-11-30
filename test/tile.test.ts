import { afterEach, describe, expect, it, vi } from 'vitest';

import { BoberTileCard, type BoberTileConfig, resolveLevel } from '../src/cards/tile';
import type { HassConnection, HomeAssistant } from '../src/shared/types';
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
    const c = { type: 'bober-terminal-tile', entity: 'sensor.x', ...cfg } as BoberTileConfig;
    expect(resolveLevel(c, ent(state))).toBe(level);
  });

  it('ignores a threshold set to null (an empty YAML value)', () => {
    const c = {
      type: 'bober-terminal-tile',
      entity: 'sensor.x',
      warn: null,
      bad: 90,
    } as unknown as BoberTileConfig;
    expect(resolveLevel(c, ent('5'))).toBe('ok');
    expect(resolveLevel(c, ent('95'))).toBe('bad');
    const inv = { ...c, invert: true, warn: 20, bad: null } as unknown as BoberTileConfig;
    expect(resolveLevel(inv, ent('5'))).toBe('warn');
    expect(resolveLevel(inv, ent('-5'))).toBe('warn');
  });

  it('matches YAML 1.1 booleans and numbers in state lists', () => {
    const c = {
      type: 'bober-terminal-tile',
      entity: 'sensor.x',
      bad_states: [true, 3],
      good_states: [false],
    } as unknown as BoberTileConfig;
    expect(resolveLevel(c, ent('on'))).toBe('bad');
    expect(resolveLevel(c, ent('3'))).toBe('bad');
    expect(resolveLevel(c, ent('off'))).toBe('ok');
  });

  it('is ok without entity and off when entity is missing', () => {
    expect(resolveLevel({ type: 'bober-terminal-tile' })).toBe('ok');
    expect(resolveLevel({ type: 'bober-terminal-tile', entity: 'sensor.x' }, undefined)).toBe(
      'off',
    );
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

  it('rejects an invalid level with a readable error', () => {
    const el = new BoberTileCard();
    expect(() =>
      el.setConfig({ type: 'custom:bober-terminal-tile', level: 'red' } as never),
    ).toThrow('level must be one of ok, warn, bad, off (got "red")');
    expect(() => el.setConfig({ type: 'custom:bober-terminal-tile', level: 'bad' })).not.toThrow();
  });

  it('edits icon_color as text right after the icon', () => {
    const schema = BoberTileCard.getConfigForm().schema;
    const i = schema.findIndex((f) => f.name === 'icon');
    expect(schema[i + 1]).toEqual({ name: 'icon_color', selector: { text: {} } });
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

    it('opens no subscription for a plain config', async () => {
      const subscribe = vi.fn(() => Promise.resolve(() => Promise.resolve()));
      const connection = { subscribeMessage: subscribe } as unknown as HassConnection;
      await mount(
        { entity: 'sensor.x', label: 'L', value: 'V', sub: 'S', level: 'ok', icon: 'mdi:fan' },
        hass({ 'sensor.x': ent('1') }, { connection }),
      );
      await flush();
      expect(subscribe).not.toHaveBeenCalled();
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

  it('exposes sizes', async () => {
    const card = await mount({}, hass({}));
    expect(card.getCardSize()).toBe(2);
    expect(card.getGridOptions()).toEqual({ columns: 6, rows: 2 });
  });
});
