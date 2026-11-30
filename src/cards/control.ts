import { BoberBaseCard } from 'bober-core/base-card';
import {
  actionField,
  computeLabel,
  entityField,
  firstEntityOf,
  type HaConfigForm,
  iconField,
  textField,
} from 'bober-core/editor';
import { formatEntityNumber, stateClass } from 'bober-core/format';
import { renderIcon } from 'bober-core/icon';
import { registerCard } from 'bober-core/register';
import type { ActionConfig, HomeAssistant } from 'bober-core/types';
import { css, html, type TemplateResult } from 'lit';

import { DOCS_URL } from '../shared/docs';
import { boberStyles, iconStyles, nameStyles } from '../shared/styles';

export interface BoberControlConfig {
  type: string;
  entity: string;
  name?: string;
  icon?: string;
  tap_action?: ActionConfig;
  hold_action?: ActionConfig;
}

/** Every documented top-level option; `test/docs.test.ts` checks the card doc names each. */
export const CONFIG_KEYS = [
  'entity',
  'name',
  'icon',
  'tap_action',
  'hold_action',
] as const satisfies readonly (keyof BoberControlConfig)[];

// The default of `T` must be `true`: a key missing from CONFIG_KEYS makes this a type error.
export type ConfigKeysComplete<
  T extends true = [
    Exclude<keyof BoberControlConfig, 'type' | (typeof CONFIG_KEYS)[number]>,
  ] extends [never]
    ? true
    : false,
> = T;

/** Compact control row: icon, name and the bracketed current state. */
export class BoberControlCard extends BoberBaseCard<BoberControlConfig> {
  static getConfigForm(): HaConfigForm {
    return {
      schema: [
        entityField(),
        textField('name'),
        iconField(),
        actionField('tap_action'),
        actionField('hold_action'),
      ],
      computeLabel,
    };
  }

  static getStubConfig(hass: HomeAssistant): Record<string, unknown> {
    const entity = firstEntityOf(hass, ['light', 'switch', 'input_boolean', 'fan']);
    return { type: 'custom:bober-terminal-control', entity: entity ?? 'light.example' };
  }

  static styles = [
    boberStyles,
    iconStyles,
    nameStyles,
    css`
      ha-card.bober-card {
        padding: 9px 10px;
        min-height: 42px;
        box-sizing: border-box;
        cursor: pointer;
        display: grid;
        grid-template-columns: 18px minmax(5ch, 1fr) minmax(0, max-content);
        column-gap: 8px;
        align-items: center;
      }
      ha-icon.g {
        color: var(--bober-green, #00ff9c);
      }
      ha-icon.d {
        color: var(--bober-dim, #4f7a66);
      }
      ha-icon.c,
      ha-icon.r {
        color: var(--bober-cyan, #00e5ff);
      }
      .val {
        font-size: 11px;
        letter-spacing: 0.08em;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }
    `,
  ];

  protected validateConfig(config: Partial<BoberControlConfig>): void {
    if (!config.entity) throw new Error('entity is required');
  }

  protected defaultActions(): { tap_action: ActionConfig; hold_action: ActionConfig } {
    return { tap_action: { action: 'toggle' }, hold_action: { action: 'more-info' } };
  }

  getGridOptions(): { columns: number | 'full'; rows: number | 'auto' } {
    return { columns: 6, rows: 1 };
  }

  protected renderBody(): TemplateResult {
    const c = this.config;
    const s = this.stateObj();
    const name = c.name ?? (s?.attributes.friendly_name as string | undefined) ?? c.entity;
    const unit = s?.attributes.unit_of_measurement as string | undefined;
    const text = (s ? formatEntityNumber(this.hass, s) : 'unavailable').toUpperCase();
    const full = `${text}${unit ? ` ${unit}` : ''}`;
    const cls = stateClass(s?.state);
    return html`${renderIcon(c.icon, 16, { cls, placeholder: true })}
      <span class="name ell">${name}</span>
      <span class="val ${cls}" title=${full}>[ ${full} ]</span>`;
  }
}

registerCard(
  {
    type: 'bober-terminal-control',
    name: 'Bober Control',
    description: 'Compact control with name and bracketed state',
  },
  BoberControlCard,
  DOCS_URL,
);
