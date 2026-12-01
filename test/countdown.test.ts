import { countdownModel } from 'bober-core/cards/countdown';
import { afterEach, describe, expect, it } from 'vitest';

import { BoberCountdownCard, countdownLook } from '../src/cards/countdown';
import { LEVEL_COLOR } from '../src/shared/panel';
import { collectActions, ent, hass, mountCard, root, tap } from './helpers';

const REM = 'sensor.rem';
const TOT = 'number.tot';
const STA = 'sensor.status';
const MODE = 'select.mode';
const WEIGHT = 'number.weight';
const IDLE = ['off', 'idle', 'standby'];

const st = (status: string, rem: string | null = '30', tot: string | null = '60') => ({
  [STA]: ent(status, {}, STA),
  ...(rem === null ? {} : { [REM]: ent(rem, {}, REM) }),
  ...(tot === null ? {} : { [TOT]: ent(tot, {}, TOT) }),
  [MODE]: ent('air fry', {}, MODE),
  [WEIGHT]: ent('450', { unit_of_measurement: 'g' }, WEIGHT),
});
const CFG = { remaining_entity: REM, total_entity: TOT, status_entity: STA };
const mount = (cfg: Record<string, unknown> = {}, h = hass(st('cooking'))) =>
  mountCard<BoberCountdownCard>('bober-terminal-countdown', { ...CFG, ...cfg }, h);
const q = (c: HTMLElement, sel: string) => root(c).querySelector<HTMLElement>(sel);

afterEach(() => {
  document.body.replaceChildren();
});

describe('countdownLook', () => {
  const look = (status: string, rem: number | null, tot: number | null) =>
    countdownLook(countdownModel(status, rem, tot, IDLE));
  it('running in minutes', () => {
    expect(look('running', 30, 60)).toEqual({
      color: LEVEL_COLOR.warn,
      big: '30',
      sub: 'MIN LEFT',
      statusText: 'RUNNING',
      statusClass: 'a',
    });
  });
  it('running over an hour shows H:MM', () => {
    expect(look('running', 125, 180)).toMatchObject({ big: '2:05', sub: 'H:MM LEFT' });
    expect(look('running', 59.5, 120)).toMatchObject({ big: '1:00', sub: 'H:MM LEFT' });
  });
  it('idle: IDLE, the upper-cased state, off colour', () => {
    expect(look(' Standby ', 30, 60)).toEqual({
      color: LEVEL_COLOR.off,
      big: 'IDLE',
      sub: 'STANDBY',
      statusText: 'STANDBY',
      statusClass: 'g',
    });
  });
  it('offline: OFF, NO SIGNAL, OFFLINE in red', () => {
    expect(look('unavailable', 30, 60)).toEqual({
      color: LEVEL_COLOR.off,
      big: 'OFF',
      sub: 'NO SIGNAL',
      statusText: 'OFFLINE',
      statusClass: 'r',
    });
  });
  it('done: DONE, the upper-cased state, ok colour', () => {
    expect(look('finished', 0, 60)).toEqual({
      color: LEVEL_COLOR.ok,
      big: 'DONE',
      sub: 'FINISHED',
      statusText: 'FINISHED',
      statusClass: 'g',
    });
  });
});

