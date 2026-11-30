import { BoberBaseCard } from 'bober-core/base-card';
import {
  actionField,
  computeLabel,
  entityField,
  firstEntity,
  type HaConfigForm,
  iconField,
  textField,
} from 'bober-core/editor';
import { renderIcon } from 'bober-core/icon';
import { registerCard } from 'bober-core/register';
import type { ActionConfig, HomeAssistant } from 'bober-core/types';
import { css, html, type TemplateResult } from 'lit';

import { DOCS_URL } from '../shared/docs';
import { boberStyles, iconStyles, nameStyles } from '../shared/styles';

export interface BoberActionConfig {
  type: string;
  name: string;
  icon?: string;
  /** Icon colour (any CSS colour); red by default. */
  icon_color?: string;
  entity?: string;
  tap_action: ActionConfig;
  hold_action?: ActionConfig;
}

/** Every documented top-level option; `test/docs.test.ts` checks the card doc names each. */
export const CONFIG_KEYS = [
  'name',
  'icon',
  'icon_color',
  'entity',
  'tap_action',
  'hold_action',
] as const satisfies readonly (keyof BoberActionConfig)[];

// The default of `T` must be `true`: a key missing from CONFIG_KEYS makes this a type error.
export type ConfigKeysComplete<
  T extends true = [
    Exclude<keyof BoberActionConfig, 'type' | (typeof CONFIG_KEYS)[number]>,
  ] extends [never]
    ? true
    : false,
> = T;

/** Small command button: icon, name and a required tap action. */
export class BoberActionCard extends BoberBaseCard<BoberActionConfig> {
  static getConfigForm(): HaConfigForm {
    return {
      schema: [
        textField('name'),
        iconField(),
        textField('icon_color'),
        entityField(),
        actionField('tap_action'),
        actionField('hold_action'),
      ],
      computeLabel,
    };
  }

  static getStubConfig(hass: HomeAssistant): Record<string, unknown> {
    const entity = firstEntity(hass);
    const base = { type: 'custom:bober-terminal-action', name: 'Action', icon: 'mdi:console' };
    return entity
      ? { ...base, tap_action: { action: 'more-info' }, entity }
      : { ...base, tap_action: { action: 'none' } };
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
        grid-template-columns: 18px minmax(0, 1fr);
        column-gap: 8px;
        align-items: center;
      }
      ha-icon {
        color: var(--bober-red, #ff3b5c);
      }
    `,
  ];

  protected validateConfig(config: Partial<BoberActionConfig>): void {
    if (!config.tap_action) throw new Error('tap_action is required');
  }

  getGridOptions(): { columns: number | 'full'; rows: number | 'auto' } {
    return { columns: 6, rows: 1 };
  }

  protected renderBody(): TemplateResult {
    const c = this.config;
    const style: Record<string, string> = c.icon_color ? { color: c.icon_color } : {};
    return html`${renderIcon(c.icon, 16, { placeholder: true, style })}
      <span class="name ell">${c.name}</span>`;
  }
}

registerCard(
  {
    type: 'bober-terminal-action',
    name: 'Bober Action',
    description: 'Small command button with icon and name',
  },
  BoberActionCard,
  DOCS_URL,
);
