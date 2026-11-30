import { BoberBaseCard } from 'bober-core/base-card';
import {
  computeLabel,
  entityField,
  firstEntityOf,
  type HaConfigForm,
  numberField,
  selectField,
  textField,
} from 'bober-core/editor';
import { formatNumber, levelClass } from 'bober-core/format';
import { registerCard } from 'bober-core/register';
import type { HassEntity, HomeAssistant, Level } from 'bober-core/types';
import { css, html, nothing, type TemplateResult } from 'lit';

import { DOCS_URL } from '../shared/docs';
import { LEVEL_COLOR, renderTitle } from '../shared/panel';
import { boberStyles, panelStyles } from '../shared/styles';

export type SetpointDirection = 'below' | 'above' | 'both';

export interface BoberSetpointConfig {
  type: string;
  entity?: string;
  target_entity?: string;
  title?: string;
  source?: string;
  attribute?: string;
  target_attribute?: string;
  target?: number | null;
  min?: number | null;
  max?: number | null;
  unit?: string | null;
  tolerance?: number | null;
  decimals?: number | null;
  direction?: SetpointDirection;
}

/** Every documented top-level option; `test/docs.test.ts` checks the card doc names each. */
export const CONFIG_KEYS = [
  'entity',
  'target_entity',
  'title',
  'source',
  'attribute',
  'target_attribute',
  'target',
  'min',
  'max',
  'unit',
  'tolerance',
  'decimals',
  'direction',
] as const satisfies readonly (keyof BoberSetpointConfig)[];

// The default of `T` must be `true`: a key missing from CONFIG_KEYS makes this a type error.
export type ConfigKeysComplete<
  T extends true = [
    Exclude<keyof BoberSetpointConfig, 'type' | (typeof CONFIG_KEYS)[number]>,
  ] extends [never]
    ? true
    : false,
> = T;

/** A finite number from a config value; `null`, blanks and junk give `fallback`. */
function num(v: unknown, fallback: number): number {
  if (v === null || v === undefined || v === '') return fallback;
  const n = Number(v);
  return Number.isFinite(n) ? n : fallback;
}

/**
 * The tolerance band: 5 when unset or `null` (a blank YAML key); otherwise
 * the number, with junk and negatives as 0.
 */
function toleranceOf(v: unknown): number {
  return v == null ? 5 : Math.max(0, num(v, 0));
}

/** A numeric state (or attribute) of an entity, or `null`. */
function reading(e: HassEntity | undefined, attribute?: string): number | null {
  const raw = attribute ? e?.attributes[attribute] : e?.state;
  if (raw === null || raw === undefined || raw === '') return null;
  const n = typeof raw === 'number' ? raw : typeof raw === 'string' ? parseFloat(raw) : NaN;
  return Number.isFinite(n) ? n : null;
}

/**
 * Level, distance off target (beyond which direction counts) and verdict text.
 * Within the tolerance is `ok`, under twice the tolerance `warn`, beyond that `bad`.
 */
export function setpointModel(
  v: number | null,
  t: number | null,
  c: { direction?: string | null; tolerance?: number | null },
): { level: Level; off: number; verdict: string } {
  const tol = toleranceOf(c.tolerance);
  if (v === null) return { level: 'off', off: 0, verdict: 'NO DATA' };
  if (t === null) return { level: 'ok', off: 0, verdict: 'NO TARGET' };
  const d = v - t;
  const off =
    c.direction === 'below'
      ? Math.max(0, d)
      : c.direction === 'above'
        ? Math.max(0, -d)
        : Math.abs(d);
  const level: Level = off <= tol ? 'ok' : off < 2 * tol ? 'warn' : 'bad';
  const verdict = off <= tol ? 'ON TARGET' : v > t ? 'ABOVE TARGET' : 'BELOW TARGET';
  return { level, off, verdict };
}

/** Value against a setpoint on a 0–100% scale with a tolerance band. Read-only. */
export class BoberSetpointCard extends BoberBaseCard<BoberSetpointConfig> {
  static getConfigForm(): HaConfigForm {
    return {
      schema: [
        entityField(),
        entityField('target_entity'),
        textField('title'),
        textField('source'),
        textField('attribute'),
        textField('target_attribute'),
        numberField('target'),
        numberField('min'),
        numberField('max'),
        textField('unit'),
        numberField('tolerance', { min: 0 }),
        numberField('decimals', { min: 0, max: 20 }),
        selectField('direction', ['below', 'above', 'both']),
      ],
      computeLabel,
    };
  }

  static getStubConfig(hass: HomeAssistant): Record<string, unknown> {
    return {
      type: 'custom:bober-terminal-setpoint',
      entity: firstEntityOf(hass, ['sensor']) ?? 'sensor.example',
      target: 50,
    };
  }

