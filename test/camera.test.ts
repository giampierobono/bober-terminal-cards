import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { BoberCameraCard, cameraLive, INNER_CARD_MOD } from '../src/cards/camera';
import type { HomeAssistant } from '../src/shared/types';
import { collectActions, ent, hass, mountCard, root, tap } from './helpers';

/** Stand-in for hui-picture-entity-card: records its config and every `hass` set. */
class FakePictureCard extends HTMLElement {
  config: Record<string, unknown> = {};
  hassSets: (HomeAssistant | undefined)[] = [];
  set hass(h: HomeAssistant | undefined) {
    this.hassSets.push(h);
  }
}
customElements.define('fake-picture-card', FakePictureCard);

const CAM = 'camera.bed';
const PTZ = {
  left: 'button.pan_left',
  right: 'button.pan_right',
  up: 'input_button.tilt_up',
  down: 'button.tilt_down',
};

let created: FakePictureCard[] = [];
const createCardElement = vi.fn((config: Record<string, unknown>) => {
  const el = new FakePictureCard();
  el.config = config;
  created.push(el);
  return el;
});

type HelperWindow = Window & { loadCardHelpers?: unknown };

beforeEach(() => {
  created = [];
  createCardElement.mockClear();
  (window as HelperWindow).loadCardHelpers = () => Promise.resolve({ createCardElement });
});

afterEach(() => {
  document.body.replaceChildren();
  delete (window as HelperWindow).loadCardHelpers;
  vi.useRealTimers();
  vi.restoreAllMocks();
});

const states = (camState: string | null, extra: Record<string, string> = {}) => {
  const s: Record<string, ReturnType<typeof ent>> = {};
  if (camState !== null) s[CAM] = ent(camState, { friendly_name: 'Bedroom live' }, CAM);
  for (const id of Object.values(PTZ)) s[id] = ent('unknown', {}, id);
  for (const [id, v] of Object.entries(extra)) s[id] = ent(v, {}, id);
  return s;
};

const last = <T>(l: T[]): T | undefined => l[l.length - 1];
const text = (c: HTMLElement, sel: string) =>
  root(c).querySelector(sel)!.textContent.replace(/\s+/g, ' ').trim();

/** Waits for the async inner card creation and the render it triggers. */
async function settle(c: BoberCameraCard): Promise<void> {
  for (let i = 0; i < 5; i++) {
    await Promise.resolve();
    await c.updateComplete;
  }
}

async function mount(config: Record<string, unknown> = {}, camState: string | null = 'streaming') {
  const h = hass(states(camState));
  const c = await mountCard<BoberCameraCard>(
    'bober-terminal-camera',
    { entity: CAM, ...config },
    h,
  );
  await settle(c);
  return c;
}

describe('cameraLive', () => {
  it('is true for streaming, recording and idle (a working camera that is not streaming)', () => {
    expect(cameraLive('streaming')).toBe(true);
    expect(cameraLive('recording')).toBe(true);
    expect(cameraLive('idle')).toBe(true);
  });
  it('is false for dead states and a missing state', () => {
    for (const s of ['unavailable', 'unknown', 'off', undefined]) {
      expect(cameraLive(s)).toBe(false);
    }
  });
});

