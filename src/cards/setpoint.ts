import { SetpointCardLogic, type SetpointVerdict } from 'bober-core/cards/setpoint';
import { levelClass } from 'bober-core/format';
import { registerCard } from 'bober-core/register';
import { css, html, nothing, type TemplateResult } from 'lit';

import { DOCS_URL } from '../shared/docs';
import { LEVEL_COLOR, renderTitle } from '../shared/panel';
import { boberStyles, panelStyles } from '../shared/styles';

// Only for the docs test's glob; Task 8 points that test at bober-core and drops this.
export { CONFIG_KEYS } from 'bober-core/cards/setpoint';

export const VERDICT_TEXT: Record<SetpointVerdict, string> = {
  'no-data': 'NO DATA',
  'no-target': 'NO TARGET',
  'on-target': 'ON TARGET',
  above: 'ABOVE TARGET',
  below: 'BELOW TARGET',
};

/** Value against a setpoint on a 0–100% scale with a tolerance band. Read-only. */
export class BoberSetpointCard extends SetpointCardLogic {
  static cardType = 'bober-terminal-setpoint';

  static styles = [
    boberStyles,
    panelStyles,
    css`
      .sp-top {
        display: flex;
        align-items: flex-end;
        justify-content: space-between;
        gap: 10px;
        flex-wrap: wrap;
      }
      .sp-label {
        font-size: 10px;
        letter-spacing: 0.2em;
      }
      .sp-cur {
        font-size: clamp(30px, 6vw, 46px);
        font-weight: 700;
        line-height: 1;
      }
      .sp-cur .d {
        font-size: 14px;
      }
      .sp-side {
        text-align: right;
      }
      .sp-tgt {
        font-size: 22px;
        font-weight: 700;
      }
      .sp-tgt .d {
        font-size: 11px;
      }
      .sp-range {
        font-size: 10px;
      }
      .sp-foot {
        display: flex;
        justify-content: space-between;
        font-size: 10px;
      }
      .sp-verdict {
        letter-spacing: 0.18em;
      }
    `,
  ];

  protected renderBody(): TemplateResult {
    const c = this.config;
    const m = this.model();
    const { level, unit } = m;
    const col = LEVEL_COLOR[level];
    const cls = levelClass(level);
    return html`${renderTitle(c.title ?? 'SETPOINT', c.source)}
      <div class="sp-top">
        <div>
          <div class="sp-label d">CURRENT</div>
          <div class="sp-cur ${cls}">${m.valueText ?? '--'}<span class="d"> ${unit}</span></div>
        </div>
        <div class="sp-side">
          <div class="sp-label d">TARGET</div>
          <div class="sp-tgt c">${m.targetText ?? '--'}<span class="d"> ${unit}</span></div>
          ${m.range ? html`<div class="sp-range d">${m.range.lowText}–${m.range.highText}</div>` : nothing}
        </div>
      </div>
      <div class="scale">
        ${
          m.band === null
            ? nothing
            : html`<div class="band" style="left: ${m.band.left}%; width: ${m.band.width}%"></div>
                <div class="tgt c" style="left: ${m.targetPos}%">▼ ${m.targetText}</div>`
        }
        ${
          m.valuePos === null
            ? nothing
            : html`<div class="fill" style="width: ${m.valuePos}%; background: ${col}"></div>
                <div
                  class="mark"
                  style="left: ${m.valuePos}%; background: ${col}; box-shadow: 0 0 8px ${col}"
                ></div>`
        }
      </div>
      <div class="sp-foot d">
        <span class="sp-lo">${m.minText}</span>
        <span class="sp-verdict ${cls} ${level === 'bad' ? 'alarm' : ''}"
          >● ${VERDICT_TEXT[m.verdict]}</span
        >
        <span class="sp-hi">${m.maxText}</span>
      </div>`;
  }
}

registerCard(
  {
    type: BoberSetpointCard.cardType,
    name: 'Bober Setpoint',
    description: 'A value against its target on a scale with a tolerance band',
  },
  BoberSetpointCard,
  DOCS_URL,
);
