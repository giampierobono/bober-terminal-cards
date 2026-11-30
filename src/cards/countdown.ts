import { fireMoreInfo } from 'bober-core/actions';
import { BoberBaseCard } from 'bober-core/base-card';
import {
  computeLabel,
  entityField,
  firstEntityOf,
  type HaConfigForm,
  textField,
} from 'bober-core/editor';
import { localizeState } from 'bober-core/format';
import { press } from 'bober-core/press';
import { registerCard } from 'bober-core/register';
import type { HassEntity, HomeAssistant } from 'bober-core/types';
import { css, html, nothing, type TemplateResult } from 'lit';

import { DOCS_URL } from '../shared/docs';
import { LEVEL_COLOR, renderRing, renderTitle } from '../shared/panel';
import { boberStyles, panelStyles } from '../shared/styles';

export interface CountdownRow {
  label?: string;
  entity: string;
  unit?: string;
}

export interface BoberCountdownConfig {
  type: string;
  title?: string;
  source?: string;
  remaining_entity?: string;
  total_entity?: string;
  status_entity?: string;
  idle?: string[] | null;
  rows?: CountdownRow[] | null;
}

/** Every documented top-level option; `test/docs.test.ts` checks the card doc names each. */
export const CONFIG_KEYS = [
  'title',
  'source',
  'remaining_entity',
  'total_entity',
  'status_entity',
  'idle',
  'rows',
] as const satisfies readonly (keyof BoberCountdownConfig)[];

// The default of `T` must be `true`: a key missing from CONFIG_KEYS makes this a type error.
export type ConfigKeysComplete<
  T extends true = [
    Exclude<keyof BoberCountdownConfig, 'type' | (typeof CONFIG_KEYS)[number]>,
  ] extends [never]
    ? true
    : false,
> = T;

export interface CountdownModel {
  running: boolean;
  dead: boolean;
  idleNow: boolean;
  /** Remaining over total, 0..1; 0 unless running with a total. */
  pct: number;
  big: string;
  sub: string;
  color: string;
}

const DEFAULT_IDLE = ['off', 'idle', 'standby'];

/** Minutes as `42` below an hour and `H:MM` from an hour up. */
function hm(minutes: number): string {
  const m = Math.round(minutes);
  return m >= 60 ? `${Math.floor(m / 60)}:${String(m % 60).padStart(2, '0')}` : String(m);
}

/** What the ring shows for a device status and its remaining and total minutes. */
export function countdownModel(
  status: string,
  rem: number | null,
  tot: number | null,
  idle: string[],
): CountdownModel {
  const dead = status === 'unavailable' || status === 'unknown';
  const key = status.trim().toLowerCase();
  const idleNow = (idle as unknown[]).map((x) => String(x).toLowerCase()).includes(key);
  const running = !dead && !idleNow && rem !== null && rem > 0;
  const pct = running && tot ? Math.max(0, Math.min(1, rem / tot)) : 0;
  const color = dead
    ? LEVEL_COLOR.off
    : running
      ? LEVEL_COLOR.warn
      : idleNow
        ? LEVEL_COLOR.off
        : LEVEL_COLOR.ok;
  const big = dead ? 'OFF' : running ? hm(rem) : idleNow ? 'IDLE' : 'DONE';
  const sub = dead
    ? 'NO SIGNAL'
    : running
      ? Math.round(rem) >= 60 // the same rounding as hm(), so 59.5 reads 1:00 H:MM
        ? 'H:MM LEFT'
        : 'MIN LEFT'
      : status.trim().toUpperCase();
  return { running, dead, idleNow, pct, big, sub, color };
}

/** A number from an entity's state, or `null`. */
function reading(e: HassEntity | undefined): number | null {
  const n = parseFloat(e?.state ?? '');
  return Number.isNaN(n) ? null : n;
}

/** Countdown ring: remaining time against the total, the device status and detail rows. */
export class BoberCountdownCard extends BoberBaseCard<BoberCountdownConfig> {
  static getConfigForm(): HaConfigForm {
    return {
      schema: [
        textField('title'),
        textField('source'),
        entityField('remaining_entity'),
        entityField('total_entity'),
        entityField('status_entity'),
      ],
      computeLabel,
      computeHelper: (s: { name: string }) =>
        s.name === 'title'
          ? 'Idle states and rows are edited in YAML (use the code editor).'
          : undefined,
    };
  }

