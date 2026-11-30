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
import type { HassEntity, HomeAssistant } from 'bober-core/types';
import { css, html, nothing, svg, type TemplateResult } from 'lit';

import { DOCS_URL } from '../shared/docs';
import { LEVEL_COLOR, renderTitle } from '../shared/panel';
import { boberStyles, panelStyles } from '../shared/styles';

export interface BoberFanConfig {
  type: string;
  entity?: string;
  title?: string;
  source?: string;
  presets?: string[] | null;
  speeds?: boolean | null;
}

/** Every documented top-level option; `test/docs.test.ts` checks the card doc names each. */
export const CONFIG_KEYS = [
  'entity',
  'title',
  'source',
  'presets',
  'speeds',
] as const satisfies readonly (keyof BoberFanConfig)[];

// The default of `T` must be `true`: a key missing from CONFIG_KEYS makes this a type error.
export type ConfigKeysComplete<
  T extends true = [Exclude<keyof BoberFanConfig, 'type' | (typeof CONFIG_KEYS)[number]>] extends [
    never,
  ]
    ? true
    : false,
> = T;

export interface FanModel {
  on: boolean;
  dead: boolean;
  pct: number;
  /** Number of speed steps; 0 when the fan has no usable `percentage_step`. */
  n: number;
  /** Current speed step, 0..n. */
  lvl: number;
  preset: string;
  /** Seconds per turn, a two-decimal string (`4.5` when the fan is at 0%). */
  spinS: string;
  mode: string;
}

const stepOf = (s: HassEntity): number => Number(s.attributes.percentage_step) || 0;

/** Everything the card derives from a fan's state. */
export function fanModel(s: HassEntity, hass?: HomeAssistant): FanModel {
  const a = s.attributes;
  const on = s.state === 'on';
  const dead = s.state === 'unavailable' || s.state === 'unknown';
  const pct = Number(a.percentage) || 0;
  const step = stepOf(s);
  const n = step > 0 && step < 100 ? Math.round(100 / step) : 0;
  const lvl = n && pct ? Math.round(pct / step) : 0;
  const preset = typeof a.preset_mode === 'string' ? a.preset_mode : '';
  const spinS = pct ? (2.6 - (2.2 * pct) / 100).toFixed(2) : '4.5';
  const mode = !on
    ? '--'
    : preset
      ? preset.replace(/_/g, ' ').toUpperCase()
      : pct
        ? `MANUAL ${formatNumber(hass, pct, 0)}%`
        : 'ON';
  return { on, dead, pct, n, lvl, preset, spinS, mode };
}

/** The percentage the speed button of step `i` (1-based) asks for. */
export function speedPercent(i: number, step: number): number {
  return Math.round(Math.min(100, i * step));
}

const BLADE = 'M50 50 C 56 40, 64 30, 52 12 C 44 22, 42 36, 50 50 Z';
const BLADE_ANGLES = [0, 72, 144, 216, 288];

/** Fan panel: spinning rotor, status, mode, thrust bars, power, speed and preset buttons. */
export class BoberFanCard extends BoberBaseCard<BoberFanConfig> {
  static getConfigForm(): HaConfigForm {
    return {
      schema: [entityField(), textField('title'), textField('source'), boolField('speeds')],
      computeLabel,
      computeHelper: (s: { name: string }) =>
        s.name === 'entity' ? 'Presets are edited in YAML (use the code editor).' : undefined,
    };
  }

