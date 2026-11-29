import { describe, expect, it } from 'vitest';

import {
  entityPrecision,
  formatAgo,
  formatAgoShort,
  formatDateTime,
  formatEntityNumber,
  formatMinutes,
  formatNumber,
  formatRate,
  isUnavailable,
  joinValueUnit,
  levelClass,
  levelTag,
  numberLocale,
  stateClass,
  toFixedSafe,
  toStateList,
} from '../src/shared/format';
import { ent, hass } from './helpers';

const NOW = Date.parse('2026-11-29T12:00:00Z');

describe('format helpers', () => {
  it('joinValueUnit', () => {
    expect(joinValueUnit('42', '%')).toBe('42%');
    expect(joinValueUnit('72', '°C')).toBe('72°C');
    expect(joinValueUnit('20', '°')).toBe('20°');
    expect(joinValueUnit('3.2', 'kW')).toBe('3.2 kW');
    expect(joinValueUnit('5', '')).toBe('5');
  });
  it('formatAgo', () => {
    expect(formatAgo('2026-11-29T11:59:40Z', NOW)).toBe('JUST NOW');
    expect(formatAgo('2026-11-29T11:55:00Z', NOW)).toBe('5M AGO');
    expect(formatAgo('2026-11-29T09:00:00Z', NOW)).toBe('3H AGO');
    expect(formatAgo('2026-11-27T12:00:00Z', NOW)).toBe('2D AGO');
    expect(formatAgo('never', NOW)).toBe('NEVER');
    expect(formatAgo(null, NOW)).toBe('--');
    expect(formatAgo(undefined, NOW)).toBe('--');
  });
  it('formatDateTime accepts epoch seconds and ISO', () => {
    expect(formatDateTime('1764417600')).toMatch(/^2025-11-29 \d\d:00$/);
    expect(formatDateTime('2026-11-29T12:00:00Z')).toMatch(/^2026-11-29 \d\d:00$/);
    expect(formatDateTime('bogus')).toBe('BOGUS');
    expect(formatDateTime('1700000000.5')).toMatch(/^2023-11-1\d \d\d:\d\d$/);
  });
  it('classes and tags', () => {
    expect([levelClass('ok'), levelClass('warn'), levelClass('bad'), levelClass('off')]).toEqual([
      'g',
      'a',
      'r',
      'd',
    ]);
    expect([levelTag('ok'), levelTag('warn'), levelTag('bad'), levelTag('off')]).toEqual([
      'OK',
      'WARN',
      'FAIL',
      'N/A',
    ]);
    expect([
      stateClass('on'),
      stateClass('off'),
      stateClass('unavailable'),
      stateClass('heat'),
    ]).toEqual(['g', 'd', 'r', 'c']);
    expect(stateClass(undefined)).toBe('r');
  });
  it('isUnavailable', () => {
    expect([
      isUnavailable(undefined),
      isUnavailable('unavailable'),
      isUnavailable('unknown'),
    ]).toEqual([true, true, true]);
    expect(isUnavailable('on')).toBe(false);
  });
});

describe('toStateList', () => {
  it('turns YAML 1.1 booleans into on/off and everything else into strings', () => {
    expect(toStateList([true, false, 3, 'idle'])).toEqual(['on', 'off', '3', 'idle']);
    expect(toStateList(undefined)).toEqual([]);
    expect(toStateList('on')).toEqual(['on']);
  });
});

