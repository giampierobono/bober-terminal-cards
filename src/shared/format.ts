import { type Ago, ago, formatDayMonth } from 'bober-core/format';
import type { HomeAssistant, Level } from 'bober-core/types';

/**
 * The terminal's words and casing on top of the core's format helpers, which return
 * un-cased, localized text and `null` or a semantic value where a value is missing.
 */

/** The status tag of each level. */
export const LEVEL_TAG: Record<Level, string> = { ok: 'OK', warn: 'WARN', bad: 'FAIL', off: 'N/A' };

/** The status tag of a level: `OK`, `WARN`, `FAIL` or `N/A`. */
export function levelTag(level: Level): string {
  return LEVEL_TAG[level];
}

/** A parsed relative time: `JUST NOW`, `5M AGO`, `3H AGO`, `2D AGO`. */
export function agoWords(a: Ago): string {
  return a.justNow ? 'JUST NOW' : `${a.value}${a.unit.toUpperCase()} AGO`;
}

/**
 * Relative time such as `5M AGO` (see {@link agoWords}); `--` when `t` is missing, and an
 * unparseable `t` upper-cased.
 */
export function agoText(t: string | null | undefined, now: number): string {
  if (t === null || t === undefined) return '--';
  const a = ago(t, now);
  return a ? agoWords(a) : t.toUpperCase();
}

/**
 * Short relative time in the gallery's lower-case wording: `5m ago`, `2h ago`, `2d ago`
 * (no "just now": under a minute is `0m ago` or `1m ago`). A missing or unparseable
 * timestamp is `no data`.
 */
export function agoShortText(t: string | undefined, now: number): string {
  const a = ago(t, now);
  return a ? `${a.value}${a.unit} ago` : 'no data';
}

/** Day and short month of `d` in the profile's language, upper-case: `30 NOV`, `1 DIC`. */
export function dayMonthText(hass: HomeAssistant | undefined, d: Date): string {
  return formatDayMonth(hass, d).toUpperCase();
}
