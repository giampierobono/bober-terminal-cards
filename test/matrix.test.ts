import { matrixCell } from 'bober-core/cards/matrix';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { BoberMatrixCard, cellText } from '../src/cards/matrix';
import { ent, hass, mountCard } from './helpers';

afterEach(() => {
  document.body.replaceChildren();
});

const cfg = {
  title: 'ACT',
  source: 'src',
  columns: ['TODAY', 'WEEK'],
  rows: [
    { label: 'A', entities: ['s.a', 's.b'], scale: 0.001, decimals: 2, unit: 'k', cls: 'g' },
    { label: 'B', entities: ['s.c', null] },
  ],
};
const h = () =>
  hass({
    's.a': ent('1234.5', {}, 's.a'),
    's.b': ent('unavailable', {}, 's.b'),
    's.c': ent('7', {}, 's.c'),
  });

describe('cellText', () => {
  it('shows a cell without a number as --', () => {
    expect(cellText(null)).toBe('--');
    expect(cellText('1,23')).toBe('1,23');
    expect(cellText(matrixCell({ label: 'x', entities: [] }, 's.b', h()))).toBe('--');
  });
});

describe('bober-terminal-matrix', () => {
  it('renders head, cells, dim unit with leading space, default cls w', async () => {
    const card = await mountCard<BoberMatrixCard>('bober-terminal-matrix', cfg, h());
    const r = card.shadowRoot!;
    expect(r.querySelector('.title b')!.textContent).toBe('> ACT');
    expect([...r.querySelectorAll('.head .col')].map((e) => e.textContent)).toEqual([
      'TODAY',
      'WEEK',
    ]);
    const nums = r.querySelectorAll('.num');
    expect(nums[0].textContent).toBe('1.23 k');
    expect(nums[0].classList.contains('g')).toBe(true);
    expect(nums[0].querySelector('.d')!.textContent).toBe(' k');
    expect(nums[1].textContent).toBe('-- k');
    expect(nums[2].classList.contains('w')).toBe(true);
    expect(nums[3].textContent).toBe('--');
    expect(card.getGridOptions()).toEqual({ columns: 12, rows: 'auto' });
  });

  it('passes the column count by custom property (min 1)', async () => {
    const card = await mountCard<BoberMatrixCard>('bober-terminal-matrix', cfg, h());
    const m = card.shadowRoot!.querySelector<HTMLElement>('.matrix')!;
    expect(m.style.getPropertyValue('--cols')).toBe('2');
    const css = BoberMatrixCard.styles.map((s) => (s as { cssText: string }).cssText).join('');
    expect(css).toContain('minmax(0, 1.4fr) repeat(var(--cols, 1), minmax(0, 1fr))');
    const none = await mountCard<BoberMatrixCard>(
      'bober-terminal-matrix',
      { columns: [], rows: [] },
      h(),
    );
    expect(
      none.shadowRoot!.querySelector<HTMLElement>('.matrix')!.style.getPropertyValue('--cols'),
    ).toBe('1');
  });

  it('hides the column header under 760px like the original', () => {
    const css = BoberMatrixCard.styles.map((s) => (s as { cssText: string }).cssText).join('');
    expect(css).toMatch(/@media \(max-width: 760px\)\s*\{\s*\.row\.head\s*\{\s*display: none;/);
  });

  it('re-renders on a cell entity change, not on an unrelated one', async () => {
    const base = h();
    const card = await mountCard<BoberMatrixCard>('bober-terminal-matrix', cfg, base);
    const spy = vi.spyOn(card as never, 'renderBody');
    card.hass = { ...base, states: { ...base.states, 'x.y': ent('1', {}, 'x.y') } };
    await card.updateComplete;
    expect(spy).not.toHaveBeenCalled();
    card.hass = { ...base, states: { ...base.states, 's.a': ent('2000', {}, 's.a') } };
    await card.updateComplete;
    expect(spy).toHaveBeenCalledTimes(1);
    expect(card.shadowRoot!.querySelector('.num')!.textContent).toBe('2.00 k');
  });

  it('cells are passive (no own-action elements)', async () => {
    const card = await mountCard<BoberMatrixCard>('bober-terminal-matrix', cfg, h());
    expect(card.shadowRoot!.querySelector('[data-bober-own-action]')).toBeNull();
  });

  it('survives a missing hass and validates lists', async () => {
    const card = await mountCard<BoberMatrixCard>('bober-terminal-matrix', cfg, hass({}));
    expect(card.shadowRoot!.querySelectorAll('.num').length).toBe(4);
    const c = new BoberMatrixCard();
    expect(() => c.setConfig({ type: 'x', columns: 'a', rows: [] } as never)).toThrow(
      'columns must be a list',
    );
    expect(() => c.setConfig({ type: 'x', columns: [], rows: 'a' } as never)).toThrow(
      'rows must be a list',
    );
    expect(() =>
      c.setConfig({ type: 'x', columns: [], rows: [{ label: 'a', entities: 's.a' }] } as never),
    ).toThrow('entities list');
    expect(() => c.setConfig({ type: 'x', columns: [], rows: [null] } as never)).toThrow(
      'entities list',
    );
  });

  it('stub type is custom:bober-terminal-matrix', () => {
    expect(BoberMatrixCard.getStubConfig().type).toBe('custom:bober-terminal-matrix');
  });
});
