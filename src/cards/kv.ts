import { fireAction } from 'bober-core/actions';
import { BoberBaseCard } from 'bober-core/base-card';
import { CLOCK_MS } from 'bober-core/clock';
import { computeLabel, firstEntity, type HaConfigForm, textField } from 'bober-core/editor';
import {
  formatAgo,
  formatDateTime,
  formatNumber,
  isNumericEntity,
  localizeNumeric,
  toStateList,
  valueText,
} from 'bober-core/format';
import { registerCard } from 'bober-core/register';
import type { ColorClass, HassEntity, HomeAssistant } from 'bober-core/types';
import { css, html, nothing, type TemplateResult } from 'lit';

import { DOCS_URL } from '../shared/docs';
import { renderTitle } from '../shared/panel';
import { boberStyles } from '../shared/styles';

export interface KvRow {
  entity: string;
  label: string;
  attribute?: string;
  format?: 'ago' | 'date' | 'raw';
  scale?: number;
  decimals?: number;
  unit?: string;
  good?: string[];
  bad?: string[];
}

export interface BoberKvConfig {
  type: string;
  title?: string;
  source?: string;
  rows: KvRow[];
}

/** Every documented top-level option; `test/docs.test.ts` checks the card doc names each. */
export const CONFIG_KEYS = [
  'title',
  'source',
  'rows',
] as const satisfies readonly (keyof BoberKvConfig)[];

// The default of `T` must be `true`: a key missing from CONFIG_KEYS makes this a type error.
export type ConfigKeysComplete<
  T extends true = [Exclude<keyof BoberKvConfig, 'type' | (typeof CONFIG_KEYS)[number]>] extends [
    never,
  ]
    ? true
    : false,
> = T;

/**
 * Formats one key/value row: display text, unit and colour class. Numbers on the
 * scale/decimals path and plain numeric states use the locale of `hass` (see `formatNumber`),
 * and `date` rows its date and time format (see `formatDateTime`).
 */
export function formatKvRow(
  row: KvRow,
  s: HassEntity | undefined,
  now: number,
  hass?: HomeAssistant,
): { text: string; unit: string; cls: ColorClass } {
  const v = row.attribute ? s?.attributes[row.attribute] : s?.state;
  const missing = !!row.attribute && (v === undefined || v === null || v === '');
  const value = valueText(v);
  const raw = missing ? '--' : (value ?? 'unavailable');
  let text: string;
  if (missing) text = '--';
  else if (row.format === 'ago') text = formatAgo(value, now);
  else if (row.format === 'date') text = formatDateTime(hass, raw);
  else if (row.scale !== undefined || row.decimals !== undefined) {
    const n = parseFloat(raw);
    text = Number.isNaN(n) ? raw : formatNumber(hass, n * (row.scale ?? 1), row.decimals ?? 0);
  } else if (row.format !== 'raw') {
    // Only real numbers are localized: a numeric entity's raw state, or a number-typed
    // attribute. Text that merely looks numeric (a year, a port, a version) is left alone,
    // and the value is HA's raw one, so it is never formatted twice.
    const numeric = row.attribute
      ? typeof v === 'number' && Number.isFinite(v)
      : s !== undefined && isNumericEntity(s);
    const shown = !numeric
      ? raw
      : typeof v === 'number'
        ? formatNumber(hass, v)
        : localizeNumeric(hass, raw);
    text = shown.replace(/_/g, ' ').toUpperCase();
  } else text = raw;
  const cls: ColorClass = toStateList(row.good).includes(raw)
    ? 'g'
    : toStateList(row.bad).includes(raw)
      ? 'r'
      : ['unavailable', 'unknown', '--'].includes(raw)
        ? 'd'
        : 'w';
  const unit = missing
    ? ''
    : (row.unit ??
      (row.attribute || row.format === 'ago' || row.format === 'date'
        ? ''
        : ((s?.attributes.unit_of_measurement as string | undefined) ?? '')));
  return { text, unit, cls };
}

/** Key/value list; tapping a row opens that entity's more-info dialog. */
export class BoberKvCard extends BoberBaseCard<BoberKvConfig> {
  static getConfigForm(): HaConfigForm {
    return {
      schema: [textField('title'), textField('source')],
      computeLabel,
      computeHelper: (s: { name: string }) =>
        s.name === 'title' ? 'Rows are edited in YAML (use the code editor).' : undefined,
    };
  }

  static getStubConfig(hass: HomeAssistant): Record<string, unknown> {
    const entity = firstEntity(hass, ['sensor']);
    return {
      type: 'custom:bober-terminal-kv',
      title: 'STATUS',
      rows: entity ? [{ entity, label: 'Value' }] : [],
    };
  }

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

  protected validateConfig(config: Partial<BoberKvConfig>): void {
    if (!Array.isArray(config.rows)) throw new Error('rows must be a list');
    // An empty YAML list item (`- `) parses as null.
    const rows: (KvRow | null)[] = config.rows;
    if (rows.some((r) => !r?.entity || !r.label)) {
      throw new Error('each row needs entity and label');
    }
  }

  protected watchedEntities(): string[] {
    return this.config.rows.map((r) => r.entity);
  }

  /** Relative times (`format: ago`) need a clock to stay current. */
  protected tickMs(): number | null {
    return this.config.rows.some((r) => r.format === 'ago') ? CLOCK_MS : null;
  }

  getCardSize(): number {
    return 1 + Math.ceil(this.config.rows.length / 2);
  }

  getGridOptions(): { columns: number | 'full'; rows: number | 'auto' } {
    return { columns: 12, rows: 'auto' };
  }

  private open(e: Event, row: KvRow): void {
    fireAction(
      e.currentTarget as HTMLElement,
      { entity: row.entity, tap_action: { action: 'more-info' } },
      'tap',
    );
  }

  private onKey(e: KeyboardEvent, row: KvRow): void {
    if (e.key !== 'Enter' && e.key !== ' ') return;
    e.preventDefault();
    this.open(e, row);
  }

  private renderRow(row: KvRow, now: number): TemplateResult {
    const { text, unit, cls } = formatKvRow(row, this.hass?.states[row.entity], now, this.hass);
    return html`<div
      class="row kv-row ${cls === 'r' ? 'bad' : ''}"
      data-bober-own-action
      tabindex="0"
      role="button"
      @click=${(e: Event) => this.open(e, row)}
      @keydown=${(e: KeyboardEvent) => this.onKey(e, row)}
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
    type: 'bober-terminal-kv',
    name: 'Bober Key/Value',
    description: 'Key/value list; tap a row to open its entity',
  },
  BoberKvCard,
  DOCS_URL,
);
