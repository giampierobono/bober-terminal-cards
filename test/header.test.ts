import { afterEach, describe, expect, it, vi } from 'vitest';

import {
  BoberHeaderCard,
  type BoberHeaderConfig,
  headerHealthy,
  headerIssues,
} from '../src/cards/header';
import type { HassConnection, HassEntity } from '../src/shared/types';
import { collectActions, ent, flush, haCard, hass, mountCard } from './helpers';

const cfg = (c: Partial<BoberHeaderConfig>): BoberHeaderConfig => ({
  type: 'bober-terminal-header',
  ...c,
});
const states = (s: Record<string, string>): Record<string, HassEntity> =>
  Object.fromEntries(Object.entries(s).map(([id, v]) => [id, ent(v, {}, id)]));
const h = (s: Record<string, string>) => hass(states(s));

/** Every `.sweep` element in the document, searched through the cards' shadow roots. */
function sweeps(): Element[] {
  return [...document.querySelectorAll('bober-terminal-header')].flatMap((el) => [
    ...(el.shadowRoot?.querySelectorAll('.sweep') ?? []),
  ]);
}

afterEach(() => {
  document.body.replaceChildren();
  vi.useRealTimers();
  vi.restoreAllMocks();
});

type Callback = (msg: unknown) => void;

/** A mocked `hass.connection` whose subscriptions resolve with an unsubscribe spy. */
function mockConnection() {
  const subs: { cb: Callback; template: unknown; unsub: ReturnType<typeof vi.fn> }[] = [];
  const connection: HassConnection = {
    subscribeMessage: (cb: Callback, msg: Record<string, unknown>) => {
      const unsub = vi.fn(() => Promise.resolve());
      subs.push({ cb, template: msg.template, unsub });
      return Promise.resolve(unsub);
    },
  };
  return { connection, subs };
}

