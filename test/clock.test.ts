import '../src/cards/kv';

import { CLOCK_MS } from 'bober-core/clock';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import type { BoberKvCard } from '../src/cards/kv';
import { ent, hass, mountCard } from './helpers';

// subscribeClock and the base-card tick are tested in bober-core; this covers the kv card.

beforeEach(() => vi.useFakeTimers());
afterEach(() => {
  document.body.replaceChildren();
  vi.useRealTimers();
});

describe('bober-terminal-kv relative times', () => {
  it('refreshes "ago" rows on the clock', async () => {
    vi.setSystemTime(Date.parse('2026-11-29T12:00:00Z'));
    const card = await mountCard<BoberKvCard>(
      'bober-terminal-kv',
      { rows: [{ entity: 's.a', label: 'SEEN', format: 'ago' }] },
      hass({ 's.a': ent('2026-11-29T11:55:00Z', {}, 's.a') }),
    );
    const val = () => card.shadowRoot!.querySelector('.val')!.textContent;
    expect(val()).toBe('5M AGO');
    vi.advanceTimersByTime(2 * CLOCK_MS);
    await card.updateComplete;
    expect(val()).toBe('6M AGO');
  });

  it('only ticks when a row uses format ago', async () => {
    await mountCard<BoberKvCard>(
      'bober-terminal-kv',
      { rows: [{ entity: 's.a', label: 'A' }] },
      hass({ 's.a': ent('1', {}, 's.a') }),
    );
    expect(vi.getTimerCount()).toBe(0);
  });
});
