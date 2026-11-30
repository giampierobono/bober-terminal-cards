import { afterEach, describe, expect, it } from 'vitest';

import { BoberKvCard, formatKvRow, type KvRow } from '../src/cards/kv';
import type { HassEntity } from '../src/shared/types';
import { collectActions, ent, hass, mountCard } from './helpers';

const NOW = Date.parse('2026-11-29T12:00:00Z');
const st = (state: string, attrs: Record<string, unknown> = {}): HassEntity =>
  ent(state, attrs, 's.a');

afterEach(() => {
  document.body.replaceChildren();
});

describe('formatKvRow', () => {
  it('formats ago, date, scale/decimals and plain states', () => {
    expect(
      formatKvRow({ entity: 's.a', label: 'L', format: 'ago' }, st('2026-11-29T11:55:00Z'), NOW)
        .text,
    ).toBe('5M AGO');
    expect(
      formatKvRow({ entity: 's.a', label: 'L', scale: 0.001, decimals: 1 }, st('2500'), NOW).text,
    ).toBe('2.5');
    expect(formatKvRow({ entity: 's.a', label: 'L' }, st('not_home'), NOW).text).toBe('NOT HOME');
    expect(formatKvRow({ entity: 's.a', label: 'L', attribute: 'x' }, st('1'), NOW)).toEqual({
      text: '--',
      unit: '',
      cls: 'd',
    });
    expect(formatKvRow({ entity: 's.a', label: 'L', bad: ['off'] }, st('off'), NOW).cls).toBe('r');
  });
  it('matches YAML 1.1 booleans in good/bad lists', () => {
    const row = { entity: 's.a', label: 'L', good: [true], bad: [false] } as unknown as KvRow;
    expect(formatKvRow(row, st('on'), NOW).cls).toBe('g');
    expect(formatKvRow(row, st('off'), NOW).cls).toBe('r');
  });
  it('formats numbers with the locale and never throws on odd decimals', () => {
    const it_ = hass({}, { locale: { language: 'it', number_format: 'language' } });
    expect(
      formatKvRow({ entity: 's.a', label: 'L', scale: 0.001, decimals: 1 }, st('2500'), NOW, it_)
        .text,
    ).toBe('2,5');
    expect(formatKvRow({ entity: 's.a', label: 'L', decimals: -1 }, st('2.5'), NOW).text).toBe('3');
    expect(formatKvRow({ entity: 's.a', label: 'L', decimals: 200 }, st('2'), NOW).text).toBe(
      '2.00000000000000000000',
    );
  });
  it('formats date rows with the date and time format of the profile', () => {
    const at = new Date(2026, 10, 30, 14, 5).toISOString();
    const row = { entity: 's.a', label: 'L', format: 'date' } as const;
    const prof = (locale: Record<string, unknown>) =>
      hass({}, { locale: { language: 'it', ...locale } });
    expect(formatKvRow(row, st(at), NOW, prof({})).text).toBe('30/11/2026 14:05');
    expect(formatKvRow(row, st(at), NOW, prof({ language: 'en-US' })).text).toBe(
      '11/30/2026, 2:05 PM',
    );
    expect(
      formatKvRow(row, st(at), NOW, prof({ date_format: 'YMD', time_format: '12' })).text,
    ).toBe('2026/11/30 2:05 PM');
    expect(formatKvRow(row, st('garbage'), NOW, prof({})).text).toBe('GARBAGE');
  });
  it('formats numeric entity states with the number format of the profile', () => {
    const it_ = hass({}, { locale: { language: 'it' } });
    const none = hass({}, { locale: { language: 'it', number_format: 'none' } });
    const comma = hass({}, { locale: { language: 'it', number_format: 'comma_decimal' } });
    const row = { entity: 'sensor.a', label: 'L' };
    const num = (state: string) => ent(state, { unit_of_measurement: 'W' }, 'sensor.a');
    expect(formatKvRow(row, num('21.5'), NOW, it_).text).toBe('21,5');
    expect(formatKvRow(row, num('1234'), NOW, it_).text).toBe('1.234');
    expect(formatKvRow(row, num('1234.5'), NOW, none).text).toBe('1234.5');
    expect(formatKvRow(row, num('1234.5'), NOW, comma).text).toBe('1,234.5');
    expect(formatKvRow({ ...row, format: 'raw' }, num('21.5'), NOW, it_).text).toBe('21.5');
    expect(formatKvRow(row, num('not_home'), NOW, it_).text).toBe('NOT HOME');
    const cls = ent('7', { state_class: 'measurement' }, 'sensor.a');
    expect(formatKvRow(row, cls, NOW, it_).text).toBe('7');
    expect(formatKvRow(row, ent('1234', {}, 'number.a'), NOW, it_).text).toBe('1.234');
  });
  it('leaves text states that look like numbers alone', () => {
    const it_ = hass({}, { locale: { language: 'it' } });
    const row = { entity: 'sensor.a', label: 'L' };
    expect(formatKvRow(row, ent('2026', {}, 'sensor.a'), NOW, it_).text).toBe('2026');
    expect(formatKvRow(row, ent('2025.11', {}, 'sensor.a'), NOW, it_).text).toBe('2025.11');
    expect(formatKvRow(row, ent('1.10', {}, 'sensor.a'), NOW, it_).text).toBe('1.10');
    expect(formatKvRow(row, ent('8080', {}, 'input_text.a'), NOW, it_).text).toBe('8080');
  });
  it('formats number attributes, not numeric-looking strings', () => {
    const it_ = hass({}, { locale: { language: 'it' } });
    const row = { entity: 'sensor.a', label: 'L', attribute: 'x' };
    expect(formatKvRow(row, ent('on', { x: 1234.5 }, 'sensor.a'), NOW, it_).text).toBe('1.234,5');
    expect(formatKvRow(row, ent('on', { x: '1234.5' }, 'sensor.a'), NOW, it_).text).toBe('1234.5');
  });
  it('formats scale and decimals rows whatever the entity, and never twice', () => {
    const it_ = hass({}, { locale: { language: 'it' } });
    const plain = ent('1234.5', {}, 'sensor.a');
    expect(formatKvRow({ entity: 'sensor.a', label: 'L', decimals: 1 }, plain, NOW, it_).text).toBe(
      '1.234,5',
    );
    // Text that is already formatted passes through unchanged.
    const done = ent('1.234,5', { unit_of_measurement: 'W' }, 'sensor.a');
    expect(formatKvRow({ entity: 'sensor.a', label: 'L' }, done, NOW, it_).text).toBe('1.234,5');
  });
  it('handles epoch dates and missing attribute with ago', () => {
    expect(
      formatKvRow({ entity: 's.a', label: 'L', format: 'date' }, st('1700000000'), NOW).text,
    ).toMatch(/^11\/1\d\/2023, \d\d?:\d\d [AP]M$/);
    expect(
      formatKvRow({ entity: 's.a', label: 'L', format: 'date' }, st('1700000000.5'), NOW).text,
    ).toBe('1700000000.5');
    expect(
      formatKvRow({ entity: 's.a', label: 'L', format: 'ago', attribute: 'x' }, st('1'), NOW).text,
    ).toBe('--');
  });
  it('handles raw, good, missing entity, date and units', () => {
    expect(
      formatKvRow({ entity: 's.a', label: 'L', format: 'raw' }, st('not_home'), NOW).text,
    ).toBe('not_home');
    expect(formatKvRow({ entity: 's.a', label: 'L', good: ['on'] }, st('on'), NOW).cls).toBe('g');
    expect(formatKvRow({ entity: 's.a', label: 'L' }, undefined, NOW)).toEqual({
      text: 'UNAVAILABLE',
      unit: '',
      cls: 'd',
    });
    expect(
      formatKvRow({ entity: 's.a', label: 'L' }, st('1', { unit_of_measurement: 'W' }), NOW).unit,
    ).toBe('W');
    expect(
      formatKvRow(
        { entity: 's.a', label: 'L', unit: 'V' },
        st('1', { unit_of_measurement: 'W' }),
        NOW,
      ).unit,
    ).toBe('V');
    expect(
      formatKvRow(
        { entity: 's.a', label: 'L', format: 'ago' },
        st('2026-11-29T11:55:00Z', { unit_of_measurement: 'W' }),
        NOW,
      ).unit,
    ).toBe('');
    expect(
      formatKvRow({ entity: 's.a', label: 'L', format: 'date' }, st('garbage'), NOW).text,
    ).toBe('GARBAGE');
    expect(formatKvRow({ entity: 's.a', label: 'L', format: 'date' }, st('0'), NOW).text).toMatch(
      /^0$/,
    );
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

  it('rows not a list throws', () => {
    const card = new BoberKvCard();
    expect(() => card.setConfig({ type: 'bober-terminal-kv', rows: 'x' } as never)).toThrow(
      'rows must be a list',
    );
    expect(() =>
      card.setConfig({ type: 'bober-terminal-kv', rows: [{ entity: 'a' }] } as never),
    ).toThrow('each row needs entity and label');
  });

  it('re-renders when any row entity changes', async () => {
    const card = await mountCard<BoberKvCard>('bober-terminal-kv', cfg, h());
    card.hass = hass({ 's.a': ent('on', {}, 's.a'), 's.b': ent('on', {}, 's.b') });
    await card.updateComplete;
    expect(card.shadowRoot!.querySelectorAll('.kv-row')[1].classList.contains('bad')).toBe(false);
  });
});
