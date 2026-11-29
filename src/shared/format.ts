import type { ColorClass, HassEntity, HomeAssistant, Level } from './types';

const LEVEL_CLASS: Record<Level, ColorClass> = { ok: 'g', warn: 'a', bad: 'r', off: 'd' };
const LEVEL_TAG: Record<Level, string> = { ok: 'OK', warn: 'WARN', bad: 'FAIL', off: 'N/A' };

export function levelClass(level: Level): ColorClass {
  return LEVEL_CLASS[level];
}

export function levelTag(level: Level): string {
  return LEVEL_TAG[level];
}

export function isUnavailable(state?: string): boolean {
  return state === undefined || state === 'unavailable' || state === 'unknown';
}

export function stateClass(state: string | undefined): ColorClass {
  if (isUnavailable(state)) return 'r';
  if (state === 'on') return 'g';
  if (state === 'off') return 'd';
  return 'c';
}

/**
 * A config list of states as strings. Home Assistant parses YAML dashboards as
 * YAML 1.1, where unquoted `on`/`off` (and `yes`/`no`) become booleans and `3`
 * a number, so `true`/`false` map back to `on`/`off` and the rest to `String()`.
 * A single value becomes a one-item list; anything missing an empty list.
 */
export function toStateList(list: unknown): string[] {
  if (list === undefined || list === null) return [];
  const items: unknown[] = Array.isArray(list) ? list : [list];
  return items.map((v) => (v === true ? 'on' : v === false ? 'off' : String(v)));
}

/**
 * Display text of a state or attribute value (any JSON value), or `undefined`
 * for `null`/`undefined`. It is `String()`, so arrays join with commas.
 */
export function valueText(value: unknown): string | undefined {
  if (value === null || value === undefined) return undefined;
  // eslint-disable-next-line @typescript-eslint/no-base-to-string -- attributes hold any JSON value; String() is the display the cards have always used (an object shows as `[object Object]`).
  return String(value);
}

/** Relative time such as `5M AGO`; unparseable input is returned upper-cased. */
export function formatAgo(t: string | null | undefined, now: number): string {
  if (t === null || t === undefined) return '--';
  const m = (now - Date.parse(t)) / 60000;
  if (Number.isNaN(m)) return t.toUpperCase();
  if (m < 1) return 'JUST NOW';
  if (m < 60) return `${Math.round(m)}M AGO`;
  if (m < 1440) return `${Math.round(m / 60)}H AGO`;
  return `${Math.round(m / 1440)}D AGO`;
}

const pad = (n: number): string => String(n).padStart(2, '0');

/**
 * Short relative time in the gallery's lower-case wording: `5m ago`, `2h ago`,
 * `2d ago`. A missing or unparseable timestamp is `no data`.
 */
export function formatAgoShort(t: string | undefined, now: number): string {
  const m = (now - Date.parse(t ?? '')) / 60000;
  if (Number.isNaN(m)) return 'no data';
  if (m < 60) return `${Math.round(m)}m ago`;
  if (m < 1440) return `${Math.round(m / 60)}h ago`;
  return `${Math.round(m / 1440)}d ago`;
}

