import { BoberBaseCard } from 'bober-core/base-card';
import { computeLabel, firstEntityOf, type HaConfigForm, textField } from 'bober-core/editor';
import { formatNumber, formatRate, localizeState } from 'bober-core/format';
import { registerCard } from 'bober-core/register';
import type { ColorClass, HomeAssistant, Level } from 'bober-core/types';
import { css, html, nothing, type TemplateResult } from 'lit';

import { DOCS_URL } from '../shared/docs';
import { LEVEL_COLOR, renderRing, renderTitle } from '../shared/panel';
import { boberStyles } from '../shared/styles';

export interface GaugeItem {
  entity: string;
  label?: string;
  max?: number;
  unit?: string;
  warn?: number | null;
  bad?: number | null;
  invert?: boolean;
}

export interface GaugeFooter {
  label?: string;
  entity?: string;
  entities?: string[];
  unit?: string;
  format?: 'text' | 'rate';
  cls?: ColorClass;
  decimals?: number;
}

export interface BoberGaugesConfig {
  type: string;
  title?: string;
  source?: string;
  items: GaugeItem[];
  footer?: GaugeFooter[];
}

/** Every documented top-level option; `test/docs.test.ts` checks the card doc names each. */
export const CONFIG_KEYS = [
  'title',
  'source',
  'items',
  'footer',
] as const satisfies readonly (keyof BoberGaugesConfig)[];

// The default of `T` must be `true`: a key missing from CONFIG_KEYS makes this a type error.
export type ConfigKeysComplete<
  T extends true = [
    Exclude<keyof BoberGaugesConfig, 'type' | (typeof CONFIG_KEYS)[number]>,
  ] extends [never]
    ? true
    : false,
> = T;

/** Level of a gauge value: `off` without a value, else `bad`/`warn` at or past the thresholds. */
export function gaugeLevel(val: number | null, it: GaugeItem): Level {
  if (val === null) return 'off';
  // A blank YAML value (`warn:`) is null: no threshold.
  const hit = (t: number | null | undefined): boolean =>
    t != null && (it.invert ? val <= t : val >= t);
  if (hit(it.bad)) return 'bad';
  if (hit(it.warn)) return 'warn';
  return 'ok';
}

/** Filled fraction of the ring, 0..1; `null` is empty. */
export function gaugePct(val: number | null, max = 100): number {
  if (val === null) return 0;
  return Math.max(0, Math.min(1, val / (max || 100)));
}

/** An empty YAML list item (`- `) parses as null. */
const list = <T>(l: T[] | undefined): (T | null)[] => l ?? [];

/** Row of ring gauges with an optional footer of values (load, rates, ...). */
export class BoberGaugesCard extends BoberBaseCard<BoberGaugesConfig> {
  static getConfigForm(): HaConfigForm {
    return {
      schema: [textField('title'), textField('source')],
      computeLabel,
      computeHelper: (s: { name: string }) =>
        s.name === 'title'
          ? 'Items and footer are edited in YAML (use the code editor).'
          : undefined,
    };
  }

  static getStubConfig(hass: HomeAssistant): Record<string, unknown> {
    const entity = firstEntityOf(hass, ['sensor']);
    return {
      type: 'custom:bober-terminal-gauges',
      title: 'GAUGES',
      items: [{ entity: entity ?? 'sensor.example', label: 'VALUE', warn: 70, bad: 90 }],
    };
  }

  static styles = [
    boberStyles,
    css`
      .gauges {
        display: grid;
        grid-template-columns: repeat(var(--bober-n, 4), minmax(0, 1fr));
        gap: 10px;
      }
      .gauge {
        text-align: center;
        min-width: 0;
      }
      .gauge .ring-wrap {
        max-width: 132px;
        margin: 0 auto;
      }
      .gauge .lbl {
        font-size: 10px;
        letter-spacing: 0.2em;
        margin-top: 2px;
      }
      .footer {
        display: flex;
        flex-wrap: wrap;
        justify-content: space-between;
        gap: 4px 14px;
        margin-top: 12px;
        font-size: 11px;
      }
      @media (max-width: 760px) {
        .gauges {
          grid-template-columns: repeat(2, minmax(0, 1fr));
        }
      }
    `,
  ];

  protected validateConfig(config: Partial<BoberGaugesConfig>): void {
    if (!Array.isArray(config.items)) throw new Error('items must be a list');
    const items: (GaugeItem | null)[] = config.items;
    if (items.some((i) => !i?.entity)) throw new Error('each item needs an entity');
    if (config.footer !== undefined && !Array.isArray(config.footer)) {
      throw new Error('footer must be a list');
    }
  }

  protected watchedEntities(): string[] {
    const ids = this.config.items.map((i) => i.entity);
    for (const f of list(this.config.footer)) {
      if (!f) continue;
      if (f.entity) ids.push(f.entity);
      ids.push(...(f.entities ?? []));
    }
    return ids;
  }

  getCardSize(): number {
    return 3;
  }

  getGridOptions(): { columns: number | 'full'; rows: number | 'auto' } {
    return { columns: 12, rows: 'auto' };
  }

  private num(id: string): number | null {
    const v = parseFloat(this.hass?.states[id]?.state ?? '');
    return Number.isNaN(v) ? null : v;
  }

  private renderGauge(it: GaugeItem): TemplateResult {
    const val = this.num(it.entity);
    const color = LEVEL_COLOR[gaugeLevel(val, it)];
    return html`<div class="gauge">
      <div class="ring-wrap">
        ${renderRing({
          pct: gaugePct(val, it.max),
          color,
          big: val === null ? '--' : formatNumber(this.hass, Math.round(val), 0),
          sub: it.unit ?? '%',
        })}
      </div>
      <div class="lbl d">${it.label ?? ''}</div>
    </div>`;
  }

  private footerValue(f: GaugeFooter, id: string): string {
    const n = this.num(id);
    if (f.format === 'rate') return formatRate(this.hass, n);
    if (f.decimals !== undefined && n !== null) return formatNumber(this.hass, n, f.decimals);
    const s = this.hass?.states[id];
    return s ? localizeState(this.hass, s) : '--';
  }

  private renderFooter(f: GaugeFooter): TemplateResult {
    const ids = f.entities ?? (f.entity ? [f.entity] : []);
    const value = ids.map((id) => this.footerValue(f, id)).join(' ');
    return html`<span
      >${f.label ?? ''} <span class=${f.cls ?? 'w'}>${value}${f.unit ?? ''}</span></span
    >`;
  }

  protected renderBody(): TemplateResult {
    const c = this.config;
    const items = c.items;
    const footer = list(c.footer).filter((f) => f !== null);
    return html`${renderTitle(c.title ?? 'GAUGES', c.source)}
      <div class="gauges" style="--bober-n: ${Math.max(1, Math.min(items.length, 4))}">
        ${items.map((it) => this.renderGauge(it))}
      </div>
      ${
        footer.length
          ? html`<div class="footer d">${footer.map((f) => this.renderFooter(f))}</div>`
          : nothing
      }`;
  }
}

registerCard(
  {
    type: 'bober-terminal-gauges',
    name: 'Bober Gauges',
    description: 'Row of ring gauges with thresholds and a footer of values',
  },
  BoberGaugesCard,
  DOCS_URL,
);
