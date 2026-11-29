import { html, nothing, type TemplateResult } from 'lit';

export interface IconOptions {
  /** Classes for the `ha-icon`, e.g. a colour class or an animation (`spin`). */
  cls?: string;
  /** Extra inline style, appended after the size. */
  style?: string;
  /** Render an empty `<span>` when there is no icon, to keep a grid column. */
  placeholder?: boolean;
}

/**
 * An `ha-icon` of `sizePx` pixels. The size goes into `--bober-icon-size`,
 * which `iconStyles` (from `./styles`) turns into the glyph size
 * (`--mdc-icon-size`) and the box size, so a card's own CSS can still
 * override any of them. Without an icon it renders nothing (or a placeholder).
 */
export function renderIcon(
  icon: string | undefined,
  sizePx: number,
  { cls = '', style = '', placeholder = false }: IconOptions = {},
): TemplateResult | typeof nothing {
  if (!icon) return placeholder ? html`<span></span>` : nothing;
  const s = `--bober-icon-size:${sizePx}px${style ? `;${style}` : ''}`;
  return html`<ha-icon class=${cls} .icon=${icon} style=${s}></ha-icon>`;
}
