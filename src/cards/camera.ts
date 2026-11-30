import { BoberBaseCard } from 'bober-core/base-card';
import {
  computeLabel,
  entityField,
  firstEntityOf,
  type HaConfigForm,
  textField,
} from 'bober-core/editor';
import { formatClock } from 'bober-core/format';
import { press } from 'bober-core/press';
import { registerCard } from 'bober-core/register';
import { callService } from 'bober-core/services';
import type { HomeAssistant } from 'bober-core/types';
import { css, html, nothing, type PropertyValues, type TemplateResult } from 'lit';

import { DOCS_URL } from '../shared/docs';
import { boberStyles, panelStyles } from '../shared/styles';

export interface CameraPtz {
  left?: string;
  right?: string;
  up?: string;
  down?: string;
}

export interface BoberCameraConfig {
  type: string;
  entity: string;
  label?: string;
  /** `aspect_ratio` of the stream, e.g. `16x9` (default), `4x3` or `56%`. */
  aspect?: string;
  /** `button.*` or `input_button.*` entities pressed by the pan/tilt pad. */
  ptz?: CameraPtz | null;
}

/** Every documented top-level option; `test/docs.test.ts` checks the card doc names each. */
export const CONFIG_KEYS = [
  'entity',
  'label',
  'aspect',
  'ptz',
] as const satisfies readonly (keyof BoberCameraConfig)[];

// The default of `T` must be `true`: a key missing from CONFIG_KEYS makes this a type error.
export type ConfigKeysComplete<
  T extends true = [
    Exclude<keyof BoberCameraConfig, 'type' | (typeof CONFIG_KEYS)[number]>,
  ] extends [never]
    ? true
    : false,
> = T;

/** The slice of a Lovelace card element that the camera card drives. */
interface InnerCard extends HTMLElement {
  hass?: HomeAssistant;
}

interface CardHelpers {
  createCardElement(config: Record<string, unknown>): InnerCard;
}

declare global {
  interface Window {
    /** Home Assistant's card helpers loader; absent outside Home Assistant. */
    loadCardHelpers?: () => Promise<CardHelpers>;
  }
}

const DEAD_STATES = ['unavailable', 'unknown', 'off'];

/** Whether a camera state means a live picture (anything but a dead state; `idle` is a working camera that is not streaming). */
export function cameraLive(state: string | undefined): boolean {
  return state !== undefined && !DEAD_STATES.includes(state);
}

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
export class BoberCameraCard extends BoberBaseCard<BoberCameraConfig> {
  static getConfigForm(): HaConfigForm {
    return {
      schema: [entityField(), textField('label'), textField('aspect')],
      computeLabel,
      computeHelper: (s: { name: string }) =>
        s.name === 'entity'
          ? 'The PTZ buttons are edited in YAML (use the code editor).'
          : undefined,
    };
  }

  static getStubConfig(hass: HomeAssistant): Record<string, unknown> {
    const entity = firstEntityOf(hass, ['camera']);
    return {
      type: 'custom:bober-terminal-camera',
      entity: entity ?? 'camera.example',
      label: 'CAM',
    };
  }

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

  /** The picture-entity card, once created. */
  private inner?: InnerCard;
  /** `entity|aspect` of the inner card that exists or is being created. */
  private innerKey?: string;
  /** Key whose loader rejected; not retried (nor warned again) until the key changes. */
  private failedKey?: string;

  protected validateConfig(config: Partial<BoberCameraConfig>): void {
    if (!config.entity || typeof config.entity !== 'string') {
      throw new Error('entity is required (a camera entity)');
    }
    const ptz = config.ptz as unknown;
    if (ptz != null && (typeof ptz !== 'object' || Array.isArray(ptz))) {
      throw new Error('ptz must be a map of left, right, up and down button entities');
    }
  }

  private ptz(): CameraPtz {
    return this.config.ptz ?? {};
  }

  protected watchedEntities(): string[] {
    const z = this.ptz();
    return [this.config.entity, z.left, z.right, z.up, z.down].filter(
      (id): id is string => typeof id === 'string' && id !== '',
    );
  }

