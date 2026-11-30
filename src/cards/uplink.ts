import { BoberBaseCard } from 'bober-core/base-card';
import { computeLabel, firstEntityOf, type HaConfigForm, textField } from 'bober-core/editor';
import { formatNumber, localizeState } from 'bober-core/format';
import { registerCard } from 'bober-core/register';
import type { ColorClass, HomeAssistant } from 'bober-core/types';
import { css, html, nothing, type TemplateResult } from 'lit';

import { DOCS_URL } from '../shared/docs';
import { renderTitle } from '../shared/panel';
import { boberStyles } from '../shared/styles';

export interface UplinkNode {
  title?: string;
  /** Static text; wins over `attribute` and the entity state. */
  text?: string;
  entity?: string;
  attribute?: string;
  sub?: string;
  sub_entity?: string;
  sub_attributes?: string[];
}

export interface UplinkRoute {
  ok_entity: string;
  label?: string;
  /** Wire colour (any CSS colour), default green. */
  color?: string;
  /** Colour class of the nodes: `g`, `c`, `a`, `r`, ... Default `g`. */
  cls?: ColorClass;
  from?: UplinkNode;
  to?: UplinkNode;
}

export interface BoberUplinkConfig {
  type: string;
  title?: string;
  note?: string;
  routes?: UplinkRoute[];
}

/** Every documented top-level option; `test/docs.test.ts` checks the card doc names each. */
export const CONFIG_KEYS = [
  'title',
  'note',
  'routes',
] as const satisfies readonly (keyof BoberUplinkConfig)[];

// The default of `T` must be `true`: a key missing from CONFIG_KEYS makes this a type error.
export type ConfigKeysComplete<
  T extends true = [
    Exclude<keyof BoberUplinkConfig, 'type' | (typeof CONFIG_KEYS)[number]>,
  ] extends [never]
    ? true
    : false,
> = T;

/** An empty YAML list item (`- `) parses as null. */
const list = <T>(l: T[] | undefined | null): (T | null)[] => l ?? [];

const stateOf = (hass: HomeAssistant | undefined, id: string | undefined): string | undefined =>
  id ? localizeState(hass, hass?.states[id]) || undefined : undefined;

const attrOf = (
  hass: HomeAssistant | undefined,
  id: string | undefined,
  key: string,
): string | undefined => {
  const v = id ? hass?.states[id]?.attributes[key] : undefined;
  // Like the source, falsy values (0, false, '') count as empty.
  if (typeof v === 'number') return v ? formatNumber(hass, v) : undefined;
  return v && typeof v === 'string' ? v : undefined;
};

/** Main text of a node: `text`, else the attribute or state of `entity`, else `--`. */
export function nodeText(hass: HomeAssistant | undefined, nd: UplinkNode | null): string {
  const n = nd ?? {};
  return (
    n.text || (n.attribute ? attrOf(hass, n.entity, n.attribute) : stateOf(hass, n.entity)) || '--'
  );
}

/** Sub line of a node: `sub`, the state of `sub_entity` and the `sub_attributes`, joined by ` · `. */
export function nodeSub(hass: HomeAssistant | undefined, nd: UplinkNode | null): string {
  const n = nd ?? {};
  return [
    n.sub,
    stateOf(hass, n.sub_entity),
    ...list(n.sub_attributes).map((k) => (k ? attrOf(hass, n.entity, k) : undefined)),
  ]
    .filter(Boolean)
    .join(' · ');
}

/** Network route(s): two nodes joined by an animated wire that breaks when the route is down. */
export class BoberUplinkCard extends BoberBaseCard<BoberUplinkConfig> {
  static getConfigForm(): HaConfigForm {
    return {
      schema: [textField('title'), textField('note')],
      computeLabel,
      computeHelper: (s: { name: string }) =>
        s.name === 'title' ? 'Routes are edited in YAML (use the code editor).' : undefined,
    };
  }

  static getStubConfig(hass: HomeAssistant): Record<string, unknown> {
    const ok = firstEntityOf(hass, ['binary_sensor']);
    return {
      type: 'custom:bober-terminal-uplink',
      title: 'UPLINK.TRACE',
      routes: [
        {
          ok_entity: ok ?? 'binary_sensor.internet_ok',
          label: 'CLEARNET',
          from: { title: 'NODE', text: 'home' },
          to: { title: 'WAN', text: 'internet' },
        },
      ],
    };
  }