describe('headerIssues', () => {
  it('checks: entity must be in state ok (default on)', () => {
    const c = cfg({ checks: [{ entity: 'binary_sensor.a', message: 'A DOWN' }] });
    expect(headerIssues(h({ 'binary_sensor.a': 'off' }), c)).toEqual(['A DOWN']);
    expect(headerIssues(h({ 'binary_sensor.a': 'on' }), c)).toEqual([]);
    const home = cfg({ checks: [{ entity: 'person.a', ok: 'home', message: 'AWAY' }] });
    expect(headerIssues(h({ 'person.a': 'home' }), home)).toEqual([]);
    expect(headerIssues(h({ 'person.a': 'on' }), home)).toEqual(['AWAY']);
  });

  it('checks with bad: message only in a bad state; entity id without message', () => {
    const c = cfg({ checks: [{ entity: 'sensor.s', bad: ['problem'], message: 'S BAD' }] });
    expect(headerIssues(h({ 'sensor.s': 'ok' }), c)).toEqual([]);
    expect(headerIssues(h({ 'sensor.s': 'problem' }), c)).toEqual(['S BAD']);
    expect(
      headerIssues(h({ 'sensor.s': 'off' }), cfg({ checks: [{ entity: 'sensor.s' }] })),
    ).toEqual(['sensor.s']);
  });

  it('matches YAML 1.1 booleans in ok and bad', () => {
    const c = cfg({
      checks: [
        { entity: 'switch.a', ok: false, message: 'A' },
        { entity: 'switch.b', bad: [true], message: 'B' },
      ],
    } as unknown as Partial<BoberHeaderConfig>);
    expect(headerIssues(h({ 'switch.a': 'off', 'switch.b': 'off' }), c)).toEqual([]);
    expect(headerIssues(h({ 'switch.a': 'on', 'switch.b': 'on' }), c)).toEqual(['A', 'B']);
  });

  it('limits: max is inclusive, non-numeric is ignored', () => {
    const c = cfg({ limits: [{ entity: 'sensor.t', max: 30, message: 'HOT' }] });
    expect(headerIssues(h({ 'sensor.t': '30' }), c)).toEqual(['HOT']);
    expect(headerIssues(h({ 'sensor.t': '29.9' }), c)).toEqual([]);
    expect(headerIssues(h({ 'sensor.t': 'unavailable' }), c)).toEqual([]);
    expect(headerIssues(h({}), c)).toEqual([]);
  });

  it('limits: min from another entity plus offset', () => {
    const c = cfg({
      limits: [{ entity: 'sensor.h', min_entity: 'number.target', offset: -2, message: 'LOW' }],
    });
    expect(headerIssues(h({ 'sensor.h': '18', 'number.target': '20' }), c)).toEqual(['LOW']);
    expect(headerIssues(h({ 'sensor.h': '18.5', 'number.target': '20' }), c)).toEqual([]);
    expect(headerIssues(h({ 'sensor.h': '1', 'number.target': 'unknown' }), c)).toEqual([]);
    const hi = cfg({ limits: [{ entity: 'sensor.h', max_entity: 'number.target', min: 5 }] });
    expect(headerIssues(h({ 'sensor.h': '20', 'number.target': '20' }), hi)).toEqual(['sensor.h']);
    expect(headerIssues(h({ 'sensor.h': '5', 'number.target': '20' }), hi)).toEqual(['sensor.h']);
    expect(headerIssues(h({ 'sensor.h': '6', 'number.target': '20' }), hi)).toEqual([]);
  });

  it('problems_entity: FAULT unless none/unknown/unavailable/empty', () => {
    const c = cfg({ problems_entity: 'sensor.p' });
    expect(headerIssues(h({ 'sensor.p': 'disk full' }), c)).toEqual(['FAULT: DISK FULL']);
    for (const s of ['none', 'unknown', 'unavailable', '']) {
      expect(headerIssues(h({ 'sensor.p': s }), c)).toEqual([]);
    }
    expect(headerIssues(h({}), c)).toEqual([]);
  });

  it('skips empty list items and returns nothing without hass states', () => {
    const c = cfg({ checks: [null], limits: [null] } as unknown as Partial<BoberHeaderConfig>);
    expect(headerIssues(h({}), c)).toEqual([]);
  });
});

describe('headerHealthy', () => {
  it('is healthy without a health entity or when it is on', () => {
    expect(headerHealthy(h({}), cfg({}))).toBe(true);
    expect(
      headerHealthy(h({ 'binary_sensor.h': 'on' }), cfg({ health_entity: 'binary_sensor.h' })),
    ).toBe(true);
    expect(
      headerHealthy(h({ 'binary_sensor.h': 'off' }), cfg({ health_entity: 'binary_sensor.h' })),
    ).toBe(false);
    expect(headerHealthy(h({}), cfg({ health_entity: 'binary_sensor.h' }))).toBe(false);
  });
});

