import { containerModel } from 'bober-core/cards/restart-button';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { BoberRestartButtonCard, containerLook } from '../src/cards/restart-button';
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

describe('containerLook', () => {
  const look = (c: unknown, s: unknown, h?: ReturnType<typeof hass>) =>
    containerLook(containerModel('web', c, s, h));

  it('running is green with cpu, memory and uptime without the Up prefix', () => {
    expect(look(info, stats)).toEqual({
      cls: 'g',
      text: '● RUNNING / HEALTHY',
      sub: ' · cpu 1.2% · 42M · 3 days',
    });
  });

  it('cpu and memory carry their units in the digits of the profile', () => {
    const big = [{ name: 'web', cpu_percent: 3.44, memory_usage_mib: 1234.4 }];
    expect(look(info, big, hass({}, { locale: { language: 'it' } })).sub).toBe(
      ' · cpu 3,4% · 1234M · 3 days',
    );
  });

  it('alarm is red and blinking; health is upper-cased', () => {
    expect(look([{ name: 'web', state: 'restarting' }], []).cls).toBe('r alarm');
    const u = look([{ name: 'web', state: 'running', health: 'unhealthy' }], []);
    expect(u.cls).toBe('r alarm');
    expect(u.text).toBe('● RUNNING / UNHEALTHY');
  });

  it('other states are dim; no health, no slash', () => {
    const d = look([{ name: 'web', state: 'exited', health: 'none' }], []);
    expect(d.cls).toBe('d');
    expect(d.text).toBe('● EXITED');
  });

  it('missing numbers are --, unknown is UNKNOWN', () => {
    expect(look([{ name: 'web', state: 'running' }], []).sub).toBe(' · cpu -- · --');
    expect(look('x', 'y')).toEqual({ cls: 'd', text: '● UNKNOWN', sub: ' · cpu -- · --' });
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

describe('empty icon', () => {
  it('falls back to mdi:restart', async () => {
    const card = await mount({ icon: '' });
    expect((card.shadowRoot!.querySelector('ha-icon') as unknown as { icon: string }).icon).toBe(
      'mdi:restart',
    );
  });
});

describe('stub', () => {
  it('stub type is custom:bober-terminal-restart-button', () => {
    expect(BoberRestartButtonCard.getStubConfig(hass({})).type).toBe(
      'custom:bober-terminal-restart-button',
    );
  });
});
