import { afterEach, describe, expect, it, vi } from 'vitest';

import { BoberDockerTableCard, dockerRows, dockerSummary } from '../src/cards/docker-table';
import { collectActions, ent, hass, mountCard } from './helpers';

afterEach(() => {
  document.body.replaceChildren();
});

const C = 'sensor.docker_containers';
const S = 'sensor.docker_container_stats';
const states = (containers: unknown, stats?: unknown) =>
  hass({
    [C]: ent('ok', { containers }, C),
    [S]: ent('ok', stats === undefined ? {} : { containers: stats }, S),
  });
const mount = (cfg: Record<string, unknown>, h = states([])) =>
  mountCard<BoberDockerTableCard>('bober-terminal-docker-table', cfg, h);
const q = (el: HTMLElement, sel: string) => [...el.shadowRoot!.querySelectorAll(sel)];

describe('dockerRows', () => {
  it('flags restarting, unhealthy health and unhealthy status as bad', () => {
    const rows = dockerRows(
      [
        { name: 'a', state: 'restarting' },
        { name: 'b', state: 'running', health: 'unhealthy' },
        { name: 'c', state: 'running', status: 'Up 2h (unhealthy)' },
        { name: 'd', state: 'running', health: 'healthy', status: 'Up' },
      ],
      [],
    );
    expect(Object.fromEntries(rows.map((r) => [r.name, r.bad]))).toEqual({
      a: true,
      b: true,
      c: true,
      d: false,
    });
  });

  it('sorts bad first, then running, then by cpu descending', () => {
    const rows = dockerRows(
      [
        { name: 'exited', state: 'exited' },
        { name: 'slow', state: 'running' },
        { name: 'fast', state: 'running' },
        { name: 'sick', state: 'restarting' },
      ],
      [
        { name: 'slow', cpu_percent: 1 },
        { name: 'fast', cpu_percent: 9 },
      ],
    );
    expect(rows.map((r) => r.name)).toEqual(['sick', 'fast', 'slow', 'exited']);
  });

  it('joins stats by name; a missing entry gives 0 cpu and mem', () => {
    const rows = dockerRows(
      [
        { name: 'a', state: 'running' },
        { name: 'b', state: 'running' },
      ],
      [{ name: 'a', cpu_percent: 3.5, memory_usage_mib: 120 }],
    );
    expect(rows.find((r) => r.name === 'a')).toMatchObject({ cpu: 3.5, mem: 120 });
    expect(rows.find((r) => r.name === 'b')).toMatchObject({ cpu: 0, mem: 0 });
  });

  it('lower-cases state and health, keeps status', () => {
    expect(
      dockerRows([{ name: 'a', state: 'RUNNING', health: 'Healthy', status: 'Up' }], []),
    ).toEqual([
      { name: 'a', state: 'running', health: 'healthy', status: 'Up', bad: false, cpu: 0, mem: 0 },
    ]);
  });
});

describe('dockerSummary', () => {
  it('counts and sums', () => {
    const rows = dockerRows(
      [
        { name: 'a', state: 'running' },
        { name: 'b', state: 'restarting' },
        { name: 'c', state: 'exited' },
      ],
      [
        { name: 'a', cpu_percent: 2, memory_usage_mib: 512 },
        { name: 'b', cpu_percent: 1, memory_usage_mib: 512 },
      ],
    );
    expect(dockerSummary(rows)).toEqual({
      total: 3,
      running: 1,
      faults: 1,
      cpuSum: 3,
      memSumMiB: 1024,
    });
  });
});

