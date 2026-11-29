import { css, html, type TemplateResult } from 'lit';
import { BoberBaseCard } from '../shared/base-card';
import { formatEntityNumber, stateClass } from '../shared/format';
import { registerCard } from '../shared/register';
import type { ActionConfig } from '../shared/types';
import {
  actionField,
  computeLabel,
  entityField,
  firstEntity,
  iconField,
  textField,
} from '../shared/editor';
import type { HomeAssistant } from '../shared/types';

export interface BoberControlConfig {
  type: string;
  entity: string;
  name?: string;
  icon?: string;
  tap_action?: ActionConfig;
  hold_action?: ActionConfig;
}

/** Compact control row: icon, name and the bracketed current state. */
export class BoberControlCard extends BoberBaseCard<BoberControlConfig> {
  static getConfigForm() {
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
    const entity = firstEntity(hass, ['light', 'switch', 'input_boolean', 'fan']);
    return { type: 'custom:bober-control', entity: entity ?? 'light.example' };
  }

  static styles = [
    BoberBaseCard.styles,
    css`
      ha-card.bober-card {
        padding: 9px 10px;
        min-height: 42px;
        box-sizing: border-box;
        cursor: pointer;
        display: grid;
        grid-template-columns: 18px minmax(0, 1fr) auto;
        column-gap: 8px;
        align-items: center;
      }
      ha-icon {
        --mdc-icon-size: 16px;
        display: block;
        width: 16px;
        height: 16px;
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
      .name {
        justify-self: start;
        max-width: 100%;
        font-size: 11px;
        letter-spacing: 0.12em;
        text-transform: uppercase;
        color: var(--bober-bright, #e6fff3);
      }
      .val {
        font-size: 11px;
        letter-spacing: 0.08em;
        white-space: nowrap;
      }
    `,
  ];

  protected validateConfig(config: BoberControlConfig): void {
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
    const cls = stateClass(s?.state);
    return html`${
        c.icon ? html`<ha-icon class=${cls} .icon=${c.icon}></ha-icon>` : html`<span></span>`
      }
      <span class="name ell">${name}</span>
      <span class="val ${cls}">[ ${text}${unit ? ` ${unit}` : ''} ]</span>`;
  }
}

registerCard(
  {
    type: 'bober-control',
    name: 'Bober Control',
    description: 'Compact control with name and bracketed state',
  },
  BoberControlCard,
);
