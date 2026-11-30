import { ActionCardLogic } from 'bober-core/cards/action';
import { renderIcon } from 'bober-core/icon';
import { registerCard } from 'bober-core/register';
import { css, html, type TemplateResult } from 'lit';

import { DOCS_URL } from '../shared/docs';
import { boberStyles, iconStyles, nameStyles } from '../shared/styles';

// Only for the docs test's glob; Task 8 points that test at bober-core and drops this.
export { CONFIG_KEYS } from 'bober-core/cards/action';

/** Small command button: icon, name and a required tap action. */
export class BoberActionCard extends ActionCardLogic {
  static cardType = 'bober-terminal-action';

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
        grid-template-columns: 18px minmax(0, 1fr);
        column-gap: 8px;
        align-items: center;
      }
      ha-icon {
        color: var(--bober-red, #ff3b5c);
      }
    `,
  ];

  protected renderBody(): TemplateResult {
    const c = this.config;
    const style: Record<string, string> = c.icon_color ? { color: c.icon_color } : {};
    return html`${renderIcon(c.icon, 16, { placeholder: true, style })}
      <span class="name ell">${c.name}</span>`;
  }
}

registerCard(
  {
    type: 'bober-terminal-action',
    name: 'Bober Action',
    description: 'Small command button with icon and name',
  },
  BoberActionCard,
  DOCS_URL,
);
