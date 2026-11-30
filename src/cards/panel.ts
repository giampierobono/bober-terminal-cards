import { BoberBaseCard } from 'bober-core/base-card';
import {
  actionField,
  computeLabel,
  entityField,
  type HaConfigForm,
  selectField,
  textField,
} from 'bober-core/editor';
import { MARKUP_HELP, renderMarkup } from 'bober-core/markup';
import { registerCard } from 'bober-core/register';
import { TemplateController } from 'bober-core/template';
import type { ActionConfig } from 'bober-core/types';
import { css, html, nothing, type PropertyValues, type TemplateResult } from 'lit';

import { DOCS_URL } from '../shared/docs';
import { renderTitle } from '../shared/panel';
import { boberStyles } from '../shared/styles';

/** Base font scale of the panel (the table is on {@link BoberPanelCard.styles}). */
export type PanelSize = 's' | 'm' | 'l';

/**
 * A free-form panel. `title`, `source` and `body` each accept plain text or a
 * Home Assistant template (`{{ ... }}` / `{% ... %}`), rendered live. `title`
 * is shown as text; `source` and `body` go through `renderMarkup`, so a result
 * like `<span class="a">DRYING 12 MIN</span>` keeps its whitelisted tags and
 * classes and anything else shows as text.
 */
export interface BoberPanelConfig {
  type: string;
  title?: string;
  source?: string;
  body?: string;
  entity?: string;
  size?: PanelSize | null;
  tap_action?: ActionConfig;
  hold_action?: ActionConfig;
}

/** Every documented top-level option; `test/docs.test.ts` checks the card doc names each. */
export const CONFIG_KEYS = [
  'title',
  'source',
  'body',
  'entity',
  'size',
  'tap_action',
  'hold_action',
] as const satisfies readonly (keyof BoberPanelConfig)[];

// The default of `T` must be `true`: a key missing from CONFIG_KEYS makes this a type error.
export type ConfigKeysComplete<
  T extends true = [
    Exclude<keyof BoberPanelConfig, 'type' | (typeof CONFIG_KEYS)[number]>,
  ] extends [never]
    ? true
    : false,
> = T;

const SIZES: readonly PanelSize[] = ['s', 'm', 'l'];

const FIELDS = ['title', 'source', 'body'] as const;
type Field = (typeof FIELDS)[number];

/** An option as text: YAML may give a number; null and unset are empty. */
const text = (value: unknown): string => {
  if (typeof value === 'string') return value;
  return typeof value === 'number' || typeof value === 'boolean' ? String(value) : '';
};

export class BoberPanelCard extends BoberBaseCard<BoberPanelConfig> {
  static getConfigForm(): HaConfigForm {
    return {
      schema: [
        textField('title'),
        textField('source', { multiline: true }),
        textField('body', { multiline: true }),
        entityField(),
        selectField('size', [...SIZES]),
        actionField('tap_action'),
        actionField('hold_action'),
      ],
      computeLabel,
      computeHelper: (s: { name: string }) =>
        s.name === 'source' || s.name === 'body' ? MARKUP_HELP : undefined,
    };
  }

  static getStubConfig(): Record<string, unknown> {
    return { type: 'custom:bober-terminal-panel', title: 'PANEL', body: 'hello' };
  }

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
    `,
  ];

  /** One controller per field; idle unless that field is a template. */
  private readonly templates = Object.fromEntries(
    FIELDS.map((key) => [
      key,
      new TemplateController(this, () => ({
        hass: this.hass,
        template: text(this.maybeConfig?.[key]),
      })),
    ]),
  ) as Record<Field, TemplateController>;

  protected validateConfig(config: Partial<BoberPanelConfig>): void {
    if (FIELDS.every((key) => text(config[key]) === '')) {
      throw new Error('bober-terminal-panel: set at least one of title, source, body');
    }
    const size: unknown = config.size;
    if (size != null && !SIZES.includes(size as PanelSize)) {
      throw new Error(
        `bober-terminal-panel: size must be one of ${SIZES.join(', ')} (got ${JSON.stringify(size)})`,
      );
    }
  }

  protected willUpdate(changed: PropertyValues<this>): void {
    super.willUpdate(changed);
    this.setAttribute('data-size', this.config.size ?? 'm');
  }

  private hasBody(): boolean {
    return text(this.config.body) !== '';
  }

  getCardSize(): number {
    return this.hasBody() ? 3 : 1;
  }

  getGridOptions(): { columns: number | 'full'; rows: number | 'auto' } {
    return { columns: 12, rows: 'auto' };
  }

  /**
   * The title row. An empty title value (a source-only panel, or a title
   * template before its first result) shows no bare `> ` prompt.
   */
  private titleRow(source: TemplateResult, cls: string): TemplateResult {
    const title = this.templates.title.value;
    if (title) return renderTitle(title, source, cls);
    return html`<div class="title ${cls}"><span></span><span>${source}</span></div>`;
  }

  protected renderBody(): TemplateResult {
    const c = this.config;
    const body = this.hasBody();
    const head =
      text(c.title) || text(c.source)
        ? this.titleRow(renderMarkup(this.templates.source.value), body ? '' : 'flush')
        : nothing;
    return html`${head}${
      body ? html`<div class="body">${renderMarkup(this.templates.body.value)}</div>` : nothing
    }`;
  }
}

registerCard(
  {
    type: 'bober-terminal-panel',
    name: 'Bober Panel',
    description: 'Free-form panel: title row, source and a templated markup body',
  },
  BoberPanelCard,
  DOCS_URL,
);