/** `YYYY-MM-DD HH:MM` in local time. All-digit input is epoch seconds. */
export function formatDateTime(raw: string): string {
  const ms = /^\d+(\.\d+)?$/.test(raw) ? Number(raw) * 1000 : Date.parse(raw);
  const d = new Date(ms);
  if (Number.isNaN(d.getTime())) return raw.toUpperCase();
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

/** Joins a value and its unit: no space before `%` or `°` units (`42%`, `72°C`), one otherwise (`3.2 kW`). */
export function joinValueUnit(value: string, unit: string): string {
  if (!unit) return value;
  return /^[%°]/.test(unit) ? `${value}${unit}` : `${value} ${unit}`;
}

/* ── Numbers ─────────────────────────────────────────────────────────────
   Decimals from YAML or the editor can be anything (-1, 200, "2", null), and
   Number#toFixed throws a RangeError outside 0..100. Everything below clamps
   them to 0..20 (truncated); a value that is not a finite number means "no
   decimals given". */

/** Clamps a decimals setting to an integer in 0..20; `null` when it is not a finite number. */
export function clampDecimals(decimals: unknown): number | null {
  const d =
    typeof decimals === 'number'
      ? decimals
      : typeof decimals === 'string' && decimals.trim() !== ''
        ? Number(decimals)
        : NaN;
  if (!Number.isFinite(d)) return null;
  return Math.min(20, Math.max(0, Math.trunc(d)));
}

/** `n.toFixed(decimals)` that never throws: decimals are clamped, invalid ones give `String(n)`. */
export function toFixedSafe(n: number, decimals: unknown): string {
  const d = clampDecimals(decimals);
  return d === null ? String(n) : n.toFixed(d);
}

/** Locales by Home Assistant `number_format`, as in the HA frontend's `numberFormatToLocale`. */
const NUMBER_FORMAT_LOCALES: Partial<Record<string, string[]>> = {
  comma_decimal: ['en-US', 'en'],
  decimal_comma: ['de', 'es', 'it'],
  space_comma: ['fr', 'sv', 'cs'],
  quote_decimal: ['de-CH'],
};

/**
 * Locale and grouping for numbers, following the user's profile like HA does:
 *
 * - `language` (default): the UI language (`hass.locale.language`, else `en`).
 * - `system`: the browser's own locale (`undefined`).
 * - `none`: `en-US` without grouping (`12345.6`).
 * - `comma_decimal` / `decimal_comma` / `space_comma` / `quote_decimal`: HA's fixed locales.
 * - any other value is tried as a BCP 47 tag (e.g. `it`), falling back to the language.
 */
export function numberLocale(hass: HomeAssistant | undefined): {
  locales: string | string[] | undefined;
  useGrouping: boolean;
} {
  const language = hass?.locale?.language || 'en';
  const fmt = hass?.locale?.number_format;
  if (!fmt || fmt === 'language') return { locales: language, useGrouping: true };
  if (fmt === 'system') return { locales: undefined, useGrouping: true };
  if (fmt === 'none') return { locales: 'en-US', useGrouping: false };
  const fixed = NUMBER_FORMAT_LOCALES[fmt];
  if (fixed) return { locales: fixed, useGrouping: true };
  try {
    return { locales: Intl.getCanonicalLocales(fmt), useGrouping: true };
  } catch {
    return { locales: language, useGrouping: true };
  }
}

/** Fraction digits of a number's shortest string form (`1.25` → 2), at most 20. */
function ownDecimals(n: number): number {
  const s = String(Math.abs(n));
  if (s.includes('e')) return 20;
  const dot = s.indexOf('.');
  return dot < 0 ? 0 : Math.min(20, s.length - dot - 1);
}

const formatters = new Map<string, Intl.NumberFormat>();

/**
 * Formats a number for the user's locale (see {@link numberLocale}) with exactly
 * `decimals` fraction digits (clamped to 0..20). Without valid decimals it keeps
 * the value's own digits. Formatters are cached, so this is cheap to call on
 * every render.
 */
export function formatNumber(
  hass: HomeAssistant | undefined,
  value: number,
  decimals?: number,
): string {
  const d = clampDecimals(decimals) ?? ownDecimals(value);
  const { locales, useGrouping } = numberLocale(hass);
  const key = [String(locales), useGrouping, d].join('|');
  let f = formatters.get(key);
  if (!f) {
    try {
      f = new Intl.NumberFormat(locales, {
        minimumFractionDigits: d,
        maximumFractionDigits: d,
        useGrouping,
      });
    } catch {
      return value.toFixed(d);
    }
    formatters.set(key, f);
  }
  return f.format(value);
}

/**
 * The entity's display precision: the `display_precision` attribute, else the
 * entity registry's (`hass.entities[id].display_precision`, set in the entity's
 * settings dialog), else `undefined`.
 */
export function entityPrecision(
  hass: HomeAssistant | undefined,
  stateObj: HassEntity,
): number | undefined {
  const attr = stateObj.attributes.display_precision;
  if (clampDecimals(attr) !== null) return attr as number;
  const reg = hass?.entities?.[stateObj.entity_id]?.display_precision;
  return clampDecimals(reg) !== null ? reg : undefined;
}

/** Whether a state string is a plain finite number (`"21.5"`, not `""` or `"on"`). */
export function isNumericState(state: string): boolean {
  return state.trim() !== '' && Number.isFinite(Number(state));
}

/**
 * A numeric state formatted for display: with explicit `decimals` when they are
 * valid, else with the entity's precision, else the raw state string unchanged.
 * Non-numeric states are always returned unchanged.
 */
export function formatEntityNumber(
  hass: HomeAssistant | undefined,
  stateObj: HassEntity,
  decimals?: number,
): string {
  const state = stateObj.state;
  if (!isNumericState(state)) return state;
  const d = clampDecimals(decimals) ?? entityPrecision(hass, stateObj);
  return d === undefined ? state : formatNumber(hass, Number(state), d);
}

const RATE_UNITS = ['B/s', 'KB/s', 'MB/s', 'GB/s'] as const;

/**
 * A transfer rate in bytes per second, scaled by 1024 up to GB/s: `0 B/s`,
 * `1.5 KB/s`, `1.0 MB/s` (one decimal from KB/s up). `null` (or a non-finite
 * value) is `--`.
 */
export function formatRate(bytesPerSecond: number | null): string {
  if (bytesPerSecond === null || !Number.isFinite(bytesPerSecond)) return '--';
  let value = bytesPerSecond;
  let unit = 0;
  while (value >= 1024 && unit < RATE_UNITS.length - 1) {
    value /= 1024;
    unit++;
  }
  return `${value.toFixed(unit ? 1 : 0)} ${RATE_UNITS[unit]}`;
}

/**
 * A duration in minutes, rounded: `45` below an hour, `H:MM` from an hour up
 * (`125` is `2:05`). `null` (or a non-finite value) is `--`.
 */
export function formatMinutes(m: number | null): string {
  if (m === null || !Number.isFinite(m)) return '--';
  const total = Math.round(m);
  if (total < 60) return String(total);
  return `${Math.floor(total / 60)}:${pad(total % 60)}`;
}
