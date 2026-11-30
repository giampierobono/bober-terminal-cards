import { fireMoreInfo } from 'bober-core/actions';
import { BoberBaseCard } from 'bober-core/base-card';
import { computeLabel, firstEntityOf, type HaConfigForm, textField } from 'bober-core/editor';
import { formatNumber } from 'bober-core/format';
import { press } from 'bober-core/press';
import { registerCard } from 'bober-core/register';
import { callService } from 'bober-core/services';
import { TemplateController } from 'bober-core/template';
import type { HassEntity, HomeAssistant } from 'bober-core/types';
import { css, html, type TemplateResult } from 'lit';
import { styleMap } from 'lit/directives/style-map.js';

import { DOCS_URL } from '../shared/docs';
import { LEVEL_COLOR, renderTitle } from '../shared/panel';
import { boberStyles, panelStyles } from '../shared/styles';

export interface CoverRow {
  label?: string | null;
  entity: string;
  auto_entity?: string | null;
  lock_entity?: string | null;
}

export interface BoberCoversConfig {
  type: string;
  title?: string;
  /** Plain text or a Home Assistant template (`{{ ... }}`). */
  source?: string;
  rows: CoverRow[];
}

/** Every documented top-level option; `test/docs.test.ts` checks the card doc names each. */
export const CONFIG_KEYS = [
  'title',
  'source',
  'rows',
] as const satisfies readonly (keyof BoberCoversConfig)[];

// The default of `T` must be `true`: a key missing from CONFIG_KEYS makes this a type error.
export type ConfigKeysComplete<
  T extends true = [
    Exclude<keyof BoberCoversConfig, 'type' | (typeof CONFIG_KEYS)[number]>,
  ] extends [never]
    ? true
    : false,
> = T;

export interface CoverModel {
  /** Position 0–100, or `null` when the cover reports none. */
  pos: number | null;
  dead: boolean;
  moving: boolean;
  color: string;
  label: string;
  disabled: Record<'open' | 'stop' | 'close', boolean>;
}

/** Everything a cover row shows, from the cover entity and whether its lock is on. */
export function coverModel(
  stateObj: HassEntity | undefined,
  locked: boolean,
  hass?: HomeAssistant,
): CoverModel {
  const st = stateObj?.state ?? 'unavailable';
  const dead = st === 'unavailable' || st === 'unknown';
  const raw = stateObj?.attributes.current_position;
  let pos: number | null = null;
  if (raw != null && raw !== '' && !Number.isNaN(Number(raw))) pos = Number(raw);
  else if (st === 'open') pos = 100;
  else if (st === 'closed') pos = 0;
  const moving = st === 'opening' || st === 'closing';
  const color = dead
    ? LEVEL_COLOR.bad
    : moving
      ? LEVEL_COLOR.warn
      : pos !== null && pos > 0
        ? 'var(--bober-cyan, #00e5ff)'
        : LEVEL_COLOR.off;
  const off = dead || locked;
  return {
    pos,
    dead,
    moving,
    color,
    label: `${dead ? 'OFFLINE' : st.toUpperCase()}${pos === null ? '' : ` · ${formatNumber(hass, Math.round(pos), 0)}%`}`,
    disabled: {
      open: off || (pos !== null && pos >= 100),
      stop: off,
      close: off || (pos !== null && pos <= 0),
    },
  };
}

/** Rows with a position bar, OPEN / STOP / CLOSE buttons and optional AUTO and LOCK toggles. */
export class BoberCoversCard extends BoberBaseCard<BoberCoversConfig> {
  static getConfigForm(): HaConfigForm {
    return {
      schema: [textField('title'), textField('source')],
      computeLabel,
      computeHelper: (s: { name: string }) =>
        s.name === 'title' ? 'Rows are edited in YAML (use the code editor).' : undefined,
    };
  }

  static getStubConfig(hass: HomeAssistant): Record<string, unknown> {
    const entity = firstEntityOf(hass, ['cover']) ?? 'cover.example';
    return { type: 'custom:bober-terminal-covers', rows: [{ label: 'COVER', entity }] };
  }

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

  protected validateConfig(config: Partial<BoberCoversConfig>): void {
    if (!Array.isArray(config.rows)) throw new Error('rows must be a list');
    const rows: (CoverRow | null)[] = config.rows;
    if (rows.some((r) => !r?.entity)) throw new Error('each row needs an entity');
  }

  protected watchedEntities(): string[] {
    const ids: string[] = [];
    for (const r of this.config.rows) {
      ids.push(r.entity);
      if (r.auto_entity) ids.push(r.auto_entity);
      if (r.lock_entity) ids.push(r.lock_entity);
    }
    return ids;
  }

  getCardSize(): number {
    return 1 + this.config.rows.length * 2;
  }

  getGridOptions(): { columns: number | 'full'; rows: number | 'auto' } {
    return { columns: 12, rows: 'auto' };
  }

  private toggle(id: string): void {
    callService(this.hass, id.split('.')[0] === 'switch' ? 'switch' : 'homeassistant', 'toggle', {
      entity_id: id,
    });
  }

  /** The row's label, else the cover's friendly name, else its entity id. */
  private rowName(r: CoverRow): string {
    if (r.label) return r.label;
    const friendly = this.stateObj(r.entity)?.attributes.friendly_name;
    return typeof friendly === 'string' && friendly !== '' ? friendly : r.entity;
  }

  private renderRow(r: CoverRow): TemplateResult {
    const on = (id?: string | null): boolean => this.stateObj(id)?.state === 'on';
    const locked = on(r.lock_entity);
    const m = coverModel(this.stateObj(r.entity), locked, this.hass);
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
        <span style=${styleMap({ color: m.color })}>${m.label}</span>
      </div>
      <div class="scale">
        <div class="fill" style=${styleMap({ width: `${m.pos ?? 0}%`, background: m.color })}></div>
      </div>
      <div class="seg" style=${styleMap({ '--bober-seg-min': '58px' })}>
        ${cover('▲ OPEN', 'open_cover', m.disabled.open)}
        ${cover('■ STOP', 'stop_cover', m.disabled.stop)}
        ${cover('▼ CLOSE', 'close_cover', m.disabled.close)} ${auto} ${lock}
      </div>
    </div>`;
  }

  /** `source` as plain text or a Home Assistant template. */
  private readonly source = new TemplateController(this, () => ({
    hass: this.hass,
    template: this.maybeConfig?.source,
  }));

  protected renderBody(): TemplateResult {
    const c = this.config;
    return html`${renderTitle(c.title ?? 'COVERS', this.source.value.trim())}
    ${c.rows.map((r) => this.renderRow(r))}`;
  }
}

registerCard(
  {
    type: 'bober-terminal-covers',
    name: 'Bober Covers',
    description: 'Cover rows with position bar, open/stop/close and optional auto and lock toggles',
  },
  BoberCoversCard,
  DOCS_URL,
);
