import { MatrixCardLogic, type MatrixRow } from 'bober-core/cards/matrix';
import { registerCard } from 'bober-core/register';
import { css, html, type TemplateResult } from 'lit';
import { styleMap } from 'lit/directives/style-map.js';

import { DOCS_URL } from '../shared/docs';
import { renderTitle } from '../shared/panel';
import { boberStyles } from '../shared/styles';

// Only for the docs test's glob; Task 8 points that test at bober-core and drops this.
export { CONFIG_KEYS } from 'bober-core/cards/matrix';

/** A cell as shown: its number, or `--` when it has none. */
export const cellText = (cell: string | null): string => cell ?? '--';

/** Number table: one row per metric, one column per period. Cells are passive. */
export class BoberMatrixCard extends MatrixCardLogic {
  static cardType = 'bober-terminal-matrix';

  static styles = [
    boberStyles,
    css`
      .mrow {
        grid-template-columns: minmax(0, 1.4fr) repeat(var(--cols, 1), minmax(0, 1fr));
      }
      .mrow .lbl {
        letter-spacing: 0.14em;
      }
      .mrow .num,
      .mrow .col {
        text-align: right;
      }
      .mrow .num {
        font-size: 14px;
        font-weight: 600;
      }
      .mrow .num .d {
        font-size: 10px;
        font-weight: 400;
      }
      @media (max-width: 760px) {
        .row.head {
          display: none;
        }
      }
    `,
  ];

  private renderRow(r: MatrixRow): TemplateResult {
    return html`<div class="row mrow">
      <span class="lbl d ell">${r.label}</span>
      ${r.entities.map(
        (e) =>
          html`<span class="num ${r.cls || 'w'}"
            >${cellText(this.cell(r, e))}<span class="d">${r.unit ? ` ${r.unit}` : ''}</span></span
          >`,
      )}
    </div>`;
  }

  protected renderBody(): TemplateResult {
    const c = this.config;
    const style = { '--cols': String(this.columnCount()) };
    return html`${renderTitle(c.title ?? 'STATS', c.source)}
      <div class="matrix" style=${styleMap(style)}>
        <div class="row head mrow">
          <span></span>${c.columns.map((col) => html`<span class="col">${col}</span>`)}
        </div>
        ${c.rows.map((r) => this.renderRow(r))}
      </div>`;
  }
}

registerCard(
  {
    type: BoberMatrixCard.cardType,
    name: 'Bober Matrix',
    description: 'Number table: one row per metric, one column per period',
  },
  BoberMatrixCard,
  DOCS_URL,
);
