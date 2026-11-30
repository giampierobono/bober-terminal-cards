import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { BoberEventLogCard, eventLines, lastAgo } from '../src/cards/event-log';
import { ent, hass, mountCard } from './helpers';

afterEach(() => {
  document.body.replaceChildren();
  vi.useRealTimers();
});

const E = 'sensor.event_log';
const states = (events: unknown) => hass({ [E]: ent('ok', { events }, E) });
const mount = (cfg: Record<string, unknown> = {}, h = states([])) =>
  mountCard<BoberEventLogCard>('bober-terminal-event-log', { entity: E, ...cfg }, h);
const q = (el: HTMLElement, sel: string) => [...el.shadowRoot!.querySelectorAll(sel)];
const flat = (el: Element | undefined) => (el?.textContent ?? '').replace(/\s+/g, ' ').trim();

/** Local-time ISO-less string the Date constructor parses as local time. */
const at = (y: number, mo: number, d: number, h = 0, mi = 0, s = 0) =>
  new Date(y, mo, d, h, mi, s).toISOString();

describe('eventLines', () => {
  const t = at(2026, 11, 5, 7, 3, 9);

  it.each([
    ['on', 'g'],
    ['none', 'g'],
    ['home', 'g'],
    ['running', 'g'],
    ['ok', 'g'],
    ['OK', 'g'],
    ['off', 'r'],
    ['unavailable', 'a'],
    ['5', 'a'],
  ])('colours %s as %s', (to, cls) => {
    expect(eventLines([{ t, id: 'light.a', to }], [], 25)[0].cls).toBe(cls);
  });

  it('a numeric to is amber text, never a throw', () => {
    const [l] = eventLines([{ t, id: 'x.a', to: 5 }], [], 25);
    expect(l.to).toBe('5');
    expect(l.cls).toBe('a');
  });

  it('formats numeric from and to with the profile, text untouched', () => {
    const it_ = hass({}, { locale: { language: 'it' } });
    const [l] = eventLines([{ t, id: 'x.a', from: 1234.5, to: 3.4 }], [], 25, it_);
    expect([l.from, l.to]).toEqual(['1.234,5', '3,4']);
    const [m] = eventLines([{ t, id: 'x.a', from: '1234.5', to: 'on' }], [], 25, it_);
    expect([m.from, m.to]).toEqual(['1234.5', 'ON']);
  });

  it('shows the time and the day in the profile', () => {
    const ev = [
      { t: at(2026, 11, 1, 14, 5, 9), id: 'a.b', to: 'on' },
      { t: at(2026, 10, 30, 9, 5, 7), id: 'a.b', to: 'on' },
    ];
    const prof = (locale: Record<string, unknown>) =>
      hass({}, { locale: { language: 'it', ...locale } });
    const it24 = eventLines(ev, [], 25, prof({}));
    expect(it24.map((l) => l.time)).toEqual(['14:05:09', '09:05:07']);
    expect(it24.map((l) => l.daySep)).toEqual(['1 DIC', '30 NOV']);
    const us = eventLines(ev, [], 25, prof({ language: 'en-US', time_format: '12' }));
    expect(us.map((l) => l.time)).toEqual(['2:05:09 PM', '9:05:07 AM']);
    expect(us.map((l) => l.daySep)).toEqual(['1 DEC', '30 NOV']);
    expect(eventLines(ev, [], 25, prof({ time_format: '12' }))[0].time).toBe('2:05:09 PM');
  });

  it('off is dim for a quiet prefix, red otherwise', () => {
    const ev = [
      { t, id: 'binary_sensor.wireguard_phone', to: 'off' },
      { t, id: 'binary_sensor.door', to: 'off' },
    ];
    expect(eventLines(ev, ['binary_sensor.wireguard_'], 25).map((l) => l.cls)).toEqual(['d', 'r']);
  });

  it('labels with name or id, uppercased, whitespace as dots', () => {
    const ev = [
      { t, id: 'a.b', name: 'Front  door lock', to: 'on' },
      { t, id: 'a.c', to: 'on' },
      { t, to: 'on' },
    ];
    expect(eventLines(ev, [], 25).map((l) => l.label)).toEqual(['FRONT.DOOR.LOCK', 'A.C', '?']);
  });

  it('formats HH:MM:SS in local time and from/to uppercased', () => {
    const [l] = eventLines([{ t, id: 'a.b', from: 'off', to: 'on' }], [], 25);
    expect(l.time).toBe('7:03:09 AM');
    expect(l.from).toBe('OFF');
    expect(l.to).toBe('ON');
    expect(eventLines([{ t, id: 'a.b', to: 'on' }], [], 25)[0].from).toBe('—');
  });

  it('adds a day separator only when the day changes', () => {
    const ev = [
      { t: at(2026, 11, 5, 9), id: 'a.b', to: 'on' },
      { t: at(2026, 11, 5, 8), id: 'a.b', to: 'on' },
      { t: at(2026, 11, 4, 23), id: 'a.b', to: 'on' },
    ];
    expect(eventLines(ev, [], 25).map((l) => l.daySep)).toEqual(['5 DEC', undefined, '4 DEC']);
  });

  it('does not repeat the day separator across an invalid line between same-day lines', () => {
    const ev = [
      { t: at(2026, 11, 5, 9), id: 'a.b', to: 'on' },
      { t: 'garbage', id: 'a.b', to: 'on' },
      { t: at(2026, 11, 5, 8), id: 'a.b', to: 'on' },
    ];
    expect(eventLines(ev, [], 25).map((l) => l.daySep)).toEqual(['5 DEC', undefined]);
  });

  it('limits to rows lines', () => {
    const ev = Array.from({ length: 5 }, (_, i) => ({
      t: at(2026, 11, 5, 9, i),
      id: 'a.b',
      to: 'on',
    }));
    expect(eventLines(ev, [], 2)).toHaveLength(2);
  });

  it('drops only the line with an invalid or missing t', () => {
    const ev = [
      { t: 'yesterday', id: 'a.b', to: 'on' },
      { id: 'a.b', to: 'on' },
      { t: 12345, id: 'a.b', to: 'on' },
      { t, id: 'a.keep', to: 'on' },
    ];
    expect(eventLines(ev, [], 25).map((l) => l.label)).toEqual(['A.KEEP']);
  });

  it.each([
    ['a string', 'oops'],
    ['an object', { 0: { t } }],
    ['null', null],
    ['a number', 3],
    ['undefined', undefined],
  ])('events as %s gives no lines', (_n, v) => {
    expect(eventLines(v, [], 25)).toEqual([]);
  });

  it('skips null, numeric, string and array items', () => {
    expect(eventLines([null, 4, 'x', [], { t, id: 'a.b', to: 'on' }], [], 25)).toHaveLength(1);
  });
});

