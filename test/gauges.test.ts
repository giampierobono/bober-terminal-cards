import { afterEach, describe, expect, it } from 'vitest';

import { BoberGaugesCard, gaugeLevel, gaugePct } from '../src/cards/gauges';
import { collectActions, ent, hass, mountCard } from './helpers';

afterEach(() => {
  document.body.innerHTML = '';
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

describe('bober-gauges', () => {
  const root = (c: HTMLElement) => c.shadowRoot!;

  it('renders rings with rounded value and default unit', async () => {
    const h = hass({ 'sensor.a': ent('41.6', {}, 'sensor.a') });
    const c = await mountCard(
      'bober-gauges',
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
      'bober-gauges',
      { items: [item(), item({ entity: 'sensor.zz' })] },
      h,
    );
    const big = [...root(c).querySelectorAll('svg text')].filter((_, i) => i % 2 === 0);
    expect(big.map((t) => t.textContent)).toEqual(['--', '--']);
    expect(root(c).querySelector('svg text')!.getAttribute('style')).toContain('--bober-dim');
  });

  it('sets --bober-n to min(items, 4), at least 1', async () => {
    const grid = (c: HTMLElement) => root(c).querySelector<HTMLElement>('.gauges')!;
    const many = await mountCard('bober-gauges', {
      items: Array.from({ length: 6 }, () => item()),
    });
    expect(grid(many).style.getPropertyValue('--bober-n')).toBe('4');
    const none = await mountCard('bober-gauges', { items: [] });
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
      'bober-gauges',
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

  it('watches item and footer entities only', async () => {
    const a = ent('10', {}, 'sensor.a');
    const f = ent('1', {}, 'sensor.f');
    const o = ent('1', {}, 'sensor.o');
    const h = hass({ 'sensor.a': a, 'sensor.f': f, 'sensor.o': o });
    const c = await mountCard(
      'bober-gauges',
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
    const text = () => root(c).textContent;
    c.hass = hass({ ...h.states, 'sensor.f': ent('2', {}, 'sensor.f') });
    await c.updateComplete;
    expect(text()).toContain('2');
    const before = root(c).querySelector('.footer')!.textContent;
    c.hass = hass({
      ...h.states,
      'sensor.f': ent('2', {}, 'sensor.f'),
      'sensor.o': ent('9', {}, 'sensor.o'),
    });
    await c.updateComplete;
    expect(root(c).querySelector('.footer')!.textContent).toBe(before);
  });

  it('rejects a missing items list and tolerates empty items', async () => {
    const card = new BoberGaugesCard();
    expect(() => card.setConfig({ type: 'bober-gauges' } as never)).toThrow(/items/);
    expect(() => card.setConfig({ type: 'bober-gauges', items: [null] } as never)).toThrow(
      /entity/,
    );
    const c = await mountCard('bober-gauges', { items: [item()] });
    expect(collectActions(c)).toEqual([]);
  });
});
