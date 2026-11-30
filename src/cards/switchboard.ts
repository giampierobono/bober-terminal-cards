import {
  type LightExtra,
  type SwitchboardButtonModel,
  SwitchboardCardLogic,
  type SwitchboardRowModel,
} from 'bober-core/cards/switchboard';
import { press } from 'bober-core/press';
import { registerCard } from 'bober-core/register';
import { css, html, nothing, type TemplateResult } from 'lit';
import { styleMap } from 'lit/directives/style-map.js';

import { DOCS_URL } from '../shared/docs';
import { renderTitle } from '../shared/panel';
import { boberStyles, panelStyles } from '../shared/styles';

// Only for the docs test's glob; Task 8 points that test at bober-core and drops this.
export { CONFIG_KEYS } from 'bober-core/cards/switchboard';

/** The look of a button: brightness (` 50%`) and colour (`rgb(r,g,b)`); empty strings otherwise. */
export function lightLook(b: LightExtra): { brightness: string; rgb: string } {
  return {
    brightness: b.brightnessText === null ? '' : ` ${b.brightnessText}%`,
    rgb: b.rgb ? `rgb(${b.rgb.join(',')})` : '',
  };
}

/** The look of a row tag: `● OFFLINE` in red, else `● STATE` in green. */
export function tagLook(tag: { offline: boolean; state: string }): { cls: string; text: string } {
  return tag.offline
    ? { cls: 'r', text: '● OFFLINE' }
    : { cls: 'g', text: `● ${tag.state.toUpperCase()}` };
}

/** Rows of toggle buttons: tap toggles, hold opens more-info; sensors are read-only indicators. */
export class BoberSwitchboardCard extends SwitchboardCardLogic {
  static cardType = 'bober-terminal-switchboard';

  static styles = [
    boberStyles,
    panelStyles,
    css`
      .sw-row {
        padding: 8px 0;
        border-bottom: 1px dashed rgba(0, 255, 156, 0.09);
      }
      .sw-head {
        display: flex;
        justify-content: space-between;
        gap: 8px;
        font-size: 11px;
        letter-spacing: 0.14em;
        margin-bottom: 6px;
      }
      .sw-tag {
        font-size: 10px;
      }
      .sw-seg {
        grid-template-columns: repeat(auto-fit, minmax(min(100%, var(--sw-min, 64px)), 1fr));
      }
      .btn.ro {
        border-style: dashed;
      }
      .btn.dead {
        text-decoration: line-through;
      }
      .sw-dot {
        display: inline-block;
        width: 7px;
        height: 7px;
        border-radius: 50%;
        margin-right: 5px;
        vertical-align: middle;
      }
    `,
  ];

  private renderButton(b: SwitchboardButtonModel): TemplateResult {
    const { brightness, rgb } = lightLook(b);
    return html`<button
      class="btn ${b.on ? 'on' : ''} ${b.dead ? 'dead' : ''} ${b.readOnly ? 'ro' : ''}"
      ?disabled=${b.dead}
      title=${b.entity}
      ${press({ tap: () => this.tapButton(b), hold: () => this.holdButton(b) })}
    >
      ${
        rgb
          ? html`<span
              class="sw-dot"
              style=${styleMap({ background: rgb, 'box-shadow': `0 0 4px ${rgb}` })}
            ></span>`
          : nothing
      }${b.label}${brightness}
    </button>`;
  }

  private renderRow(r: SwitchboardRowModel, min: string): TemplateResult {
    const look = r.tag ? tagLook(r.tag) : null;
    const tag = !look
      ? nothing
      : html`<span class="sw-tag"><span class=${look.cls}>${look.text}</span></span>`;
    return html`<div class="sw-row">
      <div class="sw-head">
        <span class="w ell">${r.label}</span>
        ${tag}
      </div>
      <div class="seg sw-seg" style=${styleMap({ '--sw-min': min })}>
        ${r.buttons.map((b) => this.renderButton(b))}
      </div>
    </div>`;
  }

  protected renderBody(): TemplateResult {
    const c = this.config;
    return html`${renderTitle(c.title ?? 'SWITCHBOARD', c.source)}
    ${this.rowModels().map((r) => this.renderRow(r, c.min ?? '64px'))}`;
  }
}

registerCard(
  {
    type: BoberSwitchboardCard.cardType,
    name: 'Bober Switchboard',
    description: 'Rows of toggle buttons; tap toggles, hold opens the entity',
  },
  BoberSwitchboardCard,
  DOCS_URL,
);
