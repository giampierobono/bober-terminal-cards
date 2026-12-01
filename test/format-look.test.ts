import type { HomeAssistant } from 'bober-core/types';
import { describe, expect, it } from 'vitest';

import { agoShortText, agoText, agoWords, dayMonthText, levelTag } from '../src/shared/format';
import { hass } from './helpers';

const NOW = Date.parse('2026-11-29T12:00:00Z');
const MIN = 60000;
const at = (ms: number) => new Date(NOW - ms).toISOString();

describe('terminal format look', () => {
  it('levelTag', () => {
    expect([levelTag('ok'), levelTag('warn'), levelTag('bad'), levelTag('off')]).toEqual([
      'OK',
      'WARN',
      'FAIL',
      'N/A',
    ]);
  });

  it('agoText', () => {
    expect(agoText('2026-11-29T11:59:40Z', NOW)).toBe('JUST NOW');
    expect(agoText('2026-11-29T11:55:00Z', NOW)).toBe('5M AGO');
    expect(agoText('2026-11-29T09:00:00Z', NOW)).toBe('3H AGO');
    expect(agoText('2026-11-27T12:00:00Z', NOW)).toBe('2D AGO');
    expect(agoText('2026-11-29T12:05:00Z', NOW)).toBe('JUST NOW');
    expect(agoText('never', NOW)).toBe('NEVER');
    expect(agoText('', NOW)).toBe('');
    expect(agoText(null, NOW)).toBe('--');
    expect(agoText(undefined, NOW)).toBe('--');
  });

  it('agoWords', () => {
    expect(agoWords({ value: 5, unit: 'm', justNow: false })).toBe('5M AGO');
    expect(agoWords({ value: 1, unit: 'm', justNow: true })).toBe('JUST NOW');
  });

  it('agoShortText uses the lower-case gallery wording', () => {
    expect(agoShortText(at(5 * MIN), NOW)).toBe('5m ago');
    expect(agoShortText(at(120 * MIN), NOW)).toBe('2h ago');
    expect(agoShortText(at(2 * 1440 * MIN), NOW)).toBe('2d ago');
    expect(agoShortText(at(0.7 * MIN), NOW)).toBe('1m ago');
    expect(agoShortText(at(-5 * MIN), NOW)).toBe('-5m ago');
    expect(agoShortText('garbage', NOW)).toBe('no data');
    expect(agoShortText(undefined, NOW)).toBe('no data');
  });

  it('dayMonthText is the day and the short month of the language, upper-case', () => {
    const lang = (language: string): HomeAssistant => hass({}, { locale: { language } });
    expect(dayMonthText(lang('it'), new Date(2026, 10, 30))).toBe('30 NOV');
    expect(dayMonthText(lang('it'), new Date(2026, 11, 1))).toBe('1 DIC');
    expect(dayMonthText(lang('it'), new Date(2026, 0, 5))).toBe('5 GEN');
    expect(dayMonthText(lang('en-US'), new Date(2026, 11, 5))).toBe('5 DEC');
    expect(dayMonthText(undefined, new Date(2026, 11, 5))).toBe('5 DEC');
  });
});
