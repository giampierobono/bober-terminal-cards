import { fireMoreInfo } from 'bober-core/actions';
import { BoberBaseCard } from 'bober-core/base-card';
import {
  boolField,
  computeLabel,
  entityField,
  firstEntityOf,
  type HaConfigForm,
  textField,
} from 'bober-core/editor';
import { formatNumber } from 'bober-core/format';
import { press } from 'bober-core/press';
import { registerCard } from 'bober-core/register';
import { callService } from 'bober-core/services';
import type { HomeAssistant } from 'bober-core/types';
import { css, html, nothing, svg, type TemplateResult } from 'lit';

import { DOCS_URL } from '../shared/docs';
import { LEVEL_COLOR, renderTitle } from '../shared/panel';
import { boberStyles, panelStyles } from '../shared/styles';

export interface BoberVacuumConfig {
  type: string;
  entity?: string;
  title?: string;
  source?: string;
  battery_entity?: string | null;
  charging_entity?: string | null;
  locate?: boolean | null;
}

/** Every documented top-level option; `test/docs.test.ts` checks the card doc names each. */
export const CONFIG_KEYS = [
  'entity',
  'title',
  'source',
  'battery_entity',
  'charging_entity',
  'locate',
] as const satisfies readonly (keyof BoberVacuumConfig)[];

// The default of `T` must be `true`: a key missing from CONFIG_KEYS makes this a type error.
export type ConfigKeysComplete<
  T extends true = [
    Exclude<keyof BoberVacuumConfig, 'type' | (typeof CONFIG_KEYS)[number]>,
  ] extends [never]
    ? true
    : false,
> = T;

type Command = 'start' | 'pause' | 'dock' | 'stop';

export interface VacuumModel {
  cleaning: boolean;
  returning: boolean;
  docked: boolean;
  err: boolean;
  dead: boolean;
  /** Status colour (CSS colour string). */
  color: string;
  /** Battery colour: red up to 15, amber up to 35, green above, dim when unknown. */
  batteryColor: string;
  disabled: Record<Command, boolean>;
}

/** Everything the card derives from the vacuum state and the battery level. */
export function vacuumModel(state: string, battery: number | null): VacuumModel {
  const dead = state === 'unavailable' || state === 'unknown';
  const cleaning = state === 'cleaning' || state === 'mopping';
  const returning = state.includes('return');
  const docked = state === 'docked' || state === 'charging';
  const err = state === 'error' || state === 'problem';
  const color =
    dead || err
      ? LEVEL_COLOR.bad
      : cleaning
        ? LEVEL_COLOR.ok
        : returning
          ? 'var(--bober-cyan, #00e5ff)'
          : docked
            ? LEVEL_COLOR.ok
            : LEVEL_COLOR.warn;
  const batteryColor =
    battery === null || Number.isNaN(battery)
      ? LEVEL_COLOR.off
      : battery <= 15
        ? LEVEL_COLOR.bad
        : battery <= 35
          ? LEVEL_COLOR.warn
          : LEVEL_COLOR.ok;
  return {
    cleaning,
    returning,
    docked,
    err,
    dead,
    color,
    batteryColor,
    disabled: {
      start: dead || cleaning,
      pause: dead || (!cleaning && !returning),
      dock: dead || docked,
      stop: dead || docked,
    },
  };
}

/** Blip positions on the radar, in viewBox units. */
const BLIPS: [number, number][] = [
  [30, 34],
  [68, 28],
  [72, 64],
  [36, 70],
  [56, 44],
];

/** Gives every card instance its own gradient id (two radars on a page must not share one). */
let instances = 0;

/** Robot vacuum panel: radar, status, battery bars and start / pause / dock / stop buttons. */
export class BoberVacuumCard extends BoberBaseCard<BoberVacuumConfig> {
  static getConfigForm(): HaConfigForm {
    return {
      schema: [
        { name: 'entity', selector: { entity: { domain: 'vacuum' } } },
        textField('title'),
        textField('source'),
        entityField('battery_entity'),
        entityField('charging_entity'),
        boolField('locate'),
      ],
      computeLabel,
    };
  }

