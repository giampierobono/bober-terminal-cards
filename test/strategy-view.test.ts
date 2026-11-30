import '../src/cards/camera';
import '../src/cards/control';
import '../src/cards/covers';
import '../src/cards/fan';
import '../src/cards/gallery';
import '../src/cards/header';
import '../src/cards/kv';
import '../src/cards/number';
import '../src/cards/panel';
import '../src/cards/select';
import '../src/cards/setpoint';
import '../src/cards/tile';
import '../src/cards/vacuum';

import { describe, expect, it } from 'vitest';

import type { Group, Kind, StrategyEntity } from '../src/strategy/collect';
import { homeView, viewForGroup } from '../src/strategy/view';

const opts = { prompt: 'bober@home:~$' };
const e = (kind: Kind, id: string, name = id, device_class?: string): StrategyEntity => ({
  entity_id: id,
  name,
  kind,
  ...(device_class ? { device_class } : {}),
});
const grp = (entities: StrategyEntity[], id = 'kitchen', name = 'Kitchen'): Group => ({
  id,
  name,
  entities,
});
const cardsOf = (g: Group) => viewForGroup(g, opts).sections.slice(1);
const find = (g: Group, type: string) =>
  cardsOf(g)
    .flatMap((s) => s.cards)
    .filter((c) => c.type === type);

describe('viewForGroup', () => {
  it('builds the header section', () => {
    const v = viewForGroup(grp([]), opts);
    expect(v).toMatchObject({
      path: 'area-kitchen',
      title: 'Kitchen',
      type: 'sections',
      max_columns: 4,
    });
    expect(v.sections).toEqual([
      {
        type: 'grid',
        column_span: 4,
        cards: [
          { type: 'custom:bober-header', prompt: opts.prompt, command: 'ls kitchen', sweep: true },
        ],
      },
    ]);
  });

  it('keeps other as other and carries the icon', () => {
    expect(viewForGroup(grp([], 'other', 'Other'), opts).path).toBe('other');
    expect(viewForGroup({ ...grp([]), icon: 'mdi:sofa' }, opts).icon).toBe('mdi:sofa');
  });

  it('maps kinds in family order, each section with a title card', () => {
    const g = grp([
      e('image', 'image.i', 'I'),
      e('camera', 'camera.c'),
      e('text', 'sensor.t', 'T'),
      e('cover', 'cover.a', 'A'),
      e('cover', 'cover.b', 'B'),
      e('vacuum', 'vacuum.v'),
      e('fan', 'fan.f'),
      e('climate', 'climate.h', 'Hall'),
      e('control', 'light.l'),
      e('select', 'select.s'),
      e('number', 'number.n'),
    ]);
    const secs = cardsOf(g);
    expect(secs.map((s) => s.cards[0])).toEqual(
      ['CONTROLS', 'CLIMATE', 'FANS / VACUUMS', 'COVERS', 'SENSORS', 'CAMERAS'].map((t) => ({
        type: 'custom:bober-panel',
        title: t,
      })),
    );
    expect(secs[0]?.cards.slice(1).map((c) => c.type)).toEqual([
      'custom:bober-control',
      'custom:bober-select',
      'custom:bober-number',
    ]);
    expect(secs[1]?.cards[1]).toEqual({
      type: 'custom:bober-setpoint',
      entity: 'climate.h',
      target_entity: 'climate.h',
      attribute: 'current_temperature',
      target_attribute: 'temperature',
      title: 'HALL',
    });
    expect(secs[2]?.cards.slice(1).map((c) => c.type)).toEqual([
      'custom:bober-fan',
      'custom:bober-vacuum',
    ]);
    expect(secs[3]?.cards[1]).toEqual({
      type: 'custom:bober-covers',
      rows: [
        { label: 'A', entity: 'cover.a' },
        { label: 'B', entity: 'cover.b' },
      ],
    });
    expect(secs[5]?.cards.slice(1)).toEqual([
      { type: 'custom:bober-camera', entity: 'camera.c' },
      { type: 'custom:bober-gallery', images: [{ entity: 'image.i', label: 'I' }] },
    ]);
  });

  it('omits families with no entities', () => {
    expect(cardsOf(grp([e('fan', 'fan.f')]))).toHaveLength(1);
  });

  it('maps sensors', () => {
    const g = grp([
      e('measure', 'sensor.w', 'W'),
      e('binary', 'binary_sensor.d', 'Door', 'door'),
      e('binary', 'binary_sensor.s', 'Smoke', 'smoke'),
      e('text', 'sensor.a', 'A'),
      e('text', 'sensor.ts', 'TS', 'timestamp'),
    ]);
    expect(cardsOf(g)[0]?.cards.slice(1)).toEqual([
      { type: 'custom:bober-tile', entity: 'sensor.w', label: 'W' },
      { type: 'custom:bober-tile', entity: 'binary_sensor.d', label: 'Door' },
      {
        type: 'custom:bober-tile',
        entity: 'binary_sensor.s',
        label: 'Smoke',
        good_states: ['off'],
        bad_states: ['on'],
      },
      {
        type: 'custom:bober-kv',
        rows: [
          { entity: 'sensor.a', label: 'A' },
          { entity: 'sensor.ts', label: 'TS', format: 'ago' },
        ],
      },
    ]);
  });

  it.each([
    'battery',
    'carbon_monoxide',
    'gas',
    'moisture',
    'problem',
    'safety',
    'smoke',
    'tamper',
  ])('marks binary class %s as a problem sensor', (dc) => {
    const [tile] = find(grp([e('binary', 'binary_sensor.x', 'X', dc)]), 'custom:bober-tile');
    expect(tile).toMatchObject({ good_states: ['off'], bad_states: ['on'] });
  });

  it('generates configs the real cards accept', () => {
    const all = grp([
      e('control', 'light.l'),
      e('select', 'select.s'),
      e('number', 'number.n'),
      e('climate', 'climate.h'),
      e('fan', 'fan.f'),
      e('vacuum', 'vacuum.v'),
      e('cover', 'cover.c'),
      e('measure', 'sensor.m'),
      e('binary', 'binary_sensor.b', 'B', 'smoke'),
      e('text', 'sensor.t', 'T', 'timestamp'),
      e('camera', 'camera.c'),
      e('image', 'image.i'),
    ]);
    const view = viewForGroup(all, opts);
    const home = homeView([all], grp([e('fan', 'fan.o')], 'other', 'Other'), opts);
    const empty = homeView([], grp([], 'other', 'Other'), opts);
    const cards = [view, home, empty].flatMap((v) => v.sections.flatMap((s) => s.cards));
    const types = new Set(cards.map((c) => c.type as string));
    expect(types.size).toBe(13);
    for (const c of cards) {
      const el = document.createElement(
        (c.type as string).replace('custom:', ''),
      ) as HTMLElement & {
        setConfig(x: unknown): void;
      };
      expect(typeof el.setConfig, String(c.type)).toBe('function');
      expect(() => el.setConfig(c), JSON.stringify(c)).not.toThrow();
    }
  });
});

