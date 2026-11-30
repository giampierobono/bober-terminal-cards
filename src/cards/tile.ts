import { BoberBaseCard } from 'bober-core/base-card';
import {
  actionField,
  boolField,
  computeLabel,
  entityField,
  firstEntity,
  type HaConfigForm,
  iconField,
  numberField,
  selectField,
  textField,
} from 'bober-core/editor';
import {
  formatEntityNumber,
  isUnavailable,
  joinValueUnit,
  levelClass,
  levelTag,
  toStateList,
} from 'bober-core/format';
import { renderIcon } from 'bober-core/icon';
import { registerCard } from 'bober-core/register';
import { isTemplate, TemplateController } from 'bober-core/template';
import type { ActionConfig, HassEntity, HomeAssistant, Level } from 'bober-core/types';
import { css, html, nothing, type TemplateResult } from 'lit';

import { DOCS_URL } from '../shared/docs';
import { boberStyles, iconStyles } from '../shared/styles';

/**
 * `label`, `value`, `sub`, `level`, `icon`, `icon_color` and `icon_anim` also
 * accept a Home Assistant template (`{{ ... }}`), rendered live.
 */
export interface BoberTileConfig {
  type: string;
  entity?: string;
  label?: string;
  value?: string;
  sub?: string;
  unit?: string;
  decimals?: number;
  level?: Level;
  warn?: number | null;
  bad?: number | null;
  invert?: boolean;
  good_states?: string[];
  bad_states?: string[];
  icon?: string;
  icon_color?: string;
  icon_anim?: 'spin' | 'float' | 'pulse';
  tap_action?: ActionConfig;
  hold_action?: ActionConfig;
}

/** Every documented top-level option; `test/docs.test.ts` checks the card doc names each. */
export const CONFIG_KEYS = [
  'entity',
  'label',
  'value',
  'sub',
  'unit',
  'decimals',
  'level',
  'warn',
  'bad',
  'invert',
  'good_states',
  'bad_states',
  'icon',
  'icon_color',
  'icon_anim',
  'tap_action',
  'hold_action',
] as const satisfies readonly (keyof BoberTileConfig)[];

// The default of `T` must be `true`: a key missing from CONFIG_KEYS makes this a type error.
export type ConfigKeysComplete<
  T extends true = [Exclude<keyof BoberTileConfig, 'type' | (typeof CONFIG_KEYS)[number]>] extends [
    never,
  ]
    ? true
    : false,
> = T;

const LEVELS: readonly Level[] = ['ok', 'warn', 'bad', 'off'];

/** Options that may be a Home Assistant template. */
const TEMPLATED = ['label', 'value', 'sub', 'level', 'icon', 'icon_color', 'icon_anim'] as const;
type Templated = (typeof TEMPLATED)[number];

/** Resolves the status level of a tile from its config and entity state. */
export function resolveLevel(cfg: BoberTileConfig, s?: HassEntity): Level {
  if (cfg.level) return cfg.level;
  if (!cfg.entity) return 'ok';
  if (!s || isUnavailable(s.state)) return 'off';
  if (toStateList(cfg.bad_states).includes(s.state)) return 'bad';
  if (toStateList(cfg.good_states).includes(s.state)) return 'ok';
  const v = parseFloat(s.state);
  if (!Number.isNaN(v)) {
    if (cfg.invert) {
      if (cfg.bad != null && v <= cfg.bad) return 'bad';
      if (cfg.warn != null && v <= cfg.warn) return 'warn';
    } else {
      if (cfg.bad != null && v >= cfg.bad) return 'bad';
      if (cfg.warn != null && v >= cfg.warn) return 'warn';
    }
  }
  return 'ok';
}

export class BoberTileCard extends BoberBaseCard<BoberTileConfig> {
  static getConfigForm(): HaConfigForm {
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
        textField('icon_color'),
        selectField('icon_anim', ['spin', 'float', 'pulse']),
        actionField('tap_action'),
      ],
      computeLabel,
    };
  }

  static getStubConfig(hass: HomeAssistant): Record<string, unknown> {
    const entity = firstEntity(hass, ['sensor']);
    return { type: 'custom:bober-terminal-tile', ...(entity ? { entity } : {}), label: 'Tile' };
  }

  static styles = [
    boberStyles,
    iconStyles,
    css`
      /* A column centred vertically, so a tile taller than its content
         (a sections cell) keeps the content in the middle. */
      ha-card.bober-card {
        padding: 10px 12px;
        min-height: 78px;
        box-sizing: border-box;
        display: flex;
        flex-direction: column;
        justify-content: center;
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
      /* In a narrow cell the label shrinks (ellipsis), never the tag. */
      .tag {
        flex: none;
        white-space: nowrap;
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
        margin: -6px 0 -8px;
      }
    `,
  ];

  /** One controller per templatable option; idle unless that option is a template. */
  private readonly templates = Object.fromEntries(
    TEMPLATED.map((key) => [
      key,
      new TemplateController(this, () => ({ hass: this.hass, template: this.templateOf(key) })),
    ]),
  ) as Record<Templated, TemplateController>;

  private templateOf(key: Templated): string | undefined {
    const value = this.maybeConfig?.[key];
    return isTemplate(value) ? value : undefined;
  }

  /** The config with each templated option replaced by its latest result. */
  private resolved(): BoberTileConfig {
    const c: BoberTileConfig = { ...this.config };
    const out = c as unknown as Record<Templated, string | undefined>;
    for (const key of TEMPLATED) {
      if (this.templateOf(key) !== undefined) out[key] = this.templates[key].value.trim();
    }
    if (this.templateOf('level') !== undefined && !LEVELS.includes(c.level ?? 'off')) {
      c.level = 'off';
    }
    return c;
  }

  protected validateConfig(config: Partial<BoberTileConfig>): void {
    const level: unknown = config.level;
    if (level !== undefined && !isTemplate(level) && !LEVELS.includes(level as Level)) {
      throw new Error(`level must be one of ${LEVELS.join(', ')} (got ${JSON.stringify(level)})`);
    }
  }

  protected cardClass(): string {
    return `level-${resolveLevel(this.resolved(), this.stateObj())}`;
  }

  protected defaultActions(): { tap_action: ActionConfig } {
    return { tap_action: { action: 'more-info' } };
  }

  getGridOptions(): { columns: number | 'full'; rows: number | 'auto' } {
    return { columns: 6, rows: 2 };
  }

  private valueText(c: BoberTileConfig, s: HassEntity | undefined): string {
    if (c.value !== undefined) return c.value;
    if (!s || isUnavailable(s.state)) return '--';
    const unit = c.unit ?? (s.attributes.unit_of_measurement as string | undefined) ?? '';
    const value = formatEntityNumber(this.hass, s, c.decimals);
    return joinValueUnit(value, unit);
  }

  private icon(c: BoberTileConfig): TemplateResult | typeof nothing {
    const colour = c.icon_color || 'currentColor';
    return renderIcon(c.icon, 30, {
      cls: c.icon_anim ?? '',
      style: { color: colour, filter: `drop-shadow(0 0 6px ${colour})` },
    });
  }

  protected renderBody(): TemplateResult {
    const c = this.resolved();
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
        <div class="value ${missing ? 'd' : cls} ell">${this.valueText(c, s)}</div>
        ${this.icon(c)}
      </div>
      <div class="sub d ell">${c.sub ?? ''}</div>`;
  }
}

registerCard(
  {
    type: 'bober-terminal-tile',
    name: 'Bober Tile',
    description: 'Status tile with level, value and optional animated icon',
  },
  BoberTileCard,
  DOCS_URL,
);
