import { css, html, nothing, type PropertyValues, type TemplateResult } from 'lit';

import { BoberBaseCard } from '../shared/base-card';
import {
  actionField,
  computeLabel,
  entityField,
  type HaConfigForm,
  selectField,
  textField,
} from '../shared/editor';
import { renderMarkup } from '../shared/markup';
import { renderTitle } from '../shared/panel';
import { registerCard } from '../shared/register';
import { TemplateController } from '../shared/template';
import type { ActionConfig } from '../shared/types';

/** Base font scale of the panel (see `SIZE_PX`). */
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

const SIZES: readonly PanelSize[] = ['s', 'm', 'l'];

/**
 * Base font size of each `size` on `ha-card`. `m` is the 12px of every Bober
 * card. `l` is for wall-tablet blocks: with the `t-` classes it reaches
 * 12.8px (`t-xs`), 14.4px (`t-s`), 18.4px (`t-m`), 24px (`t-l`) and 35.2px
 * (`t-xl`); its title row is 14.7px. `s` is a dense 10px.
 */
export const SIZE_PX: Record<PanelSize, number> = { s: 10, m: 12, l: 16 };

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
        s.name === 'body'
          ? 'Text or a template. Markup: span, b, i, div, br, small with the classes g c a r d w alarm blink ell t-xs t-s t-m t-l t-xl t-row t-line.'
          : undefined,
    };
  }

  static getStubConfig(): Record<string, unknown> {
    return { type: 'custom:bober-panel', title: 'PANEL', body: 'hello' };
  }

  static styles = [
    BoberBaseCard.styles,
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
      throw new Error('bober-panel: set at least one of title, source, body');
    }
    const size: unknown = config.size;
    if (size != null && !SIZES.includes(size as PanelSize)) {
      throw new Error(
        `bober-panel: size must be one of ${SIZES.join(', ')} (got ${JSON.stringify(size)})`,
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

  protected renderBody(): TemplateResult {
    const c = this.config;
    const body = this.hasBody();
    const head =
      text(c.title) || text(c.source)
        ? renderTitle(
            this.templates.title.value,
            renderMarkup(this.templates.source.value),
            body ? '' : 'flush',
          )
        : nothing;
    return html`${head}${
      body ? html`<div class="body">${renderMarkup(this.templates.body.value)}</div>` : nothing
    }`;
  }
}

registerCard(
  {
    type: 'bober-panel',
    name: 'Bober Panel',
    description: 'Free-form panel: title row, source and a templated markup body',
  },
  BoberPanelCard,
);