describe('bober-terminal-countdown', () => {
  it('stub type is custom:bober-terminal-countdown', () => {
    expect(BoberCountdownCard.getStubConfig(hass({})).type).toBe('custom:bober-terminal-countdown');
  });

  it('renders the title, source, ring, status and the default title', async () => {
    const c = await mount({ title: 'COOK.TIMER', source: 'fryer' });
    expect(q(c, '.title')!.textContent).toContain('COOK.TIMER');
    expect(q(c, '.title')!.textContent).toContain('fryer');
    expect(q(c, '.panel svg.ring')).toBeTruthy();
    const [big, sub] = root(c).querySelectorAll('svg.ring text');
    expect(big.textContent).toBe('30');
    expect(sub.textContent).toBe('MIN LEFT');
    expect(big.getAttribute('y')).toBe('54');
    expect(sub.getAttribute('y')).toBe('67');
    expect(sub.getAttribute('style')).toContain('font-size: 6.5px');
    expect(q(c, 'svg.ring')!.getAttribute('style')).toContain('drop-shadow(0 0 6px');
    expect(q(c, '.status')!.textContent.trim()).toBe('COOKING');
    expect(q(c, '.status span')!.classList.contains('a')).toBe(true);
    const d = await mount();
    expect(q(d, '.title')!.textContent).toContain('TIMER');
  });

  it('big text over 4 characters uses font size 15, else 20', async () => {
    const long = await mount({}, hass(st('off')));
    expect(q(long, 'svg.ring text')!.getAttribute('style')).toContain('font-size: 20px');
    const done = await mount({ idle: [] }, hass(st('finished', '0')));
    expect(q(done, 'svg.ring text')!.textContent).toBe('DONE');
    const h = await mount({}, hass(st('cooking', '605', '700')));
    expect(q(h, 'svg.ring text')!.getAttribute('style')).toContain('font-size: 15px');
  });

  it('a sub over 16 characters is cut to 15 plus an ellipsis', async () => {
    const c = await mount({ idle: [] }, hass(st('cooking completed now', '0')));
    const sub = root(c).querySelectorAll('svg.ring text')[1];
    expect(sub.textContent).toBe('COOKING COMPLET…');
  });

  it('dead state: OFF / NO SIGNAL / OFFLINE and rows show --', async () => {
    const c = await mount({ rows: [{ label: 'MODE', entity: MODE }] }, hass(st('unavailable')));
    expect(root(c).querySelectorAll('svg.ring text')[0].textContent).toBe('OFF');
    expect(root(c).querySelectorAll('svg.ring text')[1].textContent).toBe('NO SIGNAL');
    expect(q(c, '.status span')!.classList.contains('r')).toBe(true);
    expect(q(c, '.status')!.textContent.trim()).toBe('OFFLINE');
  });

  it('missing entities never throw and show the dead text', async () => {
    const c = await mountCard<BoberCountdownCard>('bober-terminal-countdown', {}, hass({}));
    expect(root(c).querySelectorAll('svg.ring text')[0].textContent).toBe('OFF');
    expect(q(c, '.status')!.textContent.trim()).toBe('OFFLINE');
  });

  it('rows: numeric states follow the profile, text states stay as they are', async () => {
    const YEAR = 'sensor.year';
    const h = hass(
      {
        ...st('cooking'),
        [WEIGHT]: ent('1234.5', { unit_of_measurement: 'g' }, WEIGHT),
        [YEAR]: ent('2026', {}, YEAR),
      },
      { locale: { language: 'it' } },
    );
    const c = await mount(
      {
        rows: [
          { label: 'W', entity: WEIGHT },
          { label: 'Y', entity: YEAR },
        ],
      },
      h,
    );
    const rows = [...root(c).querySelectorAll('.kv-row')];
    expect(rows[0].children[1].textContent.replace(/\s+/g, ' ').trim()).toBe('1.234,5 g');
    expect(rows[1].children[1].textContent.trim()).toBe('2026');
  });

  it('rows: uppercase state with unit, -- for unavailable or missing', async () => {
    const c = await mount({
      rows: [
        { label: 'PROGRAM', entity: MODE },
        { label: 'WEIGHT', entity: WEIGHT },
        { label: 'UNIT', entity: WEIGHT, unit: 'oz' },
        { label: 'NONE', entity: 'sensor.nope' },
      ],
    });
    const rows = [...root(c).querySelectorAll('.kv-row')];
    expect(rows.map((r) => r.children[0].textContent)).toEqual([
      'PROGRAM',
      'WEIGHT',
      'UNIT',
      'NONE',
    ]);
    expect(rows[0].children[1].textContent).toBe('AIR FRY');
    expect(rows[1].children[1].textContent.replace(/\s+/g, ' ').trim()).toBe('450 g');
    expect(rows[2].children[1].textContent.replace(/\s+/g, ' ').trim()).toBe('450 oz');
    expect(rows[3].children[1].textContent).toBe('--');
    expect(rows[3].children[1].classList.contains('d')).toBe(true);
  });

  it('tapping a row opens more-info without the card action', async () => {
    const c = await mount({ rows: [{ label: 'PROGRAM', entity: MODE }] });
    const events: CustomEvent<{ entityId: string }>[] = [];
    c.addEventListener('hass-more-info', (e) =>
      events.push(e as CustomEvent<{ entityId: string }>),
    );
    const act = collectActions(c);
    const row = q(c, '.kv-row')!;
    expect(row.hasAttribute('data-bober-own-action')).toBe(true);
    tap(row);
    expect(events.map((e) => e.detail.entityId)).toEqual([MODE]);
    expect(act.length).toBe(0);
  });

  it('idle: null falls back to the default list; a custom list wins', async () => {
    const c = await mount({ idle: null }, hass(st('Standby')));
    expect(root(c).querySelectorAll('svg.ring text')[0].textContent).toBe('IDLE');
    const d = await mount({ idle: ['Cooking Completed'] }, hass(st('cooking completed', '0')));
    expect(root(d).querySelectorAll('svg.ring text')[0].textContent).toBe('IDLE');
    const e = await mount({ idle: [] }, hass(st('standby', '0')));
    expect(root(e).querySelectorAll('svg.ring text')[0].textContent).toBe('DONE');
  });
});
