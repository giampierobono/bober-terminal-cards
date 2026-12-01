import {
  type EventLineModel,
  eventLineModels,
  EventLogCardLogic,
  type EventStatus,
  lastEventMinutes,
} from 'bober-core/cards/event-log';
import { formatClock, formatDayMonth } from 'bober-core/format';
import { registerCard } from 'bober-core/register';
import type { HomeAssistant } from 'bober-core/types';
import { css, html, type TemplateResult } from 'lit';

import { DOCS_URL } from '../shared/docs';
import { boberStyles } from '../shared/styles';

// Only for the docs test's glob; Task 8 points that test at bober-core and drops this.
export { CONFIG_KEYS } from 'bober-core/cards/event-log';

/** One rendered log line; `daySep` is set on the first line of a new day. */
export interface EventLine {
  daySep?: string;
  time: string;
  label: string;
  from: string;
  to: string;
  cls: 'g' | 'r' | 'a' | 'd';
}

const STATUS_CLASS: Record<EventStatus, EventLine['cls']> = {
  good: 'g',
  bad: 'r',
  quiet: 'd',
  other: 'a',
};

/**
 * A line as shown: the time and day in the profile of `hass`, the label upper-cased with
 * whitespace as dots (`?` when missing), from/to upper-cased (`—` when missing).
 */
export function eventLook(m: EventLineModel, hass?: HomeAssistant): EventLine {
  const line: EventLine = {
    time: formatClock(hass, m.at, true),
    label: (m.label ?? '?').toUpperCase().replace(/\s+/g, '.'),
    from: (m.from ?? '—').toUpperCase(),
    to: (m.to ?? '—').toUpperCase(),
    cls: STATUS_CLASS[m.status],
  };
  if (m.newDay) line.daySep = formatDayMonth(hass, m.at);
  return line;
}

/** The first `rows` events (newest first) as shown; see `eventLineModels` and `eventLook`. */
export function eventLines(
  events: unknown,
  quiet: string[],
  rows: number,
  hass?: HomeAssistant,
): EventLine[] {
  return eventLineModels(events, quiet, rows, hass).map((m) => eventLook(m, hass));
}

/** `last Xm ago` (h, d) from the minutes since the newest event, or `no events yet`. */
export function lastAgoText(m: number | null): string {
  if (m === null) return 'no events yet';
  if (m < 60) return `last ${m}m ago`;
  if (m < 1440) return `last ${Math.round(m / 60)}h ago`;
  return `last ${Math.round(m / 1440)}d ago`;
}

/** `last Xm ago` (h, d) from the newest event with a valid time, or `no events yet`. */
export function lastAgo(events: unknown, now: number): string {
  return lastAgoText(lastEventMinutes(events, now));
}

/** Terminal event log: one line per state change, with day separators; scrolls inside its box. */
export class BoberEventLogCard extends EventLogCardLogic {
  static cardType = 'bober-terminal-event-log';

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
    const log = this.logModel(Date.now());
    const lines = log.lines.map((m) => eventLook(m, this.hass));
    // One time column for the whole card (monospace), so the rows line up.
    const timeWidth = Math.max(8, ...lines.map((l) => l.time.length));
    return html`<div class="title">
        <span><b>&gt; ${c.title || 'EVENT.LOG'}</b></span>
        <span>${lines.length} events · ${lastAgoText(log.lastMinutes)}</span>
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
    type: BoberEventLogCard.cardType,
    name: 'Bober Event Log',
    description: 'Terminal log of state changes with day separators and quiet entities',
  },
  BoberEventLogCard,
  DOCS_URL,
);
