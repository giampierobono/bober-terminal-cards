import { afterEach, describe, expect, it, vi } from 'vitest';

import { BoberVacuumCard, vacuumModel } from '../src/cards/vacuum';
import { collectActions, ent, hass, mountCard, root, tap } from './helpers';

const ID = 'vacuum.robot';
const BAT = 'sensor.robot_battery';
const CHG = 'sensor.robot_charging';
const SVG_NS = 'http://www.w3.org/2000/svg';
const vac = (state: string, attrs: Record<string, unknown> = {}) => ({
  [ID]: ent(state, { battery_level: 80, ...attrs }, ID),
});
const mount = (cfg: Record<string, unknown> = {}, h = hass(vac('cleaning'))) =>
  mountCard<BoberVacuumCard>('bober-terminal-vacuum', { entity: ID, ...cfg }, h);
const btns = (c: HTMLElement) => [...root(c).querySelectorAll<HTMLButtonElement>('.btn')];
const label = (b: HTMLElement) => b.textContent.trim();

afterEach(() => {
  document.body.replaceChildren();
});

describe('vacuumModel', () => {
  it('battery colour and bars', () => {
    const col = (b: number | null) => vacuumModel('docked', b).batteryColor;
    expect(col(12)).toContain('--bober-red');
    expect(col(30)).toContain('--bober-amber');
    expect(col(80)).toContain('--bober-green');
    expect(col(null)).toContain('--bober-dim');
    expect(col(15)).toContain('--bober-red');
    expect(col(35)).toContain('--bober-amber');
  });

  it('state flags and colours', () => {
    expect(vacuumModel('cleaning', 50)).toMatchObject({ cleaning: true, returning: false });
    expect(vacuumModel('mopping', 50).cleaning).toBe(true);
    expect(vacuumModel('returning', 50)).toMatchObject({ returning: true });
    expect(vacuumModel('returning', 50).color).toContain('--bober-cyan');
    expect(vacuumModel('charging', 50)).toMatchObject({ docked: true });
    expect(vacuumModel('docked', 50).color).toContain('--bober-green');
    expect(vacuumModel('paused', 50).color).toContain('--bober-amber');
    expect(vacuumModel('error', 50)).toMatchObject({ err: true });
    expect(vacuumModel('error', 50).color).toContain('--bober-red');
    expect(vacuumModel('unavailable', null)).toMatchObject({ dead: true });
    expect(vacuumModel('unknown', null).dead).toBe(true);
  });

  it('button availability', () => {
    expect(vacuumModel('cleaning', 50).disabled).toEqual({
      start: true,
      pause: false,
      dock: false,
      stop: false,
    });
    expect(vacuumModel('docked', 50).disabled).toEqual({
      start: false,
      pause: true,
      dock: true,
      stop: true,
    });
    expect(vacuumModel('paused', 50).disabled.pause).toBe(true);
    expect(vacuumModel('returning', 50).disabled.pause).toBe(false);
    expect(vacuumModel('unavailable', null).disabled).toEqual({
      start: true,
      pause: true,
      dock: true,
      stop: true,
    });
  });
});

