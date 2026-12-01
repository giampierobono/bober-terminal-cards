import {
  nodeSubParts,
  nodeValue,
  UplinkCardLogic,
  type UplinkNode,
  type UplinkNodeModel,
  type UplinkRouteModel,
} from 'bober-core/cards/uplink';
import { registerCard } from 'bober-core/register';
import type { HomeAssistant } from 'bober-core/types';
import { css, html, nothing, type TemplateResult } from 'lit';

import { DOCS_URL } from '../shared/docs';
import { renderTitle } from '../shared/panel';
import { boberStyles } from '../shared/styles';

// Only for the docs test's glob; Task 8 points that test at bober-core and drops this.
export { CONFIG_KEYS } from 'bober-core/cards/uplink';

/** Main text of a node as shown: its value, else `--`. */
export function nodeText(hass: HomeAssistant | undefined, nd: UplinkNode | null): string {
  return nodeValue(hass, nd) ?? '--';
}

/** Sub line of a node as shown: its sub values joined by ` · `. */
export function nodeSub(hass: HomeAssistant | undefined, nd: UplinkNode | null): string {
  return nodeSubParts(hass, nd).join(' · ');
}

/** Network route(s): two nodes joined by an animated wire that breaks when the route is down. */
export class BoberUplinkCard extends UplinkCardLogic {
  static cardType = 'bober-terminal-uplink';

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

  private renderNode(n: UplinkNodeModel, cls: string): TemplateResult {
    return html`<div class="node ${cls}">
      <div class="nt">${n.title}</div>
      <div class="nx w ell">${n.value ?? '--'}</div>
      <div class="ns d ell">${n.subParts.join(' · ')}</div>
    </div>`;
  }

  private renderRoute(m: UplinkRouteModel): TemplateResult {
    const { route: r, up: ok } = m;
    const cls = r.cls || 'g';
    const color = r.color || 'var(--bober-green, #00ff9c)';
    return html`<div class="route">
      ${this.renderNode(m.from, cls)}
      <div class="link">
        <div class="wire ${ok ? 'flow' : 'broken'}" style="--c: ${color}"></div>
        <div class="tag ${ok ? 'd' : 'r alarm'}">${ok ? (r.label ?? '') : 'LINK BROKEN'}</div>
      </div>
      ${this.renderNode(m.to, ok ? cls : 'r')}
    </div>`;
  }

  protected renderBody(): TemplateResult {
    const c = this.config;
    const { routes, down } = this.linkModel();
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
