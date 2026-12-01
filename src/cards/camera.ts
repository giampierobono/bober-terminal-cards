import { CameraCardLogic, type CameraPtz } from 'bober-core/cards/camera';
import { formatClock } from 'bober-core/format';
import { press } from 'bober-core/press';
import { registerCard } from 'bober-core/register';
import { css, html, nothing, type TemplateResult } from 'lit';

import { DOCS_URL } from '../shared/docs';
import { boberStyles, panelStyles } from '../shared/styles';

// Only for the docs test's glob; Task 8 points that test at bober-core and drops this.
export { CONFIG_KEYS } from 'bober-core/cards/camera';

const PTZ_BUTTONS: { key: keyof CameraPtz; icon: string; title: string }[] = [
  { key: 'left', icon: '◀', title: 'pan left' },
  { key: 'up', icon: '▲', title: 'tilt up' },
  { key: 'down', icon: '▼', title: 'tilt down' },
  { key: 'right', icon: '▶', title: 'pan right' },
];

/** Hides a theme's card-mod `::before` overlay on the inner ha-card (the source's card_mod did too). */
export const INNER_CARD_MOD = 'ha-card::before { display: none; }';

/**
 * Live camera stream with a HUD (REC / OFFLINE, label, clock, name, state) and
 * an optional pan/tilt pad. The stream is Home Assistant's own `picture-entity`
 * card, created once and only fed `hass` afterwards; the HUD re-renders beside
 * it without touching it.
 */
export class BoberCameraCard extends CameraCardLogic {
  static cardType = 'bober-terminal-camera';

  static styles = [
    boberStyles,
    panelStyles,
    css`
      ha-card.camera {
        padding: 8px;
      }
      .view {
        position: relative;
        min-width: 0;
      }
      /* The picture-entity card's own ha-card, restyled as the source's card_mod
         did (no border or shadow, 4px radius, black) through the variables ha-card reads. */
      .cam {
        --ha-card-border-width: 0;
        --ha-card-border-radius: 4px;
        --ha-card-box-shadow: none;
        --ha-card-background: #000;
        min-width: 0;
        border-radius: 4px;
        overflow: hidden;
        background: #000;
      }
      .placeholder {
        aspect-ratio: 16 / 9;
      }
      .hud {
        position: absolute;
        inset: 0;
        pointer-events: none;
        z-index: 3;
        font-size: 10px;
        letter-spacing: 0.14em;
        color: var(--bober-bright, #e6fff3);
        text-shadow:
          0 0 4px #000,
          0 0 2px #000;
      }
      .top,
      .bottom {
        position: absolute;
        left: 12px;
        right: 12px;
        display: flex;
        justify-content: space-between;
        gap: 8px;
      }
      .top {
        top: 10px;
      }
      .clock {
        white-space: nowrap;
      }
      .bottom {
        bottom: 10px;
        color: rgba(230, 255, 243, 0.7);
      }
      .corner {
        position: absolute;
        width: 18px;
        height: 18px;
        border: 0 solid var(--bober-green, #00ff9c);
        filter: drop-shadow(0 0 3px var(--bober-green, #00ff9c));
      }
      .hud.down .corner {
        border-color: var(--bober-red, #ff3b5c);
        filter: drop-shadow(0 0 3px var(--bober-red, #ff3b5c));
      }
      .corner.tl {
        top: 4px;
        left: 4px;
        border-top-width: 2px;
        border-left-width: 2px;
      }
      .corner.tr {
        top: 4px;
        right: 4px;
        border-top-width: 2px;
        border-right-width: 2px;
      }
      .corner.bl {
        bottom: 4px;
        left: 4px;
        border-bottom-width: 2px;
        border-left-width: 2px;
      }
      .corner.br {
        bottom: 4px;
        right: 4px;
        border-bottom-width: 2px;
        border-right-width: 2px;
      }
      .nosig {
        position: absolute;
        inset: 0;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        gap: 4px;
        font-size: 16px;
        letter-spacing: 0.3em;
        background:
          repeating-linear-gradient(0deg, rgba(255, 255, 255, 0.03) 0 2px, transparent 2px 4px),
          radial-gradient(circle, rgba(255, 59, 92, 0.08), rgba(0, 0, 0, 0.85));
      }
      .nosig .d {
        font-size: 10px;
      }
      .ptz {
        display: grid;
        grid-template-columns: auto repeat(4, minmax(0, 1fr));
        align-items: center;
        gap: 8px;
        margin-top: 8px;
      }
      .ptz > .d {
        font-size: 10px;
        letter-spacing: 0.18em;
      }
    `,
  ];

  protected cardClass(): string {
    return 'camera';
  }

  /**
   * Hides a theme's card-mod `::before` overlay on the inner ha-card. Only read when
   * card-mod is installed, which is also the only way a theme (e.g. Bober Terminal's
   * card-mod-card) puts scanlines on this inner ha-card; the outer card already draws its own.
   */
  protected innerCardMod(): string {
    return INNER_CARD_MOD;
  }

  private renderHud(): TemplateResult {
    const c = this.config;
    const { live, state: st, name } = this.model();
    const d = new Date();
    return html`<div class="hud ${live ? '' : 'down'}">
      <span class="corner tl"></span><span class="corner tr"></span><span class="corner bl"></span
      ><span class="corner br"></span>
      <div class="top">
        <span
          >${
            live ? html`<span class="r blink">●</span> REC` : html`<span class="d">○</span> OFFLINE`
          }
          · ${c.label ?? 'CAM'}</span
        >
        <span class="clock">${formatClock(this.hass, d, true)}</span>
      </div>
      ${
        live
          ? nothing
          : html`<div class="nosig">
              <span class="r alarm">NO SIGNAL</span><span class="d">${st}</span>
            </div>`
      }
      <div class="bottom"><span>${name.toUpperCase()}</span><span>${st.toUpperCase()}</span></div>
    </div>`;
  }

  private renderPtz(): TemplateResult | typeof nothing {
    const z = this.config.ptz;
    if (!z) return nothing;
    return html`<div class="ptz">
      <span class="d">PTZ</span>
      ${PTZ_BUTTONS.map(({ key, icon, title }) => {
        const btn = this.ptzButton(key);
        if (!btn) return html`<span></span>`;
        const { id, disabled: dead } = btn;
        return html`<button
          class="btn"
          title=${title}
          aria-label=${title}
          ?disabled=${dead}
          ${press({ tap: () => this.pressPtz(id) })}
        >
          ${icon}
        </button>`;
      })}
    </div>`;
  }

  protected renderBody(): TemplateResult {
    return html`<div class="view">
        <div class="cam" data-bober-own-action>
          ${this.inner ?? html`<div class="placeholder"></div>`}
        </div>
        ${this.renderHud()}
      </div>
      ${this.renderPtz()}`;
  }
}

registerCard(
  {
    type: BoberCameraCard.cardType,
    name: 'Bober Camera',
    description: 'Live camera with a HUD and an optional pan/tilt pad',
  },
  BoberCameraCard,
  DOCS_URL,
);
