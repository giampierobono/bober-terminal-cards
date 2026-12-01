import { afterEach, describe, expect, it } from 'vitest';

import { BoberGaugesCard, footerText, gaugeLook } from '../src/cards/gauges';
import { LEVEL_COLOR } from '../src/shared/panel';
import { ent, hass, mountCard, root } from './helpers';

afterEach(() => {
  document.body.replaceChildren();
});

const item = (extra: Record<string, unknown> = {}) => ({
  entity: 'sensor.a',
  label: 'A',
  ...extra,
});

describe('gauges look', () => {
  it('maps level, value and unit to the ring', () => {
    const m = { level: 'warn' as const, pct: 0.5, valueText: '42', unit: null, label: 'A' };
    expect(gaugeLook(m)).toEqual({ color: LEVEL_COLOR.warn, big: '42', sub: '%' });
    expect(gaugeLook({ ...m, level: 'off', valueText: null, unit: '°C' })).toEqual({
      color: LEVEL_COLOR.off,
      big: '--',
      sub: '°C',
    });
  });
  it('joins footer values with -- for missing ones', () => {
    expect(footerText({ label: '', values: ['1', null, '2'], unit: '', cls: null })).toBe('1 -- 2');
    expect(footerText({ label: '', values: [], unit: '', cls: null })).toBe('');
  });
});

describe('bober-terminal-gauges', () => {
  it('stub type is custom:bober-terminal-gauges', () => {
    expect(BoberGaugesCard.getStubConfig(hass({})).type).toBe('custom:bober-terminal-gauges');
  });

  it('renders rings with rounded value and default unit', async () => {
    const h = hass({ 'sensor.a': ent('41.6', {}, 'sensor.a') });
    const c = await mountCard(
      'bober-terminal-gauges',
      { items: [item(), item({ entity: 'sensor.b', unit: '°C' })] },
      h,
    );
    const texts = [...root(c).querySelectorAll('svg text')].map((t) => t.textContent);
    expect(texts).toEqual(['42', '%', '--', '°C']);
    expect(root(c).textContent).toContain('> GAUGES');
  });

  it('shows -- for missing and unavailable entities without throwing', async () => {
    const h = hass({ 'sensor.a': ent('unavailable', {}, 'sensor.a') });
    const c = await mountCard(
      'bober-terminal-gauges',
      { items: [item(), item({ entity: 'sensor.zz' })] },
      h,
    );
    const big = [...root(c).querySelectorAll('svg text')].filter((_, i) => i % 2 === 0);
    expect(big.map((t) => t.textContent)).toEqual(['--', '--']);
    expect(root(c).querySelector('svg text')!.getAttribute('style')).toContain('--bober-dim');
  });

  it('sets --bober-n to min(items, 4), at least 1', async () => {
    const grid = (c: HTMLElement) => root(c).querySelector<HTMLElement>('.gauges')!;
    const many = await mountCard('bober-terminal-gauges', {
      items: Array.from({ length: 6 }, () => item()),
    });
    expect(grid(many).style.getPropertyValue('--bober-n')).toBe('4');
    const none = await mountCard('bober-terminal-gauges', { items: [] });
    expect(grid(none).style.getPropertyValue('--bober-n')).toBe('1');
  });

  it('formats footer entries', async () => {
    const h = hass({
      'sensor.r': ent('1536', {}, 'sensor.r'),
      'sensor.l1': ent('0.456', {}, 'sensor.l1'),
      'sensor.l2': ent('1.2', {}, 'sensor.l2'),
      'sensor.t': ent('hello', {}, 'sensor.t'),
    });
    const c = await mountCard(
      'bober-terminal-gauges',
      {
        items: [item()],
        footer: [
          { label: 'NET', entity: 'sensor.r', format: 'rate', cls: 'c' },
          { label: 'LOAD', entities: ['sensor.l1', 'sensor.l2'], decimals: 2 },
          { label: 'TXT', entity: 'sensor.t', unit: '!' },
          { label: 'GONE', entity: 'sensor.none' },
        ],
      },
      h,
    );
    const spans = [...root(c).querySelectorAll('.footer > span')].map((s) => ({
      text: s.textContent.replace(/\s+/g, ' ').trim(),
      cls: s.querySelector('span')!.className,
    }));
    expect(spans).toEqual([
      { text: 'NET 1.5 KB/s', cls: 'c' },
      { text: 'LOAD 0.46 1.20', cls: 'w' },
      { text: 'TXT hello!', cls: 'w' },
      { text: 'GONE --', cls: 'w' },
    ]);
  });

  it('numbers follow the profile in the ring and the footer', async () => {
    const states = {
      'sensor.a': ent('1234.4', {}, 'sensor.a'),
      'sensor.r': ent('1536', {}, 'sensor.r'),
      'sensor.l': ent('0.456', {}, 'sensor.l'),
      'sensor.raw': ent('12.5', { unit_of_measurement: 'x' }, 'sensor.raw'),
      'sensor.year': ent('2026', {}, 'sensor.year'),
    };
    const cfg = {
      items: [item()],
      footer: [
        { label: 'NET', entity: 'sensor.r', format: 'rate' },
        { label: 'LOAD', entity: 'sensor.l', decimals: 2 },
        { label: 'RAW', entity: 'sensor.raw' },
        { label: 'YEAR', entity: 'sensor.year' },
      ],
    };
    const run = async (locale: Record<string, unknown>) => {
      const c = await mountCard(
        'bober-terminal-gauges',
        cfg,
        hass(states, { locale: { language: 'it', ...locale } }),
      );
      return [
        root(c).querySelector('.ring text')!.textContent,
        [...root(c).querySelectorAll('.footer > span')]
          .map((s) => s.textContent.replace(/\s+/g, ' ').trim())
          .join(' '),
      ];
    };
    expect(await run({})).toEqual(['1.234', 'NET 1,5 KB/s LOAD 0,46 RAW 12,5 YEAR 2026']);
    expect(await run({ language: 'en' })).toEqual([
      '1,234',
      'NET 1.5 KB/s LOAD 0.46 RAW 12.5 YEAR 2026',
    ]);
    expect(await run({ number_format: 'none' })).toEqual([
      '1234',
      'NET 1.5 KB/s LOAD 0.46 RAW 12.5 YEAR 2026',
    ]);
    expect(await run({ number_format: 'comma_decimal' })).toEqual([
      '1,234',
      'NET 1.5 KB/s LOAD 0.46 RAW 12.5 YEAR 2026',
    ]);
  });

  it('colours the ring by level', async () => {
    const h = hass({
      'sensor.a': ent('75', {}, 'sensor.a'),
      'sensor.b': ent('95', {}, 'sensor.b'),
      'sensor.c': ent('10', {}, 'sensor.c'),
    });
    const t = { warn: 70, bad: 90 };
    const c = await mountCard(
      'bober-terminal-gauges',
      {
        items: [item(t), item({ entity: 'sensor.b', ...t }), item({ entity: 'sensor.c', ...t })],
      },
      h,
    );
    const colors = [...root(c).querySelectorAll('svg text')]
      .filter((_, i) => i % 2 === 0)
      .map((t) => t.getAttribute('style'));
    expect(colors[0]).toContain('--bober-amber');
    expect(colors[1]).toContain('--bober-red');
    expect(colors[2]).toContain('--bober-green');
  });
});
