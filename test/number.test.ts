import { afterEach, describe, expect, it, vi } from 'vitest';

import { BoberNumberCard, nextValue } from '../src/cards/number';
import { collectActions, ent, hass, mountCard, pointer } from './helpers';

const ID = 'number.target';
const st = (state: string, attrs: Record<string, unknown> = {}, id = ID) => ({
  [id]: ent(state, { friendly_name: 'Target', min: 16, max: 30, step: 0.5, ...attrs }, id),
});
const mount = (cfg: Record<string, unknown> = {}, h = hass(st('20.5'))) =>
  mountCard<BoberNumberCard>('bober-number', { entity: ID, ...cfg }, h);
const btns = (c: HTMLElement) => [...c.shadowRoot!.querySelectorAll<HTMLButtonElement>('.btn')];
const val = (c: HTMLElement) => c.shadowRoot!.querySelector<HTMLElement>('.step-val')!;
const tap = (el: Element) => {
  pointer(el, 'pointerdown');
  pointer(el, 'pointerup');
};

afterEach(() => {
  document.body.innerHTML = '';
});

describe('nextValue', () => {
  it('clamps to the bounds and rounds to the decimals', () => {
    expect(nextValue(29.8, 0.5, 16, 30, 1)).toBe(30);
    expect(nextValue(16.2, -0.5, 16, 30, 1)).toBe(16);
    expect(nextValue(0.1, 0.2, -Infinity, Infinity, 1)).toBe(0.3);
  });
});

