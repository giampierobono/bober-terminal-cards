import { BoberBaseCard } from 'bober-core/base-card';
import {
  computeLabel,
  entityField,
  firstEntityWithAttribute,
  type HaConfigForm,
  numberField,
  textField,
} from 'bober-core/editor';
import { formatClock, formatDayMonth, formatNumber } from 'bober-core/format';
import { attributeOf, isItem } from 'bober-core/lists';
import { registerCard } from 'bober-core/register';
import type { HomeAssistant } from 'bober-core/types';
import { css, html, type TemplateResult } from 'lit';

import { DOCS_URL } from '../shared/docs';
import { boberStyles } from '../shared/styles';

export interface BoberEventLogConfig {
  type: string;
  entity: string;
  title?: string;
  rows?: number | null;
  quiet?: string[];
}

/** Every documented top-level option; `test/docs.test.ts` checks the card doc names each. */
export const CONFIG_KEYS = [
  'entity',
  'title',
  'rows',
  'quiet',
] as const satisfies readonly (keyof BoberEventLogConfig)[];

// The default of `T` must be `true`: a key missing from CONFIG_KEYS makes this a type error.
export type ConfigKeysComplete<
  T extends true = [
    Exclude<keyof BoberEventLogConfig, 'type' | (typeof CONFIG_KEYS)[number]>,
  ] extends [never]
    ? true
    : false,
> = T;

/** One rendered log line; `daySep` is set on the first line of a new day. */
export interface EventLine {
  daySep?: string;
  time: string;
  label: string;
  from: string;
  to: string;
  cls: 'g' | 'r' | 'a' | 'd';
}

const GOOD = ['on', 'none', 'home', 'running', 'ok'];
const DEFAULT_ROWS = 25;

/** Text of a string or number; `fallback` for anything else (missing, empty, an object). */
function textOf(v: unknown, fallback: string): string {
  if (typeof v === 'number') return String(v);
  return typeof v === 'string' && v !== '' ? v : fallback;
}

/**
 * Text of a `from`/`to` value: a JS number in the user's number format, a string as it is
 * (the log holds Home Assistant's raw states, so each value is formatted once).
 */
function valueOf(hass: HomeAssistant | undefined, v: unknown): string {
  return typeof v === 'number' && Number.isFinite(v) ? formatNumber(hass, v) : textOf(v, '—');
}

/** Colour class of a state value: green for good states, red (or dim when quiet) for `off`, else amber. */
function stateClass(id: unknown, value: unknown, quiet: string[]): EventLine['cls'] {
  const v = textOf(value, '').toLowerCase();
  if (GOOD.includes(v)) return 'g';
  if (v === 'off') {
    const eid = textOf(id, '');
    return quiet.some((q) => eid.startsWith(q)) ? 'd' : 'r';
  }
  return 'a';
}

/** The date of an event's `t`, or undefined when it is not a parseable string. */
function eventDate(e: unknown): Date | undefined {
  if (!isItem(e) || typeof e.t !== 'string') return undefined;
  const d = new Date(e.t);
  return Number.isNaN(d.getTime()) ? undefined : d;
}

/**
 * The first `rows` events (newest first) as log lines in local time, with the time, day and
 * numbers in the profile of `hass`. Items that are not
 * objects or have no valid ISO `t` are dropped; anything that is not a list gives no lines.
 */
export function eventLines(
  events: unknown,
  quiet: string[],
  rows: number,
  hass?: HomeAssistant,
): EventLine[] {
  if (!Array.isArray(events)) return [];
  let day = '';
  const lines: EventLine[] = [];
  for (const e of (events as unknown[]).slice(0, rows)) {
    const d = eventDate(e);
    if (!d || !isItem(e)) continue;
    const k = d.toDateString();
    const line: EventLine = {
      time: formatClock(hass, d, true),
      label: textOf(e.name || e.id, '?')
        .toUpperCase()
        .replace(/\s+/g, '.'),
      // `—` marks a missing from/to (e.g. the first state of a new entity).
      from: valueOf(hass, e.from).toUpperCase(),
      to: valueOf(hass, e.to).toUpperCase(),
      cls: stateClass(e.id, e.to, quiet),
    };
    if (k !== day) line.daySep = formatDayMonth(hass, d);
    day = k;
    lines.push(line);
  }
  return lines;
}