describe('number formatting', () => {
  const en = hass({}, { locale: { language: 'en', number_format: 'language' } });
  const it_ = hass({}, { locale: { language: 'it', number_format: 'language' } });

  it('toFixedSafe clamps, truncates and ignores invalid decimals', () => {
    expect(toFixedSafe(67.34, 0)).toBe('67');
    expect(toFixedSafe(67.34, -1)).toBe('67');
    expect(toFixedSafe(67.34, 1.5)).toBe('67.3');
    expect(toFixedSafe(67.34, 200)).toBe('67.34000000000000341061');
    expect(toFixedSafe(67.34, NaN)).toBe('67.34');
    expect(toFixedSafe(67.34, undefined)).toBe('67.34');
    expect(toFixedSafe(67.34, 'x')).toBe('67.34');
    expect(toFixedSafe(67.34, '1')).toBe('67.3');
  });

  it('formatNumber uses the locale and fixed decimals', () => {
    expect(formatNumber(en, 12345.6, 2)).toBe('12,345.60');
    expect(formatNumber(it_, 12345.6, 2)).toBe('12.345,60');
    expect(formatNumber(it_, 3.25, 1)).toBe('3,3');
    expect(formatNumber(undefined, 2.5, 0)).toBe('3');
    expect(formatNumber(en, 67.34, -1)).toBe('67');
    expect(formatNumber(en, 67.34, 200)).toBe('67.34000000000000000000');
  });

  it('formatNumber without decimals keeps the digits of the value', () => {
    expect(formatNumber(it_, 1.2345)).toBe('1,2345');
    expect(formatNumber(en, 12000)).toBe('12,000');
  });

  it('follows number_format like Home Assistant', () => {
    const fmt = (number_format: string, language = 'en') =>
      formatNumber(hass({}, { locale: { language, number_format } }), 12345.6, 1);
    expect(fmt('none', 'it')).toBe('12345.6');
    expect(fmt('decimal_comma')).toBe('12.345,6');
    expect(fmt('comma_decimal', 'it')).toBe('12,345.6');
    expect(fmt('space_comma')).toBe('12\u202f345,6');
    expect(fmt('it')).toBe('12.345,6');
    expect(fmt('not a locale!')).toBe('12,345.6');
    expect(numberLocale(hass({}, { locale: { language: 'it', number_format: 'system' } }))).toEqual(
      { locales: undefined, useGrouping: true },
    );
  });

  it('entityPrecision reads the attribute, then the entity registry', () => {
    expect(entityPrecision(en, ent('1', { display_precision: 2 }))).toBe(2);
    const reg = hass(
      {},
      { entities: { 'sensor.x': { entity_id: 'sensor.x', display_precision: 1 } } },
    );
    expect(entityPrecision(reg, ent('1'))).toBe(1);
    expect(entityPrecision(en, ent('1'))).toBeUndefined();
  });

  it('formatEntityNumber: decimals, then precision, then the raw state', () => {
    const reg = hass(
      {},
      {
        locale: { language: 'it', number_format: 'language' },
        entities: { 'sensor.x': { entity_id: 'sensor.x', display_precision: 1 } },
      },
    );
    expect(formatEntityNumber(reg, ent('21.46'), 0)).toBe('21');
    expect(formatEntityNumber(reg, ent('21.46'))).toBe('21,5');
    expect(formatEntityNumber(en, ent('21.46'))).toBe('21.46');
    expect(formatEntityNumber(reg, ent('heating'), 1)).toBe('heating');
    expect(formatEntityNumber(en, ent('21.46'), NaN)).toBe('21.46');
  });
});

describe('panel value formats', () => {
  it('formatRate scales bytes per second by 1024', () => {
    expect(formatRate(null)).toBe('--');
    expect(formatRate(0)).toBe('0 B/s');
    expect(formatRate(1536)).toBe('1.5 KB/s');
    expect(formatRate(1048576)).toBe('1.0 MB/s');
    expect(formatRate(5e12)).toBe('4656.6 GB/s');
  });

  it('formatMinutes shows minutes, or H:MM from an hour up', () => {
    expect(formatMinutes(null)).toBe('--');
    expect(formatMinutes(45)).toBe('45');
    expect(formatMinutes(125)).toBe('2:05');
    expect(formatMinutes(60)).toBe('1:00');
  });

  it('formatAgoShort uses the lower-case gallery wording', () => {
    const MIN = 60000;
    const at = (ms: number) => new Date(NOW - ms).toISOString();
    expect(formatAgoShort(at(5 * MIN), NOW)).toBe('5m ago');
    expect(formatAgoShort(at(120 * MIN), NOW)).toBe('2h ago');
    expect(formatAgoShort(at(2 * 1440 * MIN), NOW)).toBe('2d ago');
    expect(formatAgoShort('garbage', NOW)).toBe('no data');
    expect(formatAgoShort(undefined, NOW)).toBe('no data');
  });
});
