import { html, render } from 'lit';
import { afterEach, describe, expect, it } from 'vitest';

import { LEVEL_COLOR, renderRing, renderTitle } from '../src/shared/panel';
import { boberStyles, panelStyles } from '../src/shared/styles';

afterEach(() => {
  document.body.replaceChildren();
});

/** Renders a template into a fresh container attached to the document. */
function mount(template: unknown): HTMLElement {
  const el = document.createElement('div');
  document.body.appendChild(el);
  render(template, el);
  return el;
}

const flat = (s: string) => s.replace(/\s+/g, ' ');

describe('renderTitle', () => {
  it('renders the > TITLE header with the source on the right', () => {
    const el = mount(renderTitle('ROTOR', 'fan.x'));
    const title = el.querySelector('.title')!;
    expect(title.querySelector('b')!.textContent).toBe('> ROTOR');
    expect(title.children[1].textContent).toBe('fan.x');
  });

  it('accepts a template as source and an empty source', () => {
    expect(
      mount(renderTitle('T', html`<i class="g">LIVE</i>`)).querySelector('.title i.g'),
    ).not.toBeNull();
    expect(mount(renderTitle('T')).querySelector('.title')!.children[1].textContent).toBe('');
  });

  it('binds the title as text, never as markup', () => {
    const el = mount(renderTitle('<img src=x>'));
    expect(el.querySelector('img')).toBeNull();
    expect(el.querySelector('b')!.textContent).toBe('> <img src=x>');
  });
});

describe('renderRing', () => {
  const ring = (pct: number, bigSize?: number) =>
    mount(renderRing({ pct, color: LEVEL_COLOR.warn, big: '42', sub: '%', bigSize }));
  const circles = (el: HTMLElement) => el.querySelectorAll('circle');

  it('draws a 100x100 ring: dashed track, arc and inner circle', () => {
    const el = ring(0.5);
    expect(el.querySelector('svg')!.getAttribute('viewBox')).toBe('0 0 100 100');
    const [track, arc, inner] = circles(el);
    expect(track.getAttribute('r')).toBe('40');
    expect(track.getAttribute('stroke-width')).toBe('7');
    expect(track.getAttribute('stroke-dasharray')).toBe('3 2.2');
    expect(arc.getAttribute('r')).toBe('40');
    expect(arc.getAttribute('stroke-width')).toBe('7');
    expect(arc.getAttribute('transform')).toBe('rotate(-90 50 50)');
    expect(inner.getAttribute('r')).toBe('31');
  });

  it('sizes the arc by pct', () => {
    expect(circles(ring(0.5))[1].getAttribute('stroke-dasharray')).toBe('125.7 251.3');
    expect(circles(ring(0))[1].getAttribute('stroke-dasharray')).toBe('0.0 251.3');
    expect(circles(ring(1))[1].getAttribute('stroke-dasharray')).toBe('251.3 251.3');
  });

  it('clamps pct to 0..1 and treats NaN as empty', () => {
    expect(circles(ring(2))[1].getAttribute('stroke-dasharray')).toBe('251.3 251.3');
    expect(circles(ring(-1))[1].getAttribute('stroke-dasharray')).toBe('0.0 251.3');
    expect(circles(ring(NaN))[1].getAttribute('stroke-dasharray')).toBe('0.0 251.3');
  });

  it('applies the colour through style, so var() resolves inside SVG', () => {
    const el = ring(0.5);
    const color = 'var(--bober-amber, #ffb000)';
    expect(circles(el)[1].getAttribute('style')).toContain(`stroke: ${color}`);
    expect(circles(el)[1].hasAttribute('stroke')).toBe(false);
    const [big] = el.querySelectorAll('text');
    expect(big.getAttribute('style')).toContain(`fill: ${color}`);
    expect(el.querySelector('svg')!.getAttribute('style')).toContain(
      `drop-shadow(0 0 5px color-mix(in srgb, ${color} 53%, transparent))`,
    );
  });

  it('shows big and sub as text, big at 19 unless bigSize is given', () => {
    const [big, sub] = ring(0.5).querySelectorAll('text');
    expect(big.textContent).toBe('42');
    expect(sub.textContent).toBe('%');
    expect(big.getAttribute('style')).toContain('font-size: 19px');
    expect(ring(0.5, 15).querySelector('text')!.getAttribute('style')).toContain('font-size: 15px');
  });
});