describe('lastAgo', () => {
  const now = new Date(2026, 11, 5, 12, 0, 0).getTime();
  const ago = (min: number) => [{ t: new Date(now - min * 60000).toISOString() }];

  it('reads no events yet without a valid event', () => {
    expect(lastAgo([], now)).toBe('no events yet');
    expect(lastAgo('x', now)).toBe('no events yet');
    expect(lastAgo([{ t: 'bad' }], now)).toBe('no events yet');
  });
  it('uses m, h and d with the source thresholds', () => {
    expect(lastAgo(ago(5), now)).toBe('last 5m ago');
    expect(lastAgo(ago(59), now)).toBe('last 59m ago');
    expect(lastAgo(ago(120), now)).toBe('last 2h ago');
    expect(lastAgo(ago(1439), now)).toBe('last 24h ago');
    expect(lastAgo(ago(3 * 1440), now)).toBe('last 3d ago');
  });
  it('never goes negative for a future event', () => {
    expect(lastAgo(ago(-10), now)).toBe('last 0m ago');
  });
});

describe('time column', () => {
  const logStyle = async (events: unknown, locale: Record<string, unknown>) => {
    const h = hass({ [E]: ent('ok', { events }, E) }, { locale: { language: 'en', ...locale } });
    const card = await mount({}, h);
    const style = card.shadowRoot!.querySelector('.log')!.getAttribute('style') ?? '';
    return /--time-w:\s*([^;]+)/.exec(style)?.[1].trim() ?? '';
  };
  it('is as wide as the longest time of the card, in ch', async () => {
    const ev = [
      { t: at(2026, 11, 5, 23, 5, 7), id: 'a.b', to: 'on' },
      { t: at(2026, 11, 5, 9, 5, 7), id: 'a.b', to: 'off' },
    ];
    expect(await logStyle(ev, { time_format: '12' })).toBe('11ch');
    expect(await logStyle(ev, { time_format: '24' })).toBe('8ch');
    expect(await logStyle([ev[1]], { time_format: '12' })).toBe('10ch');
  });
  it('has a minimum for an empty log', async () => {
    expect(await logStyle([], {})).toBe('8ch');
  });
});

