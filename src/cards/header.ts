import { css, html, nothing, type TemplateResult } from 'lit';

import { BoberBaseCard } from '../shared/base-card';
import {
  boolField,
  computeLabel,
  entityField,
  firstEntityOf,
  type HaConfigForm,
  textField,
} from '../shared/editor';
import { toStateList } from '../shared/format';
import { registerCard } from '../shared/register';
import { TemplateController } from '../shared/template';
import type { HomeAssistant } from '../shared/types';

/** An entity that must be in state `ok` (default `on`), or must not be in a `bad` state. */
export interface HeaderCheck {
  entity: string;
  message?: string;
  ok?: string;
  bad?: string[];
}

/**
 * A numeric bound: the message shows at or below `min` / at or above `max`.
 * `min_entity` / `max_entity` (+ `offset`) take the bound from another entity.
 */
export interface HeaderLimit {
  entity: string;
  min?: number;
  max?: number;
  min_entity?: string;
  max_entity?: string;
  offset?: number;
  message?: string;
}

export interface BoberHeaderConfig {
  type: string;
  entity?: string;
  prompt?: string;
  command?: string;
  tagline?: string;
  /** Plain text or a Home Assistant template (`{{ ... }}` / `{% ... %}`). */
  meta?: string;
  health_entity?: string;
  checks?: HeaderCheck[];
  limits?: HeaderLimit[];
  problems_entity?: string;
  uptime_entity?: string;
  sweep?: boolean;
}

/** Every documented top-level option; `test/docs.test.ts` checks the card doc names each. */
export const CONFIG_KEYS = [
  'entity',
  'prompt',
  'command',
  'tagline',
  'meta',
  'health_entity',
  'checks',
  'limits',
  'problems_entity',
  'uptime_entity',
  'sweep',
] as const satisfies readonly (keyof BoberHeaderConfig)[];

// The default of `T` must be `true`: a key missing from CONFIG_KEYS makes this a type error.
export type ConfigKeysComplete<
  T extends true = [
    Exclude<keyof BoberHeaderConfig, 'type' | (typeof CONFIG_KEYS)[number]>,
  ] extends [never]
    ? true
    : false,
> = T;

/** State of `id`, or `unknown` when the id is empty or the entity is missing. */
function stateOf(hass: HomeAssistant | undefined, id: string | undefined): string {
  const s = id ? hass?.states[id] : undefined;
  return s ? s.state : 'unknown';
}

/** An empty YAML list item (`- `) parses as null. */
const items = <T>(list: T[] | undefined): (T | null)[] => list ?? [];

/** A configured number, or `NaN` when unset. */
function bound(value: unknown): number {
  return value === undefined || value === null || value === '' ? NaN : Number(value);
}

/** Problem states of `problems_entity` that mean "no fault". */
const NO_PROBLEM = ['none', 'unknown', 'unavailable', ''];

/**
 * The issues the header lists: failed checks, crossed limits and the problems
 * entity's fault, in that order (template `hk_header`).
 */
export function headerIssues(hass: HomeAssistant | undefined, c: BoberHeaderConfig): string[] {
  const issues: string[] = [];
  for (const check of items(c.checks)) {
    if (!check?.entity) continue;
    const s = stateOf(hass, check.entity);
    const failed = check.bad
      ? toStateList(check.bad).includes(s)
      : s !== (toStateList(check.ok)[0] ?? 'on');
    if (failed) issues.push(check.message || check.entity);
  }
  for (const l of items(c.limits)) {
    if (!l?.entity) continue;
    const v = parseFloat(stateOf(hass, l.entity));
    const limit = (fixed: unknown, ent: string | undefined): number =>
      ent ? parseFloat(stateOf(hass, ent)) + (bound(l.offset) || 0) : bound(fixed);
    const lo = limit(l.min, l.min_entity);
    const hi = limit(l.max, l.max_entity);
    const below = !Number.isNaN(lo) && v <= lo;
    const above = !Number.isNaN(hi) && v >= hi;
    if (!Number.isNaN(v) && (below || above)) issues.push(l.message || l.entity);
  }
  if (c.problems_entity) {
    const fault = stateOf(hass, c.problems_entity);
    if (!NO_PROBLEM.includes(fault)) issues.push(`FAULT: ${fault.toUpperCase()}`);
  }
  return issues;
}