describe('numbers follow the profile', () => {
  const stats = [
    { name: 'a', cpu_percent: 3.44, memory_usage_mib: 1234.4 },
    { name: 'b', cpu_percent: 1, memory_usage_mib: 512 },
  ];
  const cont = [
    { name: 'a', state: 'running' },
    { name: 'b', state: 'running' },
  ];
  const text = async (locale: Record<string, unknown>, sel: string) => {
    const h = hass(
      {
        [C]: ent('ok', { containers: cont }, C),
        [S]: ent('ok', { containers: stats }, S),
      },
      { locale: { language: 'en', ...locale } },
    );
    const card = await mount({ containers_entity: C, stats_entity: S }, h);
    return q(card, sel).map((e) => e.textContent.replace(/\s+/g, ' ').trim());
  };
  it('it', async () => {
    const rows = await text({ language: 'it' }, '.procs .row:not(.head)');
    expect(rows[0]).toContain('3,4%');
    expect(rows[0]).toContain('1.234M');
    const title = await text({ language: 'it' }, '.title');
    expect(title[0]).toContain('cpu Σ 4,4%');
    expect(title[0]).toContain('mem Σ 1,71G');
  });
  it('en', async () => {
    const rows = await text({ language: 'en' }, '.procs .row:not(.head)');
    expect(rows[0]).toContain('3.4%');
    expect(rows[0]).toContain('1,234M');
  });
  it('none and comma_decimal', async () => {
    const none = await text({ language: 'it', number_format: 'none' }, '.procs .row:not(.head)');
    expect(none[0]).toContain('3.4%');
    expect(none[0]).toContain('1234M');
    const comma = await text(
      { language: 'it', number_format: 'comma_decimal' },
      '.procs .row:not(.head)',
    );
    expect(comma[0]).toContain('1,234M');
  });
});

describe('malformed data', () => {
  const EMPTY = 'no container data';
  it.each([
    ['a string', 'oops'],
    ['an object', { a: 1 }],
    ['a number', 5],
    ['null', null],
  ])('attribute is %s', async (_n, v) => {
    const card = await mount({ containers_entity: C, stats_entity: S }, states(v, v));
    expect(card.shadowRoot!.textContent).toContain(EMPTY);
    expect(q(card, '.procs .row:not(.head)')).toHaveLength(0);
  });

  it('items that are null, numbers, strings or lack a name are skipped', async () => {
    const card = await mount(
      { containers_entity: C, stats_entity: S },
      states([null, 3, 'x', {}, { state: 'running' }, { name: 5 }], [null, 7, { cpu_percent: 1 }]),
    );
    expect(card.shadowRoot!.textContent).toContain(EMPTY);
  });

  it('a non-numeric cpu_percent counts as 0 and still renders the row', async () => {
    const card = await mount(
      { containers_entity: C, stats_entity: S },
      states(
        [{ name: 'a', state: 'running' }],
        [{ name: 'a', cpu_percent: 'high', memory_usage_mib: {} }],
      ),
    );
    const row = q(card, '.procs .row:not(.head)')[0];
    expect(row.textContent).toContain('0.0%');
    expect(row.textContent).not.toContain('NaN');
  });

  it('missing entities show the empty line', async () => {
    const card = await mount({ containers_entity: C, stats_entity: S }, hass({}));
    expect(card.shadowRoot!.textContent).toContain(EMPTY);
    expect(card.shadowRoot!.textContent).toContain('0 procs');
  });
});

