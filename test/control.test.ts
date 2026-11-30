import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { BoberControlCard } from '../src/cards/control';
import { collectActions, ent, hass, mountCard, pointer } from './helpers';

const mount = (cfg: Record<string, unknown>, h = hass({})) =>
  mountCard<BoberControlCard>('bober-terminal-control', cfg, h);

beforeEach(() => vi.useFakeTimers());
afterEach(() => {
  vi.useRealTimers();
  document.body.replaceChildren();
});

describe('bober-terminal-control', () => {
  it('shows [ 21.5 °C ] in cyan with friendly name', async () => {
    const card = await mount(
      { entity: 'sensor.t' },
      hass({ 'sensor.t': ent('21.5', { unit_of_measurement: '°C', friendly_name: 'Temp' }) }),
    );
    const val = card.shadowRoot!.querySelector('.val')!;
    expect(val.textContent).toBe('[ 21.5 °C ]');
    expect(val.classList.contains('c')).toBe(true);
    expect(card.shadowRoot!.querySelector('.name')!.textContent).toBe('Temp');
  });

  it('lets the name keep room and the state shrink, with the full state as a tooltip', async () => {
    const styles = (BoberControlCard.styles as unknown as { cssText: string }[])
      .map((s) => s.cssText)
      .join('');
    expect(styles).toContain('grid-template-columns: 18px minmax(5ch, 1fr) minmax(0, max-content)');
    expect(styles).toMatch(/\.val\s*{[^}]*text-overflow: ellipsis/);
    const card = await mount({ entity: 'light.k' }, hass({ 'light.k': ent('unavailable') }));
    expect(card.shadowRoot!.querySelector('.val')!.getAttribute('title')).toBe('UNAVAILABLE');
  });

  it('formats a numeric state with the entity precision and locale', async () => {
    const card = await mount(
      { entity: 'sensor.t' },
      hass(
        { 'sensor.t': ent('21.46', { unit_of_measurement: '°C' }, 'sensor.t') },
        {
          locale: { language: 'it', number_format: 'language' },
          entities: { 'sensor.t': { entity_id: 'sensor.t', display_precision: 1 } },
        },
      ),
    );
    expect(card.shadowRoot!.querySelector('.val')!.textContent).toBe('[ 21,5 °C ]');
  });

  it('uses green for on and dim for off, uppercase state', async () => {
    const card = await mount({ entity: 'light.a' }, hass({ 'light.a': ent('on', {}, 'light.a') }));
    const val = card.shadowRoot!.querySelector('.val')!;
    expect(val.textContent).toBe('[ ON ]');
    expect(val.classList.contains('g')).toBe(true);
    card.hass = hass({ 'light.a': ent('off', {}, 'light.a') });
    await card.updateComplete;
    expect(card.shadowRoot!.querySelector('.val')!.classList.contains('d')).toBe(true);
  });

  it('shows [ UNAVAILABLE ] in red for a missing entity, named by entity id', async () => {
    const card = await mount({ entity: 'sensor.gone' });
    const val = card.shadowRoot!.querySelector('.val')!;
    expect(val.textContent).toBe('[ UNAVAILABLE ]');
    expect(val.classList.contains('r')).toBe(true);
    expect(card.shadowRoot!.querySelector('.name')!.textContent).toBe('sensor.gone');
  });

  it('has a one-row grid size', async () => {
    const card = await mount({ entity: 'light.a' });
    expect(card.getGridOptions()).toEqual({ columns: 6, rows: 1 });
  });

  it('throws without entity', () => {
    const el = new BoberControlCard();
    expect(() => el.setConfig({ type: 'custom:bober-terminal-control' } as never)).toThrow(
      'entity is required',
    );
  });

  it('tap toggles, hold opens more-info', async () => {
    const card = await mount({ entity: 'light.a' }, hass({ 'light.a': ent('on', {}, 'light.a') }));
    const events = collectActions(card);
    const target = card.shadowRoot!.querySelector('ha-card')!;
    pointer(target, 'pointerdown');
    pointer(target, 'pointerup');
    pointer(target, 'pointerdown');
    vi.advanceTimersByTime(500);
    pointer(target, 'pointerup');
    expect(events.map((e) => e.detail.action)).toEqual(['tap', 'hold']);
    expect(events[0].detail.config.tap_action).toEqual({ action: 'toggle' });
    expect(events[1].detail.config.hold_action).toEqual({ action: 'more-info' });
  });
});
