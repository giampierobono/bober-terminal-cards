import {
  type DockerRowKind,
  type DockerRowModel,
  DockerTableCardLogic,
} from 'bober-core/cards/docker-table';
import { registerCard } from 'bober-core/register';
import { css, html, type TemplateResult } from 'lit';

import { DOCS_URL } from '../shared/docs';
import { boberStyles } from '../shared/styles';

// Only for the docs test's glob; Task 8 points that test at bober-core and drops this.
export { CONFIG_KEYS } from 'bober-core/cards/docker-table';

/** Filled cells (0..8) of a bar of 8 cells that is full at `max`. */
function cells(v: number, max: number): number {
  return Math.max(0, Math.min(8, Math.round((v / max) * 8)));
}

const HEADS = ['#', 'CONTAINER', 'STATE', 'HEALTH', 'CPU', 'MEM', 'STATUS'];

const STATE_CLASS: Record<DockerRowKind, string> = {
  fault: 'r',
  running: 'g',
  other: 'd',
};

/** Docker process table: faults first, then by CPU; rows collapse to two columns on a phone. */
export class BoberDockerTableCard extends DockerTableCardLogic {
  static cardType = 'bober-terminal-docker-table';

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

  private bar(v: number): TemplateResult {
    const k = cells(v, 25);
    return html`<span class="g">${'█'.repeat(k)}</span><span class="d">${'░'.repeat(8 - k)}</span>`;
  }

  private renderRow(r: DockerRowModel, i: number): TemplateResult {
    const cls = STATE_CLASS[r.kind];
    const health = r.healthText ?? '—';
    const mem = `${r.memText}M`;
    const cpu = `${r.cpuText}%`;
    return html`<div class="row ${r.bad ? 'bad' : ''}">
      <span class="d xs">${String(i + 1).padStart(2, '0')}</span>
      <span class="${r.running ? 'w' : 'd'} ell"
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
    const m = this.tableModel();
    const { rows, summary: s } = m;
    return html`<div class="title">
        <span><b>&gt; ${c.title || 'PROC.TABLE'}</b> · docker</span>
        <span
          >${s.total} procs · <span class="g">${s.running} up</span> ·
          ${s.faults ? html`<span class="r alarm">${s.faults} fault</span>` : 'no faults'} · cpu Σ
          <span class="w">${m.cpuSumText}%</span> · mem Σ
          <span class="c">${m.memSumGiBText}G</span></span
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
