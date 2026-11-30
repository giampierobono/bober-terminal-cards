import { afterEach, describe, expect, it, vi } from 'vitest';

import { BoberRestartButtonCard, containerDetails } from '../src/cards/restart-button';
import { collectActions, ent, haCard, hass, mountCard, pointer } from './helpers';

afterEach(() => {
  document.body.replaceChildren();
  vi.useRealTimers();
});

const C = 'sensor.docker_containers';
const S = 'sensor.docker_container_stats';
const info = [{ name: 'web', state: 'running', health: 'healthy', status: 'Up 3 days' }];
const stats = [{ name: 'web', cpu_percent: 1.234, memory_usage_mib: 41.6 }];
const states = (containers: unknown = info, st: unknown = stats) =>
  hass({
    [C]: ent('ok', { containers }, C),
    [S]: ent('ok', { containers: st }, S),
  });
const TAP = {
  action: 'perform-action',
  perform_action: 'rest_command.docker_restart',
  data: { name: 'web' },
  confirmation: { text: 'Restart web?' },
};
const mount = (cfg: Record<string, unknown> = {}, h = states()) =>
  mountCard<BoberRestartButtonCard>(
    'bober-terminal-restart-button',
    { name: 'Web', containers_entity: C, stats_entity: S, container_name: 'web', ...cfg },
    h,
  );
const css = (): string =>
  (BoberRestartButtonCard.styles as { cssText: string }[]).map((s) => s.cssText).join('\n');

describe('containerDetails', () => {
  it('running is green with cpu, memory and uptime without the Up prefix', () => {
    expect(containerDetails('web', info, stats)).toEqual({
      cls: 'g',
      text: '● RUNNING / HEALTHY',
      sub: ' · cpu 1.2% · 42M · 3 days',
    });
  });

  it('cpu and memory follow the number format of the profile', () => {
    const big = [{ name: 'web', cpu_percent: 3.44, memory_usage_mib: 1234.4 }];
    const sub = (locale: Record<string, unknown>) =>
      containerDetails('web', info, big, hass({}, { locale: { language: 'it', ...locale } })).sub;
    expect(sub({})).toBe(' · cpu 3,4% · 1.234M · 3 days');
    expect(sub({ language: 'en' })).toBe(' · cpu 3.4% · 1,234M · 3 days');
    expect(sub({ number_format: 'none' })).toBe(' · cpu 3.4% · 1234M · 3 days');
    expect(sub({ number_format: 'comma_decimal' })).toBe(' · cpu 3.4% · 1,234M · 3 days');
  });

  it('restarting or unhealthy is red and alarmed', () => {
    const r = containerDetails('a', [{ name: 'a', state: 'restarting' }], []);
    expect(r.cls).toBe('r alarm');
    const u = containerDetails('a', [{ name: 'a', state: 'running', health: 'unhealthy' }], []);
    expect(u.cls).toBe('r alarm');
    expect(u.text).toBe('● RUNNING / UNHEALTHY');
  });

  it('other states are dim; health none is not shown', () => {
    const d = containerDetails('a', [{ name: 'a', state: 'exited', health: 'none' }], []);
    expect(d.cls).toBe('d');
    expect(d.text).toBe('● EXITED');
  });

  it('cpu and memory are -- without stats, and the state falls back to the stats', () => {
    const d = containerDetails('a', [{ name: 'a', state: 'running' }], []);
    expect(d.sub).toBe(' · cpu -- · --');
    expect(containerDetails('a', [], [{ name: 'a', state: 'paused' }]).text).toBe('● PAUSED');
  });

  it.each([
    ['strings', 'x', 'y'],
    ['objects', { a: 1 }, { b: 2 }],
    ['nulls', null, undefined],
    ['junk items', [null, 5, 'x', { state: 'running' }], [null, 1, {}]],
    ['bad numbers', [], [{ name: 'a', cpu_percent: 'abc', memory_usage_mib: {} }]],
  ])('malformed %s give UNKNOWN and --, no throw', (_n, c, s) => {
    const d = containerDetails('a', c, s);
    expect(d.text).toBe('● UNKNOWN');
    expect(d.sub).toBe(' · cpu -- · --');
  });
});

