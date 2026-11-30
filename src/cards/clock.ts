import { BoberBaseCard } from 'bober-core/base-card';
import { computeLabel, type HaConfigForm, textField } from 'bober-core/editor';
import { MARKUP_HELP, renderMarkup } from 'bober-core/markup';
import { registerCard } from 'bober-core/register';
import { TemplateController } from 'bober-core/template';
import type { ActionConfig } from 'bober-core/types';
import { css, html, nothing, type PropertyValues, type TemplateResult } from 'lit';
import { state } from 'lit/decorators.js';

import { DOCS_URL } from '../shared/docs';
import { boberStyles } from '../shared/styles';

/**
 * Wall-tablet clock: the time, the date and a free-form `body` (weather and
 * indoor lines), plus a full-screen night overlay while `night_entity` is `on`.
 */
export interface BoberClockConfig {
  type: string;
  entity?: string;
  /** Plain text or a Home Assistant template, rendered through `renderMarkup`. */
  body?: string;
  /** `input_boolean` / `binary_sensor`: the night overlay shows while it is `on`. */
  night_entity?: string;
  /** Tokens of {@link formatClock}; default `HH:mm`. */
  time_format?: string | null;
  /** Tokens of {@link formatClock}; default `ddd D MMMM`. */
  date_format?: string | null;
  tap_action?: ActionConfig;
  hold_action?: ActionConfig;
}

/** Every documented top-level option; `test/docs.test.ts` checks the card doc names each. */
export const CONFIG_KEYS = [
  'entity',
  'body',
  'night_entity',
  'time_format',
  'date_format',
  'tap_action',
  'hold_action',
] as const satisfies readonly (keyof BoberClockConfig)[];

// The default of `T` must be `true`: a key missing from CONFIG_KEYS makes this a type error.
export type ConfigKeysComplete<
  T extends true = [
    Exclude<keyof BoberClockConfig, 'type' | (typeof CONFIG_KEYS)[number]>,
  ] extends [never]
    ? true
    : false,
> = T;

export const DEFAULT_TIME_FORMAT = 'HH:mm';
export const DEFAULT_DATE_FORMAT = 'ddd D MMMM';

/** How long a tap hides the night overlay. */
export const NIGHT_HIDE_MS = 60_000;

/** English names, like the source's `en-GB` formatting. */
const names = (options: Intl.DateTimeFormatOptions) => {
  const f = new Intl.DateTimeFormat('en-GB', options);
  return (d: Date) => f.format(d);
};
const WEEKDAY_SHORT = names({ weekday: 'short' });
const WEEKDAY_LONG = names({ weekday: 'long' });
const MONTH_SHORT = names({ month: 'short' });
const MONTH_LONG = names({ month: 'long' });

const pad = (n: number) => String(n).padStart(2, '0');
const hour12 = (d: Date) => d.getHours() % 12 || 12;

const TOKENS: Record<string, (d: Date) => string> = {
  YYYY: (d) => String(d.getFullYear()),
  MMMM: MONTH_LONG,
  MMM: MONTH_SHORT,
  MM: (d) => pad(d.getMonth() + 1),
  M: (d) => String(d.getMonth() + 1),
  dddd: WEEKDAY_LONG,
  ddd: WEEKDAY_SHORT,
  DD: (d) => pad(d.getDate()),
  D: (d) => String(d.getDate()),
  HH: (d) => pad(d.getHours()),
  H: (d) => String(d.getHours()),
  hh: (d) => pad(hour12(d)),
  h: (d) => String(hour12(d)),
  mm: (d) => pad(d.getMinutes()),
  A: (d) => (d.getHours() < 12 ? 'AM' : 'PM'),
};

/** `[literal]` or a token, longest first. */
const TOKEN_RE = /\[([^\]]*)\]|YYYY|MMMM|MMM|MM|M|dddd|ddd|DD|D|HH|H|hh|h|mm|A/g;

/**
 * Formats `d` with a small token set (local time, English names): `YYYY`;
 * `MMMM` (December), `MMM` (Dec), `MM` (12), `M`; `dddd` (Tuesday), `ddd`
 * (Tue); `DD` (01), `D`; `HH` (00-23), `H`; `hh` (01-12), `h`; `mm`; `A`
 * (AM/PM). Text in `[...]` is literal; any other character is kept as is.
 */
export function formatClock(d: Date, format: string): string {
  return format.replace(
    TOKEN_RE,
    (token, literal: string | undefined) =>
      // TOKEN_RE matches a literal or a key of TOKENS, nothing else.
      literal ?? TOKENS[token](d),
  );
}

const TIME_HELP = `Tokens: HH H (24 h), hh h (12 h), mm, A (AM/PM), [text] literal. Default ${DEFAULT_TIME_FORMAT}.`;
const DATE_HELP = `Tokens: dddd ddd (weekday), D DD (day), MMMM MMM MM M (month), YYYY, [text] literal. Default ${DEFAULT_DATE_FORMAT}.`;

/** An option as text: YAML may give a number; null and unset are empty. */
const text = (value: unknown): string => {
  if (typeof value === 'string') return value;
  return typeof value === 'number' || typeof value === 'boolean' ? String(value) : '';
};

export class BoberClockCard extends BoberBaseCard<BoberClockConfig> {
  static getConfigForm(): HaConfigForm {
    return {
      schema: [
        textField('body', { multiline: true }),
        {
          name: 'night_entity',
          selector: { entity: { domain: ['input_boolean', 'binary_sensor'] } },
        },
        textField('time_format'),
        textField('date_format'),
      ],
      computeLabel,
      computeHelper: (s: { name: string }) =>
        ({ body: MARKUP_HELP, time_format: TIME_HELP, date_format: DATE_HELP })[s.name],
    };
  }