  static getStubConfig(hass: HomeAssistant): Record<string, unknown> {
    const entity = firstEntityOf(hass, ['vacuum']);
    return { type: 'custom:bober-terminal-vacuum', entity: entity ?? 'vacuum.example' };
  }

  static styles = [
    boberStyles,
    panelStyles,
    css`
      .link {
        cursor: pointer;
      }
      .link:hover {
        color: var(--bober-cyan, #00e5ff);
      }
      /* Stays inline like the original (its baseline gap is part of the height). */
      svg.radar {
        width: 100%;
      }
      .sweep {
        transform-box: view-box;
        transform-origin: 50px 50px;
        animation: bober-spin var(--spin, 3s) linear infinite;
      }
      .label {
        font-size: 10px;
        letter-spacing: 0.2em;
      }
      .status {
        font-size: clamp(18px, 3vw, 26px);
        font-weight: 700;
        letter-spacing: 0.06em;
      }
      .chg {
        font-size: 10px;
        letter-spacing: 0.14em;
        margin-top: 6px;
      }
      .seg {
        margin-top: 12px;
        --bober-seg-min: 76px;
      }
    `,
  ];

  /** Unique per instance; used by the `<linearGradient id>` and its `url(#…)`. */
  private readonly gradientId = `bober-sweep-${++instances}`;

  getCardSize(): number {
    return 4;
  }

  getGridOptions(): { columns: number | 'full'; rows: number | 'auto' } {
    return { columns: 12, rows: 'auto' };
  }

  protected watchedEntities(): string[] {
    const c = this.config;
    return [c.entity, c.battery_entity, c.charging_entity].filter((id): id is string => !!id);
  }

  private renderRadar(m: VacuumModel): TemplateResult {
    const col = m.color;
    const moving = m.cleaning || m.returning;
    const ring = (r: number, extra: string): TemplateResult =>
      svg`<circle cx="50" cy="50" r=${r} style="fill: none; stroke: ${col}; ${extra}"></circle>`;
    const axis = (x1: number, y1: number, x2: number, y2: number): TemplateResult =>
      svg`<line x1=${x1} y1=${y1} x2=${x2} y2=${y2}
        style="stroke: ${col}; stroke-opacity: 0.18; stroke-width: 0.5"></line>`;
    return html`<svg
      class="radar"
      viewBox="0 0 100 100"
      style="filter: drop-shadow(0 0 6px color-mix(in srgb, ${col} 40%, transparent))"
    >
      ${svg`<defs>
        <linearGradient id=${this.gradientId} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" style="stop-color: ${col}; stop-opacity: 0"></stop>
          <stop offset="1" style="stop-color: ${col}; stop-opacity: 0.45"></stop>
        </linearGradient>
      </defs>`}
      ${ring(46, 'stroke-opacity: 0.5; stroke-width: 1')}
      ${ring(31, 'stroke-opacity: 0.25; stroke-width: 0.6; stroke-dasharray: 2 2')}
      ${ring(16, 'stroke-opacity: 0.25; stroke-width: 0.6; stroke-dasharray: 2 2')}
      ${axis(4, 50, 96, 50)} ${axis(50, 4, 50, 96)}
      ${
        moving
          ? svg`<g class="sweep" style="--spin: ${m.cleaning ? 3 : 1.6}s">
            <path
              d="M50 50 L50 4 A46 46 0 0 1 89.8 27 Z"
              style="fill: url(#${this.gradientId})"
            ></path>
            <line x1="50" y1="50" x2="89.8" y2="27" style="stroke: ${col}; stroke-width: 1"></line>
          </g>`
          : nothing
      }
      ${
        moving
          ? BLIPS.map(
              ([x, y], i) =>
                svg`<circle
                class="blink"
                cx=${x}
                cy=${y}
                r="1.6"
                style="fill: ${col}; animation-delay: ${i * 0.37}s"
              ></circle>`,
            )
          : nothing
      }
      ${
        m.docked
          ? svg`<g class="dock">
            <rect
              x="38"
              y="74"
              width="24"
              height="12"
              rx="2"
              style="fill: none; stroke: ${col}; stroke-width: 1"
            ></rect>
            <text
              x="50"
              y="83"
              text-anchor="middle"
              font-size="6"
              style="fill: ${col}; font-family: inherit"
            >
              DOCK
            </text>
            <circle cx="50" cy="66" r="7" style="fill: #04080a; stroke: ${col}; stroke-width: 1.4"></circle>
            <circle cx="50" cy="66" r="2" style="fill: ${col}"></circle>
          </g>`
          : svg`<circle cx="50" cy="50" r="7" style="fill: #04080a; stroke: ${col}; stroke-width: 1.4"></circle>
          <circle cx="50" cy="50" r="2" style="fill: ${col}"></circle>`
      }
    </svg>`;
  }