  /** The HUD clock shows seconds. */
  protected tickMs(): number | null {
    return 1000;
  }

  protected cardClass(): string {
    return 'camera';
  }

  getCardSize(): number {
    return this.config.ptz ? 6 : 5;
  }

  getGridOptions(): { columns: number | 'full'; rows: number | 'auto' } {
    return { columns: 12, rows: 'auto' };
  }

  /**
   * The stream needs every `hass`, also those that skip the HUD render (no
   * watched entity changed), so it is forwarded before the base class decides.
   */
  protected shouldUpdate(changed: PropertyValues<this>): boolean {
    if (changed.has('hass') && this.inner) this.inner.hass = this.hass;
    return super.shouldUpdate(changed);
  }

  protected willUpdate(changed: PropertyValues<this>): void {
    super.willUpdate(changed);
    this.ensureInner();
  }

  private aspect(): string {
    return this.config.aspect || '16x9';
  }

  /** Creates the picture-entity card when the camera is live and there is none yet or its entity or aspect changed. */
  private ensureInner(): void {
    // An offline camera has no stream: opening one makes Home Assistant's stream element
    // reject `camera/capabilities` ("Camera not found"). Drop an existing card so its
    // stream stops; a later render with a live camera creates it again.
    if (!cameraLive(this.stateObj()?.state)) {
      this.inner = undefined;
      this.innerKey = undefined;
      this.failedKey = undefined;
      return;
    }
    const key = `${this.config.entity}|${this.aspect()}`;
    if (key === this.innerKey || key === this.failedKey) return;
    // Outside Home Assistant (tests, very old frontends) the placeholder stays;
    // the key is left unset so a later render retries.
    const load = window.loadCardHelpers;
    if (typeof load !== 'function') return;
    this.innerKey = key;
    this.failedKey = undefined;
    const config = {
      type: 'picture-entity',
      entity: this.config.entity,
      camera_view: 'live',
      show_name: false,
      show_state: false,
      aspect_ratio: this.aspect(),
      tap_action: { action: 'more-info' },
      // Only read when card-mod is installed, which is also the only way a theme
      // (e.g. Bober Terminal's card-mod-card) puts scanlines on this inner ha-card;
      // the outer card already draws its own.
      card_mod: { style: INNER_CARD_MOD },
    };
    load()
      .then((helpers) => {
        if (this.innerKey !== key) return; // superseded by a newer config
        const el = helpers.createCardElement(config);
        el.hass = this.hass;
        this.inner = el;
        this.requestUpdate();
      })
      .catch((err: unknown) => {
        if (this.innerKey === key) {
          this.innerKey = undefined;
          this.failedKey = key;
        }
        // eslint-disable-next-line no-console -- the stream has no UI for a failure other than staying black.
        console.warn('bober: camera stream card could not be created', err);
      });
  }

  private renderHud(): TemplateResult {
    const c = this.config;
    const e = this.stateObj();
    const st = e ? e.state : 'unavailable';
    const live = cameraLive(st);
    const d = new Date();
    const fn = e?.attributes.friendly_name;
    const name = typeof fn === 'string' && fn ? fn : c.entity;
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

  private pressPtz(id: string): void {
    const domain = id.startsWith('input_button.') ? 'input_button' : 'button';
    callService(this.hass, domain, 'press', { entity_id: id });
  }

  private renderPtz(): TemplateResult | typeof nothing {
    const z = this.config.ptz;
    if (!z) return nothing;
    return html`<div class="ptz">
      <span class="d">PTZ</span>
      ${PTZ_BUTTONS.map(({ key, icon, title }) => {
        const id = z[key];
        if (!id) return html`<span></span>`;
        const s = this.hass?.states[id];
        const dead = !s || s.state === 'unavailable';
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
    type: 'bober-terminal-camera',
    name: 'Bober Camera',
    description: 'Live camera with a HUD and an optional pan/tilt pad',
  },
  BoberCameraCard,
  DOCS_URL,
);
