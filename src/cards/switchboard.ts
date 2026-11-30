import { fireMoreInfo } from 'bober-core/actions';
import { BoberBaseCard } from 'bober-core/base-card';
import { computeLabel, firstEntityOf, type HaConfigForm, textField } from 'bober-core/editor';
import { formatNumber, isUnavailable } from 'bober-core/format';
import { press } from 'bober-core/press';
import { registerCard } from 'bober-core/register';
import { callService } from 'bober-core/services';
import type { HassEntity, HomeAssistant } from 'bober-core/types';
import { css, html, nothing, type TemplateResult } from 'lit';
import { styleMap } from 'lit/directives/style-map.js';

import { DOCS_URL } from '../shared/docs';
import { renderTitle } from '../shared/panel';
import { boberStyles, panelStyles } from '../shared/styles';

export interface SwitchboardButton {
  label: string;
  entity: string;
  hold_entity?: string | null;
}

export interface SwitchboardRow {
  label: string;
  entity?: string | null;
  buttons: SwitchboardButton[];
}

export interface BoberSwitchboardConfig {
  type: string;
  title?: string;
  source?: string;
  rows: SwitchboardRow[];
  min?: string;
}

/** Every documented top-level option; `test/docs.test.ts` checks the card doc names each. */
export const CONFIG_KEYS = [
  'title',
  'source',
  'rows',
  'min',
] as const satisfies readonly (keyof BoberSwitchboardConfig)[];

// The default of `T` must be `true`: a key missing from CONFIG_KEYS makes this a type error.
export type ConfigKeysComplete<
  T extends true = [
    Exclude<keyof BoberSwitchboardConfig, 'type' | (typeof CONFIG_KEYS)[number]>,
  ] extends [never]
    ? true
    : false,
> = T;

const TOGGLE_DOMAINS = ['switch', 'light', 'input_boolean', 'fan', 'siren'];
const READ_ONLY_DOMAINS = ['binary_sensor', 'sensor'];

const domainOf = (entityId: string): string => entityId.split('.')[0];

/** Service a tap calls: `[domain, 'toggle']`, or `null` for a read-only (sensor) entity. */
export function toggleService(entityId: string): [domain: string, service: string] | null {
  const domain = domainOf(entityId);
  if (READ_ONLY_DOMAINS.includes(domain)) return null;
  return TOGGLE_DOMAINS.includes(domain) ? [domain, 'toggle'] : ['homeassistant', 'toggle'];
}

/** Brightness (` 50%`) and colour (`rgb(r,g,b)`) of a light that is on; empty strings otherwise. */
export function lightExtra(
  s: HassEntity | undefined,
  hass?: HomeAssistant,
): { brightness: string; rgb: string } {
  const none = { brightness: '', rgb: '' };
  if (!s || domainOf(s.entity_id) !== 'light' || s.state !== 'on') return none;
  const bri = s.attributes.brightness;
  const rgb = s.attributes.rgb_color;
  return {
    brightness:
      typeof bri === 'number' && bri ? ` ${formatNumber(hass, Math.round(bri / 2.55), 0)}%` : '',
    rgb:
      Array.isArray(rgb) && rgb.every((n) => typeof n === 'number') ? `rgb(${rgb.join(',')})` : '',
  };
}

/** Rows of toggle buttons: tap toggles, hold opens more-info; sensors are read-only indicators. */
export class BoberSwitchboardCard extends BoberBaseCard<BoberSwitchboardConfig> {
  static getConfigForm(): HaConfigForm {
    return {
      schema: [textField('title'), textField('source'), textField('min')],
      computeLabel,
      computeHelper: (s: { name: string }) =>
        s.name === 'title' ? 'Rows are edited in YAML (use the code editor).' : undefined,
    };
  }

  static getStubConfig(hass: HomeAssistant): Record<string, unknown> {
    const entity = firstEntityOf(hass, ['light', 'switch']) ?? 'light.example';
    return {
      type: 'custom:bober-terminal-switchboard',
      rows: [{ label: 'LIGHTS', buttons: [{ label: 'MAIN', entity }] }],
    };
  }