describe('bober-terminal-header', () => {
  const text = (card: HTMLElement, sel: string) =>
    card.shadowRoot!.querySelector(sel)!.textContent.replace(/\s+/g, ' ').trim();

  it('renders the defaults and the OK verdict', async () => {
    const card = await mountCard<BoberHeaderCard>('bober-terminal-header', {}, h({}));
    expect(text(card, '.top')).toBe('BOBER TERMINAL');
    expect(text(card, '.prompt')).toBe('bober@home:~$ ./status█');
    expect(card.shadowRoot!.querySelector('.prompt .blink')).not.toBeNull();
    expect(text(card, '.verdict')).toBe('[ OK ] ALL SYSTEMS NOMINAL');
    expect(card.shadowRoot!.querySelector('.verdict .g')!.textContent).toBe('[ OK ]');
    expect(haCard(card).classList.contains('bad')).toBe(false);
    expect(card.getGridOptions()).toEqual({ columns: 'full', rows: 'auto' });
  });

  it('renders prompt, command, tagline and meta', async () => {
    const card = await mountCard<BoberHeaderCard>(
      'bober-terminal-header',
      { prompt: 'root@house:~#', command: './home', tagline: 'HOUSE', meta: 'SUNNY' },
      h({}),
    );
    expect(text(card, '.top')).toBe('HOUSE SUNNY');
    expect(text(card, '.prompt')).toBe('root@house:~# ./home█');
  });

  it('renders the anomaly verdict with joined issues, border not red without health', async () => {
    const card = await mountCard<BoberHeaderCard>(
      'bober-terminal-header',
      {
        checks: [
          { entity: 'binary_sensor.a', message: 'WAN DOWN' },
          { entity: 'binary_sensor.b', message: 'VPN DOWN' },
        ],
      },
      h({ 'binary_sensor.a': 'off', 'binary_sensor.b': 'off' }),
    );
    expect(text(card, '.verdict')).toBe('[ !! ] ANOMALY DETECTED WAN DOWN · VPN DOWN');
    expect(card.shadowRoot!.querySelector('.verdict .alarm')!.textContent).toBe(
      '[ !! ] ANOMALY DETECTED',
    );
    expect(haCard(card).classList.contains('bad')).toBe(false);
  });

  it('turns the border red only when health_entity is set and not on', async () => {
    const issue = {
      checks: [{ entity: 'binary_sensor.a', message: 'WAN DOWN' }],
      limits: [{ entity: 'sensor.t', max: 30, message: 'HOT' }],
    };
    const healthy = await mountCard<BoberHeaderCard>(
      'bober-terminal-header',
      { ...issue, health_entity: 'binary_sensor.h' },
      h({ 'binary_sensor.a': 'off', 'sensor.t': '40', 'binary_sensor.h': 'on' }),
    );
    expect(text(healthy, '.verdict')).toContain('ANOMALY DETECTED');
    expect(haCard(healthy).classList.contains('bad')).toBe(false);
    const sick = await mountCard<BoberHeaderCard>(
      'bober-terminal-header',
      { ...issue, health_entity: 'binary_sensor.h' },
      h({ 'binary_sensor.a': 'on', 'sensor.t': '20', 'binary_sensor.h': 'off' }),
    );
    expect(haCard(sick).classList.contains('bad')).toBe(true);
  });

  it('keeps the border when health_entity is set but missing, the verdict still fails', async () => {
    const card = await mountCard<BoberHeaderCard>(
      'bober-terminal-header',
      { health_entity: 'binary_sensor.gone' },
      h({}),
    );
    expect(text(card, '.verdict')).toBe('[ !! ] ANOMALY DETECTED HEALTH CHECK FAILED');
    expect(haCard(card).classList.contains('bad')).toBe(false);
  });

  it('shows HEALTH CHECK FAILED when health is off without issues', async () => {
    const card = await mountCard<BoberHeaderCard>(
      'bober-terminal-header',
      { health_entity: 'binary_sensor.h' },
      h({ 'binary_sensor.h': 'off' }),
    );
    expect(text(card, '.verdict')).toBe('[ !! ] ANOMALY DETECTED HEALTH CHECK FAILED');
    expect(haCard(card).classList.contains('bad')).toBe(true);
  });

  it('shows the clock timestamp, ticking every second, and uptime only when set', async () => {
    vi.useFakeTimers({ toFake: ['Date', 'setInterval', 'clearInterval'] });
    vi.setSystemTime(new Date(2026, 10, 29, 9, 5, 7));
    const card = await mountCard<BoberHeaderCard>('bober-terminal-header', {}, h({}));
    expect(text(card, '.stamp')).toBe('11/29/2026, 9:05:07 AM');
    vi.advanceTimersByTime(1000);
    await card.updateComplete;
    expect(text(card, '.stamp')).toBe('11/29/2026, 9:05:08 AM');

    const up = await mountCard<BoberHeaderCard>(
      'bober-terminal-header',
      { uptime_entity: 'sensor.up' },
      h({ 'sensor.up': '3d 4h' }),
    );
    expect(text(up, '.stamp')).toBe('UPTIME 3d 4h · 11/29/2026, 9:05:08 AM');
    expect(up.shadowRoot!.querySelector('.stamp .c')!.textContent).toBe('3d 4h');
  });

  it('shows the timestamp in the date and time format of the profile', async () => {
    vi.useFakeTimers({ toFake: ['Date', 'setInterval', 'clearInterval'] });
    vi.setSystemTime(new Date(2026, 10, 30, 14, 5, 9));
    const stamp = async (locale: Record<string, unknown>) => {
      const card = await mountCard<BoberHeaderCard>(
        'bober-terminal-header',
        {},
        hass(states({}), { locale: { language: 'it', ...locale } }),
      );
      return text(card, '.stamp');
    };
    expect(await stamp({})).toBe('30/11/2026 14:05:09');
    expect(await stamp({ language: 'en-US', time_format: '12' })).toBe('11/30/2026, 2:05:09 PM');
    expect(await stamp({ date_format: 'YMD', time_format: '12' })).toBe('2026/11/30 2:05:09 PM');
  });

  it('keeps the stamp on one line', () => {
    const css = (BoberHeaderCard.styles as { cssText: string }[]).map((s) => s.cssText).join('\n');
    expect(css).toMatch(/\.stamp\s*\{[^}]*white-space:\s*nowrap/);
  });

  it('draws exactly one sweep for two headers and hands it over on disconnect', async () => {
    const a = await mountCard<BoberHeaderCard>('bober-terminal-header', {}, h({}));
    const b = await mountCard<BoberHeaderCard>('bober-terminal-header', {}, h({}));
    expect(sweeps().length).toBe(1);
    expect(a.shadowRoot!.querySelector('.sweep')).not.toBeNull();
    a.remove();
    await b.updateComplete;
    expect(sweeps().length).toBe(1);
    expect(b.shadowRoot!.querySelector('.sweep')).not.toBeNull();
    document.body.appendChild(a);
    await a.updateComplete;
    expect(sweeps().length).toBe(1);
    expect(b.shadowRoot!.querySelector('.sweep')).not.toBeNull();
  });

  it('sweep: false draws none and never takes ownership', async () => {
    const a = await mountCard<BoberHeaderCard>('bober-terminal-header', { sweep: false }, h({}));
    expect(sweeps().length).toBe(0);
    const b = await mountCard<BoberHeaderCard>('bober-terminal-header', {}, h({}));
    expect(sweeps().length).toBe(1);
    expect(b.shadowRoot!.querySelector('.sweep')).not.toBeNull();
    // Turning the sweep off on the owner hands it to nobody else here.
    b.setConfig({ type: 'bober-terminal-header', sweep: false });
    await b.updateComplete;
    expect(sweeps().length).toBe(0);
    a.setConfig({ type: 'bober-terminal-header' });
    await a.updateComplete;
    expect(sweeps().length).toBe(1);
  });

  it('keeps the host and ha-card out of content-visibility containment', () => {
    const css = (BoberHeaderCard.styles as { cssText?: string }[])
      .flat(Infinity as 1)
      .map((s) => s.cssText ?? '')
      .join('\n');
    const header = css.slice(css.lastIndexOf(':host'));
    expect(header).toMatch(/:host\s*\{[^}]*content-visibility:\s*visible/);
    expect(css).toMatch(/ha-card\s*\{[^}]*content-visibility:\s*visible/);
    expect(css).toMatch(/\.sweep\s*\{[^}]*position:\s*fixed/);
  });

  it('watches every entity it reads', async () => {
    const card = await mountCard<BoberHeaderCard>(
      'bober-terminal-header',
      {
        health_entity: 'binary_sensor.h',
        problems_entity: 'sensor.p',
        uptime_entity: 'sensor.up',
        checks: [{ entity: 'binary_sensor.a' }],
        limits: [
          { entity: 'sensor.t', max: 3 },
          { entity: 'sensor.u', min_entity: 'number.lo', max_entity: 'number.hi' },
        ],
      },
      h({}),
    );
    const watched = (card as unknown as { watchedEntities(): string[] }).watchedEntities();
    expect(new Set(watched)).toEqual(
      new Set([
        'binary_sensor.h',
        'sensor.p',
        'sensor.up',
        'binary_sensor.a',
        'sensor.t',
        'sensor.u',
        'number.lo',
        'number.hi',
      ]),
    );
  });

  it('re-renders when a limit bound entity changes, not for unrelated ones', async () => {
    const cfg2 = { limits: [{ entity: 'sensor.h', min_entity: 'number.t', message: 'LOW' }] };
    const card = await mountCard<BoberHeaderCard>(
      'bober-terminal-header',
      cfg2,
      h({ 'sensor.h': '18', 'number.t': '10', 'sensor.z': '1' }),
    );
    expect(text(card, '.verdict')).toBe('[ OK ] ALL SYSTEMS NOMINAL');
    card.hass = h({ 'sensor.h': '18', 'number.t': '10', 'sensor.z': '2' });
    await card.updateComplete;
    const before = card.shadowRoot!.querySelector('.verdict');
    card.hass = h({ 'sensor.h': '18', 'number.t': '20', 'sensor.z': '2' });
    await card.updateComplete;
    expect(card.shadowRoot!.querySelector('.verdict')).toBe(before);
    expect(text(card, '.verdict')).toBe('[ !! ] ANOMALY DETECTED LOW');
  });

  it('has no tap action by default', async () => {
    const card = await mountCard<BoberHeaderCard>('bober-terminal-header', {}, h({}));
    const events = collectActions(card);
    haCard(card).click();
    expect(events.length).toBe(0);
  });

  it('rejects checks or limits that are not lists', () => {
    const card = new BoberHeaderCard();
    expect(() => card.setConfig({ type: 'bober-terminal-header', checks: 'x' } as never)).toThrow(
      'checks must be a list',
    );
    expect(() => card.setConfig({ type: 'bober-terminal-header', limits: {} } as never)).toThrow(
      'limits must be a list',
    );
  });

  describe('meta template', () => {
    const TPL = "{{ states('weather.home') | upper }}";
    const hc = (connection: HassConnection, s: Record<string, string> = {}) =>
      hass(states(s), { connection });
    const meta = (card: HTMLElement) =>
      card.shadowRoot!.querySelector('.top span:last-child')!.textContent;

    it('subscribes once for a template and renders the result', async () => {
      const { connection, subs } = mockConnection();
      const card = await mountCard<BoberHeaderCard>(
        'bober-terminal-header',
        { meta: TPL },
        hc(connection),
      );
      await flush();
      expect(subs.length).toBe(1);
      expect(subs[0].template).toBe(TPL);
      expect(meta(card)).toBe('');
      subs[0].cb({ result: 'SUNNY · 21°C', listeners: {} });
      await card.updateComplete;
      expect(meta(card)).toBe('SUNNY · 21°C');
    });

    it('renders a result that arrives together with an unrelated hass update', async () => {
      const { connection, subs } = mockConnection();
      const card = await mountCard<BoberHeaderCard>(
        'bober-terminal-header',
        { meta: TPL },
        hc(connection),
      );
      await flush();
      card.hass = hc(connection, { 'sensor.z': '2' });
      subs[0].cb({ result: 'RAINY' });
      await card.updateComplete;
      expect(meta(card)).toBe('RAINY');
    });

    it('does not subscribe for plain text or without hass', async () => {
      const { connection, subs } = mockConnection();
      const plain = await mountCard<BoberHeaderCard>(
        'bober-terminal-header',
        { meta: 'SUNNY' },
        hc(connection),
      );
      const bare = await mountCard<BoberHeaderCard>('bober-terminal-header', { meta: TPL });
      await flush();
      expect(subs.length).toBe(0);
      expect(meta(plain)).toBe('SUNNY');
      expect(meta(bare)).toBe('');
    });

    it('an error result gives an empty meta and one warning', async () => {
      const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
      const { connection, subs } = mockConnection();
      const card = await mountCard<BoberHeaderCard>(
        'bober-terminal-header',
        { meta: TPL },
        hc(connection),
      );
      await flush();
      subs[0].cb({ result: 'SUNNY' });
      subs[0].cb({ error: "'weather' is undefined", level: 'ERROR' });
      await card.updateComplete;
      expect(meta(card)).toBe('');
      expect(warn).toHaveBeenCalledTimes(1);
    });

    it('a WARNING event keeps the rendered meta', async () => {
      vi.spyOn(console, 'warn').mockImplementation(() => undefined);
      const { connection, subs } = mockConnection();
      const card = await mountCard<BoberHeaderCard>(
        'bober-terminal-header',
        { meta: TPL },
        hc(connection),
      );
      await flush();
      subs[0].cb({ result: 'SUNNY' });
      subs[0].cb({ error: "'x' is undefined", level: 'WARNING' });
      await card.updateComplete;
      expect(meta(card)).toBe('SUNNY');
    });

    it('unsubscribes on disconnect', async () => {
      const { connection, subs } = mockConnection();
      const card = await mountCard<BoberHeaderCard>(
        'bober-terminal-header',
        { meta: TPL },
        hc(connection),
      );
      await flush();
      card.remove();
      expect(subs[0].unsub).toHaveBeenCalledTimes(1);
    });

    it('a change from template A to B unsubscribes A and subscribes B', async () => {
      const { connection, subs } = mockConnection();
      const card = await mountCard<BoberHeaderCard>(
        'bober-terminal-header',
        { meta: '{{ "A" }}' },
        hc(connection),
      );
      await flush();
      subs[0].cb({ result: 'A' });
      card.setConfig({ type: 'bober-terminal-header', meta: '{{ "B" }}' });
      await card.updateComplete;
      await flush();
      expect(subs[0].unsub).toHaveBeenCalledTimes(1);
      expect(subs.map((s) => s.template)).toEqual(['{{ "A" }}', '{{ "B" }}']);
      subs[1].cb({ result: 'B' });
      await card.updateComplete;
      expect(meta(card)).toBe('B');
    });

    it('ten hass updates leave one subscription and do not re-render', async () => {
      // The 1 s clock must not tick into the render count.
      vi.useFakeTimers({ toFake: ['setInterval', 'clearInterval'] });
      const { connection, subs } = mockConnection();
      const card = await mountCard<BoberHeaderCard>(
        'bober-terminal-header',
        { meta: TPL },
        hc(connection),
      );
      await flush();
      const render = vi.spyOn(card as unknown as { renderBody(): unknown }, 'renderBody');
      for (let i = 0; i < 10; i++) {
        card.hass = hc(connection, { 'sensor.z': String(i) });
        await card.updateComplete;
      }
      expect(subs.length).toBe(1);
      expect(subs[0].unsub).not.toHaveBeenCalled();
      expect(render).not.toHaveBeenCalled();
    });
  });

  it('editor lists the scalar options with a YAML helper', () => {
    const form = BoberHeaderCard.getConfigForm();
    expect(form.schema.map((s) => s.name)).toEqual([
      'prompt',
      'command',
      'tagline',
      'meta',
      'health_entity',
      'problems_entity',
      'uptime_entity',
      'sweep',
    ]);
    expect(form.schema[4].selector).toEqual({ entity: {} });
    expect(form.schema[7].selector).toEqual({ boolean: {} });
    expect(form.computeHelper!({ name: 'prompt' })).toMatch(/YAML/);
    expect(form.computeHelper!({ name: 'command' })).toBeUndefined();
    expect(BoberHeaderCard.getStubConfig(h({ 'binary_sensor.ok': 'on' }))).toEqual({
      type: 'custom:bober-terminal-header',
      health_entity: 'binary_sensor.ok',
    });
  });
});