  static styles = [
    boberStyles,
    panelStyles,
    css`
      .sp-top {
        display: flex;
        align-items: flex-end;
        justify-content: space-between;
        gap: 10px;
        flex-wrap: wrap;
      }
      .sp-label {
        font-size: 10px;
        letter-spacing: 0.2em;
      }
      .sp-cur {
        font-size: clamp(30px, 6vw, 46px);
        font-weight: 700;
        line-height: 1;
      }
      .sp-cur .d {
        font-size: 14px;
      }
      .sp-side {
        text-align: right;
      }
      .sp-tgt {
        font-size: 22px;
        font-weight: 700;
      }
      .sp-tgt .d {
        font-size: 11px;
      }
      .sp-range {
        font-size: 10px;
      }
      .sp-foot {
        display: flex;
        justify-content: space-between;
        font-size: 10px;
      }
      .sp-verdict {
        letter-spacing: 0.18em;
      }
    `,
  ];

  protected watchedEntities(): string[] {
    const c = this.config;
    return [c.entity, c.target_entity].filter((id): id is string => !!id);
  }

  getCardSize(): number {
    return 3;
  }

  getGridOptions(): { columns: number | 'full'; rows: number | 'auto' } {
    return { columns: 12, rows: 'auto' };
  }

  protected renderBody(): TemplateResult {
    const c = this.config;
    const hass = this.hass;
    const ent = this.stateObj();
    const v = reading(ent, c.attribute || undefined);
    const fixed = c.target === null || c.target === undefined ? null : num(c.target, NaN);
    const targetEnt = this.stateObj(c.target_entity);
    let t =
      fixed !== null && !Number.isNaN(fixed)
        ? fixed
        : reading(targetEnt, c.target_attribute || undefined);
    // A heat_cool thermostat has a low and a high setpoint but no single `temperature`.
    let range: [number, number] | null = null;
    if (t === null && c.target_attribute === 'temperature') {
      const low = reading(targetEnt, 'target_temp_low');
      const high = reading(targetEnt, 'target_temp_high');
      if (low !== null && high !== null) {
        range = [low, high];
        t = (low + high) / 2;
      }
    }
    const lo = num(c.min, 0);
    const hi = num(c.max, 100);
    // Over a range the default tolerance is half its span, so the whole range is on target.
    const tol =
      range && c.tolerance == null ? Math.abs(range[1] - range[0]) / 2 : toleranceOf(c.tolerance);
    const dir = c.direction === 'below' || c.direction === 'above' ? c.direction : 'both';
    const unit = c.unit || ((ent?.attributes.unit_of_measurement as string | undefined) ?? '');
    const span = hi - lo;
    // A scale with max <= min has no width: every position collapses to 0%.
    const pos = (x: number): number =>
      span > 0 ? +Math.max(0, Math.min(100, ((x - lo) / span) * 100)).toFixed(3) : 0;
    const { level, verdict } = setpointModel(v, t, { direction: dir, tolerance: tol });
    const col = LEVEL_COLOR[level];
    const cls = levelClass(level);
    const f = (x: number | null): string =>
      x === null ? '--' : formatNumber(hass, x, num(c.decimals, 0));
    const b0 = t === null ? 0 : pos(dir === 'below' ? lo : t - tol);
    const b1 = t === null ? 0 : pos(dir === 'above' ? hi : t + tol);
    return html`${renderTitle(c.title ?? 'SETPOINT', c.source)}
      <div class="sp-top">
        <div>
          <div class="sp-label d">CURRENT</div>
          <div class="sp-cur ${cls}">${f(v)}<span class="d"> ${unit}</span></div>
        </div>
        <div class="sp-side">
          <div class="sp-label d">TARGET</div>
          <div class="sp-tgt c">${f(t)}<span class="d"> ${unit}</span></div>
          ${range ? html`<div class="sp-range d">${f(range[0])}–${f(range[1])}</div>` : nothing}
        </div>
      </div>
      <div class="scale">
        ${
          t === null
            ? nothing
            : html`<div class="band" style="left: ${b0}%; width: ${+(b1 - b0).toFixed(3)}%"></div>
                <div class="tgt c" style="left: ${pos(t)}%">▼ ${f(t)}</div>`
        }
        ${
          v === null
            ? nothing
            : html`<div class="fill" style="width: ${pos(v)}%; background: ${col}"></div>
                <div
                  class="mark"
                  style="left: ${pos(v)}%; background: ${col}; box-shadow: 0 0 8px ${col}"
                ></div>`
        }
      </div>
      <div class="sp-foot d">
        <span class="sp-lo">${formatNumber(hass, lo)}</span>
        <span class="sp-verdict ${cls} ${level === 'bad' ? 'alarm' : ''}">● ${verdict}</span>
        <span class="sp-hi">${formatNumber(hass, hi)}</span>
      </div>`;
  }
}

registerCard(
  {
    type: 'bober-terminal-setpoint',
    name: 'Bober Setpoint',
    description: 'A value against its target on a scale with a tolerance band',
  },
  BoberSetpointCard,
  DOCS_URL,
);
