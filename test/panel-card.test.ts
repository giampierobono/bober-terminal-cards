import type { BoberPanelConfig } from 'bober-core/cards/panel';
import type { HassConnection, HomeAssistant } from 'bober-core/types';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { BoberPanelCard } from '../src/cards/panel';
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

  it('accepts a number as plain text', async () => {
    const card = await mount({ title: 2024 as unknown as string, body: 42 as unknown as string });
    expect(root(card).querySelector('.title b')!.textContent).toBe('> 2024');
    expect(root(card).querySelector('.body')!.textContent).toBe('42');
  });

  it('stub type is custom:bober-terminal-panel', () => {
    expect(BoberPanelCard.getStubConfig().type).toBe('custom:bober-terminal-panel');
  });
});

describe('bober-terminal-panel icon', () => {
  const icon = (card: HTMLElement) => root(card).querySelector<HTMLElement>('.with-icon ha-icon');

  it('renders the icon facing the body (the value), with colour and animation class', async () => {
    const card = await mount({
      title: 'T',
      body: 'b',
      icon: 'mdi:fan',
      icon_color: '#ffb000',
      icon_anim: 'spin',
    });
    const el = root(card).querySelector<HTMLElement>('.with-icon > .side > ha-icon')!;
    expect((el as unknown as { icon: string }).icon).toBe('mdi:fan');
    expect(el.style.color).toBe('#ffb000');
    expect(el.classList).toContain('spin');
    const row = root(card).querySelector('.with-icon')!;
    expect(row.children[0].classList).toContain('text');
    expect(row.children[0].querySelector('.title')).toBeNull();
    expect(row.children[0].querySelector('.body')!.textContent).toBe('b');
    expect(row.children[1].classList).toContain('side');
    // The title row stays above, full width.
    expect(row.previousElementSibling!.classList).toContain('title');
  });

  it('puts the icon beside the title row when there is no body', async () => {
    const card = await mount({ title: 'T', icon: 'mdi:fan' });
    const row = root(card).querySelector('.with-icon')!;
    expect(row.children[0].querySelector('.title')).not.toBeNull();
    expect(row.children[1].querySelector('ha-icon')).not.toBeNull();
  });

  it('renders byte-identical DOM without an icon', async () => {
    const card = await mount({ title: 'T', source: 's', body: 'b' });
    const html = root(card)
      .querySelector('ha-card')!
      .innerHTML.replace(/<!--[^>]*-->/g, '')
      .replace(/>\s+</g, '><')
      .replace(/\s+/g, ' ');
    expect(html).toBe(
      '<div class="title "><span><b>&gt; T</b></span><span>s</span></div><div class="body">b</div>',
    );
    expect(root(card).querySelector('.with-icon')).toBeNull();
  });

  it('renders no icon and no gap while a templated icon is empty or loading', async () => {
    const { connection, subs } = mockConnection();
    const card = await mount(
      { title: 'T', icon: "{{ states('sensor.i') }}" },
      hass({}, { connection }),
    );
    await flush();
    expect(icon(card)).toBeNull();
    expect(root(card).querySelector('.with-icon')).toBeNull();
    subs.get("{{ states('sensor.i') }}")!({ result: '' });
    await card.updateComplete;
    expect(icon(card)).toBeNull();
    expect(root(card).querySelector('.with-icon')).toBeNull();
    subs.get("{{ states('sensor.i') }}")!({ result: 'mdi:fan' });
    await card.updateComplete;
    expect(icon(card)).not.toBeNull();
  });

  it('renders an unknown templated animation without one', async () => {
    const { connection, subs } = mockConnection();
    const card = await mount(
      { title: 'T', icon: 'mdi:fan', icon_anim: "{{ 'wobble' }}" as 'spin' },
      hass({}, { connection }),
    );
    await flush();
    subs.get("{{ 'wobble' }}")!({ result: 'wobble' });
    await card.updateComplete;
    expect(icon(card)!.className).toBe('');
  });

  it('stops the icon animation under reduced motion, like the tile', () => {
    const css = BoberPanelCard.styles
      .flatMap((s) => (Array.isArray(s) ? s : [s]))
      .map((s) => (s as { cssText: string }).cssText)
      .join('')
      .replace(/\s+/g, ' ');
    // The icon animation class is a plain class rule under the global reduced-motion block.
    expect(css).toMatch(/\.spin \{[^}]*animation: bober-spin/);
    const block = css.slice(css.indexOf('@media (prefers-reduced-motion: reduce)'));
    expect(block).toMatch(/\*, \*::before, \*::after \{ animation: none !important/);
  });

  it('guards a long title and source in the text column', async () => {
    const card = await mount({ title: 'T'.repeat(200), icon: 'mdi:fan', source: 'x'.repeat(400) });
    const row = root(card).querySelector('.with-icon')!;
    expect(row.children[1].querySelector('ha-icon')).not.toBeNull();
    const css = BoberPanelCard.styles
      .flatMap((s) => (Array.isArray(s) ? s : [s]))
      .map((s) => (s as { cssText: string }).cssText)
      .join('')
      .replace(/\s+/g, ' ');
    expect(css).toMatch(/\.text \{[^}]*flex: 1; min-width: 0; overflow-wrap: anywhere/);
    expect(css).toMatch(/\.side \{[^}]*flex: none/);
  });
});