  protected renderBody(): TemplateResult {
    const c = this.config;
    const s = this.stateObj();
    if (!c.entity || !s) return html`<span class="r">NO ENTITY</span>`;
    const id = c.entity;
    const raw = c.battery_entity
      ? this.stateObj(c.battery_entity)?.state
      : s.attributes.battery_level;
    const parsed =
      typeof raw === 'string' || typeof raw === 'number' ? parseFloat(String(raw)) : NaN;
    const bat = Number.isNaN(parsed) ? null : parsed;
    const m = vacuumModel(s.state, bat);
    const chg = this.stateObj(c.charging_entity)?.state ?? '';
    const label = m.dead ? 'OFFLINE' : s.state.replace(/_/g, ' ').toUpperCase();
    const lit = bat === null ? 0 : Math.round(bat / 10);
    const run = (service: string, off: boolean): { tap: () => void } => ({
      tap: () => {
        if (!off) callService(this.hass, 'vacuum', service, { entity_id: id });
      },
    });
    const button = (txt: string, service: string, off: boolean, on = false): TemplateResult =>
      html`<button class="btn ${on ? 'on' : ''}" ?disabled=${off} ${press(run(service, off))}>
        ${txt}
      </button>`;
    const d = m.disabled;
    return html`${renderTitle(
        c.title ?? 'RADAR',
        html`<span class="link" ${press({ tap: () => fireMoreInfo(this, id) })}
          >${c.source || id} ⋯</span
        >`,
      )}
      <div class="panel">
        <div>${this.renderRadar(m)}</div>
        <div style="min-width: 0">
          <div class="d label">STATUS</div>
          <div
            class="ell status ${m.err || m.dead ? 'alarm' : ''}"
            style="color: ${m.color}; text-shadow: 0 0 8px color-mix(in srgb, ${m.color} 50%, transparent)"
          >
            ${label}
          </div>
          <div class="d label" style="margin-top: 10px">
            BATTERY
            <span style="color: ${m.batteryColor}"
              >${bat === null ? '--' : `${formatNumber(this.hass, Math.round(bat), 0)}%`}</span
            >
          </div>
          <div class="bars">
            ${Array.from(
              { length: 10 },
              (_, i) =>
                html`<i
                  class=${i < lit ? 'on' : ''}
                  style=${
                    i < lit
                      ? `background: ${m.batteryColor}; border-color: ${m.batteryColor}; box-shadow: 0 0 6px color-mix(in srgb, ${m.batteryColor} 60%, transparent)`
                      : ''
                  }
                ></i>`,
            )}
          </div>
          ${chg ? html`<div class="d ell chg">${chg.toUpperCase()}</div>` : nothing}
        </div>
      </div>
      <div class="seg">
        ${button('▶ START', 'start', d.start, m.cleaning)}
        ${button('❚❚ PAUSE', 'pause', d.pause, s.state === 'paused')}
        ${button('⌂ DOCK', 'return_to_base', d.dock, m.returning || m.docked)}
        ${button('■ STOP', 'stop', d.stop)}
        ${c.locate ? button('◎ LOCATE', 'locate', m.dead) : nothing}
      </div>`;
  }
}

registerCard(
  {
    type: 'bober-terminal-vacuum',
    name: 'Bober Vacuum',
    description: 'Robot vacuum panel with a radar, battery bars and control buttons',
  },
  BoberVacuumCard,
  DOCS_URL,
);