describe('render', () => {
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['Date', 'setInterval', 'clearInterval'] });
    vi.setSystemTime(new Date(2026, 11, 5, 12, 0, 0));
  });
  const EVENTS = [
    { t: at(2026, 11, 5, 11, 55), id: 'binary_sensor.door', name: 'Door', from: 'on', to: 'off' },
    { t: at(2026, 11, 4, 8, 0, 1), id: 'light.a', from: 'off', to: 'on' },
  ];

  it('renders separators, rows, the bad class and the title', async () => {
    const card = await mount({}, states(EVENTS));
    const rows = q(card, '.log .row');
    expect(rows).toHaveLength(2);
    expect(rows[0].classList.contains('bad')).toBe(true);
    expect(rows[1].classList.contains('bad')).toBe(false);
    expect(q(card, '.daysep').map(flat)).toEqual(['── 5 DEC ──', '── 4 DEC ──']);
    expect(flat(rows[0])).toBe('11:55:00 AM DOOR ON → OFF');
    expect(rows[0].querySelector('.arrow .r')!.textContent).toBe('OFF');
    const title = card.shadowRoot!.querySelector('.title')!;
    expect(title.children).toHaveLength(2);
    expect(flat(title.children[0])).toBe('> EVENT.LOG');
    expect(flat(title.children[1])).toBe('2 events · last 5m ago');
  });

  it('uses the title, rows and quiet options; rows null falls back to 25', async () => {
    const many = Array.from({ length: 30 }, (_, i) => ({
      t: at(2026, 11, 5, 10, i),
      id: 'binary_sensor.wireguard_x',
      to: 'off',
    }));
    const card = await mount(
      { title: 'LOG', rows: 3, quiet: ['binary_sensor.wireguard_'] },
      states(many),
    );
    expect(card.shadowRoot!.querySelector('.title b')!.textContent).toBe('> LOG');
    expect(q(card, '.log .row')).toHaveLength(3);
    expect(q(card, '.log .row.bad')).toHaveLength(0);
    const c2 = await mount({ rows: null }, states(many));
    expect(q(c2, '.log .row')).toHaveLength(25);
  });

  it('ticks every minute and disconnecting stops it', async () => {
    const card = await mount({}, states(EVENTS));
    const spy = vi.spyOn(card as unknown as { renderBody(): unknown }, 'renderBody');
    await vi.advanceTimersByTimeAsync(60_000);
    await card.updateComplete;
    expect(spy).toHaveBeenCalledTimes(1);
    expect(flat(card.shadowRoot!.querySelector('.title')!.children[1])).toBe(
      '2 events · last 6m ago',
    );
    card.remove();
    spy.mockClear();
    await vi.advanceTimersByTimeAsync(180_000);
    expect(spy).not.toHaveBeenCalled();
    expect(vi.getTimerCount()).toBe(0);
  });
});

describe('malformed data', () => {
  const EMPTY = 'waiting for the first state change';
  it.each([
    ['a string', 'oops'],
    ['an object', { a: 1 }],
    ['null', null],
    ['a number', 4],
    ['null or numeric items', [null, 3, 'x']],
    ['missing t', [{ id: 'a.b', to: 'on' }]],
    ['non-ISO t', [{ t: 'last tuesday', id: 'a.b', to: 'on' }]],
  ])('events as %s shows the empty line with a blinking cursor', async (_n, v) => {
    const card = await mount({}, states(v));
    expect(card.shadowRoot!.textContent).toContain(EMPTY);
    expect(card.shadowRoot!.querySelector('.blink')!.textContent).toBe('█');
    expect(q(card, '.log .row')).toHaveLength(0);
  });

  it('a missing entity shows the empty line and no events yet', async () => {
    const card = await mount({}, hass({}));
    expect(card.shadowRoot!.textContent).toContain(EMPTY);
    expect(flat(card.shadowRoot!.querySelector('.title')!.children[1])).toBe(
      '0 events · no events yet',
    );
  });

  it('a bad line among good ones drops only that line', async () => {
    const card = await mount(
      {},
      states([{ t: 'x', id: 'a.b', to: 'on' }, null, { t: at(2026, 11, 5, 1), id: 'a.ok', to: 5 }]),
    );
    expect(q(card, '.log .row')).toHaveLength(1);
    expect(card.shadowRoot!.textContent).not.toContain('NaN');
  });
});

