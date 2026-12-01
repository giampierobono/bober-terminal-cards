import '../src/index';

import type { HomeAssistant } from 'bober-core/types';
import type { CSSResult } from 'lit';
import { describe, expect, it } from 'vitest';

import { ent, hass } from './helpers';

interface StrategyClass {
  generate(config: { type: string }, hass: HomeAssistant): Promise<unknown>;
}

// One entity per strategy family, with areas and an area-less entity, so every
// card type the strategy can emit shows up.
const IDS = [
  'light.a',
  'select.s',
  'number.n',
  'climate.h',
  'fan.f',
  'vacuum.v',
  'cover.c',
  'sensor.m',
  'binary_sensor.b',
  'sensor.t',
  'camera.c',
  'image.i',
];

function fixture(): HomeAssistant {
  const states = Object.fromEntries(
    IDS.map((id) => {
      const attrs: Record<string, unknown> = {};
      if (id === 'sensor.m') attrs.unit_of_measurement = 'W';
      if (id === 'binary_sensor.b') attrs.device_class = 'smoke';
      if (id === 'climate.h') Object.assign(attrs, { min_temp: 5, max_temp: 30 });
      return [id, ent(id === 'sensor.t' ? 'text' : 'on', attrs, id)];
    }),
  );
  return hass(states, {
    areas: {
      kitchen: { area_id: 'kitchen', name: 'Kitchen' },
      hall: { area_id: 'hall', name: 'Hall' },
    },
    entities: Object.fromEntries(
      IDS.map((id, i) => [
        id,
        i === 0 ? { entity_id: id } : { entity_id: id, area_id: i % 2 ? 'kitchen' : 'hall' },
      ]),
    ),
  });
}

function customTypes(x: unknown, out: string[] = []): string[] {
  if (Array.isArray(x)) for (const v of x) customTypes(v, out);
  else if (x && typeof x === 'object') {
    const t = (x as { type?: unknown }).type;
    if (typeof t === 'string' && t.startsWith('custom:')) out.push(t);
    for (const v of Object.values(x)) customTypes(v, out);
  }
  return out;
}

describe('core wiring', () => {
  it('the terminal strategy emits only bober-terminal cards', async () => {
    const cls = customElements.get(
      'll-strategy-dashboard-bober-terminal',
    ) as unknown as StrategyClass;
    const out = await cls.generate({ type: 'custom:bober-terminal' }, fixture());
    const types = customTypes(out);
    expect(new Set(types).size).toBeGreaterThan(10);
    for (const t of types) expect(t).toMatch(/^custom:bober-terminal-/);
  });

  it('every registered card keeps the terminal styles', () => {
    const types = (window.customCards ?? []).map((c) => c.type);
    expect(types).toHaveLength(25);
    for (const type of types) {
      const ctor = customElements.get(type) as unknown as { styles: CSSResult[] };
      const cssText = ctor.styles.map((s) => s.cssText).join('\n');
      expect(cssText, type).toContain('--bober-green');
    }
  });
});