describe('bober-terminal-vacuum', () => {
  it('missing entity: NO ENTITY and no buttons', async () => {
    const a = await mountCard<BoberVacuumCard>('bober-terminal-vacuum', {}, hass({}));
    expect(root(a).querySelector('.r')!.textContent).toBe('NO ENTITY');
    const b = await mount({}, hass({}));
    expect(root(b).querySelector('.r')!.textContent).toBe('NO ENTITY');
    expect(btns(b)).toEqual([]);
  });

  it('title, source, status label', async () => {
    const c = await mount({ title: 'PATROL', source: 'xiaomi' });
    expect(root(c).querySelector('.title b')!.textContent).toBe('> PATROL');
    expect(root(c).querySelector('.link')!.textContent).toContain('xiaomi');
    expect(root(c).querySelector('.status')!.textContent.trim()).toBe('CLEANING');
    const d = await mount();
    expect(root(d).querySelector('.title b')!.textContent).toBe('> RADAR');
    expect(root(d).querySelector('.link')!.textContent).toContain(ID);
    const r = await mount({}, hass(vac('returning')));
    expect(root(r).querySelector('.status')!.textContent.trim()).toBe('RETURNING');
    const rh = await mount({}, hass(vac('return_to_base')));
    expect(root(rh).querySelector('.status')!.textContent.trim()).toBe('RETURN TO BASE');
  });

  it('the source link opens more-info without the card action', async () => {
    const c = await mount();
    const events = collectActions(c);
    const info: CustomEvent[] = [];
    c.addEventListener('hass-more-info', (e) => info.push(e as CustomEvent));
    tap(root(c).querySelector('.link')!);
    expect(info).toHaveLength(1);
    expect((info[0].detail as { entityId: string }).entityId).toBe(ID);
    expect(events).toEqual([]);
  });

  it('battery from battery_entity, else the attribute', async () => {
    const h = hass({ ...vac('docked', { battery_level: 80 }), [BAT]: ent('40', {}, BAT) });
    const a = await mount({ battery_entity: BAT }, h);
    expect(root(a).textContent).toContain('40%');
    expect(root(a).querySelectorAll('.bars i.on')).toHaveLength(4);
    const b = await mount({}, h);
    expect(root(b).textContent).toContain('80%');
    expect(root(b).querySelectorAll('.bars i.on')).toHaveLength(8);
    const none = await mount({}, hass({ [ID]: ent('docked', {}, ID) }));
    expect(root(none).textContent).toContain('--');
    expect(root(none).querySelectorAll('.bars i.on')).toHaveLength(0);
    const rounded = await mount({}, hass(vac('docked', { battery_level: 45 })));
    expect(root(rounded).querySelectorAll('.bars i.on')).toHaveLength(5);
  });

  it('writes the battery level in the digits of the profile', async () => {
    const h = hass(vac('docked', { battery_level: 40 }), { locale: { language: 'fa' } });
    expect(root(await mount({}, h)).textContent).toContain('۴۰%');
  });

  it('unset battery_entity / charging_entity do not borrow the card entity', async () => {
    const h = hass(vac('docked', { battery_level: 55 }));
    const c = await mount({ battery_entity: null, charging_entity: null }, h);
    expect(root(c).textContent).toContain('55%');
    expect(root(c).querySelector('.chg')).toBeNull();
    const d = await mount({ battery_entity: BAT }, h);
    expect(root(d).textContent).toContain('--');
  });

  it('charging entity line, upper-cased', async () => {
    const h = hass({ ...vac('docked'), [CHG]: ent('charging', {}, CHG) });
    const c = await mount({ charging_entity: CHG }, h);
    expect(root(c).querySelector('.chg')!.textContent).toBe('CHARGING');
    const empty = hass({ ...vac('docked'), [CHG]: ent('', {}, CHG) });
    expect(root(await mount({ charging_entity: CHG }, empty)).querySelector('.chg')).toBeNull();
  });

  it('buttons and their states', async () => {
    const c = await mount();
    const b = btns(c);
    expect(b.map(label)).toEqual(['▶ START', '❚❚ PAUSE', '⌂ DOCK', '■ STOP']);
    expect(b.map((x) => x.disabled)).toEqual([true, false, false, false]);
    expect(b[0].classList.contains('on')).toBe(true);
    const d = btns(await mount({}, hass(vac('docked'))));
    expect(d.map((x) => x.disabled)).toEqual([false, true, true, true]);
    expect(d[2].classList.contains('on')).toBe(true);
    const r = btns(await mount({}, hass(vac('returning'))));
    expect(r[2].classList.contains('on')).toBe(true);
    expect(r[0].disabled).toBe(false);
    const p = btns(await mount({}, hass(vac('paused'))));
    expect(p[1].classList.contains('on')).toBe(true);
    expect(p[1].disabled).toBe(true);
  });

  it('service calls, and no hass-action', async () => {
    const h = hass(vac('returning'));
    const spy = vi.spyOn(h, 'callService');
    const c = await mount({}, h);
    const events = collectActions(c);
    const b = btns(c);
    tap(b[0]);
    tap(b[1]);
    tap(b[2]);
    tap(b[3]);
    expect(spy.mock.calls).toEqual([
      ['vacuum', 'start', { entity_id: ID }],
      ['vacuum', 'pause', { entity_id: ID }],
      ['vacuum', 'return_to_base', { entity_id: ID }],
      ['vacuum', 'stop', { entity_id: ID }],
    ]);
    expect(events).toEqual([]);
  });

  it('disabled buttons never call', async () => {
    const h = hass(vac('docked'));
    const spy = vi.spyOn(h, 'callService');
    const c = await mount({}, h);
    for (const b of btns(c)) if (b.disabled) tap(b);
    expect(spy).not.toHaveBeenCalled();
    const dh = hass(vac('unavailable'));
    const dspy = vi.spyOn(dh, 'callService');
    const dead = await mount({}, dh);
    for (const b of btns(dead)) tap(b);
    expect(dspy).not.toHaveBeenCalled();
  });

  it('locate adds a LOCATE button', async () => {
    const h = hass(vac('docked'));
    const spy = vi.spyOn(h, 'callService');
    expect(btns(await mount({}, h))).toHaveLength(4);
    const c = await mount({ locate: true }, h);
    const b = btns(c);
    expect(label(b[4])).toBe('◎ LOCATE');
    expect(b[4].disabled).toBe(false);
    tap(b[4]);
    expect(spy).toHaveBeenCalledExactlyOnceWith('vacuum', 'locate', { entity_id: ID });
  });

  it('dead: OFFLINE alarm, all buttons disabled', async () => {
    const c = await mount({ locate: true }, hass(vac('unavailable')));
    const s = root(c).querySelector('.status')!;
    expect(s.textContent.trim()).toBe('OFFLINE');
    expect(s.classList.contains('alarm')).toBe(true);
    expect(btns(c).every((b) => b.disabled)).toBe(true);
    expect(root(c).querySelector('.sweep')).toBeNull();
  });

  it('error: red alarm status', async () => {
    const c = await mount({}, hass(vac('error')));
    const s = root(c).querySelector<HTMLElement>('.status')!;
    expect(s.textContent.trim()).toBe('ERROR');
    expect(s.classList.contains('alarm')).toBe(true);
    expect(s.getAttribute('style')).toContain('--bober-red');
  });

  it('sweep and blips only while moving; period 3 s / 1.6 s', async () => {
    const cl = await mount();
    const sweep = root(cl).querySelector<SVGGElement>('.sweep')!;
    expect(sweep.getAttribute('style')).toContain('--spin: 3s');
    expect(root(cl).querySelectorAll('circle.blink')).toHaveLength(5);
    const delays = [...root(cl).querySelectorAll('circle.blink')].map((e) =>
      e.getAttribute('style'),
    );
    expect(new Set(delays).size).toBe(5);
    const rt = await mount({}, hass(vac('returning')));
    expect(root(rt).querySelector('.sweep')!.getAttribute('style')).toContain('--spin: 1.6s');
    for (const s of ['docked', 'paused', 'idle', 'error']) {
      const c = await mount({}, hass(vac(s)));
      expect(root(c).querySelector('.sweep')).toBeNull();
      expect(root(c).querySelector('circle.blink')).toBeNull();
    }
  });

  it('dock view when docked or charging', async () => {
    for (const s of ['docked', 'charging']) {
      const c = await mount({}, hass(vac(s)));
      expect(root(c).querySelector('.dock')).not.toBeNull();
      expect(root(c).querySelector('.dock text')!.textContent.trim()).toBe('DOCK');
    }
    const c = await mount();
    expect(root(c).querySelector('.dock')).toBeNull();
  });

  it('svg children are created in the SVG namespace', async () => {
    const c = await mount();
    const nodes = root(c).querySelectorAll('svg.radar *');
    expect(nodes.length).toBeGreaterThan(10);
    for (const n of nodes) expect(n.namespaceURI).toBe(SVG_NS);
    const d = await mount({}, hass(vac('docked')));
    for (const n of root(d).querySelectorAll('svg.radar *')) expect(n.namespaceURI).toBe(SVG_NS);
  });

  it('gradient id is unique per instance and referenced by the sweep', async () => {
    const a = await mount();
    const b = await mount();
    const grad = (c: HTMLElement) => root(c).querySelector('linearGradient')!.id;
    expect(grad(a)).not.toBe(grad(b));
    expect(grad(a)).toMatch(/^\S+$/);
    expect(root(a).querySelector('.sweep path')!.getAttribute('style')).toContain(
      `url(#${grad(a)})`,
    );
  });

  it('watches the entity, battery and charging; ignores others', async () => {
    const h = hass({
      ...vac('docked'),
      [BAT]: ent('40', {}, BAT),
      [CHG]: ent('charging', {}, CHG),
      'sensor.other': ent('1', {}, 'sensor.other'),
    });
    const c = await mount({ battery_entity: BAT, charging_entity: CHG }, h);
    const spy = vi.spyOn(c as unknown as { renderBody(): unknown }, 'renderBody');
    const set = async (id: string, state: string) => {
      c.hass = hass({ ...h.states, [id]: ent(state, {}, id) });
      await c.updateComplete;
    };
    await set('sensor.other', '2');
    expect(spy).not.toHaveBeenCalled();
    await set(BAT, '39');
    expect(spy).toHaveBeenCalledTimes(1);
    await set(CHG, 'idle');
    expect(spy).toHaveBeenCalledTimes(2);
    await set(ID, 'cleaning');
    expect(spy).toHaveBeenCalledTimes(3);
  });

  it('editor: fields, stub', () => {
    const form = BoberVacuumCard.getConfigForm();
    expect(form.schema.map((s) => s.name)).toEqual([
      'entity',
      'title',
      'source',
      'battery_entity',
      'charging_entity',
      'locate',
    ]);
    expect(form.schema[0].selector).toEqual({ entity: { domain: 'vacuum' } });
    expect(form.schema[3].selector).toEqual({ entity: {} });
    expect(form.schema[5].selector).toEqual({ boolean: {} });
    const h = hass({ 'light.k': ent('on', {}, 'light.k'), [ID]: ent('docked', {}, ID) });
    expect(BoberVacuumCard.getStubConfig(h).entity).toBe(ID);
    expect(BoberVacuumCard.getStubConfig(hass({})).entity).toBe('vacuum.example');
  });
});
