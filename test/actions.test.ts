import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { html, LitElement } from 'lit';
import { ActionController, fireAction } from '../src/shared/actions';

describe('fireAction', () => {
  it('dispatches a bubbling, composed hass-action event', () => {
    const node = document.createElement('div');
    const handler = vi.fn();
    node.addEventListener('hass-action', handler);
    const config = { entity: 'light.a', tap_action: { action: 'toggle' as const } };
    fireAction(node, config, 'tap');
    expect(handler).toHaveBeenCalledTimes(1);
    const ev = handler.mock.calls[0][0] as CustomEvent;
    expect(ev.bubbles).toBe(true);
    expect(ev.composed).toBe(true);
    expect(ev.detail).toEqual({ config, action: 'tap' });
  });
  it('does nothing when the action is missing or none', () => {
    const node = document.createElement('div');
    const handler = vi.fn();
    node.addEventListener('hass-action', handler);
    fireAction(node, { entity: 'light.a', tap_action: { action: 'toggle' } }, 'hold');
    fireAction(node, { entity: 'light.a', hold_action: { action: 'none' } }, 'hold');
    expect(handler).not.toHaveBeenCalled();
  });
});

class Host extends LitElement {
  alt = false;
  interactive = true;
  calls: string[] = [];
  controller = new ActionController(
    this,
    () => this.shadowRoot?.querySelector<HTMLElement>(this.alt ? '#b' : '#a') ?? null,
    (a) => this.calls.push(a),
    () => this.interactive,
  );
  render() {
    return this.alt
      ? html`<div id="b"></div>`
      : html`<div id="a">
          <span data-bober-own-action><i id="inner"></i></span>
        </div>`;
  }
}
customElements.define('bober-action-host', Host);

async function mountHost(): Promise<Host> {
  const host = document.createElement('bober-action-host') as Host;
  document.body.appendChild(host);
  await host.updateComplete;
  return host;
}

const target = (h: Host, sel = '#a') => h.shadowRoot!.querySelector(sel) as HTMLElement;
function pointer(el: Element, type: string, x = 0, y = 0): void {
  el.dispatchEvent(
    new PointerEvent(type, { clientX: x, clientY: y, bubbles: true, composed: true }),
  );
}

describe('ActionController', () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => {
    vi.useRealTimers();
    document.body.innerHTML = '';
  });

  it('taps on pointerup and holds at 500 ms', async () => {
    const h = await mountHost();
    pointer(target(h), 'pointerdown');
    pointer(target(h), 'pointerup');
    pointer(target(h), 'pointerdown');
    vi.advanceTimersByTime(500);
    pointer(target(h), 'pointerup');
    expect(h.calls).toEqual(['tap', 'hold']);
  });

  it('small movement within 10 px keeps the tap; pointercancel cancels', async () => {
    const h = await mountHost();
    pointer(target(h), 'pointerdown', 0, 0);
    pointer(target(h), 'pointermove', 6, 8);
    pointer(target(h), 'pointerup', 6, 8);
    pointer(target(h), 'pointerdown');
    pointer(target(h), 'pointercancel');
    vi.advanceTimersByTime(600);
    pointer(target(h), 'pointerup');
    expect(h.calls).toEqual(['tap']);
  });

  it('suppresses click and contextmenu after a hold', async () => {
    const h = await mountHost();
    pointer(target(h), 'pointerdown');
    vi.advanceTimersByTime(500);
    const ctx = new MouseEvent('contextmenu', { bubbles: true, cancelable: true, composed: true });
    target(h).dispatchEvent(ctx);
    pointer(target(h), 'pointerup');
    const click = new MouseEvent('click', { bubbles: true, cancelable: true, composed: true });
    target(h).dispatchEvent(click);
    expect(ctx.defaultPrevented).toBe(true);
    expect(click.defaultPrevented).toBe(true);
    const later = new MouseEvent('click', { bubbles: true, cancelable: true, composed: true });
    target(h).dispatchEvent(later);
    expect(later.defaultPrevented).toBe(false);
  });

  it('ignores events from [data-bober-own-action] descendants', async () => {
    const h = await mountHost();
    const inner = h.shadowRoot!.querySelector('#inner')!;
    pointer(inner, 'pointerdown');
    vi.advanceTimersByTime(600);
    pointer(inner, 'pointerup');
    expect(h.calls).toEqual([]);
  });

  it('Enter and Space on the target tap', async () => {
    const h = await mountHost();
    for (const key of ['Enter', ' ', 'a']) {
      target(h).dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true, composed: true }));
    }
    expect(h.calls).toEqual(['tap', 'tap']);
    expect(target(h).getAttribute('tabindex')).toBe('0');
    expect(target(h).getAttribute('role')).toBe('button');
  });

  it('removes tabindex and role when not interactive', async () => {
    const h = await mountHost();
    h.interactive = false;
    h.requestUpdate();
    await h.updateComplete;
    expect(target(h).hasAttribute('tabindex')).toBe(false);
    expect(target(h).hasAttribute('role')).toBe(false);
  });

  it('re-binds when the target node changes', async () => {
    const h = await mountHost();
    const old = target(h);
    h.alt = true;
    h.requestUpdate();
    await h.updateComplete;
    pointer(old, 'pointerdown');
    pointer(old, 'pointerup');
    expect(h.calls).toEqual([]);
    pointer(target(h, '#b'), 'pointerdown');
    pointer(target(h, '#b'), 'pointerup');
    expect(h.calls).toEqual(['tap']);
  });

  it('cleans up on disconnect', async () => {
    const h = await mountHost();
    const t = target(h);
    pointer(t, 'pointerdown');
    h.remove();
    vi.advanceTimersByTime(600);
    pointer(t, 'pointerup');
    pointer(t, 'pointerdown');
    pointer(t, 'pointerup');
    expect(h.calls).toEqual([]);
  });
});