describe('css', () => {
  const css = (BoberEventLogCard.styles as unknown as { cssText?: string }[])
    .map((s) => s.cssText ?? '')
    .join('');
  it('scrolls inside a 420px box', () => {
    expect(css).toMatch(/\.log \{\s*max-height: 420px;\s*overflow-y: auto;/);
    expect(css).toMatch(
      /\.log \.row \{\s*grid-template-columns: var\(--time-w, 8ch\) minmax\(0, 1fr\) auto;/,
    );
  });
  it('ports the day separator and arrow cell styles as classes', () => {
    expect(css).toMatch(
      /\.daysep \{\s*font-size: 9\.5px;\s*letter-spacing: 0\.2em;\s*margin: 8px 0 2px;/,
    );
    expect(css).toMatch(/\.arrow \{\s*text-align: right;/);
  });
});

describe('config and watching', () => {
  const make = () =>
    document.createElement('bober-terminal-event-log') as unknown as {
      setConfig(c: unknown): void;
    };
  it('requires entity with a readable error', () => {
    expect(() => {
      make().setConfig({ type: 'bober-terminal-event-log' });
    }).toThrow('entity');
  });
  it.each([
    ['a string', 'x.'],
    ['an object', { a: 1 }],
    ['numbers', [1]],
    ['a number', 3],
  ])('rejects quiet as %s', (_n, v) => {
    expect(() => {
      make().setConfig({ type: 'bober-terminal-event-log', entity: E, quiet: v });
    }).toThrow('quiet');
  });
  it('accepts quiet null or unset', () => {
    expect(() => {
      make().setConfig({ type: 'bober-terminal-event-log', entity: E, quiet: null });
    }).not.toThrow();
  });

  it('watchedEntities returns [entity]', async () => {
    const card = await mount();
    expect((card as unknown as { watchedEntities(): string[] }).watchedEntities()).toEqual([E]);
  });

  it('re-renders only for its entity', async () => {
    const e = ent('ok', { events: [] }, E);
    const card = await mount({}, hass({ [E]: e }));
    const spy = vi.spyOn(card as unknown as { renderBody(): unknown }, 'renderBody');
    card.hass = hass({ [E]: e, 'sensor.other': ent('1', {}, 'sensor.other') });
    await card.updateComplete;
    expect(spy).not.toHaveBeenCalled();
    card.hass = hass({
      [E]: ent('ok', { events: [{ t: at(2026, 11, 5), id: 'a.b', to: 'on' }] }, E),
    });
    await card.updateComplete;
    expect(spy).toHaveBeenCalledTimes(1);
  });
});

describe('editor', () => {
  it('schema and stub', () => {
    const f = BoberEventLogCard.getConfigForm();
    expect(f.schema.map((s) => s.name)).toEqual(['title', 'entity', 'rows']);
    expect(f.schema[1].selector).toEqual({ entity: {} });
    expect(f.schema[2].selector).toHaveProperty('number');
    expect(f.computeHelper?.({ name: 'entity' })).toMatch(/events.*quiet.*YAML/s);
    expect(BoberEventLogCard.getStubConfig(hass({}))).toEqual({
      type: 'custom:bober-terminal-event-log',
      entity: 'sensor.event_log',
    });
    const plain = hass({ 'sensor.t': ent('1', {}, 'sensor.t') });
    expect(BoberEventLogCard.getStubConfig(plain).entity).toBe('sensor.event_log');
    const withAttr = hass({
      'sensor.t': ent('1', {}, 'sensor.t'),
      'sensor.u': ent('1', { events: [] }, 'sensor.u'),
    });
    expect(BoberEventLogCard.getStubConfig(withAttr).entity).toBe('sensor.u');
  });
});

describe('empty title', () => {
  it('falls back to the default title', async () => {
    const card = await mount({ title: '' });
    expect(card.shadowRoot!.textContent).toContain('> EVENT.LOG');
  });
});
