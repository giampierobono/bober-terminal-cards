import { afterEach, describe, expect, it, vi } from 'vitest';

import { BoberSelectCard } from '../src/cards/select';
import { collectActions, ent, hass, mountCard, tap } from './helpers';

const ID = 'input_select.x';
const OPTS = ['low', 'high_speed', 'off'];
const st = (state: string, attrs: Record<string, unknown> = { options: OPTS }) => ({
  [ID]: ent(state, { friendly_name: 'Fan mode', ...attrs }, ID),
});
const mount = (cfg: Record<string, unknown> = {}, h = hass(st('high_speed'))) =>
  mountCard<BoberSelectCard>('bober-terminal-select', { entity: ID, ...cfg }, h);
const btns = (c: HTMLElement) => [
  ...c.shadowRoot!.querySelectorAll<HTMLButtonElement>('.seg .btn'),
];

afterEach(() => {
  document.body.replaceChildren();
});

describe('bober-terminal-select', () => {
  it('shows NO ENTITY in red without an entity or state', async () => {
    const a = await mountCard<BoberSelectCard>('bober-terminal-select', {}, hass({}));
    expect(a.shadowRoot!.querySelector('.r')!.textContent).toBe('NO ENTITY');
    const b = await mount({}, hass({}));
    expect(b.shadowRoot!.querySelector('.r')!.textContent).toBe('NO ENTITY');
    expect(btns(b)).toEqual([]);
  });

  it('renders without option buttons when the options attribute is not a list', async () => {
    for (const options of ['low,high', 3, { a: 1 }, null]) {
      const c = await mount({}, hass(st('low', { options })));
      expect(c.shadowRoot!.querySelector('.head')!.textContent).toContain('[ LOW ]');
      expect(btns(c)).toEqual([]);
    }
  });

  it('follows attributes.options and lights the current one', async () => {
    const c = await mount();
    expect(btns(c).map((b) => b.textContent.trim())).toEqual(['low', 'high speed', 'off']);
    expect(btns(c).map((b) => b.classList.contains('on'))).toEqual([false, true, false]);
    expect(btns(c).every((b) => b.hasAttribute('data-bober-own-action'))).toBe(true);
  });

  it('options config sets subset and order', async () => {
    const c = await mount({ options: ['off', 'low'] });
    expect(btns(c).map((b) => b.textContent.trim())).toEqual(['off', 'low']);
  });

  it('shows the state label in cyan and the name', async () => {
    const c = await mount();
    const lbl = c.shadowRoot!.querySelector('.c')!;
    expect(lbl.textContent).toBe('[ HIGH SPEED ]');
    expect(c.shadowRoot!.querySelector('.name')!.textContent).toBe('Fan mode');
    const n = await mount({ name: 'MODE' });
    expect(n.shadowRoot!.querySelector('.name')!.textContent).toBe('MODE');
  });

  it('applies min as --bober-seg-min, null-safe', async () => {
    const c = await mount({ min: '80px' });
    expect(c.shadowRoot!.querySelector('.seg')!.getAttribute('style')).toContain(
      '--bober-seg-min: 80px',
    );
    const d = await mount({ min: null, options: null });
    expect(d.shadowRoot!.querySelector('.seg')!.getAttribute('style')).toContain(
      '--bober-seg-min: 52px',
    );
    expect(btns(d).length).toBe(3);
  });

  it('tapping an option calls select_option and fires no hass-action', async () => {
    const h = hass(st('high_speed'));
    const spy = vi.spyOn(h, 'callService');
    const c = await mount({}, h);
    const events = collectActions(c);
    tap(btns(c)[0]);
    expect(spy).toHaveBeenCalledExactlyOnceWith('input_select', 'select_option', {
      entity_id: ID,
      option: 'low',
    });
    expect(events.length).toBe(0);
  });

  it('uses the select domain for select entities', async () => {
    const h = hass({ 'select.m': ent('a', { options: ['a', 'b'] }, 'select.m') });
    const spy = vi.spyOn(h, 'callService');
    const c = await mountCard<BoberSelectCard>('bober-terminal-select', { entity: 'select.m' }, h);
    tap(btns(c)[1]);
    expect(spy).toHaveBeenCalledWith('select', 'select_option', {
      entity_id: 'select.m',
      option: 'b',
    });
  });

  it('unavailable disables every button, turns the label red and never calls', async () => {
    const h = hass(st('unavailable'));
    const spy = vi.spyOn(h, 'callService');
    const c = await mount({}, h);
    expect(btns(c).every((b) => b.disabled)).toBe(true);
    expect(c.shadowRoot!.querySelector('.r')!.textContent).toBe('[ UNAVAILABLE ]');
    tap(btns(c)[0]);
    expect(spy).not.toHaveBeenCalled();
  });

  it('tapping the name opens more-info', async () => {
    const c = await mount();
    const events: CustomEvent[] = [];
    c.addEventListener('hass-more-info', (e) => events.push(e as CustomEvent));
    const act = collectActions(c);
    const name = c.shadowRoot!.querySelector<HTMLElement>('.name')!;
    expect(name.hasAttribute('data-bober-own-action')).toBe(true);
    tap(name);
    expect(events.length).toBe(1);
    expect(events[0].detail).toEqual({ entityId: ID });
    expect(act.length).toBe(0);
  });

  it('rejects a non-list options', () => {
    const c = new BoberSelectCard();
    expect(() =>
      c.setConfig({ type: 'bober-terminal-select', entity: ID, options: 'low' } as never),
    ).toThrow('options must be a list');
  });

  it('re-renders only for its own entity', async () => {
    const own = st('high_speed');
    const c = await mount({}, hass(own));
    const spy = vi.spyOn(c as unknown as { renderBody(): unknown }, 'renderBody');
    c.hass = hass({ ...own, 'sensor.z': ent('1', {}, 'sensor.z') });
    await c.updateComplete;
    expect(spy).not.toHaveBeenCalled();
    c.hass = hass({ ...st('low'), 'sensor.z': ent('1', {}, 'sensor.z') });
    await c.updateComplete;
    expect(spy).toHaveBeenCalledTimes(1);
  });
});
