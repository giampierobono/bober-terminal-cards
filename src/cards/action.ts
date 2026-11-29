import { css, html, type TemplateResult } from 'lit';
import { BoberBaseCard } from '../shared/base-card';
import { renderIcon } from '../shared/icon';
import { registerCard } from '../shared/register';
import { iconStyles, nameStyles } from '../shared/styles';
import type { ActionConfig } from '../shared/types';
import {
  actionField,
  computeLabel,
  entityField,
  firstEntity,
  iconField,
  textField,
  type HaConfigForm,
} from '../shared/editor';
import type { HomeAssistant } from '../shared/types';

export interface BoberActionConfig {
  type: string;
  name: string;
  icon?: string;
  entity?: string;
  tap_action: ActionConfig;
  hold_action?: ActionConfig;
}

/** Small command button: icon, name and a required tap action. */
export class BoberActionCard extends BoberBaseCard<BoberActionConfig> {
  static getConfigForm(): HaConfigForm {
    return {
      schema: [
        textField('name'),
        iconField(),
        entityField(),
        actionField('tap_action'),
        actionField('hold_action'),
      ],
      computeLabel,
    };
  }

  static getStubConfig(hass: HomeAssistant): Record<string, unknown> {
    const entity = firstEntity(hass);
    const base = { type: 'custom:bober-action', name: 'Action', icon: 'mdi:console' };
    return entity
      ? { ...base, tap_action: { action: 'more-info' }, entity }
      : { ...base, tap_action: { action: 'none' } };
  }

  static styles = [
    BoberBaseCard.styles,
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

  protected validateConfig(config: BoberActionConfig): void {
    if (!config.tap_action) throw new Error('tap_action is required');
  }

  getGridOptions(): { columns: number | 'full'; rows: number | 'auto' } {
    return { columns: 6, rows: 1 };
  }

  protected renderBody(): TemplateResult {
    const c = this.config;
    return html`${renderIcon(c.icon, 16, { placeholder: true })}
      <span class="name ell">${c.name}</span>`;
  }
}

registerCard(
  {
    type: 'bober-action',
    name: 'Bober Action',
    description: 'Small command button with icon and name',
  },
  BoberActionCard,
);
