import { afterEach, describe, expect, it, vi } from 'vitest';

import { BoberFanCard, fanModel, speedPercent } from '../src/cards/fan';
import { collectActions, ent, hass, mountCard, root, tap } from './helpers';

const ID = 'fan.air';
const fan = (state: string, attrs: Record<string, unknown> = {}, id = ID) => ({
  [id]: ent(
    state,
    { percentage: 66, percentage_step: 33.33, preset_modes: ['auto_mode', 'sleep'], ...attrs },
    id,
  ),
});
const mount = (cfg: Record<string, unknown> = {}, h = hass(fan('on'))) =>
  mountCard<BoberFanCard>('bober-terminal-fan', { entity: ID, ...cfg }, h);
const btns = (c: HTMLElement) => [...root(c).querySelectorAll<HTMLButtonElement>('.btn')];
const rotor = (c: HTMLElement) => root(c).querySelector<HTMLElement>('.rotor')!;

afterEach(() => {
  document.body.replaceChildren();
  vi.useRealTimers();
});

describe('fanModel', () => {
  it('counts the speed steps and the current level', () => {
    const m = fanModel(fan('on')[ID]);
    expect(m).toMatchObject({ on: true, dead: false, pct: 66, n: 3, lvl: 2 });
    expect(fanModel(fan('on', { percentage_step: 0 })[ID]).n).toBe(0);
    expect(fanModel(fan('on', { percentage_step: 100 })[ID]).n).toBe(0);
    expect(fanModel(fan('on', { percentage_step: undefined })[ID]).n).toBe(0);
    expect(fanModel(fan('on', { percentage: 0 })[ID]).lvl).toBe(0);
  });

  it('spin duration follows the percentage', () => {
    const spin = (p: number) => fanModel(fan('on', { percentage: p })[ID]).spinS;
    expect(spin(0)).toBe('4.5');
    expect(spin(100)).toBe('0.40');
    expect(spin(50)).toBe('1.50');
  });

  it('mode text writes the percentage in the digits of the profile', () => {
    const fa = hass({}, { locale: { language: 'fa' } });
    expect(fanModel(fan('on')[ID], fa).mode).toBe('MANUAL ۶۶%');
  });

  it('mode text', () => {
    expect(fanModel(fan('off')[ID]).mode).toBe('--');
    expect(fanModel(fan('on', { preset_mode: 'auto_mode' })[ID]).mode).toBe('AUTO MODE');
    expect(fanModel(fan('on')[ID]).mode).toBe('MANUAL 66%');
    expect(fanModel(fan('on', { percentage: 0 })[ID]).mode).toBe('ON');
    expect(fanModel(fan('unavailable')[ID])).toMatchObject({ dead: true, on: false, mode: '--' });
  });

  it('speedPercent is the rounded step multiple capped at 100', () => {
    expect(speedPercent(1, 33.33)).toBe(33);
    expect(speedPercent(3, 33.33)).toBe(100);
    expect(speedPercent(4, 25)).toBe(100);
  });
});

