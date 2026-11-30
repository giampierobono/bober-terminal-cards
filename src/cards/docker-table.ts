import { BoberBaseCard } from 'bober-core/base-card';
import {
  computeLabel,
  entityField,
  firstEntityWithAttribute,
  type HaConfigForm,
  textField,
} from 'bober-core/editor';
import { formatNumber } from 'bober-core/format';
import { attributeOf, type Item, namedItems } from 'bober-core/lists';
import { registerCard } from 'bober-core/register';
import type { HomeAssistant } from 'bober-core/types';
import { css, html, type TemplateResult } from 'lit';

import { DOCS_URL } from '../shared/docs';
import { boberStyles } from '../shared/styles';

export interface BoberDockerTableConfig {
  type: string;
  title?: string;
  containers_entity: string;
  stats_entity?: string;
}

/** Every documented top-level option; `test/docs.test.ts` checks the card doc names each. */
export const CONFIG_KEYS = [
  'title',
  'containers_entity',
  'stats_entity',
] as const satisfies readonly (keyof BoberDockerTableConfig)[];

// The default of `T` must be `true`: a key missing from CONFIG_KEYS makes this a type error.
export type ConfigKeysComplete<
  T extends true = [
    Exclude<keyof BoberDockerTableConfig, 'type' | (typeof CONFIG_KEYS)[number]>,
  ] extends [never]
    ? true
    : false,
> = T;

/** One container: the exporter's state joined with its stats. */
export interface DockerRow {
  name: string;
  state: string;
  health: string;
  status: string;
  bad: boolean;
  cpu: number;
  mem: number;
}

/** Totals of the summary line. */
export interface DockerSummary {
  total: number;
  running: number;
  faults: number;
  cpuSum: number;
  memSumMiB: number;
}

/** A finite number, else 0. */
function num(v: unknown): number {
  const n = Number(v);
  return Number.isFinite(n) ? n : 0;
}

/** `v` as text, empty for anything that is not a string or a number. */
function text(v: unknown): string {
  return typeof v === 'string' || typeof v === 'number' ? String(v) : '';
}

/**
 * The table rows: `containers` joined by `name` with `stats` (cpu and memory 0
 * when a container has no stats), faults first, then running, then by CPU.
 * Malformed input (not a list, odd items) yields no rows.
 */
export function dockerRows(containers: unknown, stats: unknown): DockerRow[] {
  const by = new Map<string, Item>();
  for (const x of namedItems(stats)) by.set(x.name as string, x);
  const rows = namedItems(containers).map((c): DockerRow => {
    const x = by.get(c.name as string);
    const state = text(c.state).toLowerCase();
    const health = text(c.health).toLowerCase();
    const status = text(c.status);
    const bad =
      state === 'restarting' ||
      health === 'unhealthy' ||
      status.toLowerCase().includes('unhealthy');
    return {
      name: c.name as string,
      state,
      health,
      status,
      bad,
      cpu: num(x?.cpu_percent),
      mem: num(x?.memory_usage_mib),
    };
  });
  return rows.sort(
    (a, b) =>
      Number(b.bad) - Number(a.bad) ||
      Number(b.state === 'running') - Number(a.state === 'running') ||
      b.cpu - a.cpu,
  );
}

/** Counts and sums of the summary line. */
export function dockerSummary(rows: DockerRow[]): DockerSummary {
  return {
    total: rows.length,
    running: rows.filter((r) => r.state === 'running').length,
    faults: rows.filter((r) => r.bad).length,
    cpuSum: rows.reduce((s, r) => s + r.cpu, 0),
    memSumMiB: rows.reduce((s, r) => s + r.mem, 0),
  };
}

/** Filled cells (0..8) of a bar of 8 cells that is full at `max`. */
function cells(v: number, max: number): number {
  return Math.max(0, Math.min(8, Math.round((v / max) * 8)));
}

const HEADS = ['#', 'CONTAINER', 'STATE', 'HEALTH', 'CPU', 'MEM', 'STATUS'];

/** Docker process table: faults first, then by CPU; rows collapse to two columns on a phone. */
export class BoberDockerTableCard extends BoberBaseCard<BoberDockerTableConfig> {
  static getConfigForm(): HaConfigForm {
    return {
      schema: [textField('title'), entityField('containers_entity'), entityField('stats_entity')],
      computeLabel,
      computeHelper: (s: { name: string }) =>
        s.name === 'containers_entity'
          ? 'Sensors with a `containers` attribute list; stats join by container name.'
          : undefined,
    };
  }