  static getStubConfig(): Record<string, unknown> {
    return { type: 'custom:bober-terminal-clock' };
  }

  static styles = [
    boberStyles,
    css`
      /* The night overlay is position: fixed in this shadow root: containment
         on the host or ha-card would make them its containing block and trap it. */
      :host {
        content-visibility: visible;
        contain: none;
      }
      ha-card {
        content-visibility: visible;
        contain: none;
        overflow: visible;
      }
      .wrap {
        display: flex;
        flex-direction: column;
        justify-content: space-between;
        height: 100%;
        min-height: 300px;
        /* The size container lives here, never on the host or ha-card (see above). */
        container-type: inline-size;
      }
      .time {
        font-size: clamp(36px, min(6.5vw, 30cqw), 110px);
        font-weight: 700;
        line-height: 1;
        letter-spacing: -0.02em;
      }
      .date {
        font-size: 22px;
        margin-top: 8px;
        text-transform: uppercase;
        letter-spacing: 0.12em;
      }
      .body {
        font-size: 22px;
        line-height: 1.5;
      }
      .night {
        position: fixed;
        inset: 0;
        z-index: 1000;
        background: #000;
        display: flex;
        align-items: center;
        justify-content: center;
        cursor: pointer;
        /* Outside ha-card: nothing to inherit the terminal font from. */
        font-family: var(
          --bober-font,
          'JetBrains Mono',
          'Fira Code',
          'Cascadia Code',
          ui-monospace,
          SFMono-Regular,
          Menlo,
          Consolas,
          monospace
        );
      }
      .night-time {
        font-size: 120px;
        color: #1d3a2e;
        font-weight: 700;
        line-height: 1.45;
        text-shadow: none;
      }
    `,
  ];

  /** Renders `body` when it is a template. */
  private readonly body = new TemplateController(this, () => ({
    hass: this.hass,
    template: text(this.maybeConfig?.body),
  }));

  /** True for {@link NIGHT_HIDE_MS} after a tap on the night overlay. */
  @state() private nightHidden = false;

  private hideTimer?: ReturnType<typeof setTimeout>;

  protected validateConfig(config: Partial<BoberClockConfig>): void {
    for (const key of ['time_format', 'date_format'] as const) {
      const v: unknown = config[key];
      if (v != null && typeof v !== 'string')
        throw new Error(`bober-terminal-clock: ${key} must be text`);
    }
  }

  protected watchedEntities(): string[] {
    const c = this.config;
    return [c.entity, c.night_entity].filter((id): id is string => !!id);
  }

  /** The time shows minutes; 10 s like the source. */
  protected tickMs(): number {
    return 10_000;
  }

  getCardSize(): number {
    return 5;
  }

  getGridOptions(): { columns: number | 'full'; rows: number | 'auto' } {
    return { columns: 6, rows: 'auto' };
  }

  disconnectedCallback(): void {
    super.disconnectedCallback();
    this.resetNight();
  }

  protected willUpdate(changed: PropertyValues<this>): void {
    super.willUpdate(changed);
    // The entity turned off (or went away): drop a pending hide, so the next
    // `on` shows the overlay at once.
    if (!this.isNight()) this.resetNight();
  }

  private isNight(): boolean {
    const id = this.config.night_entity;
    return !!id && this.hass?.states[id]?.state === 'on';
  }

  /** Clears the hide timeout and shows the overlay again (while night). */
  private resetNight(): void {
    if (this.hideTimer !== undefined) clearTimeout(this.hideTimer);
    this.hideTimer = undefined;
    this.nightHidden = false;
  }

  private hideNight(): void {
    this.resetNight();
    this.nightHidden = true;
    this.hideTimer = setTimeout(() => {
      this.hideTimer = undefined;
      this.nightHidden = false;
    }, NIGHT_HIDE_MS);
  }

  /** Hides on `click` (after the whole press), so no ghost click reaches what is below. */
  private readonly onNightClick = (ev: MouseEvent): void => {
    ev.stopPropagation();
    this.hideNight();
  };

  private readonly onNightKey = (ev: KeyboardEvent): void => {
    if (ev.key !== 'Enter' && ev.key !== ' ') return;
    ev.preventDefault();
    ev.stopPropagation();
    this.hideNight();
  };

  private time(): string {
    return formatClock(new Date(), this.config.time_format || DEFAULT_TIME_FORMAT);
  }

  /**
   * The overlay is a sibling of `ha-card`, like the header sweep: outside the
   * card's overflow and its tap/hold target.
   */
  protected render(): TemplateResult {
    const night =
      this.isNight() && !this.nightHidden
        ? html`<div
            class="night"
            role="button"
            tabindex="0"
            aria-label="Hide the night screen for a minute"
            data-bober-own-action
            @click=${this.onNightClick}
            @keydown=${this.onNightKey}
          >
            <div class="night-time">${this.time()}</div>
          </div>`
        : nothing;
    return html`${super.render()}${night}`;
  }

  protected renderBody(): TemplateResult {
    const c = this.config;
    const date = formatClock(new Date(), c.date_format || DEFAULT_DATE_FORMAT);
    const body = text(c.body)
      ? html`<div class="body">${renderMarkup(this.body.value)}</div>`
      : nothing;
    return html`<div class="wrap">
      <div>
        <div class="g time">${this.time()}</div>
        <div class="c date">${date}</div>
      </div>
      ${body}
    </div>`;
  }
}

registerCard(
  {
    type: 'bober-terminal-clock',
    name: 'Bober Clock',
    description: 'Wall clock with date, a templated body and a full-screen night overlay',
  },
  BoberClockCard,
  DOCS_URL,
);
