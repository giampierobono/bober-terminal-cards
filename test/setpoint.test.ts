import { afterEach, describe, expect, it, vi } from 'vitest';

import { BoberSetpointCard, setpointModel } from '../src/cards/setpoint';
import { collectActions, ent, hass, mountCard } from './helpers';

const E = 'sensor.rh';
const T = 'select.target';
const st = (v: string, t: string | null = '50', attrs: Record<string, unknown> = {}) => ({
  [E]: ent(v, { unit_of_measurement: '%', ...attrs }, E),
  ...(t === null ? {} : { [T]: ent(t, {}, T) }),
});
const mount = (cfg: Record<string, unknown> = {}, h = hass(st('58'))) =>
  mountCard<BoberSetpointCard>(
    'bober-terminal-setpoint',
    { entity: E, target_entity: T, ...cfg },
    h,
  );
const q = (c: HTMLElement, sel: string) => c.shadowRoot!.querySelector<HTMLElement>(sel);
const style = (c: HTMLElement, sel: string) => q(c, sel)?.getAttribute('style') ?? '';

afterEach(() => {
  document.body.replaceChildren();
});

describe('setpointModel', () => {
  const below = { direction: 'below', tolerance: 5 } as const;
  it('below: over the target by more than the tolerance', () => {
    expect(setpointModel(58, 50, below)).toEqual({
      level: 'warn',
      off: 8,
      verdict: 'ABOVE TARGET',
    });
    expect(setpointModel(61, 50, below).level).toBe('bad');
    expect(setpointModel(45, 50, below)).toEqual({ level: 'ok', off: 0, verdict: 'ON TARGET' });
  });
  it('both: distance either way', () => {
    expect(setpointModel(40, 50, { direction: 'both', tolerance: 5 })).toEqual({
      level: 'bad',
      off: 10,
      verdict: 'BELOW TARGET',
    });
  });
  it('above: only under the target counts', () => {
    expect(setpointModel(60, 50, { direction: 'above', tolerance: 5 }).level).toBe('ok');
    expect(setpointModel(40, 50, { direction: 'above', tolerance: 5 }).level).toBe('bad');
  });
  it('missing target or value', () => {
    expect(setpointModel(40, null, below)).toMatchObject({ level: 'ok', verdict: 'NO TARGET' });
    expect(setpointModel(null, 50, below)).toMatchObject({ level: 'off', verdict: 'NO DATA' });
  });
});