describe('homeView', () => {
  it('has a panel per area and per non-empty other', () => {
    const v = homeView(
      [grp([e('fan', 'fan.a'), e('control', 'light.a')])],
      grp([e('fan', 'fan.o')], 'other', 'Other'),
      opts,
    );
    expect(v).toMatchObject({ path: 'home', title: 'Home' });
    expect(v.sections[0]?.cards[0]).toMatchObject({ command: 'status', prompt: opts.prompt });
    const panels = v.sections[1]?.cards ?? [];
    expect(panels).toEqual([
      {
        type: 'custom:bober-panel',
        title: 'Kitchen',
        body: "{{ area_entities('kitchen') | select('match', '(light|switch|fan)\\\\.') | select('is_state', 'on') | list | count }} on · 2 entities",
        tap_action: { action: 'navigate', navigation_path: 'area-kitchen' },
      },
      {
        type: 'custom:bober-panel',
        title: 'Other',
        body: '1 entities',
        tap_action: { action: 'navigate', navigation_path: 'other' },
      },
    ]);
  });

  it('skips an empty other', () => {
    const v = homeView([grp([])], grp([], 'other', 'Other'), opts);
    expect(v.sections[1]?.cards).toHaveLength(1);
  });

  it('explains an empty instance', () => {
    const v = homeView([], grp([], 'other', 'Other'), opts);
    expect(v.sections).toHaveLength(2);
    expect(v.sections[1]?.cards).toEqual([
      {
        type: 'custom:bober-panel',
        title: 'NO.DEVICES',
        body: 'add devices or areas in Home Assistant, then reload this dashboard',
      },
    ]);
  });
});

describe('unsafe text', () => {
  const evil = '<b>{{ 7*7 }}</b>';
  it('keeps hostile names out of templates', () => {
    const bad = grp([e('fan', 'fan.f', evil), e('cover', 'cover.c', evil)], 'ok', evil);
    const views = [viewForGroup(bad, opts), homeView([bad], grp([], 'other', 'Other'), opts)];
    for (const v of views) {
      const walk = (x: unknown, key: string): void => {
        if (typeof x === 'string') {
          if (x.includes('{{')) {
            if (key === 'title' || key === 'label') {
              expect(x).toBe(evil);
              return;
            }
            expect(key).toBe('body');
            expect(x).toBe(
              "{{ area_entities('ok') | select('match', '(light|switch|fan)\\\\.') | select('is_state', 'on') | list | count }} on · 2 entities",
            );
          }
        } else if (Array.isArray(x)) x.forEach((i) => walk(i, key));
        else if (x && typeof x === 'object') Object.entries(x).forEach(([k, val]) => walk(val, k));
      };
      walk(v, '');
    }
    expect(JSON.stringify(views[0])).toContain(evil);
  });

  it.each(["a'b", 'Kitchen', 'a-b', "x') }}{{ 1", ''])('plain body for id %j', (id) => {
    const v = homeView([grp([e('fan', 'fan.f')], id, evil)], grp([], 'other', 'Other'), opts);
    const panel = v.sections[1]?.cards[0];
    expect(panel.body).toBe('1 entities');
    expect(JSON.stringify(panel)).not.toContain('area_entities');
  });
});