describe('render', () => {
  const containers = [
    { name: 'web', state: 'running', health: 'healthy', status: 'Up 2h' },
    { name: 'db', state: 'restarting', health: 'none', status: 'Restarting' },
  ];
  const stats = [{ name: 'web', cpu_percent: 12.5, memory_usage_mib: 1536 }];

  it('draws the cpu bar as 4 filled and 4 empty cells at 12.5%', async () => {
    const card = await mount({ containers_entity: C, stats_entity: S }, states(containers, stats));
    const web = q(card, '.procs .row:not(.head)').find((r) => r.textContent.includes('web'))!;
    const bar = web.querySelector('.xs.ell')!;
    expect(bar.querySelector('.g')!.textContent).toBe('████');
    expect(bar.querySelector('.d')!.textContent).toBe('░░░░');
    expect(bar.textContent).toContain('12.5%');
  });

  it('caps the bar at 8 cells', async () => {
    const card = await mount(
      { containers_entity: C, stats_entity: S },
      states([{ name: 'a', state: 'running' }], [{ name: 'a', cpu_percent: 400 }]),
    );
    const bar = q(card, '.procs .row:not(.head) .xs.ell')[0];
    expect(bar.querySelector('.g')!.textContent).toBe('████████');
    expect(bar.querySelector('.d')!.textContent).toBe('');
  });

  it('shows the summary with the alarm class on faults', async () => {
    const card = await mount({ containers_entity: C, stats_entity: S }, states(containers, stats));
    const summary = q(card, '.title > span')[1];
    expect(summary.textContent.replace(/\s+/g, ' ').trim()).toBe(
      '2 procs · 1 up · 1 fault · cpu Σ 12.5% · mem Σ 1.50G',
    );
    expect(summary.querySelector('.r.alarm')!.textContent).toBe('1 fault');
  });

  it('shows no faults when everything is fine', async () => {
    const card = await mount({ containers_entity: C }, states([{ name: 'a', state: 'running' }]));
    const summary = q(card, '.title > span')[1];
    expect(summary.textContent.replace(/\s+/g, ' ').trim()).toBe(
      '1 procs · 1 up · no faults · cpu Σ 0.0% · mem Σ 0.00G',
    );
    expect(summary.querySelector('.alarm')).toBeNull();
  });

  it('without stats_entity cpu and mem are 0 even if the stats sensor exists', async () => {
    const card = await mount({ containers_entity: C }, states(containers, stats));
    expect(q(card, '.title > span')[1].textContent.replace(/\s+/g, ' ')).toContain('cpu Σ 0.0%');
  });

  it('marks a bad row, its marker and state with the alarm', async () => {
    const card = await mount({ containers_entity: C }, states(containers));
    const bad = q(card, '.procs .row.bad')[0];
    expect(bad.textContent).toContain('db');
    expect(bad.querySelectorAll('.alarm').length).toBe(2);
    expect(bad.textContent).toContain('● restarting');
  });

  it('shows the dash for health none and fills the sm-only line', async () => {
    const card = await mount({ containers_entity: C, stats_entity: S }, states(containers, stats));
    const db = q(card, '.procs .row.bad')[0];
    expect(db.querySelector('.sm-only')!.textContent.replace(/\s+/g, ' ')).toBe(
      'cpu 0.0% · mem 0M · — · Restarting',
    );
    const web = q(card, '.procs .row:not(.head):not(.bad)')[0];
    expect(web.querySelector('.sm-only')!.textContent.replace(/\s+/g, ' ')).toBe(
      'cpu 12.5% · mem 1,536M · healthy · Up 2h',
    );
  });

  it('keeps the title row to two flex items, the summary being one span', async () => {
    const card = await mount(
      { containers_entity: C },
      states([{ name: 'a', state: 'restarting' }]),
    );
    const title = card.shadowRoot!.querySelector('.title')!;
    expect(title.children).toHaveLength(2);
    expect(title.children[1].querySelector('.r.alarm')).not.toBeNull();
  });

  it('uses the title option, defaulting to PROC.TABLE', async () => {
    expect(
      (await mount({ containers_entity: C })).shadowRoot!.querySelector('.title b')!.textContent,
    ).toBe('> PROC.TABLE');
    document.body.replaceChildren();
    const t = await mount({ containers_entity: C, title: 'BOXES' });
    expect(t.shadowRoot!.querySelector('.title b')!.textContent).toBe('> BOXES');
  });

  it('rows are passive: no own-action marker, no tap action', async () => {
    const card = await mount({ containers_entity: C }, states(containers));
    expect(q(card, '[data-bober-own-action]')).toHaveLength(0);
    expect(q(card, 'button, [role="button"], [tabindex]')).toHaveLength(0);
    const events = collectActions(card);
    q(card, '.procs .row')[1].dispatchEvent(
      new MouseEvent('click', { bubbles: true, composed: true }),
    );
    expect(events).toHaveLength(0);
  });
});

