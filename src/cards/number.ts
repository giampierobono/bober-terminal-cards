import { fireMoreInfo } from 'bober-core/actions';
import { BoberBaseCard } from 'bober-core/base-card';
import {
  computeLabel,
  entityField,
  firstEntityOf,
  type HaConfigForm,
  numberField,
  textField,
} from 'bober-core/editor';
import { formatNumber } from 'bober-core/format';
import { press } from 'bober-core/press';
import { registerCard } from 'bober-core/register';
import { callService } from 'bober-core/services';
import type { HomeAssistant } from 'bober-core/types';
import { css, html, nothing, type TemplateResult } from 'lit';

import { DOCS_URL } from '../shared/docs';
import { boberStyles, nameStyles, panelStyles } from '../shared/styles';

export interface BoberNumberConfig {
  type: string;
  entity?: string;
  name?: string;
  step?: number | null;
}

/** Every documented top-level option; `test/docs.test.ts` checks the card doc names each. */
export const CONFIG_KEYS = [
  'entity',
  'name',
  'step',
] as const satisfies readonly (keyof BoberNumberConfig)[];

// The default of `T` must be `true`: a key missing from CONFIG_KEYS makes this a type error.
export type ConfigKeysComplete<
  T extends true = [
    Exclude<keyof BoberNumberConfig, 'type' | (typeof CONFIG_KEYS)[number]>,
  ] extends [never]
    ? true
    : false,
> = T;

/** `v + delta` clamped to `[lo, hi]` and rounded to `dec` decimals (no float drift). */
export function nextValue(v: number, delta: number, lo: number, hi: number, dec: number): number {
  return Math.min(hi, Math.max(lo, +(v + delta).toFixed(dec)));
}

/** A finite number from an attribute; anything else (null, text, missing) is unbounded. */
function bound(v: unknown, fallback: number): number {
  if (v === null || v === undefined || v === '') return fallback;
  const n = Number(v);
  return Number.isFinite(n) ? n : fallback;
}

/** Positive finite step, or undefined. */
function stepOf(v: unknown): number | undefined {
  const n = v === null || v === undefined || v === '' ? NaN : Number(v);
  return Number.isFinite(n) && n > 0 ? n : undefined;
}

/** Stepper for `number` / `input_number`: minus, value, plus; tap the value for more-info. */
export class BoberNumberCard extends BoberBaseCard<BoberNumberConfig> {
  static getConfigForm(): HaConfigForm {
    return {
      schema: [entityField(), textField('name'), numberField('step')],
      computeLabel,
    };
  }

  static getStubConfig(hass: HomeAssistant): Record<string, unknown> {
    const entity = firstEntityOf(hass, ['number', 'input_number']);
    return { type: 'custom:bober-terminal-number', entity: entity ?? 'number.example' };
  }

  static styles = [
    boberStyles,
    nameStyles,
    panelStyles,
    css`
      ha-card.bober-card {
        padding: 9px 10px;
      }
      .head {
        font-size: 11px;
        letter-spacing: 0.12em;
        text-transform: uppercase;
        margin-bottom: 6px;
      }
      .step {
        display: grid;
        grid-template-columns: 44px minmax(0, 1fr) 44px;
        gap: 6px;
        align-items: stretch;
      }
      .step .btn {
        font-size: 16px;
        padding: 4px 0;
      }
      .step-val {
        display: grid;
        place-items: center;
        border: 1px dashed rgba(0, 255, 156, 0.2);
        border-radius: 4px;
        cursor: pointer;
        font-size: 15px;
        font-weight: 700;
        min-width: 0;
      }
      .unit {
        font-size: 10px;
        font-weight: 400;
      }
    `,
  ];

  getCardSize(): number {
    return 2;
  }

  getGridOptions(): { columns: number | 'full'; rows: number | 'auto' } {
    return { columns: 12, rows: 'auto' };
  }

  private set(entityId: string, value: number): void {
    callService(this.hass, entityId.split('.')[0], 'set_value', {
      entity_id: entityId,
      value,
    });
  }

  protected renderBody(): TemplateResult {
    const c = this.config;
    const s = this.stateObj();
    if (!c.entity || !s) return html`<span class="r">NO ENTITY</span>`;
    const id = c.entity;
    const a = s.attributes;
    const v = parseFloat(s.state);
    const dead = Number.isNaN(v);
    const step = stepOf(c.step) ?? stepOf(a.step) ?? 1;
    const lo = bound(a.min, -Infinity);
    const hi = bound(a.max, Infinity);
    const dec = (String(step).split('.')[1] ?? '').length;
    const name = c.name || (a.friendly_name as string | undefined) || id;
    const unit = typeof a.unit_of_measurement === 'string' ? a.unit_of_measurement : '';
    const go = (d: number): void => {
      if (!dead) this.set(id, nextValue(v, d, lo, hi, dec));
    };
    return html`<div class="head ell">
        <span class="w">${name}</span>
        ${
          Number.isFinite(lo) && Number.isFinite(hi)
            ? html`<span class="d"> · ${lo}–${hi}</span>`
            : nothing
        }
      </div>
      <div class="step">
        <button class="btn" ?disabled=${dead || v <= lo} ${press({ tap: () => go(-step) })}>
          −
        </button>
        <div class="step-val ${dead ? 'd' : 'c'}" ${press({ tap: () => fireMoreInfo(this, id) })}>
          ${dead ? '--' : formatNumber(this.hass, v, dec)}${
            unit ? html`<span class="d unit">&nbsp;${unit}</span>` : nothing
          }
        </div>
        <button class="btn" ?disabled=${dead || v >= hi} ${press({ tap: () => go(step) })}>
          +
        </button>
      </div>`;
  }
}

registerCard(
  {
    type: 'bober-terminal-number',
    name: 'Bober Number',
    description: 'Stepper for number and input_number entities',
  },
  BoberNumberCard,
  DOCS_URL,
);