  static getStubConfig(hass: HomeAssistant): Record<string, unknown> {
    const entity = firstEntityOf(hass, ['fan']);
    return { type: 'custom:bober-terminal-fan', entity: entity ?? 'fan.example' };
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
      .rotor-box {
        position: relative;
      }
      /* The rings svg stays inline like the original (its baseline gap is part of the height). */
      .rotor-box svg {
        width: 100%;
      }
      .rotor-box .over {
        position: absolute;
        left: 0;
        top: 0;
        height: auto;
      }
      .rotor {
        position: absolute;
        left: 0;
        top: 0;
        width: 100%;
        aspect-ratio: 1;
      }
      .rotor svg {
        display: block;
        height: 100%;
      }
      .rotor.spin-on {
        will-change: transform;
        animation: bober-spin var(--spin, 2s) linear infinite;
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
      .mode {
        font-size: 15px;
        font-weight: 600;
      }
      .seg {
        margin-top: 12px;
      }
    `,
  ];

  /**
   * The spin the rotor's current animation started with. The negative delay is
   * computed once per start (off to on, or a new duration) and kept across
   * renders, so a re-render never restarts the phase.
   */
  private spin?: { spinS: string; delay: string };

  protected validateConfig(config: Partial<BoberFanConfig>): void {
    if (config.presets != null && !Array.isArray(config.presets)) {
      throw new Error('presets must be a list');
    }
  }

  getCardSize(): number {
    return 3;
  }

  getGridOptions(): { columns: number | 'full'; rows: number | 'auto' } {
    return { columns: 12, rows: 'auto' };
  }

  private call(service: string, entityId: string, extra: Record<string, unknown> = {}): void {
    callService(this.hass, 'fan', service, { entity_id: entityId, ...extra });
  }

  /** Animation delay for the current spin; computed when the spin starts or its duration changes. */
  private delayFor(on: boolean, spinS: string): string {
    if (!on) {
      this.spin = undefined;
      return '';
    }
    if (this.spin?.spinS !== spinS) {
      const phase = ((Date.now() / 1000) % Number(spinS)).toFixed(2);
      this.spin = { spinS, delay: `-${phase}s` };
    }
    return this.spin.delay;
  }

  private renderRotor(col: string, on: boolean, spinS: string): TemplateResult {
    const glow = `filter: drop-shadow(0 0 6px color-mix(in srgb, ${col} 53%, transparent))`;
    const delay = this.delayFor(on, spinS);
    const ink = `fill: ${col}; stroke: ${col}`;
    // Three stacked layers: rings, blades, hub. Only the blades layer turns, as a
    // whole (a compositor transform), so the glow is not repainted every frame.
    return html`<div class="rotor-box">
      <svg viewBox="0 0 100 100" style=${glow}>
        <circle
          cx="50"
          cy="50"
          r="47"
          style="fill: none; stroke: ${col}; stroke-opacity: 0.35; stroke-width: 1; stroke-dasharray: 2 3"
        />
        <circle
          cx="50"
          cy="50"
          r="42"
          style="fill: none; stroke: ${col}; stroke-opacity: 0.6; stroke-width: 1.2"
        />
      </svg>
      <div
        class="rotor ${on ? 'spin-on' : ''}"
        style="--spin: ${spinS}s;${delay ? ` animation-delay: ${delay};` : ''}"
      >
        <svg viewBox="0 0 100 100" style=${glow}>
          ${BLADE_ANGLES.map(
            (r) =>
              svg`<path
                d=${BLADE}
                transform="rotate(${r} 50 50)"
                style="${ink}; fill-opacity: 0.7; stroke-width: 0.6"
              ></path>`,
          )}
        </svg>
      </div>
      <svg class="over" viewBox="0 0 100 100" style=${glow}>
        <circle cx="50" cy="50" r="8" style="fill: #04080a; stroke: ${col}; stroke-width: 1.2" />
        <circle cx="50" cy="50" r="2.6" style="fill: ${col}" />
      </svg>
    </div>`;
  }

  protected renderBody(): TemplateResult {
    const c = this.config;
    const s = this.stateObj();
    if (!c.entity || !s) return html`<span class="r">NO ENTITY</span>`;
    const id = c.entity;
    const m = fanModel(s, this.hass);
    const { on, dead, n, lvl, preset } = m;
    const step = stepOf(s);
    const attr: unknown = s.attributes.preset_modes;
    // YAML may give numbers (`presets: [1, 2]`); Home Assistant wants text.
    const presets = (c.presets ?? (Array.isArray(attr) ? attr : [])).map(String);
    const col = dead ? LEVEL_COLOR.bad : on ? LEVEL_COLOR.ok : LEVEL_COLOR.off;
    const status = dead
      ? html`<span class="r alarm">OFFLINE</span>`
      : on
        ? html`<span class="g">ONLINE</span>`
        : html`<span class="d">STANDBY</span>`;
    const go = (fn: () => void): { tap: () => void } => ({
      tap: () => {
        if (!dead) fn();
      },
    });
    return html`${renderTitle(
        c.title ?? 'ROTOR',
        html`<span class="link" ${press({ tap: () => fireMoreInfo(this, id) })}
          >${c.source || id} ⋯</span
        >`,
      )}
      <div class="panel">
        <div>${this.renderRotor(col, on, m.spinS)}</div>
        <div style="min-width: 0">
          <div class="d label">STATUS</div>
          <div class="status">${status}</div>
          <div class="d label" style="margin-top: 8px">MODE</div>
          <div class="${on ? 'c' : 'd'} ell mode">${m.mode}</div>
          ${
            n
              ? html`<div class="d label" style="margin-top: 8px">
                    THRUST ${on && lvl ? `${lvl}/${n}` : ''}
                  </div>
                  <div class="bars">
                    ${Array.from(
                      { length: n },
                      (_, i) => html`<i class=${on && i < lvl ? 'on' : ''}></i>`,
                    )}
                  </div>`
              : nothing
          }
        </div>
      </div>
      <div class="seg">
        <button
          class="btn pwr ${on ? 'on' : ''}"
          ?disabled=${dead}
          ${press(go(() => this.call(on ? 'turn_off' : 'turn_on', id)))}
        >
          ⏻ ${on ? 'ON' : 'OFF'}
        </button>
        ${
          c.speeds !== false && n
            ? Array.from({ length: n }, (_, k) => k + 1).map(
                (i) =>
                  html`<button
                    class="btn ${on && !preset && lvl === i ? 'on' : ''}"
                    ?disabled=${dead}
                    ${press(
                      go(() => {
                        this.call('set_percentage', id, { percentage: speedPercent(i, step) });
                      }),
                    )}
                  >
                    ${'▮'.repeat(i)}
                  </button>`,
              )
            : nothing
        }
        ${presets.map(
          (p) =>
            html`<button
              class="btn ${on && preset === p ? 'on' : ''}"
              ?disabled=${dead}
              ${press(
                go(() => {
                  this.call('set_preset_mode', id, { preset_mode: p });
                }),
              )}
            >
              ${p.replace(/_/g, ' ')}
            </button>`,
        )}
      </div>`;
  }
}

registerCard(
  {
    type: 'bober-terminal-fan',
    name: 'Bober Fan',
    description: 'Fan panel with a spinning rotor, speed steps and presets',
  },
  BoberFanCard,
  DOCS_URL,
);
