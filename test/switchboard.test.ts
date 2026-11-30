import { lightExtra } from 'bober-core/cards/switchboard';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { BoberSwitchboardCard, lightLook, tagLook } from '../src/cards/switchboard';
import { collectActions, ent, hass, mountCard, pointer, root, tap } from './helpers';

const LIGHT = 'light.lamp';
const SW = 'switch.plug';
const BS = 'binary_sensor.door';
const ROW = 'sensor.row';
const INFO = 'input_datetime.until';
const states = (extra: Record<string, ReturnType<typeof ent>> = {}) =>
  hass({
    [LIGHT]: ent('on', { brightness: 128, rgb_color: [255, 0, 10] }, LIGHT),
    [SW]: ent('off', {}, SW),
    [BS]: ent('on', {}, BS),
    [ROW]: ent('online', {}, ROW),
    ...extra,
  });
const rows = [
  {
    label: 'LIVING',
    entity: ROW,
    buttons: [
      { label: 'LAMP', entity: LIGHT },
      { label: 'PLUG', entity: SW, hold_entity: INFO },
      { label: 'DOOR', entity: BS },
    ],
  },
  { label: 'BARE', buttons: [{ label: 'X', entity: 'cover.x' }] },
];
const mount = (cfg: Record<string, unknown> = {}, h = states()) =>
  mountCard<BoberSwitchboardCard>('bober-terminal-switchboard', { rows, ...cfg }, h);
const btns = (c: HTMLElement) => [...root(c).querySelectorAll<HTMLButtonElement>('.btn')];

afterEach(() => {
  document.body.replaceChildren();
  vi.useRealTimers();
});

describe('switchboard look', () => {
  it('lightLook writes brightness with % and the colour as rgb()', () => {
    const fa = hass({}, { locale: { language: 'fa' } });
    expect(lightLook(lightExtra(ent('on', { brightness: 128 }, LIGHT), fa)).brightness).toBe(
      ' ۵۰%',
    );
    expect(lightLook(lightExtra(ent('on', { brightness: 128 }, LIGHT)))).toEqual({
      brightness: ' 50%',
      rgb: '',
    });
    expect(lightLook(lightExtra(ent('on', { rgb_color: [1, 2, 3] }, LIGHT))).rgb).toBe(
      'rgb(1,2,3)',
    );
    expect(lightLook(lightExtra(undefined))).toEqual({ brightness: '', rgb: '' });
  });

  it('tagLook: OFFLINE in red, the upper-cased state in green', () => {
    expect(tagLook({ offline: true, state: 'unavailable' })).toEqual({
      cls: 'r',
      text: '● OFFLINE',
    });
    expect(tagLook({ offline: false, state: 'online' })).toEqual({ cls: 'g', text: '● ONLINE' });
  });
});

