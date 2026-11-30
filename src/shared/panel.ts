import type { Level } from 'bober-core/types';
import { html, type TemplateResult } from 'lit';

/**
 * Palette colour of each level as a CSS colour string, for inline styles and SVG
 * (`style="stroke: …"`; presentation attributes do not resolve `var()`).
 */
export const LEVEL_COLOR: Record<Level, string> = {
  ok: 'var(--bober-green, #00ff9c)',
  warn: 'var(--bober-amber, #ffb000)',
  bad: 'var(--bober-red, #ff3b5c)',
  off: 'var(--bober-dim, #4f7a66)',
};

/**
 * The card header row: `> TITLE` on the left, `source` (text or a template) on
 * the right. Styled by `.title` in `boberStyles`; `cls` adds classes to the row.
 */
export function renderTitle(
  title: string,
  source?: TemplateResult | string,
  cls = '',
): TemplateResult {
  return html`<div class="title ${cls}">
    <span><b>&gt; ${title}</b></span
    ><span>${source ?? ''}</span>
  </div>`;
}

/** Options of {@link renderRing}. */
export interface RingOptions {
  /** Filled fraction of the arc, clamped to 0..1 (`NaN` is empty). */
  pct: number;
  /** CSS colour of the arc, the big text and the glow, e.g. a {@link LEVEL_COLOR} value. */
  color: string;
  /** The value in the middle, e.g. `42` or `IDLE`. */
  big: string;
  /** The dim line under it, e.g. a unit or `MIN LEFT`. */
  sub: string;
  /** Font size of `big` in viewBox units. Default 19. */
  bigSize?: number;
  /** Baseline of `big` in viewBox units. Default 52. */
  bigY?: number;
  /** Baseline of `sub` in viewBox units. Default 65. */
  subY?: number;
  /** Font size of `sub` in viewBox units. Default 8. */
  subSize?: number;
  /** Blur radius of the glow in px. Default 5. */
  glowPx?: number;
}

/** Ring radius and circumference in viewBox units. */
const RING_R = 40;
const RING_C = 2 * Math.PI * RING_R;
const ANCHOR = 'middle';

/**
 * The 100×100 ring SVG of gauges and countdown: a dashed track, an arc of
 * `pct` starting at 12 o'clock, a thin inner circle, `big` and `sub` in the
 * middle, and a drop-shadow glow in `color`. It fills its container's width.
 */
export function renderRing({
  pct,
  color,
  big,
  sub,
  bigSize = 19,
  bigY = 52,
  subY = 65,
  subSize = 8,
  glowPx = 5,
}: RingOptions): TemplateResult {
  const fraction = Number.isNaN(pct) ? 0 : Math.min(1, Math.max(0, pct));
  const dash = `${(fraction * RING_C).toFixed(1)} ${RING_C.toFixed(1)}`;
  const bigStyle = `fill: ${color}; font-size: ${bigSize}px; font-weight: 700; font-family: inherit`;
  const subStyle = `fill: var(--bober-dim, #4f7a66); font-size: ${subSize}px; font-family: inherit`;
  return html`<svg
    class="ring"
    viewBox="0 0 100 100"
    style="width: 100%; filter: drop-shadow(0 0 ${glowPx}px color-mix(in srgb, ${color} 53%, transparent))"
  >
    <circle
      cx="50"
      cy="50"
      r="40"
      fill="none"
      stroke-width="7"
      stroke-dasharray="3 2.2"
      style="stroke: rgba(0, 255, 156, 0.1)"
    />
    <circle
      cx="50"
      cy="50"
      r="40"
      fill="none"
      stroke-width="7"
      stroke-dasharray=${dash}
      transform="rotate(-90 50 50)"
      style="stroke: ${color}"
    />
    <circle
      cx="50"
      cy="50"
      r="31"
      fill="none"
      stroke-width="0.6"
      style="stroke: rgba(0, 255, 156, 0.18)"
    />
    <text x="50" y=${bigY} text-anchor=${ANCHOR} style=${bigStyle}>${big}</text>
    <text x="50" y=${subY} text-anchor=${ANCHOR} style=${subStyle}>${sub}</text>
  </svg>`;
}
