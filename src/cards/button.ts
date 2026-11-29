import { css, html, type TemplateResult } from 'lit';
import { BoberBaseCard } from '../shared/base-card';
import { registerCard } from '../shared/register';
import type { ActionConfig } from '../shared/types';
import {
  actionField,
  computeLabel,
  entityField,
  firstEntity,
  iconField,
  selectField,
  textField,
} from '../shared/editor';
import type { HomeAssistant } from '../shared/types';

export interface BoberButtonConfig {
  type: string;
  name: string;
  icon?: string;
  entity?: string;
  size?: 'large' | 'small';
  tap_action?: ActionConfig;
  hold_action?: ActionConfig;
}

/** Big touch button; lights up while its entity is on. */
export class BoberButtonCard extends BoberBaseCard<BoberButtonConfig> {
  static getConfigForm() {
    return {
      schema: [
        textField('name'),
        iconField(),
        entityField(),
        selectField('size', ['large', 'small']),
        actionField('tap_action'),
      ],
      computeLabel,
    };
  }

  static getStubConfig(hass: HomeAssistant): Record<string, unknown> {
    const entity = firstEntity(hass, ['light', 'switch', 'input_boolean']);
    return { type: 'custom:bober-button', name: 'Button', ...(entity ? { entity } : {}) };
  }

  static styles = [
    BoberBaseCard.styles,
    css`
      ha-card.bober-card {
        height: 100%;
        box-sizing: border-box;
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
        --mdc-icon-size: 34px;
        color: var(--bober-green, #00ff9c);
        display: block;
        width: 34px;
        height: 34px;
      }
      .name {
        justify-self: start;
        max-width: 100%;
        font-size: 18px;
        letter-spacing: 0.1em;
        text-transform: uppercase;
        color: var(--bober-bright, #e6fff3);
      }
      ha-card.small {
        grid-template-columns: minmax(0, 1fr);
        grid-template-rows: auto auto;
        row-gap: 6px;
        justify-items: center;
      }
      ha-card.small ha-icon {
        --mdc-icon-size: 30px;
        width: 30px;
        height: 30px;
      }
      ha-card.small .name {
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
    return html`${c.icon ? html`<ha-icon .icon=${c.icon}></ha-icon>` : html`<span></span>`}
      <span class="name ${this.small ? '' : 'ell'}">${c.name}</span>`;
  }
}

registerCard(
  {
    type: 'bober-button',
    name: 'Bober Button',
    description: 'Large or small touch button that lights up while on',
  },
  BoberButtonCard,
);