describe('bober-terminal-setpoint', () => {
  it('renders title, value, target, unit and verdict', async () => {
    const c = await mount({ title: 'HUMIDITY', source: 'rh', direction: 'below' });
    expect(q(c, '.title')!.textContent).toContain('HUMIDITY');
    expect(q(c, '.title')!.textContent).toContain('rh');
    expect(q(c, '.sp-cur')!.textContent).toContain('58');
    expect(q(c, '.sp-cur')!.textContent).toContain('%');
    expect(q(c, '.sp-tgt')!.textContent).toContain('50');
    expect(q(c, '.sp-verdict')!.textContent).toContain('ABOVE TARGET');
    expect(q(c, '.sp-verdict')!.classList.contains('alarm')).toBe(false);
    expect(q(c, '.sp-verdict')!.classList.contains('a')).toBe(true);
  });

  it('bad adds the alarm class', async () => {
    const c = await mount({ direction: 'below' }, hass(st('70')));
    expect(q(c, '.sp-verdict')!.classList.contains('alarm')).toBe(true);
    expect(q(c, '.sp-verdict')!.classList.contains('r')).toBe(true);
  });

  it('a fixed target wins over target_entity; null falls back', async () => {
    const c = await mount({ target: 70 }, hass(st('70', '10')));
    expect(q(c, '.sp-tgt')!.textContent).toContain('70');
    expect(q(c, '.sp-verdict')!.textContent).toContain('ON TARGET');
    const n = await mount({ target: null }, hass(st('70', '10')));
    expect(q(n, '.sp-tgt')!.textContent).toContain('10');
  });

  it('reads attributes for value and target', async () => {
    const h = hass({
      [E]: ent('x', { rh: 33 }, E),
      [T]: ent('x', { goal: 30 }, T),
    });
    const c = await mount({ attribute: 'rh', target_attribute: 'goal' }, h);
    expect(q(c, '.sp-cur')!.textContent).toContain('33');
    expect(q(c, '.sp-tgt')!.textContent).toContain('30');
  });

  describe('range-only thermostat (heat_cool)', () => {
    const range = (attrs: Record<string, unknown>, cfg: Record<string, unknown> = {}) =>
      mount(
        { attribute: 'current_temperature', target_attribute: 'temperature', ...cfg },
        hass({
          [E]: ent('heat_cool', { current_temperature: 21, ...attrs }, E),
          [T]: ent('heat_cool', { ...attrs }, T),
        }),
      );

    it('uses the midpoint of low and high and shows the range', async () => {
      const c = await range({ target_temp_low: 20, target_temp_high: 24 });
      expect(q(c, '.sp-tgt')!.textContent).toContain('22');
      expect(q(c, '.sp-range')!.textContent).toBe('20–24');
      expect(q(c, '.sp-verdict')!.textContent).toContain('ON TARGET');
    });

    it('treats the whole range as on target, and beyond it as off', async () => {
      const inside = await range({ target_temp_low: 20, target_temp_high: 24, temperature: null });
      expect(q(inside, '.sp-verdict')!.textContent).toContain('ON TARGET');
      const hot = await range({
        target_temp_low: 20,
        target_temp_high: 22,
        current_temperature: 30,
      });
      expect(q(hot, '.sp-verdict')!.textContent).toContain('ABOVE TARGET');
    });

    it('keeps an explicit tolerance', async () => {
      const c = await range({ target_temp_low: 20, target_temp_high: 24 }, { tolerance: 0 });
      expect(q(c, '.sp-verdict')!.textContent).toContain('BELOW TARGET');
    });

    it('prefers the plain target when it exists', async () => {
      const c = await range({ temperature: 19, target_temp_low: 20, target_temp_high: 24 });
      expect(q(c, '.sp-tgt')!.textContent).toContain('19');
      expect(q(c, '.sp-range')).toBeNull();
    });

    it('needs both limits, and only applies to the temperature attribute', async () => {
      const half = await range({ target_temp_low: 20 });
      expect(q(half, '.sp-verdict')!.textContent).toContain('NO TARGET');
      const other = await range(
        { target_temp_low: 20, target_temp_high: 24 },
        { target_attribute: 'goal' },
      );
      expect(q(other, '.sp-verdict')!.textContent).toContain('NO TARGET');
    });
  });

  it('band and clamping per direction', async () => {
    const opts = { min: 20, max: 80, tolerance: 5 };
    const below = await mount({ ...opts, direction: 'below' });
    expect(style(below, '.band')).toContain('left: 0%');
    expect(style(below, '.band')).toContain('width: 58.333%');
    const above = await mount({ ...opts, direction: 'above' });
    expect(style(above, '.band')).toContain('left: 41.667%');
    expect(style(above, '.band')).toContain('width: 58.333%');
    const both = await mount({ ...opts, direction: 'both' });
    expect(style(both, '.band')).toContain('left: 41.667%');
    expect(style(both, '.band')).toContain('width: 16.666%');
    const out = await mount({ min: 60, max: 80 }, hass(st('10', '200')));
    expect(style(out, '.mark')).toContain('left: 0%');
    expect(style(out, '.tgt')).toContain('left: 100%');
  });

  it('min/max null use 0 and 100; tolerance null (a blank key) is 5', async () => {
    expect(setpointModel(54, 50, { tolerance: null }).level).toBe('ok');
    expect(setpointModel(54, 50, {}).level).toBe('ok');
    const c = await mount({ min: null, max: null, tolerance: null }, hass(st('55', '50')));
    expect(style(c, '.mark')).toContain('left: 55%');
    expect(q(c, '.sp-verdict')!.textContent).toContain('ON TARGET');
    expect(q(c, '.sp-lo')!.textContent).toBe('0');
    expect(q(c, '.sp-hi')!.textContent).toBe('100');
  });

  it('max <= min renders without NaN and without throwing', async () => {
    for (const cfg of [
      { min: 50, max: 50 },
      { min: 80, max: 20 },
    ]) {
      const c = await mount(cfg);
      expect(q(c, '.scale')).toBeTruthy();
      expect(c.shadowRoot!.innerHTML).not.toMatch(/NaN|Infinity/);
      expect(style(c, '.mark')).toContain('left: 0%');
    }
  });

  it('decimals and locale format the numbers', async () => {
    const h = hass(st('58.456'), {
      locale: { language: 'it', number_format: 'language' },
    });
    const c = await mount({ decimals: 1 }, h);
    expect(q(c, '.sp-cur')!.textContent).toContain('58,5');
    expect(q(c, '.sp-tgt')!.textContent).toContain('50,0');
  });

  it('no target and no target_entity shows NO TARGET, not the entity itself', async () => {
    const c = await mountCard<BoberSetpointCard>(
      'bober-terminal-setpoint',
      { entity: E },
      hass(st('42', null)),
    );
    expect(q(c, '.sp-verdict')!.textContent).toContain('NO TARGET');
    expect(q(c, '.sp-tgt')!.textContent).toContain('--');
    expect(q(c, '.band')).toBeNull();
  });

  it('a junk or negative tolerance is 0', async () => {
    for (const tolerance of ['abc', -5]) {
      expect(setpointModel(50.5, 50, { tolerance } as never).level).toBe('bad');
      expect(setpointModel(50, 50, { tolerance } as never).level).toBe('ok');
      const c = await mount({ tolerance, direction: 'both' }, hass(st('52', '50')));
      expect(q(c, '.sp-verdict')!.classList.contains('alarm')).toBe(true);
      expect(style(c, '.band')).toContain('width: 0%');
      expect(c.shadowRoot!.innerHTML).not.toMatch(/NaN/);
    }
  });

  it('tolerance 0: exact match is ok, anything else is bad', async () => {
    const ok = await mount({ tolerance: 0 }, hass(st('50')));
    expect(q(ok, '.sp-verdict')!.textContent).toContain('ON TARGET');
    const bad = await mount({ tolerance: 0 }, hass(st('50.5')));
    expect(q(bad, '.sp-verdict')!.classList.contains('alarm')).toBe(true);
  });

  it('a missing attribute is NO DATA', async () => {
    const c = await mount({ attribute: 'nope' });
    expect(q(c, '.sp-verdict')!.textContent).toContain('NO DATA');
  });

  it('a direction outside the enum acts as both', async () => {
    const c = await mount({ direction: 'sideways' }, hass(st('40')));
    expect(q(c, '.sp-verdict')!.textContent).toContain('BELOW TARGET');
    expect(q(c, '.sp-verdict')!.classList.contains('alarm')).toBe(true);
  });

  it('an empty unit falls back to the entity unit', async () => {
    const c = await mount({ unit: '' });
    expect(q(c, '.sp-cur')!.textContent).toContain('%');
  });

  it('unit option overrides the entity unit', async () => {
    const c = await mount({ unit: 'RH' });
    expect(q(c, '.sp-cur')!.textContent).toContain('RH');
  });

  it('dead states: missing, unavailable, no target', async () => {
    const none = await mount({}, hass({}));
    expect(q(none, '.sp-cur')!.textContent).toContain('--');
    expect(q(none, '.sp-verdict')!.textContent).toContain('NO DATA');
    expect(q(none, '.mark')).toBeNull();
    const un = await mount({}, hass(st('unavailable')));
    expect(q(un, '.sp-verdict')!.textContent).toContain('NO DATA');
    const nt = await mount({}, hass(st('50', null)));
    expect(q(nt, '.sp-verdict')!.textContent).toContain('NO TARGET');
    expect(q(nt, '.sp-tgt')!.textContent).toContain('--');
    expect(q(nt, '.band')).toBeNull();
  });

  it('is read-only: no buttons, no default action', async () => {
    const c = await mount();
    const events = collectActions(c);
    expect(c.shadowRoot!.querySelectorAll('button, [data-bober-own-action]').length).toBe(0);
    q(c, 'ha-card')!.click();
    expect(events).toEqual([]);
  });

  it('falls back to the card entity-less state without entity config', async () => {
    const c = await mountCard<BoberSetpointCard>('bober-terminal-setpoint', {}, hass({}));
    expect(q(c, '.sp-verdict')!.textContent).toContain('NO DATA');
  });

  it('re-renders for entity and target_entity only', async () => {
    const h = hass({ ...st('58'), 'sensor.other': ent('1', {}, 'sensor.other') });
    const c = await mount({}, h);
    const spy = vi.spyOn(c as unknown as { renderBody(): unknown }, 'renderBody');
    c.hass = { ...h, states: { ...h.states, 'sensor.other': ent('2', {}, 'sensor.other') } };
    await c.updateComplete;
    expect(spy).not.toHaveBeenCalled();
    c.hass = { ...h, states: { ...h.states, [T]: ent('60', {}, T) } };
    await c.updateComplete;
    expect(spy).toHaveBeenCalledTimes(1);
    c.hass = { ...h, states: { ...h.states, [E]: ent('61', {}, E) } };
    await c.updateComplete;
    expect(spy).toHaveBeenCalledTimes(2);
  });

  it('editor: scalar fields in template order, direction select, stub', () => {
    const form = BoberSetpointCard.getConfigForm();
    expect(form.schema.map((s) => s.name)).toEqual([
      'entity',
      'target_entity',
      'title',
      'source',
      'attribute',
      'target_attribute',
      'target',
      'min',
      'max',
      'unit',
      'tolerance',
      'decimals',
      'direction',
    ]);
    const dir = form.schema.find((s) => s.name === 'direction')!;
    expect(dir.selector).toEqual({
      select: { mode: 'dropdown', options: ['below', 'above', 'both'] },
    });
    const h = hass({ 'light.k': ent('on', {}, 'light.k'), [E]: ent('1', {}, E) });
    expect(BoberSetpointCard.getStubConfig(h).entity).toBe(E);
    expect(BoberSetpointCard.getStubConfig(hass({})).entity).toBe('sensor.example');
  });
});