describe('LEVEL_COLOR', () => {
  it('maps levels to palette variables with fallbacks', () => {
    expect(LEVEL_COLOR).toEqual({
      ok: 'var(--bober-green, #00ff9c)',
      warn: 'var(--bober-amber, #ffb000)',
      bad: 'var(--bober-red, #ff3b5c)',
      off: 'var(--bober-dim, #4f7a66)',
    });
  });
});

describe('panelStyles', () => {
  const css = flat(panelStyles.cssText);

  it('ports the segment grid with --bober-seg-min (default 52px)', () => {
    expect(css).toContain(
      '.seg { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, var(--bober-seg-min, 52px)), 1fr)); gap: 6px; }',
    );
    expect(css).toContain('.seg .btn {');
  });

  it('ports the scale, bars, panel and button rules', () => {
    for (const sel of [
      '.scale {',
      '.scale .fill {',
      '.scale .band {',
      '.scale .mark {',
      '.scale .tgt {',
      '.bars {',
      '.bars i {',
      '.bars i.on {',
      '.panel {',
      '.btn {',
      '.btn.on {',
      '.btn.pwr {',
      '.btn.pwr.on {',
      '.btn:disabled {',
    ]) {
      expect(css).toContain(sel);
    }
    expect(css).toContain(
      '.panel { display: grid; grid-template-columns: minmax(96px, 168px) minmax(0, 1fr); gap: 12px 16px; align-items: center; }',
    );
  });

  it('disables buttons by :disabled, as PressTracker does', () => {
    expect(css).toContain('.btn:disabled {');
    expect(css).not.toContain('[disabled]');
  });

  it('pairs with the .hold rules of boberStyles (press() adds the class)', () => {
    expect(flat(boberStyles.cssText)).toContain(
      '.hold { -webkit-touch-callout: none; -webkit-user-select: none; user-select: none; touch-action: manipulation; }',
    );
  });

  it('keeps the panel two-column on narrow screens', () => {
    expect(css).not.toContain('max-width: 520px');
  });

  it('uses palette variables and no source class names', () => {
    expect(css).toContain('var(--bober-cyan, #00e5ff)');
    expect(css).toContain('var(--bober-green, #00ff9c)');
    expect(css).not.toContain('hk-');
  });
});

describe('renderRing layout options', () => {
  const strip = (el: HTMLElement) => el.innerHTML.replace(/<!--.*?-->/g, '');
  const GAUGE_RING =
    '<svg class="ring" viewBox="0 0 100 100" style="width: 100%; filter: drop-shadow(0 0 5px color-mix(in srgb, var(--bober-amber, #ffb000) 53%, transparent))">' +
    '\n    <circle cx="50" cy="50" r="40" fill="none" stroke-width="7" stroke-dasharray="3 2.2" style="stroke: rgba(0, 255, 156, 0.1)"></circle>' +
    '\n    <circle cx="50" cy="50" r="40" fill="none" stroke-width="7" transform="rotate(-90 50 50)" stroke-dasharray="125.7 251.3" style="stroke: var(--bober-amber, #ffb000)"></circle>' +
    '\n    <circle cx="50" cy="50" r="31" fill="none" stroke-width="0.6" style="stroke: rgba(0, 255, 156, 0.18)"></circle>' +
    '\n    <text x="50" y="52" text-anchor="middle" style="fill: var(--bober-amber, #ffb000); font-size: 19px; font-weight: 700; font-family: inherit">42</text>' +
    '\n    <text x="50" y="65" text-anchor="middle" style="fill: var(--bober-dim, #4f7a66); font-size: 8px; font-family: inherit">%</text>' +
    '\n  </svg>';

  it('the defaults render byte-identically to the gauges ring', () => {
    const el = mount(renderRing({ pct: 0.5, color: LEVEL_COLOR.warn, big: '42', sub: '%' }));
    expect(strip(el)).toBe(GAUGE_RING);
  });

  it('bigY, subY, subSize and glowPx override the layout', () => {
    const el = mount(
      renderRing({
        pct: 0.5,
        color: LEVEL_COLOR.warn,
        big: '42',
        sub: '%',
        bigY: 54,
        subY: 67,
        subSize: 6.5,
        glowPx: 6,
      }),
    );
    const [big, sub] = el.querySelectorAll('text');
    expect(big.getAttribute('y')).toBe('54');
    expect(sub.getAttribute('y')).toBe('67');
    expect(sub.getAttribute('style')).toContain('font-size: 6.5px');
    expect(el.querySelector('svg')!.getAttribute('style')).toContain('drop-shadow(0 0 6px');
  });
});