describe('bober-number', () => {
  it('shows NO ENTITY without an entity or state', async () => {
    const a = await mountCard<BoberNumberCard>('bober-number', {}, hass({}));
    expect(a.shadowRoot!.querySelector('.r')!.textContent).toBe('NO ENTITY');
    const b = await mount({}, hass({}));
    expect(b.shadowRoot!.querySelector('.r')!.textContent).toBe('NO ENTITY');
    expect(btns(b)).toEqual([]);
  });

  it('takes the step from config, then attribute, then 1; decimals follow the step', async () => {
    const h = hass(st('20.5'));
    const spy = vi.spyOn(h, 'callService');
    const c = await mount({}, h);
    expect(val(c).textContent.trim()).toBe('20.5');
    tap(btns(c)[1]);
    expect(spy).toHaveBeenLastCalledWith('number', 'set_value', { entity_id: ID, value: 21 });
    const h2 = hass(st('20'));
    const spy2 = vi.spyOn(h2, 'callService');
    const k = await mount({ step: 2 }, h2);
    expect(val(k).textContent.trim()).toBe('20');
    tap(btns(k)[1]);
    expect(spy2).toHaveBeenLastCalledWith('number', 'set_value', { entity_id: ID, value: 22 });
    const n = await mount({ step: null }, h);
    expect(val(n).textContent.trim()).toBe('20.5');
    const d = await mount({}, hass(st('5', { step: undefined, min: undefined, max: undefined })));
    expect(val(d).textContent.trim()).toBe('5');
  });

  it('a whole step shows no decimals', async () => {
    const c = await mount({ step: 5 }, hass(st('20')));
    expect(val(c).textContent.trim()).toBe('20');
  });

  it('minus steps down; the domain follows the entity', async () => {
    const h = hass(st('20.5', {}, 'input_number.t'));
    const spy = vi.spyOn(h, 'callService');
    const c = await mountCard<BoberNumberCard>('bober-number', { entity: 'input_number.t' }, h);
    const events = collectActions(c);
    tap(btns(c)[0]);
    expect(spy).toHaveBeenCalledExactlyOnceWith('input_number', 'set_value', {
      entity_id: 'input_number.t',
      value: 20,
    });
    expect(events.length).toBe(0);
    expect(btns(c).every((b) => b.hasAttribute('data-bober-own-action'))).toBe(true);
  });

  it('clamps the step at the bounds', async () => {
    const h = hass(st('29.8'));
    const spy = vi.spyOn(h, 'callService');
    const c = await mount({}, h);
    tap(btns(c)[1]);
    expect(spy).toHaveBeenCalledWith('number', 'set_value', { entity_id: ID, value: 30 });
  });

  it('disables minus at min and plus at max, with no call', async () => {
    const h = hass(st('16'));
    const spy = vi.spyOn(h, 'callService');
    const lo = await mount({}, h);
    expect(btns(lo).map((b) => b.disabled)).toEqual([true, false]);
    tap(btns(lo)[0]);
    expect(spy).not.toHaveBeenCalled();
    const hi = await mount({}, hass(st('30')));
    expect(btns(hi).map((b) => b.disabled)).toEqual([false, true]);
    tap(btns(hi)[1]);
    expect(spy).not.toHaveBeenCalled();
  });

  it('shows the range only when both bounds are finite', async () => {
    const both = await mount();
    expect(both.shadowRoot!.querySelector('.head .d')!.textContent).toBe(' · 16–30');
    const one = await mount({}, hass(st('20', { max: undefined })));
    expect(one.shadowRoot!.querySelector('.head')!.textContent).not.toContain('·');
  });

  it('treats non-numeric or null min/max as unbounded', async () => {
    const c = await mount({}, hass(st('20', { min: 'abc', max: null })));
    expect(btns(c).map((b) => b.disabled)).toEqual([false, false]);
    expect(c.shadowRoot!.querySelector('.head')!.textContent).not.toContain('·');
  });

  it('a non-numeric state shows -- and disables both buttons', async () => {
    const h = hass(st('unavailable'));
    const spy = vi.spyOn(h, 'callService');
    const c = await mount({}, h);
    expect(val(c).textContent.trim()).toBe('--');
    expect(btns(c).every((b) => b.disabled)).toBe(true);
    tap(btns(c)[0]);
    expect(spy).not.toHaveBeenCalled();
  });

  it('shows the unit and formats with the locale', async () => {
    const c = await mount(
      {},
      hass(st('20.5', { unit_of_measurement: '°C' }), {
        locale: { language: 'it', number_format: 'language' },
      }),
    );
    expect(val(c).textContent.replace(/\s+/g, ' ').trim()).toBe('20,5 °C');
  });

  it('keeps the unit under a dead value like the original', async () => {
    const c = await mount({}, hass(st('unavailable', { unit_of_measurement: 'min' })));
    expect(val(c).textContent.replace(/\s+/g, ' ').trim()).toBe('-- min');
  });

  it('tapping the value opens more-info, with no hass-action', async () => {
    const c = await mount();
    const events: CustomEvent[] = [];
    c.addEventListener('hass-more-info', (e) => events.push(e as CustomEvent));
    const act = collectActions(c);
    expect(val(c).hasAttribute('data-bober-own-action')).toBe(true);
    tap(val(c));
    expect(events.map((e) => e.detail as unknown)).toEqual([{ entityId: ID }]);
    expect(act.length).toBe(0);
  });

  it('name falls back to friendly_name then the id', async () => {
    const c = await mount();
    expect(c.shadowRoot!.querySelector('.head .w')!.textContent).toBe('Target');
    const n = await mount({ name: 'TEMP' });
    expect(n.shadowRoot!.querySelector('.head .w')!.textContent).toBe('TEMP');
    const i = await mount({}, hass(st('1', { friendly_name: undefined })));
    expect(i.shadowRoot!.querySelector('.head .w')!.textContent).toBe(ID);
  });

  it('re-renders only for its own entity', async () => {
    const own = st('20.5');
    const c = await mount({}, hass(own));
    const spy = vi.spyOn(c as unknown as { renderBody(): unknown }, 'renderBody');
    c.hass = hass({ ...own, 'sensor.z': ent('1', {}, 'sensor.z') });
    await c.updateComplete;
    expect(spy).not.toHaveBeenCalled();
    c.hass = hass({ ...st('21'), 'sensor.z': ent('1', {}, 'sensor.z') });
    await c.updateComplete;
    expect(spy).toHaveBeenCalledTimes(1);
  });

  it('editor: scalar fields, entity pick and fallback', () => {
    expect(BoberNumberCard.getConfigForm().schema.map((s) => s.name)).toEqual([
      'entity',
      'name',
      'step',
    ]);
    const h = hass({ 'light.k': ent('on', {}, 'light.k'), ...st('1', {}, 'input_number.i') });
    expect(BoberNumberCard.getStubConfig(h).entity).toBe('input_number.i');
    expect(BoberNumberCard.getStubConfig(hass({})).entity).toBe('number.example');
  });
});