describe('bober-terminal-camera', () => {
  it('shows REC and the label when live, plus the friendly name and state', async () => {
    const c = await mount({ label: 'BEDROOM.CAM' });
    expect(text(c, '.top > span')).toBe('● REC · BEDROOM.CAM');
    expect(root(c).querySelector('.top .blink')!.classList.contains('r')).toBe(true);
    expect(root(c).querySelector('.nosig')).toBeNull();
    expect(root(c).querySelector('.hud')!.classList.contains('down')).toBe(false);
    const bottom = root(c).querySelectorAll('.bottom > span');
    expect(bottom[0].textContent).toBe('BEDROOM LIVE');
    expect(bottom[1].textContent).toBe('STREAMING');
    expect(root(c).querySelectorAll('.corner').length).toBe(4);
  });

  it('shows OFFLINE, NO SIGNAL and the state when dead; label defaults to CAM', async () => {
    const c = await mount({}, 'off');
    expect(text(c, '.top > span')).toBe('○ OFFLINE · CAM');
    expect(root(c).querySelector('.hud')!.classList.contains('down')).toBe(true);
    expect(text(c, '.nosig .r')).toBe('NO SIGNAL');
    expect(text(c, '.nosig .d')).toBe('off');
    expect(root(c).querySelectorAll('.bottom > span')[1].textContent).toBe('OFF');
  });

  it('shows an idle camera as live, without NO SIGNAL', async () => {
    const c = await mount({}, 'idle');
    expect(text(c, '.top > span')).toBe('● REC · CAM');
    expect(root(c).querySelector('.nosig')).toBeNull();
    expect(root(c).querySelector('.hud')!.classList.contains('down')).toBe(false);
  });

  it('treats a missing entity as unavailable and shows its id', async () => {
    const c = await mount({}, null);
    expect(text(c, '.top > span')).toBe('○ OFFLINE · CAM');
    expect(text(c, '.nosig .d')).toBe('unavailable');
    const bottom = root(c).querySelectorAll('.bottom > span');
    expect(bottom[0].textContent).toBe('CAMERA.BED');
    expect(bottom[1].textContent).toBe('UNAVAILABLE');
  });

  it('shows the HUD clock and ticks it every second', async () => {
    vi.useFakeTimers({ toFake: ['Date', 'setInterval', 'clearInterval'] });
    vi.setSystemTime(new Date(2026, 10, 29, 9, 5, 7));
    const c = await mount();
    expect((c as unknown as { tickMs(): number }).tickMs()).toBe(1000);
    expect(text(c, '.top .clock')).toBe('9:05:07 AM');
    vi.advanceTimersByTime(1000);
    await c.updateComplete;
    expect(text(c, '.top .clock')).toBe('9:05:08 AM');
  });

  it('shows the HUD clock in the time format of the profile', async () => {
    vi.useFakeTimers({ toFake: ['Date', 'setInterval', 'clearInterval'] });
    vi.setSystemTime(new Date(2026, 10, 29, 14, 5, 7));
    const clock = async (locale: Record<string, unknown>) => {
      const h = hass(states('streaming'), { locale: { language: 'it', ...locale } });
      const c = await mountCard<BoberCameraCard>('bober-terminal-camera', { entity: CAM }, h);
      await settle(c);
      return text(c, '.top .clock');
    };
    expect(await clock({})).toBe('14:05:07');
    expect(await clock({ time_format: '12' })).toBe('2:05:07 PM');
    expect(await clock({ language: 'en-US', time_format: '24' })).toBe('14:05:07');
  });

  it('keeps the HUD clock on one line', () => {
    const css = (BoberCameraCard.styles as { cssText: string }[]).map((s) => s.cssText).join('\n');
    expect(css).toMatch(/\.clock\s*\{[^}]*white-space:\s*nowrap/);
  });

  it('creates the picture-entity card once with the source options', async () => {
    const c = await mount({ aspect: '4x3' });
    expect(createCardElement).toHaveBeenCalledTimes(1);
    expect(created[0].config).toEqual({
      type: 'picture-entity',
      entity: CAM,
      camera_view: 'live',
      show_name: false,
      show_state: false,
      aspect_ratio: '4x3',
      tap_action: { action: 'more-info' },
      card_mod: { style: INNER_CARD_MOD },
    });
    expect(root(c).querySelector('.cam')!.contains(created[0])).toBe(true);
    expect(last(created[0].hassSets)).toBe(c.hass);
  });

  it('keeps the same inner card across hass updates and clock ticks, only setting its hass', async () => {
    vi.useFakeTimers({ toFake: ['Date', 'setInterval', 'clearInterval'] });
    const c = await mount({ ptz: PTZ });
    const inner = created[0];
    const before = inner.hassSets.length;
    for (let i = 0; i < 10; i++) {
      // Alternate a watched change (re-renders) with an unrelated one (no render).
      const prev = c.hass!.states;
      const h =
        i % 2
          ? hass({ ...prev, [CAM]: ent(i % 4 === 1 ? 'idle' : 'streaming', {}, CAM) })
          : hass({ ...prev, 'sensor.other': ent(String(i), {}, 'sensor.other') });
      c.hass = h;
      await c.updateComplete;
      expect(last(inner.hassSets)).toBe(h);
      vi.advanceTimersByTime(1000);
      await c.updateComplete;
    }
    expect(createCardElement).toHaveBeenCalledTimes(1);
    expect(inner.hassSets.length - before).toBe(10);
    expect(root(c).querySelector('fake-picture-card')).toBe(inner);
    expect(inner.isConnected).toBe(true);
  });

  it('recreates the inner card only when entity or aspect change', async () => {
    const c = await mount();
    c.setConfig({ type: 'bober-terminal-camera', entity: CAM, label: 'X' });
    await settle(c);
    expect(createCardElement).toHaveBeenCalledTimes(1);
    c.setConfig({ type: 'bober-terminal-camera', entity: CAM, aspect: '1x1' });
    await settle(c);
    expect(createCardElement).toHaveBeenCalledTimes(2);
    expect(root(c).querySelector('fake-picture-card')).toBe(created[1]);
    expect(created[1].config.aspect_ratio).toBe('1x1');
    c.hass = hass({ ...states('streaming'), 'camera.other': ent('streaming', {}, 'camera.other') });
    c.setConfig({ type: 'bober-terminal-camera', entity: 'camera.other', aspect: '1x1' });
    await settle(c);
    expect(createCardElement).toHaveBeenCalledTimes(3);
    expect(created[2].config.entity).toBe('camera.other');
    expect(root(c).querySelectorAll('fake-picture-card').length).toBe(1);
  });

  it('creates no stream card for an offline camera', async () => {
    for (const st of ['unavailable', 'unknown', 'off']) {
      const c = await mount({}, st);
      expect(root(c).querySelector('fake-picture-card')).toBeNull();
      expect(root(c).querySelector('.cam .placeholder')).not.toBeNull();
    }
    const missing = await mount({}, null);
    expect(root(missing).querySelector('fake-picture-card')).toBeNull();
    expect(createCardElement).not.toHaveBeenCalled();
  });

  it('removes the stream card when the camera goes offline and recreates it when it is back', async () => {
    const c = await mount();
    expect(root(c).querySelector('fake-picture-card')).toBe(created[0]);
    c.hass = hass(states('unavailable'));
    await settle(c);
    expect(root(c).querySelector('fake-picture-card')).toBeNull();
    expect(root(c).querySelector('.cam .placeholder')).not.toBeNull();
    expect(createCardElement).toHaveBeenCalledTimes(1);
    c.hass = hass(states('streaming'));
    await settle(c);
    expect(createCardElement).toHaveBeenCalledTimes(2);
    expect(root(c).querySelector('fake-picture-card')).toBe(created[1]);
  });

  it('a camera that goes offline while the stream card loads gets none', async () => {
    let resolve: (v: unknown) => void = () => undefined;
    (window as HelperWindow).loadCardHelpers = () =>
      new Promise((r) => {
        resolve = r as (v: unknown) => void;
      });
    const c = await mountCard<BoberCameraCard>(
      'bober-terminal-camera',
      { entity: CAM },
      hass(states('streaming')),
    );
    c.hass = hass(states('unavailable'));
    await c.updateComplete;
    resolve({ createCardElement });
    await settle(c);
    expect(root(c).querySelector('fake-picture-card')).toBeNull();
  });

  it('renders a black placeholder without loadCardHelpers and does not throw', async () => {
    delete (window as HelperWindow).loadCardHelpers;
    const c = await mount();
    expect(root(c).querySelector('.cam .placeholder')).not.toBeNull();
    expect(text(c, '.top > span')).toBe('● REC · CAM');
  });

  it('keeps the placeholder when loadCardHelpers rejects', async () => {
    vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    (window as HelperWindow).loadCardHelpers = () => Promise.reject(new Error('boom'));
    const c = await mount();
    expect(root(c).querySelector('.cam .placeholder')).not.toBeNull();
  });

  it('does not retry a rejected loader on clock ticks, only when entity or aspect change', async () => {
    vi.useFakeTimers({ toFake: ['setInterval', 'clearInterval'] });
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    const load = vi.fn(() => Promise.reject(new Error('boom')));
    (window as HelperWindow).loadCardHelpers = load;
    const c = await mount();
    for (let i = 0; i < 3; i++) {
      vi.advanceTimersByTime(1000);
      await settle(c);
    }
    expect(load).toHaveBeenCalledTimes(1);
    expect(warn).toHaveBeenCalledTimes(1);
    c.setConfig({ type: 'bober-terminal-camera', entity: CAM, aspect: '4x3' });
    await settle(c);
    expect(load).toHaveBeenCalledTimes(2);
    expect(warn).toHaveBeenCalledTimes(2);
  });

  it('PTZ buttons press their entity and fire no hass-action', async () => {
    const c = await mount({ ptz: PTZ, tap_action: { action: 'more-info' } });
    const call = vi.spyOn(c.hass!, 'callService');
    const events = collectActions(c);
    const btns = root(c).querySelectorAll<HTMLButtonElement>('.ptz button');
    expect([...btns].map((b) => b.textContent.trim())).toEqual(['◀', '▲', '▼', '▶']);
    expect([...btns].map((b) => b.title)).toEqual([
      'pan left',
      'tilt up',
      'tilt down',
      'pan right',
    ]);
    for (const b of btns) {
      expect(b.hasAttribute('data-bober-own-action')).toBe(true);
      tap(b, 40); // a scroll starting on the button presses nothing
      tap(b);
    }
    expect(call.mock.calls).toEqual([
      ['button', 'press', { entity_id: 'button.pan_left' }],
      ['input_button', 'press', { entity_id: 'input_button.tilt_up' }],
      ['button', 'press', { entity_id: 'button.tilt_down' }],
      ['button', 'press', { entity_id: 'button.pan_right' }],
    ]);
    expect(events.length).toBe(0);
    expect(text(c, '.ptz > .d')).toBe('PTZ');
  });

  it('renders an empty cell for a missing direction, and no pad without ptz', async () => {
    const c = await mount({ ptz: { left: PTZ.left, right: PTZ.right } });
    const cells = [...root(c).querySelector('.ptz')!.children];
    expect(cells.map((e) => e.tagName)).toEqual(['SPAN', 'BUTTON', 'SPAN', 'SPAN', 'BUTTON']);
    const none = await mount();
    expect(root(none).querySelector('.ptz')).toBeNull();
  });

  it('disables a PTZ button whose entity is missing or unavailable', async () => {
    const c = await mount({ ptz: PTZ });
    c.hass = hass({ ...states('streaming', { [PTZ.left]: 'unavailable' }) });
    await c.updateComplete;
    const call = vi.spyOn(c.hass, 'callService');
    const btns = root(c).querySelectorAll<HTMLButtonElement>('.ptz button');
    expect(btns[0].disabled).toBe(true);
    expect(btns[1].disabled).toBe(false);
    tap(btns[0]);
    expect(call).not.toHaveBeenCalled();
    const s = Object.fromEntries(
      Object.entries(states('streaming')).filter(([id]) => id !== PTZ.down),
    );
    c.hass = hass(s);
    await c.updateComplete;
    expect(root(c).querySelectorAll<HTMLButtonElement>('.ptz button')[2].disabled).toBe(true);
  });

  it('watches the camera and the PTZ entities, and re-renders only for them', async () => {
    // The 1 s HUD clock must not tick into the render count.
    vi.useFakeTimers({ toFake: ['setInterval', 'clearInterval'] });
    const c = await mount({ ptz: PTZ });
    const watched = (c as unknown as { watchedEntities(): string[] }).watchedEntities();
    expect(watched).toEqual([CAM, PTZ.left, PTZ.right, PTZ.up, PTZ.down]);
    const spy = vi.spyOn(c as unknown as { renderBody(): unknown }, 'renderBody');
    const same = c.hass!.states;
    c.hass = hass({ ...same, 'sensor.other': ent('1', {}, 'sensor.other') });
    await c.updateComplete;
    expect(spy).toHaveBeenCalledTimes(0);
    c.hass = hass({ ...same, [PTZ.up]: ent('unavailable', {}, PTZ.up) });
    await c.updateComplete;
    expect(spy).toHaveBeenCalledTimes(1);
  });

  it('validates entity and ptz', () => {
    const card = new BoberCameraCard();
    expect(() => card.setConfig({ type: 'bober-terminal-camera' } as never)).toThrow(/entity/);
    expect(() =>
      card.setConfig({ type: 'bober-terminal-camera', entity: CAM, ptz: ['x'] } as never),
    ).toThrow(/ptz/);
    expect(() =>
      card.setConfig({ type: 'bober-terminal-camera', entity: CAM, ptz: 'x' } as never),
    ).toThrow(/ptz/);
    expect(() =>
      card.setConfig({ type: 'bober-terminal-camera', entity: CAM, ptz: null }),
    ).not.toThrow();
  });

  it('has an editor schema and a stub config', () => {
    const form = BoberCameraCard.getConfigForm();
    expect(form.schema.map((f) => f.name)).toEqual(['entity', 'label', 'aspect']);
    expect(form.computeHelper?.({ name: 'entity' })).toMatch(/YAML/);
    expect(form.computeHelper?.({ name: 'label' })).toBeUndefined();
    const stub = BoberCameraCard.getStubConfig(
      hass({ 'light.k': ent('on', {}, 'light.k'), 'camera.c': ent('idle', {}, 'camera.c') }),
    );
    expect(stub).toMatchObject({ type: 'custom:bober-terminal-camera', entity: 'camera.c' });
    expect(
      BoberCameraCard.getStubConfig(hass({ 'light.k': ent('on', {}, 'light.k') })),
    ).toMatchObject({ entity: 'camera.example' });
  });
});
