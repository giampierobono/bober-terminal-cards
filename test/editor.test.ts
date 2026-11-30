import '../src/index';

import { afterEach, describe, expect, it } from 'vitest';

import { BoberActionCard } from '../src/cards/action';
import { BoberButtonCard } from '../src/cards/button';
import { BoberControlCard } from '../src/cards/control';
import { BoberFanCard } from '../src/cards/fan';
import { BoberKvCard } from '../src/cards/kv';
import { BoberSelectCard } from '../src/cards/select';
import { BoberSwitchboardCard } from '../src/cards/switchboard';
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
    BoberTileCard,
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
    BoberActionCard,
    ['name', 'icon', 'icon_color', 'entity', 'tap_action', 'hold_action'],
  ],
  ['button', 'bober-button', BoberButtonCard, ['name', 'icon', 'entity', 'size', 'tap_action']],
  [
    'control',
    'bober-control',
    BoberControlCard,
    ['entity', 'name', 'icon', 'tap_action', 'hold_action'],
  ],
  ['fan', 'bober-fan', BoberFanCard, ['entity', 'title', 'source', 'speeds']],
  ['kv', 'bober-kv', BoberKvCard, ['title', 'source']],
  ['select', 'bober-select', BoberSelectCard, ['entity', 'name', 'min']],
  ['switchboard', 'bober-switchboard', BoberSwitchboardCard, ['title', 'source', 'min']],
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
    expect(BoberControlCard.getStubConfig(full).entity).toBe('light.k');
    expect(BoberButtonCard.getStubConfig(full).entity).toBe('light.k');
    expect(BoberActionCard.getStubConfig(full).entity).toBe('camera.a');
    const sel = hass({
      'light.k': ent('on', {}, 'light.k'),
      'input_select.m': ent('a', {}, 'input_select.m'),
    });
    expect(BoberSelectCard.getStubConfig(sel).entity).toBe('input_select.m');
    const kv = BoberKvCard.getStubConfig(full);
    expect((kv.rows as { entity: string }[])[0].entity).toBe('sensor.t');
  });
  it('empty fallbacks', () => {
    const e = hass({});
    expect(BoberControlCard.getStubConfig(e).entity).toBe('light.example');
    expect(BoberActionCard.getStubConfig(e).tap_action).toEqual({
      action: 'none',
    });
    expect(BoberKvCard.getStubConfig(e).rows).toEqual([]);
    expect(BoberSelectCard.getStubConfig(e).entity).toBe('select.example');
  });
});

describe('every card before setConfig', () => {
  const tags = (window.customCards ?? []).map((c) => c.type).filter((t) => t.startsWith('bober-'));

  it('lists every card', () => {
    expect(tags.length).toBeGreaterThanOrEqual(19);
  });

  it.each(tags)('%s connects, gets hass and disconnects without throwing', async (tag) => {
    const card = document.createElement(tag) as HTMLElement & {
      hass?: HomeAssistant;
      updateComplete: Promise<boolean>;
    };
    expect(() => document.body.appendChild(card)).not.toThrow();
    card.hass = full;
    await card.updateComplete;
    expect(() => card.remove()).not.toThrow();
  });
});
