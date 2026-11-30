import { afterEach, describe, expect, it, vi } from 'vitest';

import { BoberCoversCard, coverModel } from '../src/cards/covers';
import { collectActions, ent, hass, mountCard, root, tap } from './helpers';

const COV = 'cover.living';
const AUTO = 'input_boolean.follow';
const LOCK = 'switch.lock';
const SW_AUTO = 'switch.auto';
const COV2 = 'cover.south';
const states = (extra: Record<string, ReturnType<typeof ent>> = {}) =>
  hass({
    [COV]: ent('open', { current_position: 40 }, COV),
    [AUTO]: ent('on', {}, AUTO),
    [LOCK]: ent('off', {}, LOCK),
    [SW_AUTO]: ent('off', {}, SW_AUTO),
    [COV2]: ent('closed', {}, COV2),
    ...extra,
  });
const rows = [
  { label: 'LIVING', entity: COV, auto_entity: AUTO, lock_entity: LOCK },
  { label: 'SOUTH', entity: COV2 },
];
const mount = (cfg: Record<string, unknown> = {}, h = states()) =>
  mountCard<BoberCoversCard>('bober-terminal-covers', { rows, ...cfg }, h);
const rowEls = (c: HTMLElement) => [...root(c).querySelectorAll<HTMLElement>('.cv-row')];
const btns = (r: Element) => [...r.querySelectorAll<HTMLButtonElement>('.btn')];

afterEach(() => {
  document.body.replaceChildren();
});

describe('before setConfig', () => {
  it('connects without throwing', () => {
    const card = document.createElement('bober-terminal-covers');
    expect(() => document.body.appendChild(card)).not.toThrow();
  });
});

describe('coverModel', () => {
  const m = (state: string, attrs: Record<string, unknown> = {}, locked = false) =>
    coverModel(ent(state, attrs, COV), locked);

  it('position: current_position, else open/closed, else null', () => {
    expect(m('open', { current_position: 40 }).pos).toBe(40);
    expect(m('open').pos).toBe(100);
    expect(m('closed').pos).toBe(0);
    expect(m('stopped').pos).toBeNull();
    expect(m('open', { current_position: null }).pos).toBe(100);
    expect(coverModel(undefined, false).pos).toBeNull();
  });

  it('OPEN disabled at 100, CLOSE at 0, nothing disabled in between', () => {
    expect(m('open').disabled).toEqual({ open: true, stop: false, close: false });
    expect(m('closed').disabled).toEqual({ open: false, stop: false, close: true });
    expect(m('open', { current_position: 40 }).disabled).toEqual({
      open: false,
      stop: false,
      close: false,
    });
    expect(m('stopped').disabled).toEqual({ open: false, stop: false, close: false });
  });

  it('locked or dead disables all three', () => {
    const all = { open: true, stop: true, close: true };
    expect(m('open', { current_position: 40 }, true).disabled).toEqual(all);
    expect(m('unavailable').disabled).toEqual(all);
    expect(m('unknown').disabled).toEqual(all);
    expect(coverModel(undefined, false).disabled).toEqual(all);
  });

  it('writes the position in the digits of the profile', () => {
    const fa = hass({}, { locale: { language: 'fa' } });
    expect(coverModel(ent('open', { current_position: 40 }, COV), false, fa).label).toBe(
      'OPEN · ۴۰%',
    );
  });

  it('colour and label', () => {
    expect(m('opening', { current_position: 10 })).toMatchObject({
      moving: true,
      color: 'var(--bober-amber, #ffb000)',
    });
    expect(m('closing').moving).toBe(true);
    expect(m('open', { current_position: 40 })).toMatchObject({
      color: 'var(--bober-cyan, #00e5ff)',
      label: 'OPEN · 40%',
      moving: false,
    });
    expect(m('closed').color).toBe('var(--bober-dim, #4f7a66)');
    expect(m('closed').label).toBe('CLOSED · 0%');
    expect(m('stopped').label).toBe('STOPPED');
    expect(m('unavailable')).toMatchObject({
      dead: true,
      color: 'var(--bober-red, #ff3b5c)',
      label: 'OFFLINE',
    });
    expect(coverModel(undefined, false).label).toBe('OFFLINE');
  });
});

