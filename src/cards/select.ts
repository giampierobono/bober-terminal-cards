import { fireMoreInfo } from 'bober-core/actions';
import { BoberBaseCard } from 'bober-core/base-card';
import {
  computeLabel,
  entityField,
  firstEntityOf,
  type HaConfigForm,
  textField,
} from 'bober-core/editor';
import { isUnavailable } from 'bober-core/format';
import { press } from 'bober-core/press';
import { registerCard } from 'bober-core/register';
import { callService } from 'bober-core/services';
import type { HomeAssistant } from 'bober-core/types';
import { css, html, type TemplateResult } from 'lit';

import { DOCS_URL } from '../shared/docs';
import { boberStyles, nameStyles, panelStyles } from '../shared/styles';

export interface BoberSelectConfig {
  type: string;
  entity?: string;
  name?: string;
  options?: unknown[] | null;
  min?: string | null;
}

/** Every documented top-level option; `test/docs.test.ts` checks the card doc names each. */
export const CONFIG_KEYS = [
  'entity',
  'name',
  'options',
  'min',
] as const satisfies readonly (keyof BoberSelectConfig)[];

// The default of `T` must be `true`: a key missing from CONFIG_KEYS makes this a type error.
export type ConfigKeysComplete<
  T extends true = [
    Exclude<keyof BoberSelectConfig, 'type' | (typeof CONFIG_KEYS)[number]>,
  ] extends [never]
    ? true
    : false,
> = T;

/** Segmented selector for `select` / `input_select`: one button per option, the current one lit. */
export class BoberSelectCard extends BoberBaseCard<BoberSelectConfig> {
  static getConfigForm(): HaConfigForm {
    return {
      schema: [entityField(), textField('name'), textField('min')],
      computeLabel,
      computeHelper: (s: { name: string }) =>
        s.name === 'entity' ? 'Options are edited in YAML (use the code editor).' : undefined,
    };
  }

  static getStubConfig(hass: HomeAssistant): Record<string, unknown> {
    const entity = firstEntityOf(hass, ['select', 'input_select']);
    return { type: 'custom:bober-terminal-select', entity: entity ?? 'select.example' };
  }

  static styles = [
    boberStyles,
    nameStyles,
    panelStyles,
    css`
      ha-card.bober-card {
        padding: 10px 12px;
      }
      .head {
        display: flex;
        justify-content: space-between;
        gap: 8px;
        font-size: 11px;
        letter-spacing: 0.12em;
        text-transform: uppercase;
        margin-bottom: 8px;
      }
      .name {
        cursor: pointer;
      }
      .name:hover {
        color: var(--bober-cyan, #00e5ff);
      }
    `,
  ];

  protected validateConfig(config: Partial<BoberSelectConfig>): void {
    if (config.options != null && !Array.isArray(config.options)) {
      throw new Error('options must be a list');
    }
  }

  getCardSize(): number {
    return 2;
  }

  getGridOptions(): { columns: number | 'full'; rows: number | 'auto' } {
    return { columns: 12, rows: 'auto' };
  }

  private choose(entityId: string, option: string): void {
    callService(this.hass, entityId.split('.')[0], 'select_option', {
      entity_id: entityId,
      option,
    });
  }

  protected renderBody(): TemplateResult {
    const c = this.config;
    const s = this.stateObj();
    if (!c.entity || !s) return html`<span class="r">NO ENTITY</span>`;
    const id = c.entity;
    const attrOptions = s.attributes.options;
    const options: unknown[] =
      c.options ?? (Array.isArray(attrOptions) ? (attrOptions as unknown[]) : []);
    const name = c.name || (s.attributes.friendly_name as string | undefined) || id;
    const dead = isUnavailable(s.state);
    return html`<div class="head">
        <span class="name w ell" ${press({ tap: () => fireMoreInfo(this, id) })}>${name}</span>
        <span class=${dead ? 'r' : 'c'}>[ ${s.state.replace(/_/g, ' ').toUpperCase()} ]</span>
      </div>
      <div class="seg" style="--bober-seg-min: ${c.min ?? '52px'}">
        ${options.map((o) => {
          const opt = String(o);
          return html`<button
            class="btn ${opt === s.state ? 'on' : ''}"
            ?disabled=${dead}
            ${press({ tap: () => this.choose(id, opt) })}
          >
            ${opt.replace(/_/g, ' ')}
          </button>`;
        })}
      </div>`;
  }
}

registerCard(
  {
    type: 'bober-terminal-select',
    name: 'Bober Select',
    description: 'Segmented selector for select and input_select entities',
  },
  BoberSelectCard,
  DOCS_URL,
);