describe('responsive css', () => {
  const css = (BoberDockerTableCard.styles as unknown as { cssText?: string }[])
    .map((s) => s.cssText ?? '')
    .join('');
  it('has the 760px block of the source', () => {
    const block = /@media \(max-width: 760px\) \{([\s\S]*?)\n {6}\}/.exec(css)?.[1] ?? '';
    expect(block).toMatch(/\.procs \.row \{\s*grid-template-columns: minmax\(0, 1fr\) auto;/);
    expect(block).toMatch(/\.procs \.row > \.xs \{\s*display: none;/);
    expect(block).toMatch(
      /\.sm-only \{\s*display: block;\s*grid-column: 1 \/ -1;\s*font-size: 10px;/,
    );
    expect(block).toMatch(/\.row\.head \{\s*display: none;/);
  });
  it('hides sm-only by default and has the seven-column grid', () => {
    expect(css).toMatch(/\.sm-only \{\s*display: none;/);
    expect(css).toMatch(
      /26px minmax\(0, 1\.6fr\) 76px 70px minmax\(0, 1\.3fr\)\s*70px minmax\(0, 1\.2fr\)/,
    );
  });
});

describe('config and watching', () => {
  it('requires containers_entity with a readable error', () => {
    const card = document.createElement('bober-terminal-docker-table') as unknown as {
      setConfig(c: unknown): void;
    };
    expect(() => {
      card.setConfig({ type: 'bober-terminal-docker-table' });
    }).toThrow('containers_entity');
  });

  it('re-renders only for its two sensors', async () => {
    const containers = ent('ok', { containers: [] }, C);
    const stats = ent('ok', {}, S);
    const card = await mount(
      { containers_entity: C, stats_entity: S },
      hass({ [C]: containers, [S]: stats }),
    );
    const spy = vi.spyOn(card as unknown as { renderBody(): unknown }, 'renderBody');
    card.hass = hass({
      [C]: containers,
      [S]: stats,
      'sensor.other': ent('1', {}, 'sensor.other'),
    });
    await card.updateComplete;
    expect(spy).not.toHaveBeenCalled();
    card.hass = hass({ [C]: containers, [S]: ent('ok', { containers: [{ name: 'a' }] }, S) });
    await card.updateComplete;
    expect(spy).toHaveBeenCalledTimes(1);
  });

  it('watches both sensors, and only the first without stats_entity', async () => {
    const both = await mount({ containers_entity: C, stats_entity: S });
    expect((both as unknown as { watchedEntities(): string[] }).watchedEntities()).toEqual([C, S]);
    const one = await mount({ containers_entity: C });
    expect((one as unknown as { watchedEntities(): string[] }).watchedEntities()).toEqual([C]);
  });
});

describe('editor', () => {
  it('schema and stub', () => {
    const f = BoberDockerTableCard.getConfigForm();
    expect(f.schema.map((s) => s.name)).toEqual(['title', 'containers_entity', 'stats_entity']);
    expect(f.schema[1].selector).toEqual({ entity: {} });
    expect(f.computeHelper?.({ name: 'containers_entity' })).toMatch(/containers/);
    expect(BoberDockerTableCard.getStubConfig(hass({}))).toEqual({
      type: 'custom:bober-terminal-docker-table',
      containers_entity: 'sensor.docker_containers',
      stats_entity: 'sensor.docker_container_stats',
    });
    const plain = hass({ 'sensor.t': ent('1', {}, 'sensor.t') });
    expect(BoberDockerTableCard.getStubConfig(plain).containers_entity).toBe(
      'sensor.docker_containers',
    );
    const withAttr = hass({
      'sensor.t': ent('1', {}, 'sensor.t'),
      'sensor.u': ent('1', { containers: [] }, 'sensor.u'),
    });
    expect(BoberDockerTableCard.getStubConfig(withAttr).containers_entity).toBe('sensor.u');
  });
});

describe('empty title', () => {
  it('falls back to the default title', async () => {
    const card = await mount({ containers_entity: C, title: '' });
    expect(card.shadowRoot!.textContent).toContain('> PROC.TABLE');
  });
});
