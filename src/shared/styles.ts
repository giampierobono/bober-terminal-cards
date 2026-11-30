import { css } from 'lit';

/* Shared terminal look. Palette colours come from --bober-* variables with the
   default hex as fallback; glows derived from a palette colour stay literal. */
export const boberStyles = css`
  :host {
    display: block;
  }
  /* Fill the grid cell (BoberBaseCard.fillsCell(), on by default): a sections
     row span, a layout-card area or a horizontal-stack row. stretch, unlike
     100%, leaves room for the margins layout-card puts around each card; 100%
     is the fallback (Safari). No WebKit fill-available value: Safari resolves
     it taller than the grid cell, which opens gaps between sections rows. Where
     the parent height is indefinite (masonry, rows: auto, vertical-stack)
     both resolve to auto, so the card keeps its content height. */
  :host([data-bober-fill]) {
    height: 100%;
    height: stretch;
  }
  :host([data-bober-fill]) ha-card {
    height: 100%;
    box-sizing: border-box;
  }
  ha-card {
    position: relative;
    padding: 14px 16px;
    background:
      radial-gradient(120% 140% at 0% 0%, rgba(0, 255, 156, 0.07), transparent 55%), #04080a;
    border: 1px solid rgba(0, 255, 156, 0.25);
    border-radius: 6px;
    box-shadow:
      0 0 24px rgba(0, 255, 156, 0.06),
      inset 0 0 40px rgba(0, 0, 0, 0.6);
    color: var(--bober-text, #a8ffd2);
    font-family: var(
      --bober-font,
      'JetBrains Mono',
      'Fira Code',
      'Cascadia Code',
      ui-monospace,
      SFMono-Regular,
      Menlo,
      Consolas,
      monospace
    );
    font-size: 12px;
    line-height: 1.45;
    text-align: start;
    overflow: hidden;
    content-visibility: auto;
    contain-intrinsic-size: auto 120px;
  }
  ha-card::before {
    content: '';
    position: absolute;
    inset: 0;
    pointer-events: none;
    z-index: 2;
    background: repeating-linear-gradient(
      to bottom,
      rgba(0, 255, 156, 0.035) 0,
      rgba(0, 255, 156, 0.035) 1px,
      transparent 1px,
      transparent 3px
    );
  }

  @keyframes bober-blink {
    50% {
      opacity: 0;
    }
  }
  @keyframes bober-alarm {
    0%,
    100% {
      opacity: 1;
    }
    50% {
      opacity: 0.3;
    }
  }
  @keyframes bober-spin {
    to {
      transform: rotate(360deg);
    }
  }
  @keyframes bober-float {
    0%,
    100% {
      transform: translateY(0);
    }
    50% {
      transform: translateY(-3px);
    }
  }
  @keyframes bober-pulse {
    0%,
    100% {
      opacity: 1;
    }
    50% {
      opacity: 0.55;
    }
  }
  /* Reduced motion: no animation or transition anywhere in the shadow root
     (boberStyles is in every card's styles, so this rule is in each root). */
  @media (prefers-reduced-motion: reduce) {
    *,
    *::before,
    *::after {
      animation: none !important;
      transition-duration: 0s !important;
    }
  }

  /* Keyboard focus ring, drawn inside the element so overflow: hidden never clips it. */
  :focus-visible {
    outline: 1px solid var(--bober-green, #00ff9c);
    outline-offset: -1px;
  }

  /* Glow: tight bright halo + wide soft one. */
  .g {
    color: var(--bober-green, #00ff9c);
    text-shadow:
      0 0 3px rgba(0, 255, 156, 0.75),
      0 0 12px rgba(0, 255, 156, 0.45);
  }
  .c {
    color: var(--bober-cyan, #00e5ff);
    text-shadow:
      0 0 3px rgba(0, 229, 255, 0.7),
      0 0 12px rgba(0, 229, 255, 0.4);
  }
  .a {
    color: var(--bober-amber, #ffb000);
    text-shadow:
      0 0 3px rgba(255, 176, 0, 0.7),
      0 0 12px rgba(255, 176, 0, 0.4);
  }
  .r {
    color: var(--bober-red, #ff3b5c);
    text-shadow:
      0 0 3px rgba(255, 59, 92, 0.8),
      0 0 14px rgba(255, 59, 92, 0.55);
  }
  .d {
    color: var(--bober-dim, #4f7a66);
    text-shadow: none;
  }
  .w {
    color: var(--bober-bright, #e6fff3);
  }
  .blink {
    animation: bober-blink 1s steps(1) infinite;
  }
  .alarm {
    animation: bober-alarm 0.8s ease-in-out infinite;
  }
  .spin {
    animation: bober-spin 18s linear infinite;
  }
  .float {
    animation: bober-float 3.2s ease-in-out infinite;
  }
  .pulse {
    animation: bober-pulse 1.6s ease-in-out infinite;
  }
  .ell {
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
    min-width: 0;
  }

  /* Size and layout classes of the markup vocabulary (renderMarkup). The t-
     prefix keeps them apart from table column markers (.xs) and the grid .row. */
  .t-xs {
    font-size: 0.8em;
  }
  .t-s {
    font-size: 0.9em;
  }
  .t-m {
    font-size: 1.15em;
  }
  .t-l {
    font-size: 1.5em;
  }
  .t-xl {
    font-size: 2.2em;
  }
  .t-row {
    display: flex;
    flex-wrap: wrap;
    column-gap: 1.2em;
  }
  .t-line {
    display: block;
  }
  .t-gap {
    margin-top: 6px;
  }
  .t-track {
    letter-spacing: 0.16em;
  }

  .title {
    display: flex;
    justify-content: space-between;
    align-items: baseline;
    flex-wrap: wrap;
    gap: 4px 10px;
    font-size: 11px;
    letter-spacing: 0.18em;
    text-transform: uppercase;
    color: var(--bober-dim, #4f7a66);
    margin-bottom: 10px;
  }
  .title b {
    color: var(--bober-green, #00ff9c);
    font-weight: 600;
    text-shadow:
      0 0 3px rgba(0, 255, 156, 0.75),
      0 0 12px rgba(0, 255, 156, 0.45);
  }
  .row {
    display: grid;
    align-items: center;
    gap: 2px 10px;
    padding: 4px 2px;
    border-bottom: 1px dashed rgba(0, 255, 156, 0.09);
    font-size: 11.5px;
  }
  .row.head {
    font-size: 10px;
    letter-spacing: 0.16em;
    color: var(--bober-dim, #4f7a66);
    border-bottom: 1px solid rgba(0, 255, 156, 0.2);
  }
  .row.bad {
    background: rgba(255, 59, 92, 0.08);
  }

  .hold {
    -webkit-touch-callout: none;
    -webkit-user-select: none;
    user-select: none;
    touch-action: manipulation;
  }
`;

