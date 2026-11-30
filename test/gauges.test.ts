import { afterEach, describe, expect, it, vi } from 'vitest';

import { BoberGaugesCard, gaugeLevel, gaugePct } from '../src/cards/gauges';
import { collectActions, ent, hass, mountCard, root } from './helpers';

afterEach(() => {
  document.body.replaceChildren();
});

const item = (extra: Record<string, unknown> = {}) => ({
  entity: 'sensor.a',
  label: 'A',
  ...extra,
});

describe('gaugeLevel / gaugePct', () => {
  it('uses warn and bad as lower bounds', () => {
    const it_ = item({ warn: 70, bad: 90 });
    expect(gaugeLevel(85, it_)).toBe('warn');
    expect(gaugeLevel(90, it_)).toBe('bad');
    expect(gaugeLevel(50, it_)).toBe('ok');
  });
  it('inverts the comparison', () => {
    const it_ = item({ invert: true, warn: 30, bad: 10 });
    expect(gaugeLevel(15, it_)).toBe('warn');
    expect(gaugeLevel(10, it_)).toBe('bad');
    expect(gaugeLevel(50, it_)).toBe('ok');
  });
  it('ignores blank (null) thresholds', () => {
    const it_ = item({ warn: null, bad: null });
    expect(gaugeLevel(50, it_)).toBe('ok');
    expect(gaugeLevel(50, { ...it_, invert: true })).toBe('ok');
  });
  it('is off without a value', () => {
    expect(gaugeLevel(null, item({ warn: 1 }))).toBe('off');
  });
  it('clamps the percentage', () => {
    expect(gaugePct(150)).toBe(1);
    expect(gaugePct(-5)).toBe(0);
    expect(gaugePct(45, 90)).toBe(0.5);
    expect(gaugePct(null)).toBe(0);
  });
});

describe('bober-terminal-gauges', () => {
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

  it('watches item and footer entities only', async () => {
    const a = ent('10', {}, 'sensor.a');
    const f = ent('1', {}, 'sensor.f');
    const o = ent('1', {}, 'sensor.o');
    const h = hass({ 'sensor.a': a, 'sensor.f': f, 'sensor.o': o });
    const c = await mountCard(
      'bober-terminal-gauges',
      {
        items: [item()],
        footer: [
          { label: 'F', entity: 'sensor.f' },
          { label: 'G', entities: ['sensor.g'] },
        ],
      },
      h,
    );
    const watched = (c as unknown as { watchedEntities(): string[] }).watchedEntities();
    expect(watched).toEqual(['sensor.a', 'sensor.f', 'sensor.g']);
    const spy = vi.spyOn(c as unknown as { renderBody(): unknown }, 'renderBody');
    c.hass = hass({ ...h.states, 'sensor.o': ent('9', {}, 'sensor.o') });
    await c.updateComplete;
    expect(spy).toHaveBeenCalledTimes(0);
    c.hass = hass({ ...h.states, 'sensor.f': ent('2', {}, 'sensor.f') });
    await c.updateComplete;
    expect(spy).toHaveBeenCalledTimes(1);
    expect(root(c).querySelector('.footer')!.textContent).toContain('2');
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

  it('has an editor schema and a stub config', () => {
    const form = BoberGaugesCard.getConfigForm();
    expect(form.schema.map((f) => f.name)).toEqual(['title', 'source']);
    expect(form.computeHelper?.({ name: 'title' })).toMatch(/YAML/);
    expect(form.computeHelper?.({ name: 'source' })).toBeUndefined();
    const stub = BoberGaugesCard.getStubConfig(
      hass({ 'light.k': ent('on', {}, 'light.k'), 'sensor.t': ent('1', {}, 'sensor.t') }),
    );
    expect(stub).toMatchObject({
      type: 'custom:bober-terminal-gauges',
      items: [{ entity: 'sensor.t' }],
    });
    const empty = BoberGaugesCard.getStubConfig(hass({}));
    expect(empty).toMatchObject({ items: [{ entity: 'sensor.example' }] });
  });

  it('rejects a missing items list and tolerates empty items', async () => {
    const card = new BoberGaugesCard();
    expect(() => card.setConfig({ type: 'bober-terminal-gauges' } as never)).toThrow(/items/);
    expect(() => card.setConfig({ type: 'bober-terminal-gauges', items: [null] } as never)).toThrow(
      /entity/,
    );
    expect(() =>
      card.setConfig({ type: 'bober-terminal-gauges', items: [item()], footer: 'x' } as never),
    ).toThrow(/footer/);
    const c = await mountCard('bober-terminal-gauges', { items: [item()] });
    expect(collectActions(c)).toEqual([]);
  });
});
