import { ClockCardLogic } from 'bober-core/cards/clock';
import { renderMarkup } from 'bober-core/markup';
import { registerCard } from 'bober-core/register';
import { css, html, nothing, type TemplateResult } from 'lit';

import { DOCS_URL } from '../shared/docs';
import { boberStyles } from '../shared/styles';

// Only for the docs test's glob; Task 8 points that test at bober-core and drops this.
export { CONFIG_KEYS } from 'bober-core/cards/clock';

/**
 * Wall-tablet clock: the time, the date and a free-form `body` (weather and
 * indoor lines), plus a full-screen night overlay while `night_entity` is `on`.
 */
export class BoberClockCard extends ClockCardLogic {
  static cardType = 'bober-terminal-clock';

  static styles = [
    boberStyles,
    css`
      /* The night overlay is position: fixed in this shadow root: containment
         on the host or ha-card would make them its containing block and trap it. */
      :host {
        content-visibility: visible;
        contain: none;
      }
      ha-card {
        content-visibility: visible;
        contain: none;
        overflow: visible;
      }
      .wrap {
        display: flex;
        flex-direction: column;
        justify-content: space-between;
        height: 100%;
        min-height: 300px;
        /* The size container lives here, never on the host or ha-card (see above). */
        container-type: inline-size;
      }
      .time {
        font-size: clamp(36px, min(6.5vw, 30cqw), 110px);
        font-weight: 700;
        line-height: 1;
        letter-spacing: -0.02em;
      }
      .date {
        font-size: 22px;
        margin-top: 8px;
        text-transform: uppercase;
        letter-spacing: 0.12em;
      }
      .body {
        font-size: 22px;
        line-height: 1.5;
      }
      .night {
        position: fixed;
        inset: 0;
        z-index: 1000;
        background: #000;
        display: flex;
        align-items: center;
        justify-content: center;
        cursor: pointer;
        /* Outside ha-card: nothing to inherit the terminal font from. */
        font-family: var(
          --bober-font,
          'JetBrains Mono',
          'Fira Code',
          'Cascadia Code',
          ui-monospace,
          SFMono-Regular,
          Menlo,
          Consolas,
          monospace
        );
      }
      .night-time {
        font-size: 120px;
        color: #1d3a2e;
        font-weight: 700;
        line-height: 1.45;
        text-shadow: none;
      }
    `,
  ];

  /**
   * The overlay is a sibling of `ha-card`, like the header sweep: outside the
   * card's overflow and its tap/hold target.
   */
  protected render(): TemplateResult {
    // This layout keeps the overlay's whitespace text nodes as they were.
    // prettier-ignore
    const night =
      this.showNight()
        ? html`<div
            class="night"
            role="button"
            tabindex="0"
            aria-label="Hide the night screen for a minute"
            data-bober-own-action
            @click=${this.onNightClick}
            @keydown=${this.onNightKey}
          >
            <div class="night-time">${this.timeText()}</div>
          </div>`
        : nothing;
    return html`${super.render()}${night}`;
  }

  protected renderBody(): TemplateResult {
    const body = this.hasBody()
      ? html`<div class="body">${renderMarkup(this.bodyText())}</div>`
      : nothing;
    return html`<div class="wrap">
      <div>
        <div class="g time">${this.timeText()}</div>
        <div class="c date">${this.dateText()}</div>
      </div>
      ${body}
    </div>`;
  }
}

registerCard(
  {
    type: BoberClockCard.cardType,
    name: 'Bober Clock',
    description: 'Wall clock with date, a templated body and a full-screen night overlay',
  },
  BoberClockCard,
  DOCS_URL,
);
