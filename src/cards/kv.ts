import { KvCardLogic, type KvRow, type KvRowModel, type KvStatus } from 'bober-core/cards/kv';
import { registerCard } from 'bober-core/register';
import type { ColorClass } from 'bober-core/types';
import { css, html, nothing, type TemplateResult } from 'lit';

import { DOCS_URL } from '../shared/docs';
import { agoWords } from '../shared/format';
import { renderTitle } from '../shared/panel';
import { boberStyles } from '../shared/styles';

const STATUS_CLASS: Record<KvStatus, ColorClass> = { good: 'g', bad: 'r', dead: 'd', normal: 'w' };

/** The shown text of a present value, by its kind. */
function kvText(m: KvRowModel, text: string): string {
  switch (m.kind) {
    case 'state':
      return text.replace(/_/g, ' ').toUpperCase();
    case 'ago':
      return m.ago ? agoWords(m.ago) : text.toUpperCase();
    case 'date':
      return text.toUpperCase();
    case 'value':
      return text;
  }
}

/**
 * A row as shown: `--` for a missing value; plain states and numbers with underscores
 * as spaces and upper-cased; relative times as `5M AGO`; dates and unparseable times
 * upper-cased; `raw` and `scale`/`decimals` values as they are; and the colour class of
 * its status.
 */
export function kvLook(m: KvRowModel): { text: string; unit: string; cls: ColorClass } {
  const text = m.text === null ? '--' : kvText(m, m.text);
  return { text, unit: m.unit, cls: STATUS_CLASS[m.status] };
}

/** Key/value list; tapping a row opens that entity's more-info dialog. */
export class BoberKvCard extends KvCardLogic {
  static cardType = 'bober-terminal-kv';

  static styles = [
    boberStyles,
    css`
      .kv-row {
        grid-template-columns: minmax(0, 1fr) auto;
        cursor: pointer;
      }
      .kv-row:hover {
        background: rgba(0, 255, 156, 0.05);
      }
      .kv-row.bad:hover {
        background: rgba(255, 59, 92, 0.08);
      }
      .lbl {
        letter-spacing: 0.12em;
      }
      .val {
        text-align: right;
      }
    `,
  ];

  private renderRow(row: KvRow, now: number): TemplateResult {
    const { text, unit, cls } = kvLook(this.rowModel(row, now));
    return html`<div
      class="row kv-row ${cls === 'r' ? 'bad' : ''}"
      data-bober-own-action
      tabindex="0"
      role="button"
      @click=${(e: Event) => this.openRow(e, row)}
      @keydown=${(e: KeyboardEvent) => this.onRowKey(e, row)}
    >
      <span class="lbl d ell">${row.label}</span>
      <span class="val ${cls} ell"
        >${text}${unit ? html` <span class="d">${unit}</span>` : nothing}</span
      >
    </div>`;
  }

  protected renderBody(): TemplateResult {
    const c = this.config;
    const now = Date.now();
    return html`${renderTitle(c.title ?? 'STATUS', c.source)}
    ${c.rows.map((r) => this.renderRow(r, now))}`;
  }
}

registerCard(
  {
    type: BoberKvCard.cardType,
    name: 'Bober Key/Value',
    description: 'Key/value list; tap a row to open its entity',
  },
  BoberKvCard,
  DOCS_URL,
);
