import { type KvRow, type KvRowModel, kvRowModel } from 'bober-core/cards/kv';
import type { HassEntity } from 'bober-core/types';
import { afterEach, describe, expect, it } from 'vitest';

import { BoberKvCard, kvLook } from '../src/cards/kv';
import { collectActions, ent, hass, mountCard } from './helpers';

const st = (state: string, attrs: Record<string, unknown> = {}): HassEntity =>
  ent(state, attrs, 's.a');

afterEach(() => {
  document.body.replaceChildren();
});

describe('kvLook', () => {
  it('shows a missing value as --, humanizes plain states, maps the status to a class', () => {
    const m = (o: Partial<KvRowModel>): KvRowModel => ({
      text: 'x',
      kind: 'value',
      ago: null,
      unit: '',
      status: 'normal',
      ...o,
    });
    expect(kvLook(m({ text: null, status: 'dead' }))).toEqual({ text: '--', unit: '', cls: 'd' });
    expect(kvLook(m({ text: 'not_home', kind: 'state' })).text).toBe('NOT HOME');
    expect(kvLook(m({ text: 'not_home' })).text).toBe('not_home');
    expect(kvLook(m({ unit: 'W' })).unit).toBe('W');
    expect(kvLook(m({ status: 'good' })).cls).toBe('g');
    expect(kvLook(m({ status: 'bad' })).cls).toBe('r');
    expect(kvLook(m({ status: 'normal' })).cls).toBe('w');
  });

  it('words relative times and upper-cases dates and unparseable times', () => {
    const m = (o: Partial<KvRowModel>): KvRowModel => ({
      text: 'x',
      kind: 'ago',
      ago: null,
      unit: '',
      status: 'normal',
      ...o,
    });
    expect(kvLook(m({ ago: { value: 5, unit: 'm', justNow: false } })).text).toBe('5M AGO');
    expect(kvLook(m({ ago: { value: 3, unit: 'h', justNow: false } })).text).toBe('3H AGO');
    expect(kvLook(m({ ago: { value: 2, unit: 'd', justNow: false } })).text).toBe('2D AGO');
    expect(kvLook(m({ ago: { value: 0, unit: 'm', justNow: true } })).text).toBe('JUST NOW');
    expect(kvLook(m({ text: 'never' })).text).toBe('NEVER');
    expect(kvLook(m({ text: null })).text).toBe('--');
    expect(kvLook(m({ kind: 'date', text: '11/30/2026, 2:05 pm' })).text).toBe(
      '11/30/2026, 2:05 PM',
    );
    expect(kvLook(m({ kind: 'date', text: 'not_a_date' })).text).toBe('NOT_A_DATE');
  });

  it('pins the shown text of a row model', () => {
    const NOW = Date.parse('2026-11-29T12:00:00Z');
    const look = (row: KvRow, s?: HassEntity) => kvLook(kvRowModel(row, s, NOW));
    expect(look({ entity: 's.a', label: 'L' }, st('not_home')).text).toBe('NOT HOME');
    expect(look({ entity: 's.a', label: 'L', attribute: 'x' }, st('1'))).toEqual({
      text: '--',
      unit: '',
      cls: 'd',
    });
    expect(look({ entity: 's.a', label: 'L' }, undefined)).toEqual({
      text: 'UNAVAILABLE',
      unit: '',
      cls: 'd',
    });
    const ago: KvRow = { entity: 's.a', label: 'L', format: 'ago' };
    expect(look(ago, st('2026-11-29T11:55:00Z')).text).toBe('5M AGO');
    expect(look(ago, st('2026-11-29T11:59:40Z')).text).toBe('JUST NOW');
    expect(look(ago, st('never')).text).toBe('NEVER');
    expect(look(ago, undefined).text).toBe('--');
    const date: KvRow = { entity: 's.a', label: 'L', format: 'date' };
    expect(look(date, st('garbage')).text).toBe('GARBAGE');
    expect(look(date, st('1700000000')).text).toMatch(/^11\/1\d\/2023, \d\d?:\d\d [AP]M$/);
  });
});