  static getStubConfig(hass: HomeAssistant): Record<string, unknown> {
    const first = firstEntityWithAttribute(hass, 'sensor', 'containers');
    return {
      type: 'custom:bober-terminal-docker-table',
      containers_entity: first ?? 'sensor.docker_containers',
      stats_entity: 'sensor.docker_container_stats',
    };
  }

  static styles = [
    boberStyles,
    css`
      .procs .row {
        grid-template-columns:
          26px minmax(0, 1.6fr) 76px 70px minmax(0, 1.3fr)
          70px minmax(0, 1.2fr);
      }
      .sm-only {
        display: none;
      }
      @media (max-width: 760px) {
        .procs .row {
          grid-template-columns: minmax(0, 1fr) auto;
        }
        .procs .row > .xs {
          display: none;
        }
        .procs .row .sm-only {
          display: block;
          grid-column: 1 / -1;
          font-size: 10px;
        }
        .row.head {
          display: none;
        }
      }
    `,
  ];

  protected validateConfig(config: Partial<BoberDockerTableConfig>): void {
    if (!config.containers_entity) throw new Error('containers_entity is required');
  }

  protected watchedEntities(): string[] {
    const c = this.config;
    return [c.containers_entity, c.stats_entity].filter((id): id is string => !!id);
  }

  getCardSize(): number {
    return 4;
  }

  getGridOptions(): { columns: number | 'full'; rows: number | 'auto' } {
    return { columns: 12, rows: 'auto' };
  }

  private bar(v: number): TemplateResult {
    const k = cells(v, 25);
    return html`<span class="g">${'█'.repeat(k)}</span><span class="d">${'░'.repeat(8 - k)}</span>`;
  }

  private renderRow(r: DockerRow, i: number): TemplateResult {
    const cls = r.bad ? 'r' : r.state === 'running' ? 'g' : 'd';
    const health = r.health && r.health !== 'none' ? r.health : '—';
    const mem = `${formatNumber(this.hass, Math.round(r.mem), 0, { grouping: false })}M`;
    const cpu = `${formatNumber(this.hass, r.cpu, 1)}%`;
    return html`<div class="row ${r.bad ? 'bad' : ''}">
      <span class="d xs">${String(i + 1).padStart(2, '0')}</span>
      <span class="${r.state === 'running' ? 'w' : 'd'} ell"
        >${r.bad ? html`<span class="r alarm">▲</span> ` : ''}${r.name}</span
      >
      <span class="${cls} ${r.bad ? 'alarm' : ''}">● ${r.state || '?'}</span>
      <span class="d xs">${health}</span>
      <span class="xs ell">${this.bar(r.cpu)} <span class="w">${cpu}</span></span>
      <span class="c xs">${mem}</span>
      <span class="d xs ell">${r.status}</span>
      <span class="sm-only d ell"
        >cpu <span class="w">${cpu}</span> · mem <span class="c">${mem}</span> · ${health} ·
        ${r.status}</span
      >
    </div>`;
  }

  protected renderBody(): TemplateResult {
    const c = this.config;
    const rows = dockerRows(
      attributeOf(this.hass, c.containers_entity, 'containers'),
      attributeOf(this.hass, c.stats_entity, 'containers'),
    );
    const s = dockerSummary(rows);
    return html`<div class="title">
        <span><b>&gt; ${c.title || 'PROC.TABLE'}</b> · docker</span>
        <span
          >${s.total} procs · <span class="g">${s.running} up</span> ·
          ${s.faults ? html`<span class="r alarm">${s.faults} fault</span>` : 'no faults'} · cpu Σ
          <span class="w">${formatNumber(this.hass, s.cpuSum, 1)}%</span> · mem Σ
          <span class="c"
            >${formatNumber(this.hass, s.memSumMiB / 1024, 2, { grouping: false })}G</span
          ></span
        >
      </div>
      <div class="procs">
        <div class="row head">${HEADS.map((h) => html`<span>${h}</span>`)}</div>
        ${
          rows.length
            ? rows.map((r, i) => this.renderRow(r, i))
            : html`<div class="d">no container data</div>`
        }
      </div>`;
  }
}

registerCard(
  {
    type: 'bober-terminal-docker-table',
    name: 'Bober Docker Table',
    description: 'Docker process table: faults first, then by CPU',
  },
  BoberDockerTableCard,
  DOCS_URL,
);
