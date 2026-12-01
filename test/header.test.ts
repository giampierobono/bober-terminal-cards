import type { HassConnection, HassEntity } from 'bober-core/types';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { BoberHeaderCard, issueText } from '../src/cards/header';
import { collectActions, ent, flush, haCard, hass, mountCard } from './helpers';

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

describe('issueText', () => {
  it('shows messages as they are and the fault upper-cased', () => {
    expect(issueText({ kind: 'check', text: 'WAN DOWN' })).toBe('WAN DOWN');
    expect(issueText({ kind: 'limit', text: 'sensor.h' })).toBe('sensor.h');
    expect(issueText({ kind: 'fault', state: 'disk full' })).toBe('FAULT: DISK FULL');
  });
});

describe('bober-terminal-header', () => {
  it('stub type is custom:bober-terminal-header', () => {
    expect(BoberHeaderCard.getStubConfig(h({})).type).toBe('custom:bober-terminal-header');
  });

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

  it('upper-cases the stamp of a locale with a lower-case day period', async () => {
    vi.useFakeTimers({ toFake: ['Date', 'setInterval', 'clearInterval'] });
    vi.setSystemTime(new Date(2026, 10, 30, 14, 5, 9));
    const card = await mountCard<BoberHeaderCard>(
      'bober-terminal-header',
      {},
      hass(states({}), { locale: { language: 'es', time_format: '12' } }),
    );
    expect(text(card, '.stamp')).toBe('30/11/2026 2:05:09 P. M.');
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
  });
});