  static styles = [
    boberStyles,
    panelStyles,
    css`
      .sw-row {
        padding: 8px 0;
        border-bottom: 1px dashed rgba(0, 255, 156, 0.09);
      }
      .sw-head {
        display: flex;
        justify-content: space-between;
        gap: 8px;
        font-size: 11px;
        letter-spacing: 0.14em;
        margin-bottom: 6px;
      }
      .sw-tag {
        font-size: 10px;
      }
      .sw-seg {
        grid-template-columns: repeat(auto-fit, minmax(min(100%, var(--sw-min, 64px)), 1fr));
      }
      .btn.ro {
        border-style: dashed;
      }
      .btn.dead {
        text-decoration: line-through;
      }
      .sw-dot {
        display: inline-block;
        width: 7px;
        height: 7px;
        border-radius: 50%;
        margin-right: 5px;
        vertical-align: middle;
      }
    `,
  ];

  protected validateConfig(config: Partial<BoberSwitchboardConfig>): void {
    if (!Array.isArray(config.rows)) throw new Error('rows must be a list');
    // An empty YAML list item (`- `) parses as null.
    const rows: (SwitchboardRow | null)[] = config.rows;
    for (const r of rows) {
      if (!r || !Array.isArray(r.buttons)) throw new Error('each row needs a buttons list');
      if ((r.buttons as (SwitchboardButton | null)[]).some((b) => !b?.entity)) {
        throw new Error('each button needs an entity');
      }
    }
  }

  protected watchedEntities(): string[] {
    const ids: string[] = [];
    for (const r of this.config.rows) {
      if (r.entity) ids.push(r.entity);
      for (const b of r.buttons) {
        ids.push(b.entity);
        if (b.hold_entity) ids.push(b.hold_entity);
      }
    }
    return ids;
  }

  getCardSize(): number {
    return 1 + this.config.rows.length;
  }

  getGridOptions(): { columns: number | 'full'; rows: number | 'auto' } {
    return { columns: 12, rows: 'auto' };
  }

  private renderButton(b: SwitchboardButton): TemplateResult {
    const s = this.hass?.states[b.entity];
    const dead = isUnavailable(s?.state);
    const service = toggleService(b.entity);
    const { brightness, rgb } = lightExtra(s, this.hass);
    const info = (): void => fireMoreInfo(this, b.hold_entity || b.entity);
    return html`<button
      class="btn ${s?.state === 'on' ? 'on' : ''} ${dead ? 'dead' : ''} ${service ? '' : 'ro'}"
      ?disabled=${dead}
      title=${b.entity}
      ${press({
        tap: () => {
          if (service) callService(this.hass, service[0], service[1], { entity_id: b.entity });
          else info();
        },
        hold: info,
      })}
    >
      ${
        rgb
          ? html`<span
              class="sw-dot"
              style=${styleMap({ background: rgb, 'box-shadow': `0 0 4px ${rgb}` })}
            ></span>`
          : nothing
      }${b.label}${brightness}
    </button>`;
  }

  private renderRow(r: SwitchboardRow, min: string): TemplateResult {
    const rs = r.entity ? this.hass?.states[r.entity]?.state : undefined;
    const tag = !r.entity
      ? nothing
      : html`<span class="sw-tag"
          >${
            isUnavailable(rs)
              ? html`<span class="r">● OFFLINE</span>`
              : html`<span class="g">● ${String(rs).toUpperCase()}</span>`
          }</span
        >`;
    return html`<div class="sw-row">
      <div class="sw-head">
        <span class="w ell">${r.label}</span>
        ${tag}
      </div>
      <div class="seg sw-seg" style=${styleMap({ '--sw-min': min })}>
        ${r.buttons.map((b) => this.renderButton(b))}
      </div>
    </div>`;
  }

  protected renderBody(): TemplateResult {
    const c = this.config;
    return html`${renderTitle(c.title ?? 'SWITCHBOARD', c.source)}
    ${c.rows.map((r) => this.renderRow(r, c.min ?? '64px'))}`;
  }
}

registerCard(
  {
    type: 'bober-terminal-switchboard',
    name: 'Bober Switchboard',
    description: 'Rows of toggle buttons; tap toggles, hold opens the entity',
  },
  BoberSwitchboardCard,
  DOCS_URL,
);