describe('bober-terminal-covers', () => {
  it('names a row without a label after the friendly name, then the entity id', async () => {
    const h = hass({
      [COV]: ent('open', { friendly_name: 'Main Cover' }, COV),
      [COV2]: ent('open', {}, COV2),
    });
    const c = await mount({ rows: [{ entity: COV }, { entity: COV2 }] }, h);
    const names = [...c.shadowRoot!.querySelectorAll('.cv-head .w')].map((n) => n.textContent);
    expect(names).toEqual(['Main Cover', COV2]);
  });

  it('validates rows', () => {
    const c = document.createElement('bober-terminal-covers') as unknown as {
      setConfig(cfg: unknown): void;
    };
    expect(() => c.setConfig({ type: 'x' })).toThrow(/rows/);
    expect(() => c.setConfig({ type: 'x', rows: 'a' })).toThrow(/rows/);
    expect(() => c.setConfig({ type: 'x', rows: [null] })).toThrow();
    expect(() => c.setConfig({ type: 'x', rows: [{ label: 'a' }] })).toThrow(/entity/);
  });

  it('title, source, label, bar and the three buttons', async () => {
    const c = await mount({ source: 'src' });
    expect(root(c).querySelector('.title')!.textContent).toContain('COVERS');
    expect(root(c).querySelector('.title')!.textContent).toContain('src');
    const r = rowEls(c)[0];
    expect(r.querySelector('.cv-head')!.textContent).toContain('LIVING');
    expect(r.querySelector('.cv-head')!.textContent).toContain('OPEN · 40%');
    expect(r.querySelector<HTMLElement>('.fill')!.style.width).toBe('40%');
    expect(btns(r).map((b) => b.textContent.trim())).toEqual([
      '▲ OPEN',
      '■ STOP',
      '▼ CLOSE',
      'AUTO',
      'UNLOCK',
    ]);
    const s = root(c).querySelector<HTMLElement>('.seg')!;
    expect(s.style.getPropertyValue('--bober-seg-min')).toBe('58px');
  });

  it('source accepts a Home Assistant template', async () => {
    const tpl = "{{ 'workday · follow sun' }}";
    let send: ((msg: unknown) => void) | undefined;
    const connection = {
      subscribeMessage: (cb: (msg: unknown) => void, msg: Record<string, unknown>) => {
        if (msg.template === tpl) send = cb;
        return Promise.resolve(() => Promise.resolve());
      },
    };
    const c = await mount({ source: tpl }, { ...states(), connection });
    await new Promise((r) => setTimeout(r, 0));
    expect(root(c).querySelector('.title')!.textContent).not.toContain('{{');
    send!({ result: 'workday · follow sun' });
    await c.updateComplete;
    expect(root(c).querySelector('.title')!.textContent).toContain('workday · follow sun');
  });

  it('the grid is auto-fit', () => {
    const css = (BoberCoversCard.styles as unknown[])
      .flat(Infinity as 1)
      .map(String)
      .join('\n');
    expect(css).toMatch(/repeat\(auto-fit,\s*minmax\(min\(100%, var\(--bober-seg-min/);
    expect(css).not.toContain('auto-fill');
  });

  it('a row without auto/lock entities has no AUTO or LOCK button', async () => {
    const c = await mount();
    const bare = rowEls(c)[1];
    expect(btns(bare).map((b) => b.textContent.trim())).toEqual(['▲ OPEN', '■ STOP', '▼ CLOSE']);
    // the bare row's cover is closed: CLOSE disabled
    expect(btns(bare)[2].disabled).toBe(true);
  });

  it('unset auto/lock never fall back to the card entity', async () => {
    const h = states({ 'cover.main': ent('on', {}, 'cover.main') });
    const spy = vi.spyOn(h, 'callService');
    const c = await mount({ entity: 'cover.main', rows: [{ label: 'X', entity: COV2 }] }, h);
    expect(btns(rowEls(c)[0])).toHaveLength(3);
    expect(spy).not.toHaveBeenCalled();
  });

  it('AUTO toggles auto_entity (on when on); switch uses switch.toggle', async () => {
    const h = states();
    const spy = vi.spyOn(h, 'callService');
    const c = await mount(
      {
        rows: [
          { label: 'A', entity: COV, auto_entity: AUTO },
          { label: 'B', entity: COV, auto_entity: SW_AUTO },
        ],
      },
      h,
    );
    const events = collectActions(c);
    const [a, b] = rowEls(c).map((r) => btns(r)[3]);
    expect(a.classList.contains('on')).toBe(true);
    expect(b.classList.contains('on')).toBe(false);
    tap(a);
    tap(b);
    expect(spy.mock.calls).toEqual([
      ['homeassistant', 'toggle', { entity_id: AUTO }],
      ['switch', 'toggle', { entity_id: SW_AUTO }],
    ]);
    expect(events).toEqual([]);
  });

  it('LOCK label and class, toggles lock_entity', async () => {
    const h = states();
    const spy = vi.spyOn(h, 'callService');
    const c = await mount({}, h);
    const lock = btns(rowEls(c)[0])[4];
    expect(lock.textContent.trim()).toBe('UNLOCK');
    expect(lock.classList.contains('on')).toBe(true);
    tap(lock);
    expect(spy).toHaveBeenCalledWith('switch', 'toggle', { entity_id: LOCK });
    const l = await mount({}, states({ [LOCK]: ent('on', {}, LOCK) }));
    const locked = btns(rowEls(l)[0])[4];
    expect(locked.textContent.trim()).toBe('🔒 LOCK');
    expect(locked.classList.contains('on')).toBe(false);
  });

  it('cover buttons call the cover services, no hass-action', async () => {
    const h = states();
    const spy = vi.spyOn(h, 'callService');
    const c = await mount({}, h);
    const events = collectActions(c);
    const b = btns(rowEls(c)[0]);
    tap(b[0]);
    tap(b[1]);
    tap(b[2]);
    expect(spy.mock.calls).toEqual([
      ['cover', 'open_cover', { entity_id: COV }],
      ['cover', 'stop_cover', { entity_id: COV }],
      ['cover', 'close_cover', { entity_id: COV }],
    ]);
    expect(events).toEqual([]);
  });

  it('locked: cover buttons disabled and never call; unlock still works', async () => {
    const h = states({ [LOCK]: ent('on', {}, LOCK) });
    const spy = vi.spyOn(h, 'callService');
    const c = await mount({}, h);
    const b = btns(rowEls(c)[0]);
    expect(b.slice(0, 3).every((x) => x.disabled)).toBe(true);
    for (const x of b.slice(0, 3)) tap(x);
    expect(spy).not.toHaveBeenCalled();
    expect(b[4].disabled).toBe(false);
  });

  it('missing or unavailable cover: OFFLINE, disabled, no throw', async () => {
    for (const h of [hass({}), states({ [COV]: ent('unavailable', {}, COV) })]) {
      const spy = vi.spyOn(h, 'callService');
      const c = await mount({}, h);
      const r = rowEls(c)[0];
      expect(r.querySelector('.cv-head')!.textContent).toContain('OFFLINE');
      const b = btns(r).slice(0, 3);
      expect(b.every((x) => x.disabled)).toBe(true);
      for (const x of b) tap(x);
      expect(spy).not.toHaveBeenCalled();
    }
  });

  it('AUTO stays enabled and toggles while locked or offline', async () => {
    const cases: Record<string, ReturnType<typeof ent>>[] = [
      { [LOCK]: ent('on', {}, LOCK) },
      { [COV]: ent('unavailable', {}, COV) },
    ];
    for (const extra of cases) {
      const h = states(extra);
      const spy = vi.spyOn(h, 'callService');
      const c = await mount({}, h);
      const auto = btns(rowEls(c)[0])[3];
      expect(auto.textContent.trim()).toBe('AUTO');
      expect(auto.disabled).toBe(false);
      tap(auto);
      expect(spy).toHaveBeenCalledExactlyOnceWith('homeassistant', 'toggle', { entity_id: AUTO });
    }
  });

  it('a partial position draws a cyan bar, amber while moving', async () => {
    const fill = async (state: string) => {
      const c = await mount({}, states({ [COV]: ent(state, { current_position: 40 }, COV) }));
      return rowEls(c)[0].querySelector<HTMLElement>('.fill')!;
    };
    const still = await fill('open');
    expect(still.style.width).toBe('40%');
    expect(still.getAttribute('style')).toContain('var(--bober-cyan, #00e5ff)');
    const moving = await fill('closing');
    expect(moving.style.width).toBe('40%');
    expect(moving.getAttribute('style')).toContain('var(--bober-amber, #ffb000)');
  });

  it('row header opens more-info, without hass-action', async () => {
    const c = await mount();
    const out: string[] = [];
    c.addEventListener('hass-more-info', (e) =>
      out.push((e as CustomEvent<{ entityId: string }>).detail.entityId),
    );
    const events = collectActions(c);
    tap(rowEls(c)[0].querySelector('.cv-head')!);
    expect(out).toEqual([COV]);
    expect(events).toEqual([]);
  });

  it('watches cover, auto and lock entities only', async () => {
    const h = states({ 'sensor.other': ent('1', {}, 'sensor.other') });
    const c = await mount({}, h);
    const spy = vi.spyOn(c as unknown as { renderBody(): unknown }, 'renderBody');
    const set = async (id: string, state: string) => {
      c.hass = hass({ ...h.states, [id]: ent(state, {}, id) });
      await c.updateComplete;
    };
    await set('sensor.other', '2');
    expect(spy).not.toHaveBeenCalled();
    await set(COV, 'closed');
    expect(spy).toHaveBeenCalledTimes(1);
    await set(AUTO, 'off');
    expect(spy).toHaveBeenCalledTimes(2);
    await set(LOCK, 'on');
    expect(spy).toHaveBeenCalledTimes(3);
  });

  it('editor: fields, helper, stub', () => {
    const form = BoberCoversCard.getConfigForm();
    expect(form.schema.map((s) => s.name)).toEqual(['title', 'source']);
    expect(form.computeHelper?.({ name: 'title' })).toMatch(/YAML/);
    const h = hass({ 'sensor.t': ent('1', {}, 'sensor.t'), 'cover.k': ent('open', {}, 'cover.k') });
    const stub = BoberCoversCard.getStubConfig(h) as { rows: { entity: string }[] };
    expect(stub.rows[0].entity).toBe('cover.k');
    const empty = BoberCoversCard.getStubConfig(hass({})) as { rows: { entity: string }[] };
    expect(empty.rows[0].entity).toBe('cover.example');
  });
});
