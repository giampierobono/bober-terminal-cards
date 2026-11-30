import { BoberBaseCard } from 'bober-core/base-card';
import { computeLabel, type HaConfigForm, textField } from 'bober-core/editor';
import { formatNumber } from 'bober-core/format';
import { registerCard } from 'bober-core/register';
import type { ColorClass, HomeAssistant } from 'bober-core/types';
import { css, html, type TemplateResult } from 'lit';
import { styleMap } from 'lit/directives/style-map.js';

import { DOCS_URL } from '../shared/docs';
import { renderTitle } from '../shared/panel';
import { boberStyles } from '../shared/styles';

export interface MatrixRow {
  label: string;
  entities: (string | null)[];
  unit?: string | null;
  scale?: number | null;
  decimals?: number | null;
  cls?: ColorClass | null;
}

export interface BoberMatrixConfig {
  type: string;
  title?: string;
  source?: string;
  columns: string[];
  rows: MatrixRow[];
}

/** Every documented top-level option; `test/docs.test.ts` checks the card doc names each. */
export const CONFIG_KEYS = [
  'title',
  'source',
  'columns',
  'rows',
] as const satisfies readonly (keyof BoberMatrixConfig)[];

// The default of `T` must be `true`: a key missing from CONFIG_KEYS makes this a type error.
export type ConfigKeysComplete<
  T extends true = [
    Exclude<keyof BoberMatrixConfig, 'type' | (typeof CONFIG_KEYS)[number]>,
  ] extends [never]
    ? true
    : false,
> = T;

/** Formats one matrix cell: `--` unless the state is numeric, else scaled and locale-formatted. */
export function formatMatrixCell(
  row: MatrixRow,
  entityId: string | null | undefined,
  hass: HomeAssistant | undefined,
): string {
  const state = entityId ? hass?.states[entityId]?.state : undefined;
  const v = parseFloat(state ?? '');
  if (Number.isNaN(v)) return '--';
  return formatNumber(hass, v * (row.scale ?? 1), row.decimals ?? 0);
}

/** Number table: one row per metric, one column per period. Cells are passive. */
export class BoberMatrixCard extends BoberBaseCard<BoberMatrixConfig> {
  static getConfigForm(): HaConfigForm {
    return {
      schema: [textField('title'), textField('source')],
      computeLabel,
      computeHelper: (s: { name: string }) =>
        s.name === 'title'
          ? 'Columns and rows are edited in YAML (use the code editor).'
          : undefined,
    };
  }

  static getStubConfig(): Record<string, unknown> {
    return {
      type: 'custom:bober-terminal-matrix',
      title: 'STATS',
      columns: ['TODAY', 'WEEK'],
      rows: [],
    };
  }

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

  protected validateConfig(config: Partial<BoberMatrixConfig>): void {
    if (!Array.isArray(config.columns)) throw new Error('columns must be a list');
    if (!Array.isArray(config.rows)) throw new Error('rows must be a list');
    const rows: (MatrixRow | null)[] = config.rows;
    if (rows.some((r) => !r || !Array.isArray(r.entities))) {
      throw new Error('each row needs an entities list');
    }
  }

  protected watchedEntities(): string[] {
    return this.config.rows.flatMap((r) => r.entities.filter((e): e is string => !!e));
  }

  getCardSize(): number {
    return 1 + Math.ceil((this.config.rows.length + 1) / 2);
  }

  getGridOptions(): { columns: number | 'full'; rows: number | 'auto' } {
    return { columns: 12, rows: 'auto' };
  }

  private renderRow(r: MatrixRow): TemplateResult {
    return html`<div class="row mrow">
      <span class="lbl d ell">${r.label}</span>
      ${r.entities.map(
        (e) =>
          html`<span class="num ${r.cls || 'w'}"
            >${formatMatrixCell(r, e, this.hass)}<span class="d"
              >${r.unit ? ` ${r.unit}` : ''}</span
            ></span
          >`,
      )}
    </div>`;
  }

  protected renderBody(): TemplateResult {
    const c = this.config;
    const style = { '--cols': String(Math.max(c.columns.length, 1)) };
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
    type: 'bober-terminal-matrix',
    name: 'Bober Matrix',
    description: 'Number table: one row per metric, one column per period',
  },
  BoberMatrixCard,
  DOCS_URL,
);
