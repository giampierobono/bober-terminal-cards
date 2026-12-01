import { type BoberTileConfig, TileCardLogic } from 'bober-core/cards/tile';
import { levelClass, levelTag } from 'bober-core/format';
import { renderIcon } from 'bober-core/icon';
import { registerCard } from 'bober-core/register';
import { css, html, nothing, type TemplateResult } from 'lit';

import { DOCS_URL } from '../shared/docs';
import { boberStyles, iconStyles } from '../shared/styles';

// Only for the docs test's glob; Task 8 points that test at bober-core and drops this.
export { CONFIG_KEYS } from 'bober-core/cards/tile';

export class BoberTileCard extends TileCardLogic {
  static cardType = 'bober-terminal-tile';

  static styles = [
    boberStyles,
    iconStyles,
    css`
      /* A column centred vertically, so a tile taller than its content
         (a sections cell) keeps the content in the middle. */
      ha-card.bober-card {
        padding: 10px 12px;
        min-height: 78px;
        box-sizing: border-box;
        display: flex;
        flex-direction: column;
        justify-content: center;
      }
      ha-card.level-ok {
        border-color: rgba(0, 255, 156, 0.35);
      }
      ha-card.level-warn {
        border-color: rgba(255, 176, 0, 0.6);
      }
      ha-card.level-bad {
        border-color: rgba(255, 59, 92, 0.85);
      }
      ha-card.level-off {
        border-color: rgba(79, 122, 102, 0.35);
      }
      .head {
        display: flex;
        justify-content: space-between;
        gap: 6px;
        font-size: 10px;
        letter-spacing: 0.16em;
      }
      /* In a narrow cell the label shrinks (ellipsis), never the tag. */
      .tag {
        flex: none;
        white-space: nowrap;
      }
      .main {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
        margin-top: 6px;
      }
      .value {
        font-size: 19px;
        font-weight: 700;
      }
      .sub {
        font-size: 10px;
        margin-top: 2px;
      }
      ha-icon {
        margin: -6px 0 -8px;
      }
    `,
  ];

  protected cardClass(): string {
    return `level-${this.model().level}`;
  }

  private icon(c: BoberTileConfig): TemplateResult | typeof nothing {
    const colour = c.icon_color || 'currentColor';
    return renderIcon(c.icon, 30, {
      cls: c.icon_anim ?? '',
      style: { color: colour, filter: `drop-shadow(0 0 6px ${colour})` },
    });
  }

  protected renderBody(): TemplateResult {
    const c = this.resolved();
    const m = this.model(c);
    const level = m.level;
    const cls = levelClass(level);
    const missing = m.value === null;
    return html`<div class="head d">
        <span class="label ell">${m.label}</span>
        <span class="tag ${cls} ${level === 'bad' ? 'alarm' : ''}">● ${levelTag(level)}</span>
      </div>
      <div class="main">
        <div class="value ${missing ? 'd' : cls} ell">${m.value ?? '--'}</div>
        ${this.icon(c)}
      </div>
      <div class="sub d ell">${m.sub}</div>`;
  }
}

registerCard(
  {
    type: BoberTileCard.cardType,
    name: 'Bober Tile',
    description: 'Status tile with level, value and optional animated icon',
  },
  BoberTileCard,
  DOCS_URL,
);