  static getStubConfig(hass: HomeAssistant): Record<string, unknown> {
    const entity = firstEntityOf(hass, ['sensor']);
    return {
      type: 'custom:bober-terminal-countdown',
      remaining_entity: entity ?? 'sensor.example',
      status_entity: entity ?? 'sensor.example',
    };
  }

  static styles = [
    boberStyles,
    panelStyles,
    css`
      .label {
        font-size: 10px;
        letter-spacing: 0.2em;
      }
      .status {
        font-size: clamp(16px, 2.6vw, 22px);
        font-weight: 700;
        letter-spacing: 0.06em;
        margin-bottom: 6px;
      }
      .kv-row {
        grid-template-columns: minmax(0, 1fr) auto;
        padding: 3px 2px;
        cursor: pointer;
      }
      .kv-row:hover {
        background: rgba(0, 255, 156, 0.05);
      }
      .lbl {
        letter-spacing: 0.12em;
      }
      .val {
        text-align: right;
      }
    `,
  ];

  protected validateConfig(config: Partial<BoberCountdownConfig>): void {
    if (config.rows != null && !Array.isArray(config.rows)) throw new Error('rows must be a list');
    if (config.idle != null && !Array.isArray(config.idle)) throw new Error('idle must be a list');
    // An empty YAML list item (`- `) parses as null.
    const rows: (CountdownRow | null)[] = config.rows ?? [];
    if (rows.some((r) => !r?.entity)) throw new Error('each row needs an entity');
  }

  protected watchedEntities(): string[] {
    const c = this.config;
    return [
      c.remaining_entity,
      c.total_entity,
      c.status_entity,
      ...(c.rows ?? []).map((r) => r.entity),
    ].filter((id): id is string => !!id);
  }

  getCardSize(): number {
    return 3;
  }

  getGridOptions(): { columns: number | 'full'; rows: number | 'auto' } {
    return { columns: 12, rows: 'auto' };
  }

  private renderRow(r: CountdownRow): TemplateResult {
    const e = this.stateObj(r.entity);
    const raw = e?.state ?? 'unavailable';
    const bad = raw === 'unavailable' || raw === 'unknown';
    const unit = r.unit ?? (e?.attributes.unit_of_measurement as string | undefined) ?? '';
    return html`<div
      class="row kv-row"
      data-bober-own-action
      ${press({ tap: () => fireMoreInfo(this, r.entity) })}
    >
      <span class="lbl d ell">${r.label ?? ''}</span>
      <span class="val ${bad ? 'd' : 'w'} ell"
        >${bad ? '--' : localizeState(this.hass, e).trim().toUpperCase()}${
          !bad && unit ? html` <span class="d">${unit}</span>` : nothing
        }</span
      >
    </div>`;
  }

  protected renderBody(): TemplateResult {
    const c = this.config;
    const status = this.stateObj(c.status_entity)?.state ?? 'unknown';
    const model = countdownModel(
      status,
      reading(this.stateObj(c.remaining_entity)),
      reading(this.stateObj(c.total_entity)),
      c.idle ?? DEFAULT_IDLE,
    );
    const sub = model.sub.length > 16 ? `${model.sub.slice(0, 15)}…` : model.sub;
    const text = status.trim().toUpperCase();
    return html`${renderTitle(c.title ?? 'TIMER', c.source)}
      <div class="panel">
        <div>
          ${renderRing({
            pct: model.pct,
            color: model.color,
            big: model.big,
            sub,
            bigSize: model.big.length > 4 ? 15 : 20,
            bigY: 54,
            subY: 67,
            subSize: 6.5,
            glowPx: 6,
          })}
        </div>
        <div style="min-width: 0">
          <div class="d label">STATUS</div>
          <div class="ell status">
            ${
              model.dead
                ? html`<span class="r">OFFLINE</span>`
                : html`<span class=${model.running ? 'a' : 'g'}>${text}</span>`
            }
          </div>
          ${(c.rows ?? []).map((r) => this.renderRow(r))}
        </div>
      </div>`;
  }
}

registerCard(
  {
    type: 'bober-terminal-countdown',
    name: 'Bober Countdown',
    description: 'Countdown ring with the device status and detail rows',
  },
  BoberCountdownCard,
  DOCS_URL,
);
