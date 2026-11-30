import { BoberBaseCard } from 'bober-core/base-card';
import {
  actionField,
  computeLabel,
  entityField,
  firstEntityWithAttribute,
  type HaConfigForm,
  iconField,
  textField,
} from 'bober-core/editor';
import { formatNumber } from 'bober-core/format';
import { renderIcon } from 'bober-core/icon';
import { attributeOf, isItem, namedItems } from 'bober-core/lists';
import { registerCard } from 'bober-core/register';
import type { ActionConfig, HomeAssistant } from 'bober-core/types';
import { css, html, type TemplateResult } from 'lit';

import { DOCS_URL } from '../shared/docs';
import { boberStyles, iconStyles, nameStyles } from '../shared/styles';

export interface BoberRestartButtonConfig {
  type: string;
  name?: string;
  icon?: string;
  container_name?: string;
  containers_entity: string;
  stats_entity: string;
  icon_color?: string;
  border_color?: string;
  tap_action?: ActionConfig;
  hold_action?: ActionConfig;
}

/** Every documented top-level option; `test/docs.test.ts` checks the card doc names each. */
export const CONFIG_KEYS = [
  'name',
  'icon',
  'container_name',
  'containers_entity',
  'stats_entity',
  'icon_color',
  'border_color',
  'tap_action',
  'hold_action',
] as const satisfies readonly (keyof BoberRestartButtonConfig)[];

// The default of `T` must be `true`: a key missing from CONFIG_KEYS makes this a type error.
export type ConfigKeysComplete<
  T extends true = [
    Exclude<keyof BoberRestartButtonConfig, 'type' | (typeof CONFIG_KEYS)[number]>,
  ] extends [never]
    ? true
    : false,
> = T;

/** The details line of a container: `cls` and `text` are the state, `sub` the dim rest. */
export interface ContainerDetails {
  cls: string;
  text: string;
  sub: string;
}

/** Non-empty string, else undefined. */
const str = (v: unknown): string | undefined => (typeof v === 'string' && v !== '' ? v : undefined);

/** `fmt(n)` of a numeric value (a number or numeric string), `--` for anything else. */
function numeric(v: unknown, fmt: (n: number) => string): string {
  if (v == null || v === '' || typeof v === 'object' || typeof v === 'boolean') return '--';
  const n = Number(v);
  return Number.isFinite(n) ? fmt(n) : '--';
}

/**
 * `● STATE / HEALTH · cpu X% · NM · uptime` of the container `name`, from the `containers`
 * lists of the two sensors. The state is red and blinking while restarting or unhealthy,
 * green when running, dim otherwise. Malformed lists give `● UNKNOWN` and `--`; never throws.
 */
export function containerDetails(
  name: string,
  containers: unknown,
  stats: unknown,
  hass?: HomeAssistant,
): ContainerDetails {
  const stat = namedItems(stats).find((c) => c.name === name) ?? {};
  const info = namedItems(containers).find((c) => c.name === name) ?? {};
  const state = (str(info.state) ?? str(stat.state) ?? 'unknown').toLowerCase();
  const health = (str(info.health) ?? '').toLowerCase();
  const bad = state === 'restarting' || health === 'unhealthy';
  const cls = bad ? 'r alarm' : state === 'running' ? 'g' : 'd';
  const cpu = numeric(stat.cpu_percent, (n) => `${formatNumber(hass, n, 1)}%`);
  const mem = numeric(
    stat.memory_usage_mib,
    (n) => `${formatNumber(hass, Math.round(n), 0, { grouping: false })}M`,
  );
  const up = (str(info.status) ?? '').replace(/^Up /, '');
  const healthText = health && health !== 'none' ? ` / ${health.toUpperCase()}` : '';
  return {
    cls,
    text: `● ${state.toUpperCase()}${healthText}`,
    sub: ` · cpu ${cpu} · ${mem}${up ? ` · ${up}` : ''}`,
  };
}

const TAP_HELP =
  'No default: the card never calls a service itself. Choose "Perform action" and add a ' +
  'confirmation in YAML, e.g. `tap_action: {action: perform-action, perform_action: ' +
  'rest_command.docker_restart, data: {name: web}, confirmation: {text: "Restart web?"}}`. ' +
  'Home Assistant asks first and runs it.';

