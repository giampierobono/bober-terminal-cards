import { ButtonCardLogic } from 'bober-core/cards/button';
import { renderIcon } from 'bober-core/icon';
import { registerCard } from 'bober-core/register';
import { css, html, type TemplateResult } from 'lit';

import { DOCS_URL } from '../shared/docs';
import { boberStyles, iconStyles, nameStyles } from '../shared/styles';

// Only for the docs test's glob; Task 8 points that test at bober-core and drops this.
export { CONFIG_KEYS } from 'bober-core/cards/button';

/** Big touch button; lights up while its entity is on. */
export class BoberButtonCard extends ButtonCardLogic {
  static cardType = 'bober-terminal-button';

  static styles = [
    boberStyles,
    iconStyles,
    nameStyles,
    css`
      /* Like wall_button, it fills its grid cell (BoberBaseCard.fillsCell). */
      ha-card.bober-card {
        padding: 8px 14px;
        cursor: pointer;
        display: grid;
        grid-template-columns: 40px minmax(0, 1fr);
        column-gap: 12px;
        align-items: center;
      }
      ha-card.lit {
        border-color: rgba(0, 255, 156, 0.8);
        background:
          radial-gradient(120% 140% at 0% 0%, rgba(0, 255, 156, 0.22), transparent 60%), #04080a;
      }
      ha-icon {
        color: var(--bober-green, #00ff9c);
        justify-self: center;
      }
      .name {
        font-size: 18px;
        letter-spacing: 0.1em;
      }
      /* wall_button_small: the original's two auto rows share the free height
         equally while the icon adds no height, so the icon row gets half the
         free space and the name is centred in the rest. The same split as
         fr rows: icon 2fr, 6px gap, 1fr, name, 1fr. In a fixed-height cell
         the rows can shrink to 0 and the glyph shrinks with its row (it is
         sized from the row height, at most 30px); with no fixed height the
         icon's 30px intrinsic height sizes the rows, so it stays visible. */
      ha-card.small {
        grid-template-columns: minmax(0, 1fr);
        grid-template-rows: minmax(0, 2fr) 6px minmax(0, 1fr) auto minmax(0, 1fr);
        justify-items: center;
      }
      ha-card.small > :first-child {
        grid-row: 1;
      }
      ha-card.small ha-icon {
        --mdc-icon-size: min(30px, 100%);
        display: flex;
        align-items: center;
        justify-content: center;
        align-self: stretch;
        contain: size;
        contain-intrinsic-size: 30px 30px;
        width: 30px;
        height: auto;
      }
      ha-card.small .name {
        grid-row: 4;
        justify-self: center;
        font-size: 15px;
        white-space: normal;
        text-align: center;
        line-height: 1.2;
      }
    `,
  ];

  protected cardClass(): string {
    return `${this.lit ? 'lit' : ''} ${this.small ? 'small' : ''}`;
  }

  protected renderBody(): TemplateResult {
    const c = this.config;
    const style: Record<string, string> = c.icon_color ? { color: c.icon_color } : {};
    return html`${renderIcon(c.icon, this.small ? 30 : 34, { placeholder: true, style })}
      <span class="name ${this.small ? '' : 'ell'}">${c.name}</span>`;
  }
}

registerCard(
  {
    type: 'bober-terminal-button',
    name: 'Bober Button',
    description: 'Large or small touch button that lights up while on',
  },
  BoberButtonCard,
  DOCS_URL,
);
