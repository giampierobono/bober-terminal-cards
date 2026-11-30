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

import type { Group, Kind, StrategyEntity } from 'bober-core/strategy/collect';
import { homeView, type StrategyOptions, viewForGroup } from 'bober-core/strategy/view';
import { describe, expect, it, vi } from 'vitest';

import { TERMINAL_COPY } from '../src/strategy/copy';
import { ent, flush, hass, mountCard } from './helpers';

// The view builders are tested in bober-core; these cases run the generated configs
// through the terminal's real cards.

const PREFIX = 'bober-terminal';
const opts: StrategyOptions = { prompt: 'bober@home:~$' };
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
const other = (entities: StrategyEntity[] = []): Group => ({
  id: 'other',
  name: 'Other',
  other: true,
  entities,
});
const view = (g: Group) => viewForGroup(g, opts, PREFIX, TERMINAL_COPY);
const home = (areas: Group[], o: Group) => homeView(areas, o, opts, PREFIX, TERMINAL_COPY);

describe('generated configs', () => {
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
    const area = view(all);
    const landing = home([all], other([e('fan', 'fan.o')]));
    const empty = home([], other());
    const cards = [area, landing, empty].flatMap((v) => v.sections.flatMap((s) => s.cards));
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

describe('unsafe text', () => {
  const nasty = '{{ states("lock.front") }}';

  it('never sends the original expression to render_template', async () => {
    const [card] = view(grp([e('measure', 'sensor.m', nasty)]))
      .sections.flatMap((s) => s.cards)
      .filter((c) => c.type === 'custom:bober-terminal-tile');
    const sent: string[] = [];
    const h = hass(
      { 'sensor.m': ent('1') },
      {
        connection: {
          subscribeMessage: vi.fn((_cb: unknown, msg: Record<string, unknown>) => {
            sent.push(msg.template as string);
            return Promise.resolve(() => Promise.resolve());
          }),
        },
      },
    );
    await mountCard('bober-terminal-tile', card, h);
    await flush();
    expect(sent).toEqual([`{{ ${JSON.stringify(nasty)} }}`]);
  });
});
