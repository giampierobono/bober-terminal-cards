import { PanelCardLogic } from 'bober-core/cards/panel';
import { renderIcon } from 'bober-core/icon';
import { renderMarkup } from 'bober-core/markup';
import { registerCard } from 'bober-core/register';
import { css, html, nothing, type PropertyValues, type TemplateResult } from 'lit';

import { DOCS_URL } from '../shared/docs';
import { renderTitle } from '../shared/panel';
import { boberStyles, iconStyles } from '../shared/styles';

export class BoberPanelCard extends PanelCardLogic {
  static cardType = 'bober-terminal-panel';

  /**
   * Base font size of each `size` on `ha-card` (the single source of these
   * values):
   *
   * | size | base | title row | t-xs   | t-s    | t-m    | t-l  | t-xl   |
   * | ---- | ---- | --------- | ------ | ------ | ------ | ---- | ------ |
   * | s    | 10px | 9.2px     | 8px    | 9px    | 11.5px | 15px | 22px   |
   * | m    | 12px | 11px      | 9.6px  | 10.8px | 13.8px | 18px | 26.4px |
   * | l    | 16px | 14.7px    | 12.8px | 14.4px | 18.4px | 24px | 35.2px |
   *
   * `m` is the 12px of every Bober card; `l` reaches the wall-tablet sizes
   * (14-24px); `s` is dense.
   */
  static styles = [
    boberStyles,
    iconStyles,
    css`
      :host([data-size='s']) ha-card {
        font-size: 10px;
      }
      :host([data-size='m']) ha-card {
        font-size: 12px;
      }
      :host([data-size='l']) ha-card {
        font-size: 16px;
      }
      ha-card.hold {
        cursor: pointer;
      }
      /* 11px at the 12px base, scaled with size. */
      .title {
        font-size: calc(11em / 12);
      }
      /* A title-only panel (source: hk-title with style="margin:0"). */
      .title.flush {
        margin: 0;
      }
      /* With an icon: the body (or, with no body, the title row) beside the icon on the right. */
      .with-icon {
        display: flex;
        align-items: center;
        gap: 10px;
      }
      .text {
        flex: 1;
        min-width: 0;
        overflow-wrap: anywhere;
      }
      .side {
        flex: none;
        align-self: center;
      }
    `,
  ];

  protected willUpdate(changed: PropertyValues<this>): void {
    super.willUpdate(changed);
    this.setAttribute('data-size', this.size());
  }

  /** The title row. An empty title value (a source-only panel, or a title template before its first result) shows no bare `> ` prompt. */
  private titleRow(source: TemplateResult, cls: string): TemplateResult {
    const title = this.fieldText('title');
    if (title) return renderTitle(title, source, cls);
    return html`<div class="title ${cls}"><span></span><span>${source}</span></div>`;
  }

  /** The side icon: nothing while `icon` is empty or loading; an unknown `icon_anim` does not animate. */
  private sideIcon(): TemplateResult | typeof nothing {
    const m = this.iconModel();
    if (!m) return nothing;
    const colour = m.color || 'currentColor';
    return renderIcon(m.icon, 30, {
      cls: m.anim,
      style: { color: colour, filter: `drop-shadow(0 0 6px ${colour})` },
    });
  }

  protected renderBody(): TemplateResult {
    const body = this.hasBody();
    const head = this.hasHead()
      ? this.titleRow(renderMarkup(this.fieldText('source')), body ? '' : 'flush')
      : nothing;
    const bodyEl = body
      ? html`<div class="body">${renderMarkup(this.fieldText('body'))}</div>`
      : nothing;
    const icon = this.sideIcon();
    if (icon === nothing) return html`${head}${bodyEl}`;
    // The icon faces the body (the value), as on the tile; with no body it faces the title row.
    if (body) {
      return html`${head}
        <div class="with-icon">
          <div class="text">${bodyEl}</div>
          <div class="side">${icon}</div>
        </div>`;
    }
    return html`<div class="with-icon">
      <div class="text">${head}</div>
      <div class="side">${icon}</div>
    </div>`;
  }
}

registerCard(
  {
    type: BoberPanelCard.cardType,
    name: 'Bober Panel',
    description: 'Free-form panel: title row, source and a templated markup body',
  },
  BoberPanelCard,
  DOCS_URL,
);
