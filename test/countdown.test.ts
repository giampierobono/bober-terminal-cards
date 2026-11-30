import { afterEach, describe, expect, it, vi } from 'vitest';

import { BoberCountdownCard, countdownModel } from '../src/cards/countdown';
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

describe('countdownModel', () => {
  it('running in minutes', () => {
    expect(countdownModel('running', 30, 60, IDLE)).toEqual({
      running: true,
      dead: false,
      idleNow: false,
      pct: 0.5,
      big: '30',
      sub: 'MIN LEFT',
      color: LEVEL_COLOR.warn,
    });
  });
  it('running over an hour shows H:MM', () => {
    expect(countdownModel('running', 125, 180, IDLE)).toMatchObject({
      big: '2:05',
      sub: 'H:MM LEFT',
    });
  });
  it('never shows 1:60 for 119.6 minutes', () => {
    expect(countdownModel('running', 119.6, 180, IDLE).big).toBe('2:00');
  });
  it('idle states are trimmed and case-insensitive', () => {
    expect(countdownModel(' Standby ', 30, 60, IDLE)).toMatchObject({
      idleNow: true,
      running: false,
      big: 'IDLE',
      pct: 0,
      color: LEVEL_COLOR.off,
    });
  });
  it('unavailable and unknown are dead', () => {
    expect(countdownModel('unavailable', 30, 60, IDLE)).toMatchObject({
      dead: true,
      big: 'OFF',
      sub: 'NO SIGNAL',
      color: LEVEL_COLOR.off,
    });
    expect(countdownModel('unknown', null, null, IDLE).dead).toBe(true);
  });
  it('finished: nothing left and not idle', () => {
    expect(countdownModel('finished', 0, 60, IDLE)).toMatchObject({
      running: false,
      big: 'DONE',
      sub: 'FINISHED',
      color: LEVEL_COLOR.ok,
    });
    expect(countdownModel('finished', null, null, IDLE).big).toBe('DONE');
  });
  it('without a total the arc is empty; over total is clamped', () => {
    expect(countdownModel('running', 30, null, IDLE).pct).toBe(0);
    expect(countdownModel('running', 90, 60, IDLE).pct).toBe(1);
  });
  it('a total of 0 leaves the arc empty', () => {
    expect(countdownModel('running', 30, 0, IDLE)).toMatchObject({ running: true, pct: 0 });
  });
  it('59.5 minutes rounds to 1:00 with the H:MM label', () => {
    expect(countdownModel('running', 59.5, 120, IDLE)).toMatchObject({
      big: '1:00',
      sub: 'H:MM LEFT',
    });
    expect(countdownModel('running', 59.4, 120, IDLE)).toMatchObject({
      big: '59',
      sub: 'MIN LEFT',
    });
  });
  it('negative remaining time is not running', () => {
    expect(countdownModel('finished', -3, 60, IDLE)).toMatchObject({
      running: false,
      pct: 0,
      big: 'DONE',
      sub: 'FINISHED',
    });
  });
});

describe('bober-terminal-countdown', () => {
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

  it('rows: null is no rows; non-array rows and idle are rejected', async () => {
    const c = await mount({ rows: null });
    expect(root(c).querySelectorAll('.kv-row').length).toBe(0);
    const card = new BoberCountdownCard();
    const bad = (cfg: object) => () => {
      card.setConfig({ type: 'bober-terminal-countdown', ...cfg });
    };
    expect(bad({ rows: 'x' })).toThrow('rows must be a list');
    expect(bad({ idle: 'off' })).toThrow('idle must be a list');
    expect(bad({ rows: [{ label: 'x' }] })).toThrow('each row needs an entity');
  });

  it('watches remaining, total, status and every row; unrelated entities do not re-render', async () => {
    const h = hass({ ...st('cooking'), 'sensor.other': ent('1', {}, 'sensor.other') });
    const c = await mount({ rows: [{ label: 'P', entity: MODE }] }, h);
    const spy = vi.spyOn(c as unknown as { renderBody: () => unknown }, 'renderBody');
    let states = h.states;
    const next = (id: string, state: string) => {
      states = { ...states, [id]: ent(state, {}, id) };
      c.hass = hass(states);
    };
    for (const id of [REM, TOT, STA, MODE]) {
      spy.mockClear();
      next(id, '42');
      await c.updateComplete;
      expect(spy, id).toHaveBeenCalledTimes(1);
    }
    spy.mockClear();
    next('sensor.other', '2');
    await c.updateComplete;
    expect(spy).not.toHaveBeenCalled();
  });

  it('an unset remaining entity does not borrow the card entity', async () => {
    const c = await mountCard<BoberCountdownCard>(
      'bober-terminal-countdown',
      { entity: STA, status_entity: STA },
      hass({ [STA]: ent('7', {}, STA) }),
    );
    expect(root(c).querySelectorAll('svg.ring text')[0].textContent).toBe('DONE');
  });

  it('editor: scalar fields in template order, YAML helper, stub', () => {
    const form = BoberCountdownCard.getConfigForm();
    expect(form.schema.map((s) => s.name)).toEqual([
      'title',
      'source',
      'remaining_entity',
      'total_entity',
      'status_entity',
    ]);
    expect(form.schema[2].selector).toEqual({ entity: {} });
    expect(form.computeHelper?.({ name: 'title' })).toContain('YAML');
    const h = hass({ 'light.k': ent('on', {}, 'light.k'), [REM]: ent('1', {}, REM) });
    expect(BoberCountdownCard.getStubConfig(h)).toMatchObject({
      remaining_entity: REM,
      status_entity: REM,
    });
    expect(BoberCountdownCard.getStubConfig(hass({})).status_entity).toBe('sensor.example');
  });
});
