import { ControlCardLogic } from 'bober-core/cards/control';
import { stateClass } from 'bober-core/format';
import { renderIcon } from 'bober-core/icon';
import { registerCard } from 'bober-core/register';
import { css, html, type TemplateResult } from 'lit';

import { DOCS_URL } from '../shared/docs';
import { boberStyles, iconStyles, nameStyles } from '../shared/styles';

// Only for the docs test's glob; Task 8 points that test at bober-core and drops this.
export { CONFIG_KEYS } from 'bober-core/cards/control';

/** Compact control row: icon, name and the bracketed current state. */
export class BoberControlCard extends ControlCardLogic {
  static cardType = 'bober-terminal-control';

  static styles = [
    boberStyles,
    iconStyles,
    nameStyles,
    css`
      ha-card.bober-card {
        padding: 9px 10px;
        min-height: 42px;
        box-sizing: border-box;
        cursor: pointer;
        display: grid;
        grid-template-columns: 18px minmax(5ch, 1fr) minmax(0, max-content);
        column-gap: 8px;
        align-items: center;
      }
      ha-icon.g {
        color: var(--bober-green, #00ff9c);
      }
      ha-icon.d {
        color: var(--bober-dim, #4f7a66);
      }
      ha-icon.c,
      ha-icon.r {
        color: var(--bober-cyan, #00e5ff);
      }
      .val {
        font-size: 11px;
        letter-spacing: 0.08em;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }
    `,
  ];

  protected renderBody(): TemplateResult {
    const m = this.model();
    const full = `${m.valueText.toUpperCase()}${m.unit ? ` ${m.unit}` : ''}`;
    const cls = stateClass(m.state);
    return html`${renderIcon(this.config.icon, 16, { cls, placeholder: true })}
      <span class="name ell">${m.name}</span>
      <span class="val ${cls}" title=${full}>[ ${full} ]</span>`;
  }
}

registerCard(
  {
    type: 'bober-terminal-control',
    name: 'Bober Control',
    description: 'Compact control with name and bracketed state',
  },
  BoberControlCard,
  DOCS_URL,
);