describe('bober-terminal-fan', () => {
  it('shows NO ENTITY without an entity or state, and rejects bad lists', async () => {
    const a = await mountCard<BoberFanCard>('bober-terminal-fan', {}, hass({}));
    expect(root(a).querySelector('.r')!.textContent).toBe('NO ENTITY');
    const b = await mount({}, hass({}));
    expect(root(b).querySelector('.r')!.textContent).toBe('NO ENTITY');
    expect(btns(b)).toEqual([]);
    const el = new BoberFanCard();
    expect(() => {
      el.setConfig({ type: 'bober-terminal-fan', presets: 'sleep' as unknown as string[] });
    }).toThrow(/presets/);
    expect(() => {
      el.setConfig({ type: 'bober-terminal-fan', presets: null });
    }).not.toThrow();
  });

  it('title, source and status', async () => {
    const c = await mount({ title: 'AIR', source: 'vesync' });
    expect(root(c).querySelector('.title b')!.textContent).toBe('> AIR');
    expect(root(c).querySelector('.link')!.textContent).toContain('vesync');
    const d = await mount();
    expect(root(d).querySelector('.title b')!.textContent).toBe('> ROTOR');
    expect(root(d).querySelector('.link')!.textContent).toContain(ID);
    expect(root(c).textContent).toContain('ONLINE');
    const off = await mount({}, hass(fan('off')));
    expect(root(off).textContent).toContain('STANDBY');
    const dead = await mount({}, hass(fan('unavailable')));
    const r = root(dead).querySelector('.r.alarm')!;
    expect(r.textContent).toBe('OFFLINE');
  });

  it('bars and thrust label', async () => {
    const c = await mount();
    const bars = [...root(c).querySelectorAll('.bars i')];
    expect(bars.map((b) => b.classList.contains('on'))).toEqual([true, true, false]);
    expect(root(c).textContent).toContain('THRUST 2/3');
    const none = await mount({}, hass(fan('on', { percentage_step: 100 })));
    expect(root(none).querySelectorAll('.bars i').length).toBe(0);
    expect(btns(none).length).toBe(1 + 2);
  });

  it('power calls turn_off when on and turn_on when off', async () => {
    const h = hass(fan('on'));
    const spy = vi.spyOn(h, 'callService');
    const c = await mount({}, h);
    const events = collectActions(c);
    const pwr = btns(c)[0];
    expect(pwr.classList.contains('pwr')).toBe(true);
    tap(pwr);
    expect(spy).toHaveBeenCalledExactlyOnceWith('fan', 'turn_off', { entity_id: ID });
    expect(events.length).toBe(0);
    const h2 = hass(fan('off'));
    const spy2 = vi.spyOn(h2, 'callService');
    const o = await mount({}, h2);
    tap(btns(o)[0]);
    expect(spy2).toHaveBeenCalledExactlyOnceWith('fan', 'turn_on', { entity_id: ID });
    expect(btns(o).every((b) => b.hasAttribute('data-bober-own-action'))).toBe(true);
  });

  it('speed buttons set the percentage; the current step is lit', async () => {
    const h = hass(fan('on'));
    const spy = vi.spyOn(h, 'callService');
    const c = await mount({ presets: [] }, h);
    const b = btns(c);
    expect(b.length).toBe(4);
    expect(b.map((x) => x.classList.contains('on'))).toEqual([true, false, true, false]);
    expect(b.map((x) => x.textContent.trim())).toEqual(['⏻ ON', '▮', '▮▮', '▮▮▮']);
    tap(b[1]);
    expect(spy).toHaveBeenLastCalledWith('fan', 'set_percentage', {
      entity_id: ID,
      percentage: 33,
    });
    tap(b[3]);
    expect(spy).toHaveBeenLastCalledWith('fan', 'set_percentage', {
      entity_id: ID,
      percentage: 100,
    });
  });

  it('presets call set_preset_mode; an active preset unlights the speeds', async () => {
    const h = hass(fan('on', { preset_mode: 'sleep' }));
    const spy = vi.spyOn(h, 'callService');
    const c = await mount({}, h);
    const b = btns(c);
    expect(b.length).toBe(1 + 3 + 2);
    expect(b.slice(1, 4).some((x) => x.classList.contains('on'))).toBe(false);
    expect(b[4].textContent.trim()).toBe('auto mode');
    expect(b[5].classList.contains('on')).toBe(true);
    tap(b[4]);
    expect(spy).toHaveBeenCalledExactlyOnceWith('fan', 'set_preset_mode', {
      entity_id: ID,
      preset_mode: 'auto_mode',
    });
    const own = await mount({ presets: ['turbo'] });
    const last = btns(own).slice(-1)[0];
    expect(last.textContent.trim()).toBe('turbo');
  });

  it('ignores a preset_modes attribute that is not a list', async () => {
    for (const bad of ['auto', 3, { a: 1 }, null]) {
      const c = await mount({}, hass(fan('on', { preset_modes: bad })));
      expect(btns(c).length).toBe(1 + 3);
    }
  });

  it('renders and sends YAML presets that are not strings as text', async () => {
    const h = hass(fan('on', { preset_mode: '2' }));
    const spy = vi.spyOn(h, 'callService');
    const c = await mount({ presets: [1, 2] }, h);
    const b = btns(c).slice(-2);
    expect(b.map((x) => x.textContent.trim())).toEqual(['1', '2']);
    expect(b[1].classList.contains('on')).toBe(true);
    tap(b[0]);
    expect(spy).toHaveBeenCalledExactlyOnceWith('fan', 'set_preset_mode', {
      entity_id: ID,
      preset_mode: '1',
    });
  });

  it('speeds: false hides the speed buttons', async () => {
    const c = await mount({ speeds: false });
    expect(btns(c).length).toBe(1 + 2);
    expect(root(c).querySelectorAll('.bars i').length).toBe(3);
  });

  it('every button is disabled when dead, and never calls', async () => {
    const h = hass(fan('unavailable'));
    const spy = vi.spyOn(h, 'callService');
    const c = await mount({}, h);
    expect(btns(c).length).toBeGreaterThan(1);
    expect(btns(c).every((b) => b.disabled)).toBe(true);
    for (const b of btns(c)) tap(b);
    expect(spy).not.toHaveBeenCalled();
  });

  it('the source link opens more-info without the card action', async () => {
    const c = await mount();
    const events: CustomEvent<{ entityId: string }>[] = [];
    c.addEventListener('hass-more-info', (e) =>
      events.push(e as CustomEvent<{ entityId: string }>),
    );
    const act = collectActions(c);
    const link = root(c).querySelector('.link')!;
    expect(link.hasAttribute('data-bober-own-action')).toBe(true);
    tap(link);
    expect(events.map((e) => e.detail.entityId)).toEqual([ID]);
    expect(act.length).toBe(0);
  });

  it('only the blades layer spins, and only when on', async () => {
    const c = await mount();
    expect(rotor(c).classList.contains('spin-on')).toBe(true);
    expect(rotor(c).style.getPropertyValue('--spin')).toBe('1.15s');
    expect(root(c).querySelectorAll('.spin-on').length).toBe(1);
    const blades = [...rotor(c).querySelectorAll('path')];
    expect(blades.length).toBe(5);
    expect(blades.every((b) => b.namespaceURI === 'http://www.w3.org/2000/svg')).toBe(true);
    const off = await mount({}, hass(fan('off')));
    expect(rotor(off).classList.contains('spin-on')).toBe(false);
    expect(rotor(off).style.animationDelay).toBe('');
  });

  it('keeps the rotor node and its phase across hass updates', async () => {
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(new Date(1_000_000_000_000 + 700));
    const c = await mount();
    const el = rotor(c);
    const style = el.getAttribute('style');
    expect(el.style.animationDelay).toMatch(/^-\d+(\.\d+)?s$/);
    vi.setSystemTime(new Date(1_000_000_000_000 + 5700));
    c.hass = hass(fan('on', { friendly_name: 'changed' }));
    await c.updateComplete;
    expect(rotor(c)).toBe(el);
    expect(el.getAttribute('style')).toBe(style);
    // A new speed changes the duration, so the phase is recomputed.
    c.hass = hass(fan('on', { percentage: 33 }));
    await c.updateComplete;
    expect(rotor(c)).toBe(el);
    expect(el.style.getPropertyValue('--spin')).toBe('1.87s');
    expect(el.getAttribute('style')).not.toBe(style);
  });

  it('re-renders only for its own entity', async () => {
    const own = fan('on');
    const c = await mount({}, hass(own));
    const spy = vi.spyOn(c as unknown as { renderBody(): unknown }, 'renderBody');
    c.hass = hass({ ...own, 'sensor.z': ent('1', {}, 'sensor.z') });
    await c.updateComplete;
    expect(spy).not.toHaveBeenCalled();
    c.hass = hass({ ...fan('off'), 'sensor.z': ent('1', {}, 'sensor.z') });
    await c.updateComplete;
    expect(spy).toHaveBeenCalledTimes(1);
  });

  it('editor: scalar fields, entity pick and fallback', () => {
    const form = BoberFanCard.getConfigForm();
    expect(form.schema.map((s) => s.name)).toEqual(['entity', 'title', 'source', 'speeds']);
    expect(form.schema[3].selector).toEqual({ boolean: {} });
    expect(form.computeHelper?.({ name: 'entity' })).toMatch(/YAML/);
    const h = hass({ 'light.k': ent('on', {}, 'light.k'), ...fan('on', {}, 'fan.f') });
    expect(BoberFanCard.getStubConfig(h).entity).toBe('fan.f');
    expect(BoberFanCard.getStubConfig(hass({})).entity).toBe('fan.example');
  });
});
