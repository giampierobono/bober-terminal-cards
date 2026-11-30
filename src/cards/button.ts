import { BoberBaseCard } from 'bober-core/base-card';
import {
  actionField,
  computeLabel,
  entityField,
  firstEntityOf,
  type HaConfigForm,
  iconField,
  selectField,
  textField,
} from 'bober-core/editor';
import { renderIcon } from 'bober-core/icon';
import { registerCard } from 'bober-core/register';
import type { ActionConfig, HomeAssistant } from 'bober-core/types';
import { css, html, type TemplateResult } from 'lit';

import { DOCS_URL } from '../shared/docs';
import { boberStyles, iconStyles, nameStyles } from '../shared/styles';

export interface BoberButtonConfig {
  type: string;
  name: string;
  icon?: string;
  icon_color?: string;
  entity?: string;
  size?: 'large' | 'small';
  tap_action?: ActionConfig;
  hold_action?: ActionConfig;
}

/** Every documented top-level option; `test/docs.test.ts` checks the card doc names each. */
export const CONFIG_KEYS = [
  'name',
  'icon',
  'icon_color',
  'entity',
  'size',
  'tap_action',
  'hold_action',
] as const satisfies readonly (keyof BoberButtonConfig)[];

// The default of `T` must be `true`: a key missing from CONFIG_KEYS makes this a type error.
export type ConfigKeysComplete<
  T extends true = [
    Exclude<keyof BoberButtonConfig, 'type' | (typeof CONFIG_KEYS)[number]>,
  ] extends [never]
    ? true
    : false,
> = T;

/** Big touch button; lights up while its entity is on. */
export class BoberButtonCard extends BoberBaseCard<BoberButtonConfig> {
  static getConfigForm(): HaConfigForm {
    return {
      schema: [
        textField('name'),
        iconField(),
        textField('icon_color'),
        entityField(),
        selectField('size', ['large', 'small']),
        actionField('tap_action'),
      ],
      computeLabel,
    };
  }

  static getStubConfig(hass: HomeAssistant): Record<string, unknown> {
    const entity = firstEntityOf(hass, ['light', 'switch', 'input_boolean']);
    return { type: 'custom:bober-terminal-button', name: 'Button', ...(entity ? { entity } : {}) };
  }

  static styles = [
    boberStyles,
    iconStyles,
    nameStyles,
    css`
      /* Like wall_button, it fills its grid cell (BoberBaseCard.fillsCell). */
      ha-card.bober-card {
        padding: 8px 14px;
        cursor: pointer;
        display: grid;
        grid-template-columns: 40px minmax(0, 1fr);
        column-gap: 12px;
        align-items: center;
      }
      ha-card.lit {
        border-color: rgba(0, 255, 156, 0.8);
        background:
          radial-gradient(120% 140% at 0% 0%, rgba(0, 255, 156, 0.22), transparent 60%), #04080a;
      }
      ha-icon {
        color: var(--bober-green, #00ff9c);
        justify-self: center;
      }
      .name {
        font-size: 18px;
        letter-spacing: 0.1em;
      }
      /* wall_button_small: the original's two auto rows share the free height
         equally while the icon adds no height, so the icon row gets half the
         free space and the name is centred in the rest. The same split as
         fr rows: icon 2fr, 6px gap, 1fr, name, 1fr. In a fixed-height cell
         the rows can shrink to 0 and the glyph shrinks with its row (it is
         sized from the row height, at most 30px); with no fixed height the
         icon's 30px intrinsic height sizes the rows, so it stays visible. */
      ha-card.small {
        grid-template-columns: minmax(0, 1fr);
        grid-template-rows: minmax(0, 2fr) 6px minmax(0, 1fr) auto minmax(0, 1fr);
        justify-items: center;
      }
      ha-card.small > :first-child {
        grid-row: 1;
      }
      ha-card.small ha-icon {
        --mdc-icon-size: min(30px, 100%);
        display: flex;
        align-items: center;
        justify-content: center;
        align-self: stretch;
        contain: size;
        contain-intrinsic-size: 30px 30px;
        width: 30px;
        height: auto;
      }
      ha-card.small .name {
        grid-row: 4;
        justify-self: center;
        font-size: 15px;
        white-space: normal;
        text-align: center;
        line-height: 1.2;
      }
    `,
  ];

  private get small(): boolean {
    return this.config.size === 'small';
  }

  protected cardClass(): string {
    const lit = this.stateObj()?.state === 'on' ? 'lit' : '';
    return `${lit} ${this.small ? 'small' : ''}`;
  }

  protected defaultActions(): { tap_action?: ActionConfig } {
    return this.config.entity ? { tap_action: { action: 'toggle' } } : {};
  }

  getGridOptions(): { columns: number | 'full'; rows: number | 'auto' } {
    return this.small ? { columns: 3, rows: 2 } : { columns: 6, rows: 1 };
  }

  protected renderBody(): TemplateResult {
    const c = this.config;
    const style: Record<string, string> = c.icon_color ? { color: c.icon_color } : {};
    return html`${renderIcon(c.icon, this.small ? 30 : 34, { placeholder: true, style })}
      <span class="name ${this.small ? '' : 'ell'}">${c.name}</span>`;
  }
}

registerCard(
  {
    type: 'bober-terminal-button',
    name: 'Bober Button',
    description: 'Large or small touch button that lights up while on',
  },
  BoberButtonCard,
  DOCS_URL,
);