describe('render', () => {
  it('renders icon (default mdi:restart), name text and the details', async () => {
    const card = await mount({ name: '<b>Web</b>' });
    const root = card.shadowRoot!;
    expect((root.querySelector('ha-icon') as unknown as { icon: string }).icon).toBe('mdi:restart');
    expect(root.querySelector('.name')!.textContent).toBe('<b>Web</b>');
    expect(root.querySelector('.name b')).toBeNull();
    expect(root.querySelector('.details .g')!.textContent).toBe('● RUNNING / HEALTHY');
    expect(root.querySelector('.details .d')!.textContent).toBe(' · cpu 1.2% · 42M · 3 days');
  });

  it('takes the container from tap_action.data.name when container_name is unset', async () => {
    const card = await mount({ container_name: undefined, tap_action: TAP });
    expect(card.shadowRoot!.querySelector('.details .g')).not.toBeNull();
  });

  it('malformed sensors render UNKNOWN without throwing', async () => {
    const card = await mount({}, states('x', { a: 1 }));
    expect(card.shadowRoot!.querySelector('.details')!.textContent).toBe('● UNKNOWN · cpu -- · --');
  });

  it('applies icon_color and border_color through styleMap', async () => {
    const card = await mount({ icon: 'mdi:x', icon_color: '#00e5ff', border_color: '#ff0000' });
    expect(card.shadowRoot!.querySelector<HTMLElement>('ha-icon')!.style.color).toBe('#00e5ff');
    expect(haCard(card).style.borderColor).toBe('#ff0000');
    const plain = await mount();
    expect(haCard(plain).hasAttribute('style')).toBe(false);
  });
});

describe('css', () => {
  it('ports the source layout', () => {
    const s = css();
    expect(s).toContain('grid-template-columns: 22px minmax(0, 1fr)');
    expect(s).toContain("grid-template-areas: 'i n' 'i details'");
    expect(s).toContain('min-height: 50px');
    expect(s).toMatch(/\.name \{[^}]*font-size: 11\.5px[^}]*text-overflow: ellipsis/s);
    expect(s).toMatch(/\.details \{[^}]*font-size: 9\.5px[^}]*text-overflow: ellipsis/s);
    expect(s).toMatch(/\.name \{[^}]*text-transform: uppercase/s);
  });
});

describe('actions (Review Focus 3)', () => {
  it('a tap without tap_action fires nothing', async () => {
    const card = await mount();
    const events = collectActions(card);
    const callService = vi.fn();
    card.hass = { ...states(), callService };
    await card.updateComplete;
    pointer(haCard(card), 'pointerdown');
    pointer(haCard(card), 'pointerup');
    expect(events).toHaveLength(0);
    expect(callService).not.toHaveBeenCalled();
  });

  it('a tap with tap_action fires one hass-action carrying the confirmation, no service', async () => {
    const callService = vi.fn();
    const card = await mount({ tap_action: TAP }, { ...states(), callService });
    const events = collectActions(card);
    pointer(haCard(card), 'pointerdown');
    pointer(haCard(card), 'pointerup');
    expect(events).toHaveLength(1);
    expect(events[0].detail.action).toBe('tap');
    expect(events[0].detail.config.tap_action).toEqual(TAP);
    expect(events[0].detail.config.tap_action?.confirmation).toEqual({ text: 'Restart web?' });
    expect(callService).not.toHaveBeenCalled();
  });

  it('Enter on the focused card fires the tap action exactly once', async () => {
    const card = await mount({ tap_action: TAP });
    const events = collectActions(card);
    haCard(card).dispatchEvent(
      new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, composed: true }),
    );
    expect(events).toHaveLength(1);
    expect(events[0].detail.action).toBe('tap');
    expect(events[0].detail.config.tap_action).toEqual(TAP);
  });

  it('a hold fires more-info of the containers sensor', async () => {
    vi.useFakeTimers();
    const card = await mount({ tap_action: TAP });
    const events = collectActions(card);
    pointer(haCard(card), 'pointerdown');
    vi.advanceTimersByTime(600);
    pointer(haCard(card), 'pointerup');
    expect(events).toHaveLength(1);
    expect(events[0].detail.action).toBe('hold');
    expect(events[0].detail.config.hold_action).toEqual({ action: 'more-info', entity: C });
  });

  it('an explicit hold_action overrides the default', async () => {
    vi.useFakeTimers();
    const card = await mount({ hold_action: { action: 'navigate', navigation_path: '/x' } });
    const events = collectActions(card);
    pointer(haCard(card), 'pointerdown');
    vi.advanceTimersByTime(600);
    expect(events[0].detail.config.hold_action?.action).toBe('navigate');
  });
});

