import { fireMoreInfo } from 'bober-core/actions';
import { FanCardLogic, type FanModel, type FanStatus } from 'bober-core/cards/fan';
import { press } from 'bober-core/press';
import { registerCard } from 'bober-core/register';
import { css, html, nothing, svg, type TemplateResult } from 'lit';

import { DOCS_URL } from '../shared/docs';
import { LEVEL_COLOR, renderTitle } from '../shared/panel';
import { boberStyles, panelStyles } from '../shared/styles';

// Only for the docs test's glob; Task 8 points that test at bober-core and drops this.
export { CONFIG_KEYS } from 'bober-core/cards/fan';

const STATUS_LOOK: Record<FanStatus, { cls: string; text: string; color: string }> = {
  offline: { cls: 'r alarm', text: 'OFFLINE', color: LEVEL_COLOR.bad },
  on: { cls: 'g', text: 'ONLINE', color: LEVEL_COLOR.ok },
  standby: { cls: 'd', text: 'STANDBY', color: LEVEL_COLOR.off },
};

/** A preset as shown: underscores as spaces. */
const presetLabel = (p: string): string => p.replace(/_/g, ' ');

/** The mode line: `--` when off, the preset upper-cased, `MANUAL N%`, or `ON`. */
export function modeText(m: FanModel): string {
  switch (m.mode) {
    case 'off':
      return '--';
    case 'preset':
      return presetLabel(m.preset).toUpperCase();
    case 'manual':
      return `MANUAL ${m.pctText}%`;
    case 'on':
      return 'ON';
  }
}

/** Seconds per rotor turn, a two-decimal string (`4.5` when the fan is at 0%). */
export function spinSeconds(pct: number): string {
  return pct ? (2.6 - (2.2 * pct) / 100).toFixed(2) : '4.5';
}

const BLADE = 'M50 50 C 56 40, 64 30, 52 12 C 44 22, 42 36, 50 50 Z';
const BLADE_ANGLES = [0, 72, 144, 216, 288];

/** Fan panel: spinning rotor, status, mode, thrust bars, power, speed and preset buttons. */
export class BoberFanCard extends FanCardLogic {
  static cardType = 'bober-terminal-fan';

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
    const m = this.model();
    if (!m) return html`<span class="r">NO ENTITY</span>`;
    const id = m.entityId;
    const { on, dead, n, lvl, preset, presets } = m;
    const look = STATUS_LOOK[m.status];
    const col = look.color;
    const status = html`<span class=${look.cls}>${look.text}</span>`;
    return html`${renderTitle(
        c.title ?? 'ROTOR',
        html`<span class="link" ${press({ tap: () => fireMoreInfo(this, id) })}
          >${c.source || id} ⋯</span
        >`,
      )}
      <div class="panel">
        <div>${this.renderRotor(col, on, spinSeconds(m.pct))}</div>
        <div style="min-width: 0">
          <div class="d label">STATUS</div>
          <div class="status">${status}</div>
          <div class="d label" style="margin-top: 8px">MODE</div>
          <div class="${on ? 'c' : 'd'} ell mode">${modeText(m)}</div>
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
          ${press({ tap: () => this.togglePower(m) })}
        >
          ⏻ ${on ? 'ON' : 'OFF'}
        </button>
        ${
          m.speeds
            ? Array.from({ length: n }, (_, k) => k + 1).map(
                (i) =>
                  html`<button
                    class="btn ${on && !preset && lvl === i ? 'on' : ''}"
                    ?disabled=${dead}
                    ${press({ tap: () => this.setSpeed(m, i) })}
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
              ${press({ tap: () => this.setPreset(m, p) })}
            >
              ${presetLabel(p)}
            </button>`,
        )}
      </div>`;
  }
}

registerCard(
  {
    type: BoberFanCard.cardType,
    name: 'Bober Fan',
    description: 'Fan panel with a spinning rotor, speed steps and presets',
  },
  BoberFanCard,
  DOCS_URL,
);