it('re-attaches after reconnecting', async () => {
  vi.useFakeTimers();
  const h = await mountHost();
  h.remove();
  document.body.appendChild(h);
  pointer(target(h), 'pointerdown');
  pointer(target(h), 'pointerup');
  expect(h.calls).toEqual(['tap']);
  vi.useRealTimers();
  h.remove();
});

describe('ActionController touch hardening', () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => {
    vi.useRealTimers();
    document.body.innerHTML = '';
  });

  it('prevents contextmenu during an active press and still holds at 500 ms', async () => {
    const h = await mountHost();
    pointer(target(h), 'pointerdown');
    vi.advanceTimersByTime(400);
    const ctx = new MouseEvent('contextmenu', { bubbles: true, cancelable: true, composed: true });
    target(h).dispatchEvent(ctx);
    expect(ctx.defaultPrevented).toBe(true);
    vi.advanceTimersByTime(100);
    pointer(target(h), 'pointerup');
    expect(h.calls).toEqual(['hold']);
  });

  it('does not prevent contextmenu without a press', async () => {
    const h = await mountHost();
    const ctx = new MouseEvent('contextmenu', { bubbles: true, cancelable: true, composed: true });
    target(h).dispatchEvent(ctx);
    expect(ctx.defaultPrevented).toBe(false);
  });

  it('captures the pointer on press and releases it on up and cancel', async () => {
    const h = await mountHost();
    const t = target(h);
    const capture = vi.fn();
    const release = vi.fn();
    Object.assign(t, { setPointerCapture: capture, releasePointerCapture: release });
    t.dispatchEvent(
      new PointerEvent('pointerdown', { pointerId: 7, bubbles: true, composed: true }),
    );
    expect(capture).toHaveBeenCalledWith(7);
    pointer(t, 'pointerup');
    expect(release).toHaveBeenCalledWith(7);
    t.dispatchEvent(
      new PointerEvent('pointerdown', { pointerId: 8, bubbles: true, composed: true }),
    );
    pointer(t, 'pointercancel');
    expect(release).toHaveBeenCalledWith(8);
    expect(h.calls).toEqual(['tap']);
  });

  it('cancels the press when pointer capture is lost', async () => {
    const h = await mountHost();
    pointer(target(h), 'pointerdown');
    target(h).dispatchEvent(
      new PointerEvent('lostpointercapture', { bubbles: true, composed: true }),
    );
    vi.advanceTimersByTime(600);
    expect(h.calls).toEqual([]);
  });
});