describe('config and watching', () => {
  it('requires both sensors with a readable error', () => {
    const el = new BoberRestartButtonCard();
    expect(() => el.setConfig({ type: 'x', stats_entity: S } as never)).toThrow(
      'containers_entity is required',
    );
    expect(() => el.setConfig({ type: 'x', containers_entity: C } as never)).toThrow(
      'stats_entity is required',
    );
  });

  it('watchedEntities covers both sensors and an unrelated entity does not re-render', async () => {
    const h = states();
    const card = await mount({}, h);
    const watched = (card as unknown as { watchedEntities(): string[] }).watchedEntities();
    expect(watched).toEqual([C, S]);
    const spy = vi.spyOn(card as unknown as { renderBody(): unknown }, 'renderBody');
    card.hass = { ...h, states: { ...h.states, 'sensor.other': ent('1', {}, 'sensor.other') } };
    await card.updateComplete;
    expect(spy).not.toHaveBeenCalled();
    card.hass = { ...h, states: { ...h.states, [S]: ent('ok', { containers: [] }, S) } };
    await card.updateComplete;
    expect(spy).toHaveBeenCalled();
  });
});

describe('editor', () => {
  it('schema, helper text and stub', () => {
    const f = BoberRestartButtonCard.getConfigForm();
    expect(f.schema.map((s) => s.name)).toEqual([
      'name',
      'icon',
      'container_name',
      'containers_entity',
      'stats_entity',
      'icon_color',
      'border_color',
      'tap_action',
      'hold_action',
    ]);
    expect(f.schema[3].selector).toEqual({ entity: {} });
    expect(f.computeHelper?.({ name: 'tap_action' })).toMatch(/confirmation.*perform-action/s);
    expect(BoberRestartButtonCard.getStubConfig(hass({}))).toMatchObject({
      type: 'custom:bober-terminal-restart-button',
      containers_entity: 'sensor.docker_containers',
      stats_entity: 'sensor.docker_container_stats',
    });
    const plain = hass({ 'sensor.t': ent('1', {}, 'sensor.t') });
    expect(BoberRestartButtonCard.getStubConfig(plain).containers_entity).toBe(
      'sensor.docker_containers',
    );
    const withAttr = hass({
      'sensor.t': ent('1', {}, 'sensor.t'),
      'sensor.u': ent('1', { containers: [] }, 'sensor.u'),
    });
    expect(BoberRestartButtonCard.getStubConfig(withAttr).containers_entity).toBe('sensor.u');
  });
});

describe('empty icon', () => {
  it('falls back to mdi:restart', async () => {
    const card = await mount({ icon: '' });
    expect((card.shadowRoot!.querySelector('ha-icon') as unknown as { icon: string }).icon).toBe(
      'mdi:restart',
    );
  });
});