/** Icons rendered with `renderIcon()` from `./icon`: a block box of `--bober-icon-size`. */
export const iconStyles = css`
  ha-icon {
    --mdc-icon-size: var(--bober-icon-size, 24px);
    display: block;
    flex: none;
    width: var(--bober-icon-size, 24px);
    height: var(--bober-icon-size, 24px);
  }
`;

/** The upper-case card name of action, button and control. Cards override the size. */
export const nameStyles = css`
  .name {
    justify-self: start;
    max-width: 100%;
    font-size: 11px;
    letter-spacing: 0.12em;
    text-transform: uppercase;
    color: var(--bober-bright, #e6fff3);
  }
`;

/**
 * Building blocks of the control panels (fan, setpoint, timer, vacuum, select,
 * switchboard, covers), ported from the source's `hk-*` rules:
 *
 * - `.btn` with `.on` (selected), `.pwr` (power; red until `.on`) and `:disabled`.
 * - `.seg`: a wrapping grid of buttons, each at least `--bober-seg-min` (52px) wide.
 * - `.scale`: a 0–100% track with `.fill`, a target `.band`, a `.mark` and its
 *   `.tgt` label above, all positioned with inline `left`/`width`.
 * - `.bars > i`: a row of level bars, lit with `.on`.
 * - `.panel`: a visual (ring, rotor, radar) beside its details (two columns at every width).
 */
export const panelStyles = css`
  .btn {
    font: inherit;
    color: var(--bober-green, #00ff9c);
    background: rgba(0, 255, 156, 0.06);
    border: 1px solid rgba(0, 255, 156, 0.3);
    border-radius: 4px;
    padding: 8px 0;
    cursor: pointer;
  }
  .btn:active {
    background: rgba(0, 255, 156, 0.25);
  }
  .btn.on {
    color: #020504;
    background: var(--bober-green, #00ff9c);
    border-color: var(--bober-green, #00ff9c);
    box-shadow: 0 0 10px rgba(0, 255, 156, 0.55);
    font-weight: 700;
  }
  .btn.pwr {
    color: var(--bober-red, #ff3b5c);
    border-color: rgba(255, 59, 92, 0.45);
    background: rgba(255, 59, 92, 0.06);
  }
  .btn.pwr.on {
    color: #020504;
    background: var(--bober-green, #00ff9c);
    border-color: var(--bober-green, #00ff9c);
  }
  .btn:disabled {
    opacity: 0.35;
    cursor: default;
  }
  .seg {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(min(100%, var(--bober-seg-min, 52px)), 1fr));
    gap: 6px;
  }
  .seg .btn {
    font-size: 11px;
    letter-spacing: 0.1em;
    text-transform: uppercase;
    padding: 9px 4px;
    min-width: 0;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .scale {
    position: relative;
    height: 14px;
    margin: 18px 0 6px;
    border: 1px solid rgba(0, 255, 156, 0.25);
    border-radius: 2px;
    background: repeating-linear-gradient(
      90deg,
      rgba(0, 255, 156, 0.12) 0 1px,
      transparent 1px 10%
    );
  }
  .scale .band {
    position: absolute;
    top: 0;
    bottom: 0;
    background: rgba(0, 229, 255, 0.18);
    border-left: 1px dashed var(--bober-cyan, #00e5ff);
    border-right: 1px dashed var(--bober-cyan, #00e5ff);
  }
  .scale .fill {
    position: absolute;
    top: 0;
    bottom: 0;
    left: 0;
    opacity: 0.35;
  }
  .scale .mark {
    position: absolute;
    top: -9px;
    bottom: -4px;
    width: 2px;
    margin-left: -1px;
  }
  .scale .tgt {
    position: absolute;
    top: -16px;
    font-size: 9px;
    letter-spacing: 0.1em;
    transform: translateX(-50%);
    white-space: nowrap;
  }

  .bars {
    display: flex;
    gap: 4px;
    margin-top: 4px;
  }
  .bars i {
    flex: 1 1 0;
    height: 8px;
    max-width: 34px;
    border: 1px solid rgba(0, 255, 156, 0.35);
    border-radius: 1px;
  }
  .bars i.on {
    background: var(--bober-green, #00ff9c);
    box-shadow: 0 0 6px rgba(0, 255, 156, 0.6);
  }

  .panel {
    display: grid;
    grid-template-columns: minmax(96px, 168px) minmax(0, 1fr);
    gap: 12px 16px;
    align-items: center;
  }
`;
