import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { BoberClockCard, type BoberClockConfig, formatClock } from '../src/cards/clock';
import type { HassConnection, HomeAssistant } from '../src/shared/types';
import { collectActions, ent, haCard, hass, mountCard, root } from './helpers';

const NIGHT = 'input_boolean.night';

const mount = (config: Partial<BoberClockConfig>, h: HomeAssistant = hass({})) =>
  mountCard<BoberClockCard>('bober-terminal-clock', config, h);

const night = (state: string) => hass({ [NIGHT]: ent(state, {}, NIGHT) });

const text = (card: HTMLElement, sel: string) => root(card).querySelector(sel)?.textContent ?? null;

const cssText = () =>
  (BoberClockCard.styles as { cssText?: string }[])
    .flat(Infinity as 1)
    .map((s) => s.cssText ?? '')
    .join('\n');

type Callback = (msg: unknown) => void;

/** A mocked `hass.connection`: one callback per subscribed template. */
function mockConnection() {
  const subs = new Map<string, Callback>();
  const subscribe = vi.fn((cb: Callback, msg: Record<string, unknown>) => {
    subs.set(msg.template as string, cb);
    return Promise.resolve(() => Promise.resolve());
  });
  const connection = { subscribeMessage: subscribe } as unknown as HassConnection;
  return { connection, subs, subscribe };
}

beforeEach(() => {
  vi.useFakeTimers();
  vi.setSystemTime(new Date(2026, 11, 1, 7, 5, 0));
});

afterEach(() => {
  document.body.replaceChildren();
  vi.useRealTimers();
  vi.restoreAllMocks();
});

describe('bober-terminal-clock', () => {
  it('shows the time as HH:mm and the date as weekday, day, month (en-GB)', async () => {
    const card = await mount({});
    expect(text(card, '.time')).toBe('07:05');
    expect(text(card, '.date')).toBe('Tue 1 December');
  });

  it('uppercases the date in CSS and keeps the source sizes', () => {
    const css = cssText();
    expect(css).toMatch(/\.date\s*\{[^}]*text-transform:\s*uppercase/);
    expect(css).toMatch(/\.date\s*\{[^}]*font-size:\s*22px/);
    expect(css).toMatch(/\.body\s*\{[^}]*font-size:\s*22px/);
  });

  it('ticks every 10 s', async () => {
    const card = await mount({});
    vi.setSystemTime(new Date(2026, 11, 1, 7, 6, 0));
    await vi.advanceTimersByTimeAsync(10_000);
    await card.updateComplete;
    expect(text(card, '.time')).toBe('07:06');
  });

  it('applies time_format and date_format', async () => {
    const card = await mount({ time_format: 'h:mm A', date_format: 'dddd D MMM YYYY' });
    expect(text(card, '.time')).toBe('7:05 AM');
    expect(text(card, '.date')).toBe('Tuesday 1 Dec 2026');
  });

  it('renders a body template through renderMarkup', async () => {
    const { connection, subs } = mockConnection();
    const tpl = '{{ states("sensor.t") }}';
    const card = await mount({ body: tpl }, hass({}, { connection }));
    await vi.advanceTimersByTimeAsync(0);
    subs.get(tpl)!({ result: '<span class="g">21°</span><img src=x onerror="alert(1)">' });
    await card.updateComplete;
    expect(root(card).querySelector('.body span.g')!.textContent).toBe('21°');
    expect(root(card).querySelector('.body img')).toBeNull();
  });

  it('renders a plain body as markup', async () => {
    const card = await mount({ body: '<div><span class="d">INT </span>20°</div>' });
    expect(root(card).querySelector('.body span.d')!.textContent).toBe('INT ');
  });

  it('watches night_entity; unrelated entities do not re-render', async () => {
    const h = hass({ [NIGHT]: ent('off', {}, NIGHT), 'sensor.y': ent('1', {}, 'sensor.y') });
    const card = await mount({ night_entity: NIGHT }, h);
    const spy = vi.spyOn(card as unknown as { renderBody: () => unknown }, 'renderBody');
    card.hass = hass({ ...h.states, 'sensor.y': ent('2', {}, 'sensor.y') });
    await card.updateComplete;
    expect(spy).not.toHaveBeenCalled();
    card.hass = hass({ ...h.states, [NIGHT]: ent('on', {}, NIGHT) });
    await card.updateComplete;
    expect(spy).toHaveBeenCalledTimes(1);
    expect((card as unknown as { watchedEntities(): string[] }).watchedEntities()).toEqual([NIGHT]);
    const bare = await mount({});
    expect((bare as unknown as { watchedEntities(): string[] }).watchedEntities()).toEqual([]);
  });

  it('rejects non-string formats and accepts null', () => {
    const set = (c: Record<string, unknown>) => () =>
      new BoberClockCard().setConfig({ type: 'bober-terminal-clock', ...c });
    expect(set({ time_format: 5 })).toThrow('bober-terminal-clock: time_format must be text');
    expect(set({ date_format: ['x'] })).toThrow('bober-terminal-clock: date_format must be text');
    expect(set({ time_format: null, date_format: null })).not.toThrow();
  });

  it('keeps the host and ha-card out of containment, and fills the cell', async () => {
    const css = cssText();
    const own = css.slice(css.lastIndexOf(':host'));
    expect(own).toMatch(/:host\s*\{[^}]*content-visibility:\s*visible/);
    expect(own).toMatch(/:host\s*\{[^}]*contain:\s*none/);
    expect(css).toMatch(/ha-card\s*\{[^}]*content-visibility:\s*visible/);
    const card = await mount({});
    expect(card.hasAttribute('data-bober-fill')).toBe(true);
  });
});

