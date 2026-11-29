import { css, html, nothing, type TemplateResult } from 'lit';
import { BoberBaseCard } from '../shared/base-card';
import { isUnavailable, joinValueUnit, levelClass, levelTag } from '../shared/format';
import { registerCard } from '../shared/register';
import type { ActionConfig, HassEntity, Level } from '../shared/types';
import {
  actionField,
  boolField,
  computeLabel,
  entityField,
  firstEntity,
  iconField,
  numberField,
  selectField,
  textField,
} from '../shared/editor';
import type { HomeAssistant } from '../shared/types';

export interface BoberTileConfig {
  type: string;
  entity?: string;
  label?: string;
  value?: string;
  sub?: string;
  unit?: string;
  decimals?: number;
  level?: Level;
  warn?: number;
  bad?: number;
  invert?: boolean;
  good_states?: string[];
  bad_states?: string[];
  icon?: string;
  icon_color?: string;
  icon_anim?: 'spin' | 'float' | 'pulse';
  tap_action?: ActionConfig;
  hold_action?: ActionConfig;
}

/** Resolves the status level of a tile from its config and entity state. */
export function resolveLevel(cfg: BoberTileConfig, s?: HassEntity): Level {
  if (cfg.level) return cfg.level;
  if (!cfg.entity) return 'ok';
  if (!s || isUnavailable(s.state)) return 'off';
  if (cfg.bad_states?.includes(s.state)) return 'bad';
  if (cfg.good_states?.includes(s.state)) return 'ok';
  const v = parseFloat(s.state);
  if (!Number.isNaN(v)) {
    if (cfg.invert) {
      if (cfg.bad !== undefined && v <= cfg.bad) return 'bad';
      if (cfg.warn !== undefined && v <= cfg.warn) return 'warn';
    } else {
      if (cfg.bad !== undefined && v >= cfg.bad) return 'bad';
      if (cfg.warn !== undefined && v >= cfg.warn) return 'warn';
    }
  }
  return 'ok';
}

export class BoberTileCard extends BoberBaseCard<BoberTileConfig> {
  static getConfigForm() {
    return {
      schema: [
        entityField(),
        textField('label'),
        textField('sub'),
        textField('unit'),
        numberField('decimals', { min: 0, max: 6, step: 1 }),
        numberField('warn'),
        numberField('bad'),
        boolField('invert'),
        iconField(),
        selectField('icon_anim', ['spin', 'float', 'pulse']),
        actionField('tap_action'),
      ],
      computeLabel,
    };
  }

  static getStubConfig(hass: HomeAssistant): Record<string, unknown> {
    const entity = firstEntity(hass, ['sensor']);
    return { type: 'custom:bober-tile', ...(entity ? { entity } : {}), label: 'Tile' };
  }

  static styles = [
    BoberBaseCard.styles,
    css`
      ha-card.bober-card {
        padding: 10px 12px;
        min-height: 78px;
        box-sizing: border-box;
      }
      ha-card.level-ok {
        border-color: rgba(0, 255, 156, 0.35);
      }
      ha-card.level-warn {
        border-color: rgba(255, 176, 0, 0.6);
      }
      ha-card.level-bad {
        border-color: rgba(255, 59, 92, 0.85);
      }
      ha-card.level-off {
        border-color: rgba(79, 122, 102, 0.35);
      }
      .head {
        display: flex;
        justify-content: space-between;
        gap: 6px;
        font-size: 10px;
        letter-spacing: 0.16em;
      }
      .main {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
        margin-top: 6px;
      }
      .value {
        font-size: 19px;
        font-weight: 700;
      }
      .sub {
        font-size: 10px;
        margin-top: 2px;
      }
      ha-icon {
        --mdc-icon-size: 30px;
        display: block;
        flex: none;
        width: 30px;
        height: 30px;
        margin: -6px 0 -8px;
      }
    `,
  ];

  protected cardClass(): string {
    return `level-${resolveLevel(this.config, this.stateObj())}`;
  }

  protected defaultActions(): { tap_action: ActionConfig } {
    return { tap_action: { action: 'more-info' } };
  }

  getGridOptions(): { columns: number | 'full'; rows: number | 'auto' } {
    return { columns: 3, rows: 2 };
  }

  private valueText(s: HassEntity | undefined): string {
    const c = this.config;
    if (c.value !== undefined) return c.value;
    if (!s || isUnavailable(s.state)) return '--';
    const unit = c.unit ?? (s.attributes.unit_of_measurement as string | undefined) ?? '';
    const n = Number(s.state);
    const numeric = s.state.trim() !== '' && Number.isFinite(n);
    const digits = Number(c.decimals);
    const value =
      c.decimals !== undefined && c.decimals !== null && !Number.isNaN(digits) && numeric
        ? n.toFixed(Math.min(20, Math.max(0, Math.trunc(digits))))
        : s.state;
    return joinValueUnit(value, unit);
  }

  private renderIcon(): TemplateResult | typeof nothing {
    const c = this.config;
    if (!c.icon) return nothing;
    const colour = c.icon_color || 'currentColor';
    return html`<ha-icon
      class=${c.icon_anim ?? ''}
      .icon=${c.icon}
      style="color:${colour};filter:drop-shadow(0 0 6px ${colour})"
    ></ha-icon>`;
  }

  protected renderBody(): TemplateResult {
    const c = this.config;
    const s = this.stateObj();
    const level = resolveLevel(c, s);
    const cls = levelClass(level);
    const label = c.label ?? (s?.attributes.friendly_name as string | undefined) ?? c.entity ?? '';
    const missing = c.value === undefined && (!s || isUnavailable(s.state));
    return html`<div class="head d">
        <span class="label ell">${label}</span>
        <span class="tag ${cls} ${level === 'bad' ? 'alarm' : ''}">● ${levelTag(level)}</span>
      </div>
      <div class="main">
        <div class="value ${missing ? 'd' : cls} ell">${this.valueText(s)}</div>
        ${this.renderIcon()}
      </div>
      <div class="sub d ell">${c.sub ?? ''}</div>`;
  }
}

registerCard(
  {
    type: 'bober-tile',
    name: 'Bober Tile',
    description: 'Status tile with level, value and optional animated icon',
  },
  BoberTileCard,
);
