import '../src/index';

import { afterEach, describe, expect, it } from 'vitest';

import { BoberActionCard } from '../src/cards/action';
import { BoberButtonCard } from '../src/cards/button';
import { BoberCameraCard } from '../src/cards/camera';
import { BoberControlCard } from '../src/cards/control';
import { BoberCountdownCard } from '../src/cards/countdown';
import { BoberCoversCard } from '../src/cards/covers';
import { BoberDockerTableCard } from '../src/cards/docker-table';
import { BoberFanCard } from '../src/cards/fan';
import { BoberGalleryCard } from '../src/cards/gallery';
import { BoberGaugesCard } from '../src/cards/gauges';
import { BoberHeaderCard } from '../src/cards/header';
import { BoberKvCard } from '../src/cards/kv';
import { BoberNumberCard } from '../src/cards/number';
import { BoberSelectCard } from '../src/cards/select';
import { BoberSetpointCard } from '../src/cards/setpoint';
import { BoberSwitchboardCard } from '../src/cards/switchboard';
import { BoberTileCard } from '../src/cards/tile';
import { BoberUplinkCard } from '../src/cards/uplink';
import { BoberVacuumCard } from '../src/cards/vacuum';
import { BoberWgPeersCard } from '../src/cards/wg-peers';
import { firstEntityOf, firstEntityWithAttribute } from '../src/shared/editor';
import type { HomeAssistant } from '../src/shared/types';
import { ent, hass } from './helpers';

afterEach(() => {
  document.body.replaceChildren();
});

interface Cls {
  getConfigForm(): { schema: { name: string }[]; computeLabel?: (s: { name: string }) => string };
  getStubConfig(h: HomeAssistant): Record<string, unknown>;
}

const cases: [string, string, Cls, string[]][] = [
  [
    'tile',
    'bober-terminal-tile',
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
      'icon_color',
      'icon_anim',
      'tap_action',
    ],
  ],
  [
    'action',
    'bober-terminal-action',
    BoberActionCard,
    ['name', 'icon', 'icon_color', 'entity', 'tap_action', 'hold_action'],
  ],
  [
    'button',
    'bober-terminal-button',
    BoberButtonCard,
    ['name', 'icon', 'icon_color', 'entity', 'size', 'tap_action'],
  ],
  [
    'control',
    'bober-terminal-control',
    BoberControlCard,
    ['entity', 'name', 'icon', 'tap_action', 'hold_action'],
  ],
  [
    'docker-table',
    'bober-terminal-docker-table',
    BoberDockerTableCard,
    ['title', 'containers_entity', 'stats_entity'],
  ],
  ['fan', 'bober-terminal-fan', BoberFanCard, ['entity', 'title', 'source', 'speeds']],
  ['kv', 'bober-terminal-kv', BoberKvCard, ['title', 'source']],
  ['select', 'bober-terminal-select', BoberSelectCard, ['entity', 'name', 'min']],
  ['switchboard', 'bober-terminal-switchboard', BoberSwitchboardCard, ['title', 'source', 'min']],
  ['wg-peers', 'bober-terminal-wg-peers', BoberWgPeersCard, ['title', 'entity']],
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

describe('firstEntityOf', () => {
  it('returns the first entity of the domains, else undefined', () => {
    expect(firstEntityOf(full, ['light', 'sensor'])).toBe('sensor.t');
    expect(firstEntityOf(full, ['fan'])).toBeUndefined();
    expect(firstEntityOf(undefined, ['fan'])).toBeUndefined();
  });
});

describe('stubs never pick an entity of another domain', () => {
  // Only entities that no card of these domains could use.
  const other = hass({
    'zone.home': ent('0', {}, 'zone.home'),
    'person.p': ent('home', {}, 'person.p'),
  });
  type Pick = (stub: Record<string, unknown>) => unknown;
  const first =
    (key: string): Pick =>
    (stub) =>
      (stub[key] as Record<string, unknown>[])[0];
  const cases: [string, Cls, Pick, unknown][] = [
    ['fan', BoberFanCard, (s) => s.entity, 'fan.example'],
    ['vacuum', BoberVacuumCard, (s) => s.entity, 'vacuum.example'],
    ['number', BoberNumberCard, (s) => s.entity, 'number.example'],
    ['select', BoberSelectCard, (s) => s.entity, 'select.example'],
    [
      'covers',
      BoberCoversCard,
      (s) => (first('rows')(s) as { entity: string }).entity,
      'cover.example',
    ],
    [
      'gallery',
      BoberGalleryCard,
      (s) => (first('images')(s) as { entity: string }).entity,
      'image.example',
    ],
    [
      'switchboard',
      BoberSwitchboardCard,
      (s) => (first('rows')(s) as { buttons: { entity: string }[] }).buttons[0].entity,
      'light.example',
    ],
    ['camera', BoberCameraCard, (s) => s.entity, 'camera.example'],
    ['header', BoberHeaderCard, (s) => s.health_entity, 'binary_sensor.healthy'],
    [
      'uplink',
      BoberUplinkCard,
      (s) => (first('routes')(s) as { ok_entity: string }).ok_entity,
      'binary_sensor.internet_ok',
    ],
    ['countdown remaining', BoberCountdownCard, (s) => s.remaining_entity, 'sensor.example'],
    ['countdown status', BoberCountdownCard, (s) => s.status_entity, 'sensor.example'],
    ['setpoint', BoberSetpointCard, (s) => s.entity, 'sensor.example'],
    [
      'gauges',
      BoberGaugesCard,
      (s) => (first('items')(s) as { entity: string }).entity,
      'sensor.example',
    ],
    ['control', BoberControlCard, (s) => s.entity, 'light.example'],
    ['button', BoberButtonCard, (s) => s.entity, undefined],
  ];
  it.each(cases)('%s', (_n, cls, pick, expected) => {
    expect(pick(cls.getStubConfig(other))).toBe(expected);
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

describe('firstEntityWithAttribute', () => {
  const states = hass({
    'sensor.plain': ent('1', {}, 'sensor.plain'),
    'sensor.nul': ent('1', { containers: null }, 'sensor.nul'),
    'light.l': ent('on', { containers: [] }, 'light.l'),
    'sensor.docker': ent('1', { containers: [] }, 'sensor.docker'),
  });
  it('returns the first entity of the domain that has the attribute', () => {
    expect(firstEntityWithAttribute(states, 'sensor', 'containers')).toBe('sensor.docker');
    expect(firstEntityWithAttribute(states, 'light', 'containers')).toBe('light.l');
  });
  it('is undefined without a match or without hass', () => {
    expect(firstEntityWithAttribute(states, 'sensor', 'events')).toBeUndefined();
    expect(firstEntityWithAttribute(states, 'fan', 'containers')).toBeUndefined();
    expect(firstEntityWithAttribute(undefined, 'sensor', 'containers')).toBeUndefined();
  });
});