describe('time sizing', () => {
  it('sizes the time to its cell: container on .wrap only, never on host or ha-card', () => {
    const css = cssText();
    expect(css).toMatch(/\.wrap\s*\{[^}]*container-type:\s*inline-size/);
    expect(css).toMatch(
      /\.time\s*\{[^}]*font-size:\s*clamp\(36px,\s*min\(6\.5vw,\s*30cqw\),\s*110px\)/,
    );
    // A container on the host or ha-card would trap the fixed night overlay.
    expect(css).not.toMatch(/(:host|ha-card)\s*\{[^}]*container-type/);
  });
});

describe('night overlay (Review Focus 4)', () => {
  it('is a fixed full-screen layer showing the time while the entity is on', async () => {
    const card = await mount({ night_entity: NIGHT }, night('on'));
    const el = root(card).querySelector<HTMLElement>('.night')!;
    expect(el).not.toBeNull();
    expect(el.textContent.trim()).toBe('07:05');
    const css = cssText();
    expect(css).toMatch(/\.night\s*\{[^}]*position:\s*fixed/);
    expect(css).toMatch(/\.night\s*\{[^}]*inset:\s*0/);
    expect(css).toMatch(/\.night\s*\{[^}]*z-index:\s*1000/);
    expect(css).toMatch(/\.night-time\s*\{[^}]*font-size:\s*120px/);
    expect(css).toMatch(/\.night-time\s*\{[^}]*color:\s*#1d3a2e/);
    expect(css).toMatch(/\.night-time\s*\{[^}]*text-shadow:\s*none/);
    // Outside ha-card: no containment or overflow of the card can clip it.
    expect(haCard(card).contains(el)).toBe(false);
  });

  it('is absent without night_entity or while it is off', async () => {
    expect(root(await mount({})).querySelector('.night')).toBeNull();
    expect(root(await mount({ night_entity: NIGHT }, night('off'))).querySelector('.night')).toBe(
      null,
    );
  });

  it('hides on tap for 60 s, then comes back while the entity is still on', async () => {
    const card = await mount({ night_entity: NIGHT }, night('on'));
    root(card).querySelector<HTMLElement>('.night')!.click();
    await card.updateComplete;
    expect(root(card).querySelector('.night')).toBeNull();
    await vi.advanceTimersByTimeAsync(59_000);
    await card.updateComplete;
    expect(root(card).querySelector('.night')).toBeNull();
    await vi.advanceTimersByTimeAsync(1_000);
    await card.updateComplete;
    expect(root(card).querySelector('.night')).not.toBeNull();
  });

  it('hides on Enter as well', async () => {
    const card = await mount({ night_entity: NIGHT }, night('on'));
    const el = root(card).querySelector<HTMLElement>('.night')!;
    el.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
    await card.updateComplete;
    expect(root(card).querySelector('.night')).toBeNull();
  });

  it('goes away at once when the entity turns off, and the pending timeout is cleared', async () => {
    const card = await mount({ night_entity: NIGHT }, night('on'));
    card.hass = night('off');
    await card.updateComplete;
    expect(root(card).querySelector('.night')).toBeNull();
    // Hidden by a tap, then off: the next `on` shows it at once.
    card.hass = night('on');
    await card.updateComplete;
    root(card).querySelector<HTMLElement>('.night')!.click();
    await card.updateComplete;
    const clear = vi.spyOn(globalThis, 'clearTimeout');
    card.hass = night('off');
    await card.updateComplete;
    expect(clear).toHaveBeenCalled();
    card.hass = night('on');
    await card.updateComplete;
    expect(root(card).querySelector('.night')).not.toBeNull();
  });

  it('carries data-bober-own-action, so the card action does not fire', async () => {
    const card = await mount(
      { night_entity: NIGHT, tap_action: { action: 'toggle' } },
      night('on'),
    );
    const actions = collectActions(card);
    const el = root(card).querySelector<HTMLElement>('.night')!;
    expect(el.hasAttribute('data-bober-own-action')).toBe(true);
    el.click();
    await card.updateComplete;
    expect(actions).toHaveLength(0);
  });

  it('disconnecting clears the clock interval and the hide timeout', async () => {
    const card = await mount({ night_entity: NIGHT }, night('on'));
    root(card).querySelector<HTMLElement>('.night')!.click();
    await card.updateComplete;
    const clearT = vi.spyOn(globalThis, 'clearTimeout');
    const clearI = vi.spyOn(globalThis, 'clearInterval');
    card.remove();
    expect(clearT).toHaveBeenCalled();
    expect(clearI).toHaveBeenCalled();
    expect(vi.getTimerCount()).toBe(0);
    // Reconnected later: the overlay is not stuck hidden.
    document.body.appendChild(card);
    await card.updateComplete;
    expect(root(card).querySelector('.night')).not.toBeNull();
  });
});

describe('formatClock', () => {
  const d = new Date(2026, 11, 1, 17, 5, 9);
  it.each([
    ['HH:mm', '17:05'],
    ['H:mm', '17:05'],
    ['hh:mm A', '05:05 PM'],
    ['h:mm', '5:05'],
    ['ddd D MMMM', 'Tue 1 December'],
    ['dddd DD/MM/YYYY', 'Tuesday 01/12/2026'],
    ['D MMM', '1 Dec'],
    ['[at] HH[h]', 'at 17h'],
    ['M', '12'],
  ])('%s -> %s', (fmt, out) => {
    expect(formatClock(d, fmt)).toBe(out);
  });
  it('formats midnight and noon on the 12-hour clock', () => {
    expect(formatClock(new Date(2026, 0, 5, 0, 0), 'h A')).toBe('12 AM');
    expect(formatClock(new Date(2026, 0, 5, 12, 0), 'h A')).toBe('12 PM');
    expect(formatClock(new Date(2026, 0, 5, 0, 0), 'HH')).toBe('00');
  });
});

describe('editor', () => {
  it('edits body, night_entity, time_format and date_format', () => {
    const form = BoberClockCard.getConfigForm();
    expect(form.schema.map((f) => f.name)).toEqual([
      'body',
      'night_entity',
      'time_format',
      'date_format',
    ]);
    const field = (name: string) => form.schema.find((f) => f.name === name)!.selector;
    expect(field('body')).toEqual({ text: { multiline: true } });
    expect(field('night_entity')).toEqual({
      entity: { domain: ['input_boolean', 'binary_sensor'] },
    });
    expect(field('time_format')).toEqual({ text: {} });
    expect(form.computeHelper!({ name: 'body' })).toContain('t-xs t-s');
    expect(form.computeHelper!({ name: 'time_format' })).toContain('HH:mm');
    expect(form.computeHelper!({ name: 'date_format' })).toContain('ddd D MMMM');
  });

  it('stub needs no entity', () => {
    expect(BoberClockCard.getStubConfig()).toEqual({ type: 'custom:bober-terminal-clock' });
  });

  it('exposes sizes', async () => {
    const card = await mount({});
    expect(card.getGridOptions()).toEqual({ columns: 6, rows: 'auto' });
    expect(card.getCardSize()).toBe(5);
  });
});

describe('clock lifecycle', () => {
  it('leaves no hide timeout once the night entity turns off', async () => {
    const card = await mount({ night_entity: NIGHT }, night('on'));
    const baseline = vi.getTimerCount();
    root(card).querySelector<HTMLElement>('.night')!.click();
    await card.updateComplete;
    expect(vi.getTimerCount()).toBe(baseline + 1);
    card.hass = night('off');
    await card.updateComplete;
    expect(vi.getTimerCount()).toBe(baseline);
  });

  it('hides on Space as well', async () => {
    const card = await mount({ night_entity: NIGHT }, night('on'));
    const el = root(card).querySelector<HTMLElement>('.night')!;
    el.dispatchEvent(new KeyboardEvent('keydown', { key: ' ', bubbles: true }));
    await card.updateComplete;
    expect(root(card).querySelector('.night')).toBeNull();
  });

  it('opens no subscription for a plain body', async () => {
    const { connection, subs, subscribe } = mockConnection();
    await mount({ body: 'plain <b>text</b>' }, hass({}, { connection }));
    await vi.advanceTimersByTimeAsync(0);
    expect(subscribe).not.toHaveBeenCalled();
    expect(subs.size).toBe(0);
  });

  it('connects before setConfig without throwing', () => {
    const card = document.createElement('bober-terminal-clock');
    expect(() => document.body.appendChild(card)).not.toThrow();
  });

  it('re-subscribes the body template and restarts the tick on reconnect', async () => {
    const { connection, subscribe } = mockConnection();
    const card = await mount({ body: '{{ 1 }}' }, hass({}, { connection }));
    await vi.advanceTimersByTimeAsync(0);
    expect(subscribe).toHaveBeenCalledTimes(1);
    card.remove();
    expect(vi.getTimerCount()).toBe(0);
    document.body.appendChild(card);
    await card.updateComplete;
    await vi.advanceTimersByTimeAsync(0);
    expect(subscribe).toHaveBeenCalledTimes(2);
    expect(vi.getTimerCount()).toBeGreaterThan(0);
    vi.setSystemTime(new Date(2026, 11, 1, 9, 30, 0));
    await vi.advanceTimersByTimeAsync(10_000);
    await card.updateComplete;
    expect(text(card, '.time')).toBe('09:30');
  });
});
