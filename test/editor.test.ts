import { afterEach, describe, expect, it } from 'vitest';
import '../src/index';
import { BoberActionCard } from '../src/cards/action';
import { BoberButtonCard } from '../src/cards/button';
import { BoberControlCard } from '../src/cards/control';
import { BoberKvCard } from '../src/cards/kv';
import { BoberTileCard } from '../src/cards/tile';
import type { HomeAssistant } from '../src/shared/types';
import { ent, hass } from './helpers';

afterEach(() => {
  document.body.innerHTML = '';
});

interface Cls {
  getConfigForm(): { schema: { name: string }[]; computeLabel?: (s: { name: string }) => string };
  getStubConfig(h: HomeAssistant): Record<string, unknown>;
}

const cases: [string, string, Cls, string[]][] = [
  [
    'tile',
    'bober-tile',
    BoberTileCard as unknown as Cls,
    [
      'entity',
      'label',
      'sub',
      'unit',
      'decimals',
      'warn',
      'bad',
      'invert',
      'icon',
      'icon_anim',
      'tap_action',
    ],
  ],
  [
    'action',
    'bober-action',
    BoberActionCard as unknown as Cls,
    ['name', 'icon', 'entity', 'tap_action', 'hold_action'],
  ],
  [
    'button',
    'bober-button',
    BoberButtonCard as unknown as Cls,
    ['name', 'icon', 'entity', 'size', 'tap_action'],
  ],
  [
    'control',
    'bober-control',
    BoberControlCard as unknown as Cls,
    ['entity', 'name', 'icon', 'tap_action', 'hold_action'],
  ],
  ['kv', 'bober-kv', BoberKvCard as unknown as Cls, ['title', 'source']],
];

const full = hass({
  'camera.a': ent('idle', {}, 'camera.a'),
  'sensor.t': ent('21', {}, 'sensor.t'),
  'light.k': ent('on', {}, 'light.k'),
});

async function render(tag: string, cfg: Record<string, unknown>, h: HomeAssistant) {
  const card = document.createElement(tag) as HTMLElement & {
    setConfig(c: unknown): void;
    hass?: HomeAssistant;
    updateComplete: Promise<boolean>;
  };
  card.setConfig(cfg);
  card.hass = h;
  document.body.appendChild(card);
  await card.updateComplete;
  return card;
}

describe.each(cases)('%s editor', (_n, tag, cls, names) => {
  it('schema names match', () => {
    expect(cls.getConfigForm().schema.map((s) => s.name)).toEqual(names);
  });
  it('labels are human readable', () => {
    const f = cls.getConfigForm();
    for (const s of f.schema) expect(f.computeLabel?.(s)).toMatch(/^[A-Z][a-z ]+$/);
  });
  it('stub renders with entities', async () => {
    const cfg = cls.getStubConfig(full);
    expect(cfg.type).toBe(`custom:${tag}`);
    const card = await render(tag, cfg, full);
    expect(card.shadowRoot?.querySelector('ha-card')).toBeTruthy();
  });
  it('stub renders without entities', async () => {
    const empty = hass({});
    const card = await render(tag, cls.getStubConfig(empty), empty);
    expect(card.shadowRoot?.querySelector('ha-card')).toBeTruthy();
  });
});

describe('stub choices', () => {
  it('picks fitting domains', () => {
    expect(BoberTileCard.getStubConfig(full).entity).toBe('sensor.t');
    expect((BoberControlCard as unknown as Cls).getStubConfig(full).entity).toBe('light.k');
    expect((BoberButtonCard as unknown as Cls).getStubConfig(full).entity).toBe('light.k');
    expect((BoberActionCard as unknown as Cls).getStubConfig(full).entity).toBe('camera.a');
    const kv = (BoberKvCard as unknown as Cls).getStubConfig(full);
    expect((kv.rows as { entity: string }[])[0].entity).toBe('sensor.t');
  });
  it('empty fallbacks', () => {
    const e = hass({});
    expect((BoberControlCard as unknown as Cls).getStubConfig(e).entity).toBe('light.example');
    expect((BoberActionCard as unknown as Cls).getStubConfig(e).tap_action).toEqual({
      action: 'none',
    });
    expect((BoberKvCard as unknown as Cls).getStubConfig(e).rows).toEqual([]);
  });
});
