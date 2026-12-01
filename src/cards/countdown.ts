import {
  CountdownCardLogic,
  type CountdownModel,
  type CountdownRowModel,
  type CountdownStatus,
} from 'bober-core/cards/countdown';
import { press } from 'bober-core/press';
import { registerCard } from 'bober-core/register';
import { css, html, nothing, type TemplateResult } from 'lit';

import { DOCS_URL } from '../shared/docs';
import { LEVEL_COLOR, renderRing, renderTitle } from '../shared/panel';
import { boberStyles, panelStyles } from '../shared/styles';

// Only for the docs test's glob; Task 8 points that test at bober-core and drops this.
export { CONFIG_KEYS } from 'bober-core/cards/countdown';

/** Ring colour of each status. */
const STATUS_COLOR: Record<CountdownStatus, string> = {
  offline: LEVEL_COLOR.off,
  running: LEVEL_COLOR.warn,
  idle: LEVEL_COLOR.off,
  done: LEVEL_COLOR.ok,
};

export interface CountdownLook {
  color: string;
  /** The ring's big text: the time left, `OFF`, `IDLE` or `DONE`. */
  big: string;
  /** The ring's line under it, before the cut to 16 characters. */
  sub: string;
  /** The status line's text and colour class. */
  statusText: string;
  statusClass: 'r' | 'a' | 'g';
}

/** The terminal words and colours of a countdown model. */
export function countdownLook(m: CountdownModel): CountdownLook {
  const text = m.state.toUpperCase();
  switch (m.status) {
    case 'offline':
      return {
        color: STATUS_COLOR.offline,
        big: 'OFF',
        sub: 'NO SIGNAL',
        statusText: 'OFFLINE',
        statusClass: 'r',
      };
    case 'running':
      return {
        color: STATUS_COLOR.running,
        big: m.remainingText ?? '',
        sub: m.hours ? 'H:MM LEFT' : 'MIN LEFT',
        statusText: text,
        statusClass: 'a',
      };
    case 'idle':
      return {
        color: STATUS_COLOR.idle,
        big: 'IDLE',
        sub: text,
        statusText: text,
        statusClass: 'g',
      };
    case 'done':
      return {
        color: STATUS_COLOR.done,
        big: 'DONE',
        sub: text,
        statusText: text,
        statusClass: 'g',
      };
  }
}

/** Countdown ring: remaining time against the total, the device status and detail rows. */
export class BoberCountdownCard extends CountdownCardLogic {
  static cardType = 'bober-terminal-countdown';

  static styles = [
    boberStyles,
    panelStyles,
    css`
      .label {
        font-size: 10px;
        letter-spacing: 0.2em;
      }
      .status {
        font-size: clamp(16px, 2.6vw, 22px);
        font-weight: 700;
        letter-spacing: 0.06em;
        margin-bottom: 6px;
      }
      .kv-row {
        grid-template-columns: minmax(0, 1fr) auto;
        padding: 3px 2px;
        cursor: pointer;
      }
      .kv-row:hover {
        background: rgba(0, 255, 156, 0.05);
      }
      .lbl {
        letter-spacing: 0.12em;
      }
      .val {
        text-align: right;
      }
    `,
  ];

  private renderRow(r: CountdownRowModel): TemplateResult {
    return html`<div
      class="row kv-row"
      data-bober-own-action
      ${press({ tap: () => this.openRow(r.entity) })}
    >
      <span class="lbl d ell">${r.label}</span>
      <span class="val ${r.value === null ? 'd' : 'w'} ell"
        >${r.value === null ? '--' : r.value.toUpperCase()}${
          r.value !== null && r.unit ? html` <span class="d">${r.unit}</span>` : nothing
        }</span
      >
    </div>`;
  }

  protected renderBody(): TemplateResult {
    const c = this.config;
    const model = this.model();
    const look = countdownLook(model);
    const sub = look.sub.length > 16 ? `${look.sub.slice(0, 15)}…` : look.sub;
    return html`${renderTitle(c.title ?? 'TIMER', c.source)}
      <div class="panel">
        <div>
          ${renderRing({
            pct: model.pct,
            color: look.color,
            big: look.big,
            sub,
            bigSize: look.big.length > 4 ? 15 : 20,
            bigY: 54,
            subY: 67,
            subSize: 6.5,
            glowPx: 6,
          })}
        </div>
        <div style="min-width: 0">
          <div class="d label">STATUS</div>
          <div class="ell status">
            <span class=${look.statusClass}>${look.statusText}</span>
          </div>
          ${this.rows().map((r) => this.renderRow(r))}
        </div>
      </div>`;
  }
}

registerCard(
  {
    type: BoberCountdownCard.cardType,
    name: 'Bober Countdown',
    description: 'Countdown ring with the device status and detail rows',
  },
  BoberCountdownCard,
  DOCS_URL,
);
