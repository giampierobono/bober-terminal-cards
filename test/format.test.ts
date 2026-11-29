import { describe, expect, it } from 'vitest';
import {
  formatAgo,
  formatDateTime,
  isUnavailable,
  joinValueUnit,
  levelClass,
  levelTag,
  stateClass,
} from '../src/shared/format';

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
