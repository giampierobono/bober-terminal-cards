import { fireMoreInfo } from 'bober-core/actions';
import {
  VacuumCardLogic,
  type VacuumCommand,
  type VacuumFlags,
  type VacuumModel,
  type VacuumStatus,
} from 'bober-core/cards/vacuum';
import { press } from 'bober-core/press';
import { registerCard } from 'bober-core/register';
import { css, html, nothing, svg, type TemplateResult } from 'lit';

import { DOCS_URL } from '../shared/docs';
import { LEVEL_COLOR, renderTitle } from '../shared/panel';
import { boberStyles, panelStyles } from '../shared/styles';

// Only for the docs test's glob; Task 8 points that test at bober-core and drops this.
export { CONFIG_KEYS } from 'bober-core/cards/vacuum';

export const STATUS_COLOR: Record<VacuumStatus, string> = {
  offline: LEVEL_COLOR.bad,
  error: LEVEL_COLOR.bad,
  cleaning: LEVEL_COLOR.ok,
  returning: 'var(--bober-cyan, #00e5ff)',
  docked: LEVEL_COLOR.ok,
  other: LEVEL_COLOR.warn,
};

/** The status colour, and the battery colour: red up to 15, amber up to 35, green, dim. */
export function vacuumLook(m: VacuumFlags): { color: string; batteryColor: string } {
  return { color: STATUS_COLOR[m.status], batteryColor: LEVEL_COLOR[m.batteryLevel] };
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
export class BoberVacuumCard extends VacuumCardLogic {
  static cardType = 'bober-terminal-vacuum';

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

  private renderRadar(m: VacuumModel): TemplateResult {
    const col = vacuumLook(m).color;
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
    const m = this.model();
    if (!m) return html`<span class="r">NO ENTITY</span>`;
    const id = m.entityId;
    const { color, batteryColor } = vacuumLook(m);
    const bat = m.battery;
    const label = m.dead ? 'OFFLINE' : m.state.replace(/_/g, ' ').toUpperCase();
    const lit = bat === null ? 0 : Math.round(bat / 10);
    const run = (cmd: VacuumCommand): { tap: () => void } => ({
      tap: () => this.command(m, cmd),
    });
    const commandButton = (txt: string, cmd: VacuumCommand, on = false): TemplateResult =>
      html`<button class="btn ${on ? 'on' : ''}" ?disabled=${m.disabled[cmd]} ${press(run(cmd))}>
        ${txt}
      </button>`;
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
            style="color: ${color}; text-shadow: 0 0 8px color-mix(in srgb, ${color} 50%, transparent)"
          >
            ${label}
          </div>
          <div class="d label" style="margin-top: 10px">
            BATTERY
            <span style="color: ${batteryColor}"
              >${m.batteryText === null ? '--' : `${m.batteryText}%`}</span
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
                      ? `background: ${batteryColor}; border-color: ${batteryColor}; box-shadow: 0 0 6px color-mix(in srgb, ${batteryColor} 60%, transparent)`
                      : ''
                  }
                ></i>`,
            )}
          </div>
          ${m.charging ? html`<div class="d ell chg">${m.charging.toUpperCase()}</div>` : nothing}
        </div>
      </div>
      <div class="seg">
        ${commandButton('▶ START', 'start', m.cleaning)}
        ${commandButton('❚❚ PAUSE', 'pause', m.state === 'paused')}
        ${commandButton('⌂ DOCK', 'dock', m.returning || m.docked)}
        ${commandButton('■ STOP', 'stop')}
        ${m.locate ? commandButton('◎ LOCATE', 'locate') : nothing}
      </div>`;
  }
}

registerCard(
  {
    type: BoberVacuumCard.cardType,
    name: 'Bober Vacuum',
    description: 'Robot vacuum panel with a radar, battery bars and control buttons',
  },
  BoberVacuumCard,
  DOCS_URL,
);
