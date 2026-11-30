import { afterEach, describe, expect, it, vi } from 'vitest';

import { BoberPanelCard, type BoberPanelConfig } from '../src/cards/panel';
import type { HassConnection, HomeAssistant } from '../src/shared/types';
import { collectActions, ent, flush, haCard, hass, mountCard, root, tap } from './helpers';

const mount = (config: Partial<BoberPanelConfig>, h: HomeAssistant = hass({})) =>
  mountCard<BoberPanelCard>('bober-terminal-panel', config, h);

afterEach(() => {
  document.body.replaceChildren();
  vi.restoreAllMocks();
});

type Callback = (msg: unknown) => void;

/** A mocked `hass.connection`: one callback per subscribed template. */
function mockConnection() {
  const subs = new Map<string, Callback>();
  const subscribe = vi.fn((cb: Callback, msg: Record<string, unknown>) => {
    subs.set(msg.template as string, cb);
    return Promise.resolve(() => Promise.resolve());
  });
  const connection = { subscribeMessage: subscribe } as unknown as HassConnection;
  return { connection, subs, subscribe };
}

describe('before setConfig', () => {
  it('connects without throwing', () => {
    const card = document.createElement('bober-terminal-panel');
    expect(() => document.body.appendChild(card)).not.toThrow();
  });
});