/** Container restart button: icon, name and a live `● STATE · cpu · mem · uptime` line. */
export class BoberRestartButtonCard extends BoberBaseCard<BoberRestartButtonConfig> {
  static getConfigForm(): HaConfigForm {
    return {
      schema: [
        textField('name'),
        iconField(),
        textField('container_name'),
        entityField('containers_entity'),
        entityField('stats_entity'),
        textField('icon_color'),
        textField('border_color'),
        actionField('tap_action'),
        actionField('hold_action'),
      ],
      computeLabel,
      computeHelper: (s: { name: string }) => {
        switch (s.name) {
          case 'container_name':
            return 'Container to show; defaults to `tap_action.data.name`.';
          case 'containers_entity':
            return 'Sensor with a `containers` attribute: [{name, state, health, status}].';
          case 'stats_entity':
            return 'Sensor with a `containers` attribute: [{name, cpu_percent, memory_usage_mib}].';
          case 'tap_action':
            return TAP_HELP;
          case 'hold_action':
            return 'Default: more-info of the containers sensor.';
          default:
            return undefined;
        }
      },
    };
  }

  static getStubConfig(hass: HomeAssistant): Record<string, unknown> {
    return {
      type: 'custom:bober-terminal-restart-button',
      name: 'Restart',
      container_name: 'my-container',
      containers_entity:
        firstEntityWithAttribute(hass, 'sensor', 'containers') ?? 'sensor.docker_containers',
      stats_entity: 'sensor.docker_container_stats',
    };
  }

  static styles = [
    boberStyles,
    iconStyles,
    nameStyles,
    css`
      ha-card.bober-card {
        padding: 8px 10px;
        min-height: 50px;
        box-sizing: border-box;
        cursor: pointer;
        border-color: rgba(0, 255, 156, 0.22);
        display: grid;
        grid-template-areas: 'i n' 'i details';
        grid-template-columns: 22px minmax(0, 1fr);
        grid-template-rows: min-content min-content;
        column-gap: 8px;
        row-gap: 1px;
        align-content: center;
      }
      ha-icon {
        grid-area: i;
        align-self: center;
        justify-self: center;
        color: var(--bober-green, #00ff9c);
      }
      .name {
        grid-area: n;
        align-self: end;
        font-size: 11.5px;
        font-weight: 600;
        letter-spacing: 0.08em;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }
      .details {
        grid-area: details;
        justify-self: start;
        align-self: start;
        max-width: 100%;
        font-size: 9.5px;
        line-height: 1.25;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }
    `,
  ];

  protected validateConfig(config: Partial<BoberRestartButtonConfig>): void {
    if (!config.containers_entity) throw new Error('containers_entity is required');
    if (!config.stats_entity) throw new Error('stats_entity is required');
  }

  protected watchedEntities(): string[] {
    return [this.config.containers_entity, this.config.stats_entity];
  }

  protected defaultActions(): { hold_action: ActionConfig } {
    return { hold_action: { action: 'more-info', entity: this.config.containers_entity } };
  }

  protected cardStyle(): Record<string, string> {
    const c = this.config;
    return c.border_color ? { 'border-color': c.border_color } : {};
  }

  getCardSize(): number {
    return 1;
  }

  getGridOptions(): { columns: number | 'full'; rows: number | 'auto' } {
    return { columns: 6, rows: 1 };
  }

  /** `container_name`, else the `name` in the tap action's data. */
  private containerName(): string {
    const c = this.config;
    const data: unknown = c.tap_action?.data;
    return c.container_name || (isItem(data) ? (str(data.name) ?? '') : '');
  }

  protected renderBody(): TemplateResult {
    const c = this.config;
    const d = containerDetails(
      this.containerName(),
      attributeOf(this.hass, c.containers_entity, 'containers'),
      attributeOf(this.hass, c.stats_entity, 'containers'),
      this.hass,
    );
    const style: Record<string, string> = c.icon_color ? { color: c.icon_color } : {};
    return html`${renderIcon(c.icon || 'mdi:restart', 18, { placeholder: true, style })}
      <span class="name">${c.name ?? ''}</span>
      <span class="details"
        ><span class=${d.cls}>${d.text}</span><span class="d">${d.sub}</span></span
      >`;
  }
}

registerCard(
  {
    type: 'bober-terminal-restart-button',
    name: 'Bober Restart Button',
    description: 'Container restart button with live state, cpu, memory and uptime',
  },
  BoberRestartButtonCard,
  DOCS_URL,
);