describe('kv ago rows as rendered', () => {
  it('relative times, future times, unparseable and missing values', () => {
    const NOW = Date.parse('2026-11-29T12:00:00Z');
    const ago: KvRow = { entity: 's.a', label: 'L', format: 'ago' };
    const text = (s?: HassEntity) => kvLook(kvRowModel(ago, s, NOW)).text;
    expect(text(st('2026-11-29T11:59:40Z'))).toBe('JUST NOW');
    expect(text(st('2026-11-29T11:55:00Z'))).toBe('5M AGO');
    expect(text(st('2026-11-29T09:00:00Z'))).toBe('3H AGO');
    expect(text(st('2026-11-27T12:00:00Z'))).toBe('2D AGO');
    expect(text(st('2026-11-29T12:05:00Z'))).toBe('JUST NOW');
    expect(text(st('never'))).toBe('NEVER');
    expect(text(undefined)).toBe('--');
    const attr: KvRow = { ...ago, attribute: 'last' };
    expect(kvLook(kvRowModel(attr, st('x'), NOW)).text).toBe('--');
  });
});

describe('bober-terminal-kv', () => {
  const cfg = {
    title: 'SYS',
    source: 'src',
    rows: [
      { entity: 's.a', label: 'A' },
      { entity: 's.b', label: 'B', bad: ['off'] },
    ],
  };
  const h = () => hass({ 's.a': ent('on', {}, 's.a'), 's.b': ent('off', {}, 's.b') });

  it('renders title, source and rows', async () => {
    const card = await mountCard<BoberKvCard>('bober-terminal-kv', cfg, h());
    const r = card.shadowRoot!;
    expect(r.querySelector('.title b')!.textContent).toBe('> SYS');
    expect(r.querySelectorAll('.kv-row').length).toBe(2);
    expect(r.querySelectorAll('.kv-row')[1].classList.contains('bad')).toBe(true);
    expect(card.getCardSize()).toBe(2);
    expect(card.getGridOptions()).toEqual({ columns: 12, rows: 'auto' });
  });

  it('row click opens more-info for that row only', async () => {
    const card = await mountCard<BoberKvCard>('bober-terminal-kv', cfg, h());
    const events = collectActions(card);
    const rows = card.shadowRoot!.querySelectorAll<HTMLElement>('.kv-row');
    expect(rows[1].hasAttribute('data-bober-own-action')).toBe(true);
    rows[1].click();
    expect(events.length).toBe(1);
    expect(events[0].detail.config.entity).toBe('s.b');
    expect(events[0].detail.config.tap_action).toEqual({ action: 'more-info' });
    rows[0].dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
    expect(events.length).toBe(2);
    expect(events[1].detail.config.entity).toBe('s.a');
    const space = new KeyboardEvent('keydown', { key: ' ', bubbles: true, cancelable: true });
    rows[1].dispatchEvent(space);
    expect(events.length).toBe(3);
    expect(space.defaultPrevented).toBe(true);
  });

  it('card itself has no tap action', async () => {
    const card = await mountCard<BoberKvCard>('bober-terminal-kv', cfg, h());
    const events = collectActions(card);
    card.shadowRoot!.querySelector<HTMLElement>('.title')!.click();
    expect(events.length).toBe(0);
  });

  it('re-renders when any row entity changes', async () => {
    const card = await mountCard<BoberKvCard>('bober-terminal-kv', cfg, h());
    card.hass = hass({ 's.a': ent('on', {}, 's.a'), 's.b': ent('on', {}, 's.b') });
    await card.updateComplete;
    expect(card.shadowRoot!.querySelectorAll('.kv-row')[1].classList.contains('bad')).toBe(false);
  });

  it('stub type is custom:bober-terminal-kv', () => {
    expect(BoberKvCard.getStubConfig(hass({})).type).toBe('custom:bober-terminal-kv');
  });
});
