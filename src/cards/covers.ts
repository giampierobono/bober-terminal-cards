import { fireMoreInfo } from 'bober-core/actions';
import {
  type CoverModel,
  coverModel,
  type CoverRow,
  CoversCardLogic,
} from 'bober-core/cards/covers';
import { press } from 'bober-core/press';
import { registerCard } from 'bober-core/register';
import { callService } from 'bober-core/services';
import { css, html, type TemplateResult } from 'lit';
import { styleMap } from 'lit/directives/style-map.js';

import { DOCS_URL } from '../shared/docs';
import { LEVEL_COLOR, renderTitle } from '../shared/panel';
import { boberStyles, panelStyles } from '../shared/styles';

export {
  type BoberCoversConfig,
  CONFIG_KEYS,
  type ConfigKeysComplete,
  type CoverModel,
  coverModel,
  type CoverRow,
} from 'bober-core/cards/covers';

const STATUS_COLOR: Record<CoverModel['status'], string> = {
  offline: LEVEL_COLOR.bad,
  moving: LEVEL_COLOR.warn,
  open: 'var(--bober-cyan, #00e5ff)',
  closed: LEVEL_COLOR.off,
};

/** The terminal look of a cover row: its colour and its `STATE · 40%` label. */
export function coverLook(m: CoverModel): { color: string; label: string } {
  const state = m.status === 'offline' ? 'OFFLINE' : m.state.toUpperCase();
  return {
    color: STATUS_COLOR[m.status],
    label: `${state}${m.posText === null ? '' : ` · ${m.posText}%`}`,
  };
}

/** Rows with a position bar, OPEN / STOP / CLOSE buttons and optional AUTO and LOCK toggles. */
export class BoberCoversCard extends CoversCardLogic {
  static cardType = 'bober-terminal-covers';

  static styles = [
    boberStyles,
    panelStyles,
    css`
      .cv-row {
        padding: 8px 0;
        border-bottom: 1px dashed rgba(0, 255, 156, 0.09);
      }
      .cv-head {
        display: flex;
        justify-content: space-between;
        gap: 8px;
        font-size: 11px;
        letter-spacing: 0.14em;
        cursor: pointer;
      }
      .cv-row .scale {
        margin: 6px 0 8px;
        height: 8px;
      }
      .cv-row .scale .fill {
        opacity: 0.55;
      }
    `,
  ];

  private renderRow(r: CoverRow): TemplateResult {
    const on = (id?: string | null): boolean => this.stateObj(id)?.state === 'on';
    const locked = on(r.lock_entity);
    const m = coverModel(this.stateObj(r.entity), locked, this.hass);
    const look = coverLook(m);
    const cover = (txt: string, svc: string, off: boolean): TemplateResult =>
      html`<button
        class="btn"
        ?disabled=${off}
        ${press({ tap: () => callService(this.hass, 'cover', svc, { entity_id: r.entity }) })}
      >
        ${txt}
      </button>`;
    const autoOn = on(r.auto_entity);
    const autoId = r.auto_entity;
    const auto = autoId
      ? html`<button class="btn ${autoOn ? 'on' : ''}" ${press({ tap: () => this.toggle(autoId) })}>
          AUTO
        </button>`
      : undefined;
    const lockId = r.lock_entity;
    const lock = lockId
      ? html`<button
          class="btn pwr ${locked ? '' : 'on'}"
          ${press({ tap: () => this.toggle(lockId) })}
        >
          ${locked ? '🔒 LOCK' : 'UNLOCK'}
        </button>`
      : undefined;
    return html`<div class="cv-row">
      <div class="cv-head" ${press({ tap: () => fireMoreInfo(this, r.entity) })}>
        <span class="w ell">${this.rowName(r)}</span>
        <span style=${styleMap({ color: look.color })}>${look.label}</span>
      </div>
      <div class="scale">
        <div
          class="fill"
          style=${styleMap({ width: `${m.pos ?? 0}%`, background: look.color })}
        ></div>
      </div>
      <div class="seg" style=${styleMap({ '--bober-seg-min': '58px' })}>
        ${cover('▲ OPEN', 'open_cover', m.disabled.open)}
        ${cover('■ STOP', 'stop_cover', m.disabled.stop)}
        ${cover('▼ CLOSE', 'close_cover', m.disabled.close)} ${auto} ${lock}
      </div>
    </div>`;
  }

  protected renderBody(): TemplateResult {
    const c = this.config;
    return html`${renderTitle(c.title ?? 'COVERS', this.source.value.trim())}
    ${c.rows.map((r) => this.renderRow(r))}`;
  }
}

registerCard(
  {
    type: BoberCoversCard.cardType,
    name: 'Bober Covers',
    description: 'Cover rows with position bar, open/stop/close and optional auto and lock toggles',
  },
  BoberCoversCard,
  DOCS_URL,
);
