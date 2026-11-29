import type { ColorClass, Level } from './types';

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

/** Relative time such as `5M AGO`; unparseable input is returned upper-cased. */
export function formatAgo(t: string | null | undefined, now: number): string {
  if (t === null || t === undefined) return '--';
  const m = (now - Date.parse(t)) / 60000;
  if (Number.isNaN(m)) return String(t).toUpperCase();
  if (m < 1) return 'JUST NOW';
  if (m < 60) return `${Math.round(m)}M AGO`;
  if (m < 1440) return `${Math.round(m / 60)}H AGO`;
  return `${Math.round(m / 1440)}D AGO`;
}

const pad = (n: number): string => String(n).padStart(2, '0');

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
