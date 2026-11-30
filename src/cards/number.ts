import { fireMoreInfo } from 'bober-core/actions';
import { NumberCardLogic } from 'bober-core/cards/number';
import { press } from 'bober-core/press';
import { registerCard } from 'bober-core/register';
import { css, html, nothing, type TemplateResult } from 'lit';

import { DOCS_URL } from '../shared/docs';
import { boberStyles, nameStyles, panelStyles } from '../shared/styles';

// Only for the docs test's glob; Task 8 points that test at bober-core and drops this.
export { CONFIG_KEYS } from 'bober-core/cards/number';

/** Stepper for `number` / `input_number`: minus, value, plus; tap the value for more-info. */
export class BoberNumberCard extends NumberCardLogic {
  static cardType = 'bober-terminal-number';

  static styles = [
    boberStyles,
    nameStyles,
    panelStyles,
    css`
      ha-card.bober-card {
        padding: 9px 10px;
      }
      .head {
        font-size: 11px;
        letter-spacing: 0.12em;
        text-transform: uppercase;
        margin-bottom: 6px;
      }
      .step {
        display: grid;
        grid-template-columns: 44px minmax(0, 1fr) 44px;
        gap: 6px;
        align-items: stretch;
      }
      .step .btn {
        font-size: 16px;
        padding: 4px 0;
      }
      .step-val {
        display: grid;
        place-items: center;
        border: 1px dashed rgba(0, 255, 156, 0.2);
        border-radius: 4px;
        cursor: pointer;
        font-size: 15px;
        font-weight: 700;
        min-width: 0;
      }
      .unit {
        font-size: 10px;
        font-weight: 400;
      }
    `,
  ];

  protected renderBody(): TemplateResult {
    const m = this.model();
    if (!m) return html`<span class="r">NO ENTITY</span>`;
    const id = m.entityId;
    return html`<div class="head ell">
        <span class="w">${m.name}</span>
        ${m.range ? html`<span class="d"> · ${m.range.min}–${m.range.max}</span>` : nothing}
      </div>
      <div class="step">
        <button
          class="btn"
          ?disabled=${!m.canDecrease}
          ${press({ tap: () => this.stepBy(m, -m.step) })}
        >
          −
        </button>
        <div
          class="step-val ${m.valueText === null ? 'd' : 'c'}"
          ${press({ tap: () => fireMoreInfo(this, id) })}
        >
          ${m.valueText ?? '--'}${m.unit ? html`<span class="d unit">&nbsp;${m.unit}</span>` : nothing}
        </div>
        <button
          class="btn"
          ?disabled=${!m.canIncrease}
          ${press({ tap: () => this.stepBy(m, m.step) })}
        >
          +
        </button>
      </div>`;
  }
}

registerCard(
  {
    type: 'bober-terminal-number',
    name: 'Bober Number',
    description: 'Stepper for number and input_number entities',
  },
  BoberNumberCard,
  DOCS_URL,
);