  static styles = [
    boberStyles,
    css`
      .route {
        display: flex;
        align-items: center;
        gap: 0;
        margin: 6px 0 12px;
      }
      .node {
        border: 1px solid currentcolor;
        border-radius: 3px;
        padding: 6px 8px;
        min-width: 0;
        flex: 0 1 40%;
      }
      .node .nt {
        font-size: 9.5px;
        letter-spacing: 0.18em;
      }
      .node .nx {
        font-size: 12px;
      }
      .node .ns {
        font-size: 10px;
      }
      .link {
        flex: 1 1 auto;
        min-width: 46px;
        position: relative;
        height: 22px;
        margin: 0 6px;
      }
      .link .wire {
        position: absolute;
        left: 0;
        right: 0;
        top: 13px;
        height: 2px;
      }
      .link .tag {
        position: absolute;
        left: 0;
        right: 0;
        top: -1px;
        text-align: center;
        font-size: 9px;
        letter-spacing: 0.14em;
        white-space: nowrap;
      }
      /* Wire colour comes from --c; the dash direction follows the layout. */
      .link .wire.flow {
        background: repeating-linear-gradient(90deg, var(--c) 0 8px, transparent 8px 14px);
        background-size: 28px 28px;
        box-shadow: 0 0 6px var(--c);
        animation: bober-flow 0.9s linear infinite;
      }
      .link .wire.broken {
        background: repeating-linear-gradient(
          90deg,
          var(--bober-red, #ff3b5c) 0 3px,
          transparent 3px 9px
        );
      }
      .note {
        font-size: 10px;
        letter-spacing: 0.06em;
      }
      @keyframes bober-flow {
        to {
          background-position: 28px 0;
        }
      }
      @keyframes bober-flow-v {
        to {
          background-position: 0 28px;
        }
      }
      @keyframes bober-packet-v {
        from {
          top: -8px;
          opacity: 0;
        }
        15% {
          opacity: 1;
        }
        85% {
          opacity: 1;
        }
        to {
          top: 100%;
          opacity: 0;
        }
      }
      @media (prefers-reduced-motion: reduce) {
        .wire.flow,
        .wire.flow::after {
          animation: none !important;
        }
      }
      @media (max-width: 520px) {
        .route {
          flex-direction: column;
          align-items: stretch;
        }
        .node {
          flex: 1 1 auto;
        }
        .link {
          height: 52px;
          min-width: 0;
          margin: 2px 0;
        }
        .link .wire {
          left: calc(50% - 1.5px);
          right: auto;
          top: 0;
          bottom: 0;
          width: 3px;
          height: auto;
        }
        .link .wire.flow {
          background: repeating-linear-gradient(180deg, var(--c) 0 8px, transparent 8px 14px);
          background-size: 28px 28px;
          box-shadow: 0 0 8px var(--c);
          animation-name: bober-flow-v;
        }
        .link .wire.flow::after {
          content: '';
          position: absolute;
          left: -3.5px;
          width: 10px;
          height: 10px;
          border-radius: 50%;
          background: #fff;
          box-shadow:
            0 0 6px 2px var(--c),
            0 0 14px 4px var(--c);
          animation: bober-packet-v 1.6s linear infinite;
        }
        .link .wire.broken {
          background: repeating-linear-gradient(
            180deg,
            var(--bober-red, #ff3b5c) 0 3px,
            transparent 3px 9px
          );
        }
        .link .tag {
          top: 50%;
          transform: translateY(-50%);
          left: calc(50% + 14px);
          right: auto;
          text-align: left;
        }
      }
    `,
  ];

  protected validateConfig(config: Partial<BoberUplinkConfig>): void {
    if (config.routes != null && !Array.isArray(config.routes)) {
      throw new Error('routes must be a list');
    }
  }

  protected watchedEntities(): string[] {
    const ids: (string | undefined)[] = [];
    for (const r of list(this.config.routes)) {
      if (!r) continue;
      ids.push(r.ok_entity);
      for (const nd of [r.from, r.to]) {
        ids.push(nd?.entity, nd?.sub_entity);
      }
    }
    return ids.filter((id): id is string => !!id);
  }

  getCardSize(): number {
    return 3;
  }

  getGridOptions(): { columns: number | 'full'; rows: number | 'auto' } {
    return { columns: 12, rows: 'auto' };
  }

  private renderNode(nd: UplinkNode | null | undefined, cls: string): TemplateResult {
    const n = nd ?? null;
    return html`<div class="node ${cls}">
      <div class="nt">${n?.title ?? ''}</div>
      <div class="nx w ell">${nodeText(this.hass, n)}</div>
      <div class="ns d ell">${nodeSub(this.hass, n)}</div>
    </div>`;
  }

  private isUp(r: UplinkRoute): boolean {
    return stateOf(this.hass, r.ok_entity) === 'on';
  }

  private renderRoute(r: UplinkRoute): TemplateResult {
    const ok = this.isUp(r);
    const cls = r.cls || 'g';
    const color = r.color || 'var(--bober-green, #00ff9c)';
    return html`<div class="route">
      ${this.renderNode(r.from, cls)}
      <div class="link">
        <div class="wire ${ok ? 'flow' : 'broken'}" style="--c: ${color}"></div>
        <div class="tag ${ok ? 'd' : 'r alarm'}">${ok ? (r.label ?? '') : 'LINK BROKEN'}</div>
      </div>
      ${this.renderNode(r.to, ok ? cls : 'r')}
    </div>`;
  }

  protected renderBody(): TemplateResult {
    const c = this.config;
    const routes = list(c.routes).filter((r) => r !== null);
    const down = routes.filter((r) => !this.isUp(r)).length;
    const verdict = down
      ? html`<span class="r alarm">${down} link down</span>`
      : html`<span class="g">all links up</span>`;
    return html`${renderTitle(c.title ?? 'UPLINK.TRACE', verdict)}
    ${routes.map((r) => this.renderRoute(r))}
    ${c.note ? html`<div class="note d ell">${c.note}</div>` : nothing}`;
  }
}

registerCard(
  {
    type: 'bober-terminal-uplink',
    name: 'Bober Uplink',
    description: 'Route trace between two nodes with an animated wire that breaks when down',
  },
  BoberUplinkCard,
  DOCS_URL,
);