/** `last Xm ago` (h, d) from the newest event with a valid time, or `no events yet`. */
export function lastAgo(events: unknown, now: number): string {
  const first = Array.isArray(events)
    ? (events as unknown[]).map(eventDate).find((d) => d !== undefined)
    : undefined;
  if (!first) return 'no events yet';
  const m = Math.max(0, Math.round((now - first.getTime()) / 60000));
  if (m < 60) return `last ${m}m ago`;
  if (m < 1440) return `last ${Math.round(m / 60)}h ago`;
  return `last ${Math.round(m / 1440)}d ago`;
}

/** Terminal event log: one line per state change, with day separators; scrolls inside its box. */
export class BoberEventLogCard extends BoberBaseCard<BoberEventLogConfig> {
  static getConfigForm(): HaConfigForm {
    return {
      schema: [
        textField('title'),
        entityField('entity'),
        numberField('rows', { min: 1, max: 200 }),
      ],
      computeLabel,
      computeHelper: (s: { name: string }) =>
        s.name === 'entity'
          ? 'Sensor with an `events` attribute: [{t, id, name, from, to}], newest first. ' +
            '`quiet` (entity id prefixes whose "off" is normal) is YAML-only.'
          : undefined,
    };
  }

  static getStubConfig(hass: HomeAssistant): Record<string, unknown> {
    return {
      type: 'custom:bober-terminal-event-log',
      entity: firstEntityWithAttribute(hass, 'sensor', 'events') ?? 'sensor.event_log',
    };
  }

  static styles = [
    boberStyles,
    css`
      .log {
        max-height: 420px;
        overflow-y: auto;
        scrollbar-width: thin;
        scrollbar-color: rgba(0, 255, 156, 0.3) transparent;
      }
      .log .row {
        grid-template-columns: var(--time-w, 8ch) minmax(0, 1fr) auto;
        font-size: 11px;
        padding: 3px 2px;
      }
      .log .time {
        white-space: nowrap;
      }
      .daysep {
        font-size: 9.5px;
        letter-spacing: 0.2em;
        margin: 8px 0 2px;
      }
      .arrow {
        text-align: right;
      }
    `,
  ];

  protected validateConfig(config: Partial<BoberEventLogConfig>): void {
    if (!config.entity) throw new Error('entity is required');
    if (
      config.quiet != null &&
      !(Array.isArray(config.quiet) && config.quiet.every((q) => typeof q === 'string'))
    ) {
      throw new Error('quiet must be a list of entity id prefixes (strings)');
    }
  }

  protected tickMs(): number | null {
    return 60_000;
  }

  getCardSize(): number {
    return 4;
  }

  getGridOptions(): { columns: number | 'full'; rows: number | 'auto' } {
    return { columns: 12, rows: 'auto' };
  }

  private renderLine(l: EventLine): TemplateResult {
    return html`${l.daySep ? html`<div class="d daysep">── ${l.daySep} ──</div>` : ''}
      <div class="row ${l.cls === 'r' ? 'bad' : ''}">
        <span class="d time">${l.time}</span>
        <span class="w ell">${l.label}</span>
        <span class="ell arrow"
          ><span class="d">${l.from} →</span> <span class="${l.cls}">${l.to}</span></span
        >
      </div>`;
  }

  protected renderBody(): TemplateResult {
    const c = this.config;
    const events = attributeOf(this.hass, c.entity, 'events');
    const rows = typeof c.rows === 'number' && c.rows > 0 ? c.rows : DEFAULT_ROWS;
    const lines = eventLines(events, c.quiet ?? [], rows, this.hass);
    // One time column for the whole card (monospace), so the rows line up.
    const timeWidth = Math.max(8, ...lines.map((l) => l.time.length));
    return html`<div class="title">
        <span><b>&gt; ${c.title || 'EVENT.LOG'}</b></span>
        <span>${lines.length} events · ${lastAgo(events, Date.now())}</span>
      </div>
      <div class="log" style="--time-w: ${timeWidth}ch">
        ${
          lines.length
            ? lines.map((l) => this.renderLine(l))
            : html`<div class="d">
                waiting for the first state change<span class="blink">█</span>
              </div>`
        }
      </div>`;
  }
}

registerCard(
  {
    type: 'bober-terminal-event-log',
    name: 'Bober Event Log',
    description: 'Terminal log of state changes with day separators and quiet entities',
  },
  BoberEventLogCard,
  DOCS_URL,
);