/** True without a `health_entity`, or while it is `on`. */
export function headerHealthy(hass: HomeAssistant | undefined, c: BoberHeaderConfig): boolean {
  return !c.health_entity || stateOf(hass, c.health_entity) === 'on';
}

/** `YYYY-MM-DD HH:MM:SS` in local time. */
function timestamp(d: Date): string {
  const p = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}:${p(d.getSeconds())}`;
}

/**
 * Connected headers that want the view sweep, in connection order. The first
 * one draws the band, so a page shows exactly one however many headers it has.
 */
const sweepers: BoberHeaderCard[] = [];

/** The header that draws the band, if any. */
const owner = (): BoberHeaderCard | undefined => sweepers[0];

/** Shell-prompt banner with a global verdict; draws the view-wide sweep band. */
export class BoberHeaderCard extends BoberBaseCard<BoberHeaderConfig> {
  static getConfigForm(): HaConfigForm {
    return {
      schema: [
        textField('prompt'),
        textField('command'),
        textField('tagline'),
        textField('meta'),
        entityField('health_entity'),
        entityField('problems_entity'),
        entityField('uptime_entity'),
        boolField('sweep'),
      ],
      computeLabel,
      computeHelper: (s: { name: string }) =>
        s.name === 'prompt'
          ? 'Checks and limits are edited in YAML (use the code editor).'
          : undefined,
    };
  }

  static getStubConfig(hass: HomeAssistant): Record<string, unknown> {
    const health = firstEntityOf(hass, ['binary_sensor']);
    return {
      type: 'custom:bober-terminal-header',
      health_entity: health ?? 'binary_sensor.healthy',
    };
  }

  static styles = [
    BoberBaseCard.styles,
    css`
      /* The viewport-fixed .sweep lives in this shadow root: containment on the
         host or ha-card would make them its containing block and trap it. */
      :host {
        content-visibility: visible;
      }
      ha-card {
        padding: 16px 18px;
        content-visibility: visible;
        border-color: rgba(0, 255, 156, 0.35);
      }
      ha-card.bad {
        border-color: rgba(255, 59, 92, 0.85);
      }
      .top {
        display: flex;
        justify-content: space-between;
        flex-wrap: wrap;
        gap: 4px 12px;
        font-size: 10px;
        letter-spacing: 0.2em;
      }
      .prompt {
        font-size: clamp(17px, 3.4vw, 30px);
        font-weight: 700;
        margin: 10px 0 8px;
        letter-spacing: 0.03em;
        overflow-wrap: anywhere;
      }
      .status {
        display: flex;
        justify-content: space-between;
        flex-wrap: wrap;
        gap: 6px 14px;
        font-size: 12px;
      }
      /* One band fixed to the viewport, passing over every card of the view. */
      .sweep {
        position: fixed;
        left: 0;
        right: 0;
        top: 0;
        height: 120px;
        pointer-events: none;
        z-index: 5;
        background: linear-gradient(to bottom, transparent, rgba(0, 255, 156, 0.05), transparent);
        transform: translateY(-120px);
        will-change: transform;
        animation: bober-page-sweep 8s linear infinite;
      }
      @keyframes bober-page-sweep {
        to {
          transform: translateY(100vh);
        }
      }
    `,
  ];

  /** Whether this card's config asks for the sweep (default true). */
  private wantsSweep = false;

  /** The configured `meta`, read by the template controller. */
  private metaSource?: string;

  /** Renders `meta` when it is a template. */
  private readonly meta = new TemplateController(this, () => ({
    hass: this.hass,
    template: this.metaSource,
  }));

  setConfig(config: BoberHeaderConfig): void {
    super.setConfig(config);
    this.wantsSweep = config.sweep !== false;
    this.metaSource = config.meta;
    this.syncSweep();
  }

  connectedCallback(): void {
    super.connectedCallback();
    this.syncSweep();
    // A header that owned the band before it was moved may still show it.
    this.requestUpdate();
  }

  disconnectedCallback(): void {
    super.disconnectedCallback();
    this.syncSweep();
  }

  /** Adds or removes this card in the registry and re-renders on an owner change. */
  private syncSweep(): void {
    const before = owner();
    const i = sweepers.indexOf(this);
    const want = this.wantsSweep && this.isConnected;
    if (want && i < 0) sweepers.push(this);
    if (!want && i >= 0) sweepers.splice(i, 1);
    const after = owner();
    if (before === after) return;
    before?.requestUpdate();
    after?.requestUpdate();
  }

  protected validateConfig(config: Partial<BoberHeaderConfig>): void {
    if (config.checks !== undefined && !Array.isArray(config.checks)) {
      throw new Error('checks must be a list');
    }
    if (config.limits !== undefined && !Array.isArray(config.limits)) {
      throw new Error('limits must be a list');
    }
  }

  protected watchedEntities(): string[] {
    const c = this.config;
    const ids = [c.entity, c.health_entity, c.problems_entity, c.uptime_entity];
    for (const check of items(c.checks)) ids.push(check?.entity);
    for (const l of items(c.limits)) ids.push(l?.entity, l?.min_entity, l?.max_entity);
    return ids.filter((id): id is string => !!id);
  }

  /** The timestamp shows seconds. */
  protected tickMs(): number {
    return 1000;
  }

  getCardSize(): number {
    return 3;
  }

  getGridOptions(): { columns: number | 'full'; rows: number | 'auto' } {
    return { columns: 'full', rows: 'auto' };
  }

  /**
   * Red border only while `health_entity` exists and is not `on`, like the
   * source; issues alone, and a missing health entity, keep it.
   */
  protected cardClass(): string {
    const id = this.config.health_entity;
    const h = id ? this.hass?.states[id] : undefined;
    return h && h.state !== 'on' ? 'bad' : '';
  }

  protected render(): TemplateResult {
    const owns = owner() === this && this.isConnected;
    return html`${super.render()}${owns ? html`<div class="sweep"></div>` : nothing}`;
  }

  protected renderBody(): TemplateResult {
    const c = this.config;
    const issues = headerIssues(this.hass, c);
    const ok = headerHealthy(this.hass, c) && issues.length === 0;
    const verdict = ok
      ? html`<span class="g">[ OK ]</span> <span class="w">ALL SYSTEMS NOMINAL</span>`
      : html`<span class="r alarm">[ !! ] ANOMALY DETECTED</span>
          <span class="r">${issues.join(' · ') || 'HEALTH CHECK FAILED'}</span>`;
    const up = c.uptime_entity
      ? html`UPTIME <span class="c">${stateOf(this.hass, c.uptime_entity)}</span> · `
      : nothing;
    return html`<div class="top d">
        <span>${c.tagline ?? 'BOBER TERMINAL'}</span>
        <span>${this.meta.value}</span>
      </div>
      <div class="prompt g">
        <span class="d">${c.prompt ?? 'bober@home:~$'}</span> ${c.command ?? './status'}<span
          class="blink"
          >█</span
        >
      </div>
      <div class="status">
        <span class="verdict">${verdict}</span
        ><span class="stamp d">${up}${timestamp(new Date())}</span>
      </div>`;
  }
}

registerCard(
  {
    type: 'bober-terminal-header',
    name: 'Bober Header',
    description: 'Shell-prompt banner with a global verdict and the view sweep',
  },
  BoberHeaderCard,
);