describe('bober-terminal-panel', () => {
  it('renders a title-only panel as the > TITLE row with margin 0 and no body', async () => {
    const card = await mount({ title: 'ROUTINES', source: 'scripts' });
    const title = root(card).querySelector<HTMLElement>('.title')!;
    expect(title.querySelector('b')!.textContent).toBe('> ROUTINES');
    expect(title.children[1].textContent).toBe('scripts');
    expect(title.classList).toContain('flush');
    expect(root(card).querySelector('.body')).toBeNull();
  });

  it('keeps the title margin above a body', async () => {
    const card = await mount({ title: 'T', body: 'hello' });
    expect(root(card).querySelector('.title')!.classList).not.toContain('flush');
    expect(root(card).querySelector('.body')!.textContent).toBe('hello');
  });

  it('shows no title row for a body-only panel', async () => {
    const card = await mount({ body: 'hello' });
    expect(root(card).querySelector('.title')).toBeNull();
    expect(root(card).querySelector('.body')!.textContent).toBe('hello');
  });

  it('renders plain markup in source and body through the whitelist', async () => {
    const card = await mount({
      title: 'T',
      source: '<span class="a">DRYING</span>',
      body: '<b class="g t-l">ON</b>',
    });
    expect(root(card).querySelector('.title span.a')!.textContent).toBe('DRYING');
    expect(root(card).querySelector('.body b.g.t-l')!.textContent).toBe('ON');
  });

  it('renders a body template result as markup', async () => {
    const { connection, subs } = mockConnection();
    const tpl = '{{ \'<span class="a">DRYING 12 MIN</span>\' }}';
    const card = await mount({ body: tpl }, hass({}, { connection }));
    await flush();
    subs.get(tpl)!({ result: '<span class="a">DRYING 12 MIN</span>' });
    await card.updateComplete;
    const span = root(card).querySelector('.body span.a')!;
    expect(span.textContent).toBe('DRYING 12 MIN');
  });

  it('renders a hostile template result as text only', async () => {
    const { connection, subs } = mockConnection();
    const tpl = '{{ states("sensor.evil") }}';
    const card = await mount({ title: '{{ "T" }}', body: tpl }, hass({}, { connection }));
    await flush();
    subs.get(tpl)!({
      result:
        '<script>alert(1)</script><img src=x onerror="alert(2)">pic' +
        '<a href="javascript:alert(3)" style="color:red" onclick="x()">link</a>' +
        '<span class="evil r" style="position:fixed">ok</span>',
    });
    subs.get('{{ "T" }}')!({ result: '<img src=x onerror="alert(4)">' });
    await card.updateComplete;
    const r = root(card);
    expect(r.querySelector('script, img, a, [style], [onerror], [onclick], [href]')).toBeNull();
    expect(r.querySelector('.body')!.textContent).toBe('piclinkok');
    expect(r.querySelector('.body span')!.className).toBe('r');
    // The title is text only, never markup.
    expect(r.querySelector('.title b')!.textContent).toBe('> <img src=x onerror="alert(4)">');
  });

  it('renders the title template result as text', async () => {
    const { connection, subs } = mockConnection();
    const card = await mount({ title: '{{ "X" }}' }, hass({}, { connection }));
    await flush();
    subs.get('{{ "X" }}')!({ result: '<b>BOLD</b>' });
    await card.updateComplete;
    const b = root(card).querySelector('.title b')!;
    expect(b.textContent).toBe('> <b>BOLD</b>');
    expect(b.children).toHaveLength(0);
  });

  it('opens no subscription for plain text', async () => {
    const { connection, subscribe } = mockConnection();
    await mount({ title: 'T', source: 'S', body: 'plain' }, hass({}, { connection }));
    await flush();
    expect(subscribe).not.toHaveBeenCalled();
  });

  it('opens one subscription per templated field and none on a hass update', async () => {
    const { connection, subscribe } = mockConnection();
    const card = await mount(
      { title: '{{ 1 }}', source: '{{ 2 }}', body: '{{ 3 }}', entity: 'sensor.x' },
      hass({ 'sensor.x': ent('1') }, { connection }),
    );
    await flush();
    expect(subscribe).toHaveBeenCalledTimes(3);
    // A watched entity change, so the update really runs the controllers.
    const spy = vi.spyOn(card as unknown as { renderBody: () => unknown }, 'renderBody');
    card.hass = hass({ 'sensor.x': ent('2') }, { connection });
    await card.updateComplete;
    await flush();
    expect(spy).toHaveBeenCalledTimes(1);
    expect(subscribe).toHaveBeenCalledTimes(3);
  });

  it('unsubscribes all three templates on disconnect', async () => {
    const unsub = vi.fn(() => Promise.resolve());
    const subscribe = vi.fn(() => Promise.resolve(unsub));
    const connection = { subscribeMessage: subscribe } as unknown as HassConnection;
    const card = await mount(
      { title: '{{ 1 }}', source: '{{ 2 }}', body: '{{ 3 }}' },
      hass({}, { connection }),
    );
    await flush();
    expect(subscribe).toHaveBeenCalledTimes(3);
    card.remove();
    await flush();
    expect(unsub).toHaveBeenCalledTimes(3);
  });

  it('re-subscribes all three templates when reconnected', async () => {
    const unsub = vi.fn(() => Promise.resolve());
    const subscribe = vi.fn(() => Promise.resolve(unsub));
    const connection = { subscribeMessage: subscribe } as unknown as HassConnection;
    const card = await mount(
      { title: '{{ 1 }}', source: '{{ 2 }}', body: '{{ 3 }}' },
      hass({}, { connection }),
    );
    await flush();
    card.remove();
    await flush();
    document.body.appendChild(card);
    await card.updateComplete;
    await flush();
    expect(subscribe).toHaveBeenCalledTimes(6);
  });

  it('swaps the body subscription when setConfig changes the body template', async () => {
    const unsubs = new Map<string, ReturnType<typeof vi.fn>>();
    const subscribe = vi.fn((_cb: Callback, msg: Record<string, unknown>) => {
      const unsub = vi.fn(() => Promise.resolve());
      unsubs.set(msg.template as string, unsub);
      return Promise.resolve(unsub);
    });
    const connection = { subscribeMessage: subscribe } as unknown as HassConnection;
    const card = await mount({ title: 'T', body: '{{ "old" }}' }, hass({}, { connection }));
    await flush();
    expect(subscribe).toHaveBeenCalledTimes(1);
    card.setConfig({ type: 'bober-terminal-panel', title: 'T', body: '{{ "new" }}' });
    await card.updateComplete;
    await flush();
    expect(unsubs.get('{{ "old" }}')).toHaveBeenCalledTimes(1);
    expect(subscribe).toHaveBeenCalledTimes(2);
    expect(subscribe.mock.calls[1][1]).toMatchObject({ template: '{{ "new" }}' });
    expect(unsubs.get('{{ "new" }}')).not.toHaveBeenCalled();
  });

  it('shows no bare > for an empty title value', async () => {
    const plain = await mount({ source: 'scripts' });
    const row = root(plain).querySelector('.title')!;
    expect(row.querySelector('b')).toBeNull();
    expect(row.textContent).not.toContain('>');
    expect(row.children[1].textContent).toBe('scripts');
    const { connection, subs } = mockConnection();
    const card = await mount({ title: '{{ "T" }}', source: 'S' }, hass({}, { connection }));
    expect(root(card).querySelector('.title b')).toBeNull();
    await flush();
    subs.get('{{ "T" }}')!({ result: 'T' });
    await card.updateComplete;
    expect(root(card).querySelector('.title b')!.textContent).toBe('> T');
  });

  it('fires one hass-action for tap_action navigate', async () => {
    const card = await mount({
      title: 'HOME',
      tap_action: { action: 'navigate', navigation_path: '/house/home' },
    });
    const events = collectActions(card);
    tap(haCard(card));
    expect(events).toHaveLength(1);
    expect(events[0].detail.config.tap_action).toEqual({
      action: 'navigate',
      navigation_path: '/house/home',
    });
    expect(haCard(card).classList).toContain('hold');
  });

  it('fires nothing on a tap without an action', async () => {
    const card = await mount({ title: 'T', entity: 'sensor.x' }, hass({ 'sensor.x': ent('1') }));
    const events = collectActions(card);
    tap(haCard(card));
    expect(events).toHaveLength(0);
    expect(haCard(card).classList).not.toContain('hold');
  });

  it('passes entity to the actions for more-info', async () => {
    const card = await mount({
      title: 'T',
      entity: 'sensor.x',
      tap_action: { action: 'more-info' },
    });
    const events = collectActions(card);
    tap(haCard(card));
    expect(events[0].detail.config.entity).toBe('sensor.x');
  });

  it('sets the host font scale from size', async () => {
    const l = await mount({ title: 'T', size: 'l' });
    expect(l.getAttribute('data-size')).toBe('l');
    const m = await mount({ title: 'T' });
    expect(m.getAttribute('data-size')).toBe('m');
    const css = BoberPanelCard.elementStyles
      .map((s) => (s as CSSStyleSheet & { cssText: string }).cssText)
      .join('\n');
    expect(css).toMatch(/:host\(\[data-size=['"]?l['"]?\]\)\s*ha-card\s*\{\s*font-size:\s*16px/);
    expect(css).toMatch(/:host\(\[data-size=['"]?s['"]?\]\)\s*ha-card\s*\{\s*font-size:\s*10px/);
  });

  it('rejects an empty panel and an unknown size with readable errors', () => {
    const card = new BoberPanelCard();
    const set = (cfg: object) => () => {
      card.setConfig({ type: 'bober-terminal-panel', ...cfg });
    };
    expect(set({})).toThrow('bober-terminal-panel: set at least one of title, source, body');
    expect(set({ title: '', source: null, body: '' })).toThrow(
      'bober-terminal-panel: set at least one of title, source, body',
    );
    expect(set({ title: 'T', size: 'xl' })).toThrow(
      'bober-terminal-panel: size must be one of s, m, l (got "xl")',
    );
    expect(set({ title: 'T', size: null })).not.toThrow();
    expect(set({ source: 'S' })).not.toThrow();
  });

  it('accepts a number as plain text', async () => {
    const card = await mount({ title: 2024 as unknown as string, body: 42 as unknown as string });
    expect(root(card).querySelector('.title b')!.textContent).toBe('> 2024');
    expect(root(card).querySelector('.body')!.textContent).toBe('42');
  });

  it('watches entity when set; unrelated entities do not re-render', async () => {
    const h = hass({ 'sensor.x': ent('1'), 'sensor.y': ent('1', {}, 'sensor.y') });
    const card = await mount({ title: 'T', entity: 'sensor.x' }, h);
    const spy = vi.spyOn(card as unknown as { renderBody: () => unknown }, 'renderBody');
    card.hass = hass({ ...h.states, 'sensor.y': ent('2', {}, 'sensor.y') });
    await card.updateComplete;
    expect(spy).not.toHaveBeenCalled();
    card.hass = hass({ ...h.states, 'sensor.x': ent('2') });
    await card.updateComplete;
    expect(spy).toHaveBeenCalledTimes(1);
    const bare = await mount({ title: 'T' }, h);
    const bareSpy = vi.spyOn(bare as unknown as { renderBody: () => unknown }, 'renderBody');
    bare.hass = hass({ ...h.states, 'sensor.x': ent('3') });
    await bare.updateComplete;
    expect(bareSpy).not.toHaveBeenCalled();
  });

  it('exposes sizes', async () => {
    const card = await mount({ title: 'T' });
    expect(card.getGridOptions()).toEqual({ columns: 12, rows: 'auto' });
    expect(card.getCardSize()).toBe(1);
    const tall = await mount({ title: 'T', body: 'b' });
    expect(tall.getCardSize()).toBe(3);
  });
});

describe('editor', () => {
  it('edits title, source, body, entity, size and the actions', () => {
    const schema = BoberPanelCard.getConfigForm().schema;
    expect(schema.map((f) => f.name)).toEqual([
      'title',
      'source',
      'body',
      'entity',
      'size',
      'tap_action',
      'hold_action',
    ]);
    const field = (name: string) => schema.find((f) => f.name === name)!.selector;
    expect(field('title')).toEqual({ text: {} });
    expect(field('source')).toEqual({ text: { multiline: true } });
    expect(field('body')).toEqual({ text: { multiline: true } });
    expect(field('size')).toEqual({ select: { mode: 'dropdown', options: ['s', 'm', 'l'] } });
    expect(field('hold_action')).toEqual({ ui_action: {} });
    const form = BoberPanelCard.getConfigForm();
    for (const name of ['source', 'body']) {
      expect(form.computeHelper!({ name })).toContain(
        't-xs t-s t-m t-l t-xl t-row t-line t-gap t-track',
      );
    }
    expect(form.computeHelper!({ name: 'title' })).toBeUndefined();
  });

  it('stubs a titled panel with a body', () => {
    expect(BoberPanelCard.getStubConfig()).toEqual({
      type: 'custom:bober-terminal-panel',
      title: 'PANEL',
      body: 'hello',
    });
  });
});