describe('bober-terminal-switchboard', () => {
  it('title, source, rows and the min custom property', async () => {
    const c = await mount({ source: 'src', min: '92px' });
    expect(root(c).querySelector('.title')!.textContent).toContain('SWITCHBOARD');
    expect(root(c).querySelector('.title')!.textContent).toContain('src');
    const grid = root(c).querySelector<HTMLElement>('.sw-seg')!;
    expect(grid.style.getPropertyValue('--sw-min')).toBe('92px');
    const d = await mount();
    expect(root(d).querySelector<HTMLElement>('.sw-seg')!.style.getPropertyValue('--sw-min')).toBe(
      '64px',
    );
  });

  it('the grid stretches few buttons like the original (auto-fit, not auto-fill)', () => {
    const css = (BoberSwitchboardCard.styles as unknown[])
      .flat(Infinity as 1)
      .map(String)
      .join('\n');
    expect(css).toMatch(/repeat\(auto-fit,\s*minmax\(min\(100%, var\(--sw-min/);
    expect(css).not.toContain('auto-fill');
  });

  it('row tag: state in green, OFFLINE in red, none without entity', async () => {
    const c = await mount();
    const tags = [...root(c).querySelectorAll('.sw-tag')];
    expect(tags).toHaveLength(1);
    expect(tags[0].textContent).toBe('● ONLINE');
    expect(tags[0].querySelector('.g')).not.toBeNull();
    const dead = await mount({}, states({ [ROW]: ent('unavailable', {}, ROW) }));
    const t = root(dead).querySelector('.sw-tag')!;
    expect(t.textContent).toBe('● OFFLINE');
    expect(t.querySelector('.r')).not.toBeNull();
    const gone = await mount({}, hass({}));
    expect(root(gone).querySelector('.sw-tag')!.textContent).toBe('● OFFLINE');
  });

  it('button states: on, read-only, light extras', async () => {
    const c = await mount();
    const b = btns(c);
    expect(b[0].classList.contains('on')).toBe(true);
    expect(b[0].textContent).toContain('LAMP 50%');
    const dot = b[0].querySelector<HTMLElement>('.sw-dot')!;
    expect(dot.style.background).toContain('rgb(255, 0, 10)');
    expect(b[1].classList.contains('on')).toBe(false);
    expect(b[1].querySelector('.sw-dot')).toBeNull();
    expect(b[2].classList.contains('ro')).toBe(true);
    expect(b[0].classList.contains('ro')).toBe(false);
  });

  it('unavailable or missing: disabled and struck through', async () => {
    const c = await mount({}, states({ [SW]: ent('unavailable', {}, SW) }));
    const b = btns(c);
    expect(b[1].disabled).toBe(true);
    expect(b[1].classList.contains('dead')).toBe(true);
    expect(b[0].disabled).toBe(false);
    expect(btns(await mount({}, hass({}))).every((x) => x.disabled && x.matches('.dead'))).toBe(
      true,
    );
  });

  it('tap toggles, without hass-action; disabled never calls', async () => {
    const h = states({ 'cover.x': ent('closed', {}, 'cover.x') });
    const spy = vi.spyOn(h, 'callService');
    const c = await mount({}, h);
    const events = collectActions(c);
    const b = btns(c);
    tap(b[0]);
    tap(b[1]);
    tap(b[3]);
    expect(spy.mock.calls).toEqual([
      ['light', 'toggle', { entity_id: LIGHT }],
      ['switch', 'toggle', { entity_id: SW }],
      ['homeassistant', 'toggle', { entity_id: 'cover.x' }],
    ]);
    expect(events).toEqual([]);
    const dh = hass({});
    const dspy = vi.spyOn(dh, 'callService');
    for (const x of btns(await mount({}, dh))) tap(x);
    expect(dspy).not.toHaveBeenCalled();
  });

  describe('hold', () => {
    beforeEach(() => vi.useFakeTimers());
    const info = (c: HTMLElement) => {
      const out: string[] = [];
      c.addEventListener('hass-more-info', (e) =>
        out.push((e as CustomEvent<{ entityId: string }>).detail.entityId),
      );
      return out;
    };

    it('opens hold_entity, else the entity, and does not toggle', async () => {
      const h = states();
      const spy = vi.spyOn(h, 'callService');
      const c = await mount({}, h);
      const out = info(c);
      const events = collectActions(c);
      const b = btns(c);
      for (const x of [b[1], b[0]]) {
        pointer(x, 'pointerdown');
        vi.advanceTimersByTime(600);
        pointer(x, 'pointerup');
      }
      expect(out).toEqual([INFO, LIGHT]);
      expect(spy).not.toHaveBeenCalled();
      expect(events).toEqual([]);
    });

    it('a read-only button opens more-info on tap', async () => {
      const c = await mount();
      const out = info(c);
      tap(btns(c)[2]);
      expect(out).toEqual([BS]);
    });

    it('holding a read-only button opens more-info exactly once', async () => {
      const c = await mount();
      const out = info(c);
      const events = collectActions(c);
      const b = btns(c)[2];
      pointer(b, 'pointerdown');
      vi.advanceTimersByTime(600);
      pointer(b, 'pointerup');
      b.click();
      expect(out).toEqual([BS]);
      expect(events).toEqual([]);
    });

    it('holding or tapping an unavailable button does nothing', async () => {
      const h = states({ [SW]: ent('unavailable', {}, SW) });
      const spy = vi.spyOn(h, 'callService');
      const c = await mount({}, h);
      const out = info(c);
      const events = collectActions(c);
      const b = btns(c)[1];
      expect(b.disabled).toBe(true);
      pointer(b, 'pointerdown');
      vi.advanceTimersByTime(600);
      pointer(b, 'pointerup');
      tap(b);
      expect(out).toEqual([]);
      expect(spy).not.toHaveBeenCalled();
      expect(events).toEqual([]);
    });

    it('a pointer moving past the slop cancels the press', async () => {
      const h = states();
      const spy = vi.spyOn(h, 'callService');
      const c = await mount({}, h);
      const out = info(c);
      const b = btns(c)[0];
      pointer(b, 'pointerdown', 0, 0);
      pointer(b, 'pointermove', 0, 30);
      vi.advanceTimersByTime(600);
      pointer(b, 'pointerup', 0, 30);
      expect(out).toEqual([]);
      expect(spy).not.toHaveBeenCalled();
    });
  });

  it('stub type is custom:bober-terminal-switchboard', () => {
    expect(BoberSwitchboardCard.getStubConfig(hass({})).type).toBe(
      'custom:bober-terminal-switchboard',
    );
  });
});
