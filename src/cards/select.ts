import { fireMoreInfo } from 'bober-core/actions';
import { SelectCardLogic } from 'bober-core/cards/select';
import { press } from 'bober-core/press';
import { registerCard } from 'bober-core/register';
import { css, html, type TemplateResult } from 'lit';

import { DOCS_URL } from '../shared/docs';
import { boberStyles, nameStyles, panelStyles } from '../shared/styles';

// Only for the docs test's glob; Task 8 points that test at bober-core and drops this.
export { CONFIG_KEYS } from 'bober-core/cards/select';

/** Segmented selector for `select` / `input_select`: one button per option, the current one lit. */
export class BoberSelectCard extends SelectCardLogic {
  static cardType = 'bober-terminal-select';

  static styles = [
    boberStyles,
    nameStyles,
    panelStyles,
    css`
      ha-card.bober-card {
        padding: 10px 12px;
      }
      .head {
        display: flex;
        justify-content: space-between;
        gap: 8px;
        font-size: 11px;
        letter-spacing: 0.12em;
        text-transform: uppercase;
        margin-bottom: 8px;
      }
      .name {
        cursor: pointer;
      }
      .name:hover {
        color: var(--bober-cyan, #00e5ff);
      }
    `,
  ];

  protected renderBody(): TemplateResult {
    const m = this.model();
    if (!m) return html`<span class="r">NO ENTITY</span>`;
    const id = m.entityId;
    return html`<div class="head">
        <span class="name w ell" ${press({ tap: () => fireMoreInfo(this, id) })}>${m.name}</span>
        <span class=${m.dead ? 'r' : 'c'}>[ ${m.stateText.toUpperCase()} ]</span>
      </div>
      <div class="seg" style="--bober-seg-min: ${this.config.min ?? '52px'}">
        ${m.options.map(
          (o) =>
            html`<button
              class="btn ${o.current ? 'on' : ''}"
              ?disabled=${m.dead}
              ${press({ tap: () => this.choose(id, o.value) })}
            >
              ${o.text}
            </button>`,
        )}
      </div>`;
  }
}

registerCard(
  {
    type: 'bober-terminal-select',
    name: 'Bober Select',
    description: 'Segmented selector for select and input_select entities',
  },
  BoberSelectCard,
  DOCS_URL,
);
