import {
  type Age,
  ageOf,
  type ByteSize,
  byteSize,
  type WgPeerModel,
  WgPeersCardLogic,
} from 'bober-core/cards/wg-peers';
import { registerCard } from 'bober-core/register';
import type { HomeAssistant } from 'bober-core/types';
import { css, html, type TemplateResult } from 'lit';

import { DOCS_URL } from '../shared/docs';
import { boberStyles } from '../shared/styles';

// Only for the docs test's glob; Task 8 points that test at bober-core and drops this.
export { CONFIG_KEYS } from 'bober-core/cards/wg-peers';

const BYTE_UNIT: Record<ByteSize['power'], string> = { 0: 'B', 1: 'K', 2: 'M', 3: 'G', 4: 'T' };

const AGE_UNIT: Record<Age['unit'], string> = { second: 's', minute: 'm', hour: 'h', day: 'd' };

/** A byte size as `B K M G T`, e.g. `1.5K`. */
function bytesText(b: ByteSize): string {
  return `${b.text}${BYTE_UNIT[b.power]}`;
}

/** An age as `Ns`, `Nm`, `Nh` or `Nd`; `never` when there is none. */
function ageText(a: Age | null): string {
  return a ? `${a.value}${AGE_UNIT[a.unit]}` : 'never';
}

/** Bytes as `B K M G T`: no decimals for bytes, one above, in the user's number format without grouping. Non-numeric counts as 0. */
export function formatBytesShort(hass: HomeAssistant | undefined, b: unknown): string {
  return bytesText(byteSize(hass, b));
}

/** Age of the last handshake: `never` for a non-number, else `Ns`, `Nm`, `Nh` or `Nd`. */
export function formatHandshake(s: unknown): string {
  return ageText(ageOf(s));
}

const HEADS = ['PEER', 'LINK', 'VPN IP', 'ENDPOINT', 'HANDSHAKE', 'RX / TX'];

/** WireGuard peer table; rows collapse to two columns on a phone. */
export class BoberWgPeersCard extends WgPeersCardLogic {
  static cardType = 'bober-terminal-wg-peers';

  static styles = [
    boberStyles,
    css`
      .peers .row {
        grid-template-columns: minmax(0, 1.3fr) 70px 110px minmax(0, 1.4fr) 92px minmax(0, 1fr);
      }
      .sm-only {
        display: none;
      }
      @media (max-width: 760px) {
        .peers .row {
          grid-template-columns: minmax(0, 1fr) auto;
        }
        .peers .row > .xs {
          display: none;
        }
        .peers .row .sm-only {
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

  private renderRow(p: WgPeerModel): TemplateResult {
    const on = p.connected;
    const name = p.name ?? '?';
    const ep = p.endpoint ?? '—';
    const ips = p.ips ?? '—';
    const hs = ageText(p.handshake);
    const rxtx = html`<span class="c">↓${bytesText(p.rx)}</span>
      <span class="a">↑${bytesText(p.tx)}</span>`;
    return html`<div class="row">
      <span class="${on ? 'w' : 'd'} ell">${name}</span>
      <span class="${on ? 'g' : 'd'}">${on ? '● LIVE' : '○ idle'}</span>
      <span class="c xs">${ips}</span>
      <span class="d xs ell">${ep}</span>
      <span class="xs ${on ? 'w' : 'd'}">${hs}</span>
      <span class="xs">${rxtx}</span>
      <span class="sm-only d ell">${ips} · hs ${hs} · ${rxtx}</span>
    </div>`;
  }

  protected renderBody(): TemplateResult {
    const c = this.config;
    const { peers, live } = this.peersModel();
    return html`<div class="title">
        <span><b>&gt; ${c.title || 'WG0.PEERS'}</b> · wireguard</span>
        <span><span class="g">${live} live</span> / ${peers.length} known</span>
      </div>
      <div class="peers">
        <div class="row head">${HEADS.map((h) => html`<span>${h}</span>`)}</div>
        ${
          peers.length
            ? peers.map((p) => this.renderRow(p))
            : html`<div class="d">wireguard peers unavailable</div>`
        }
      </div>`;
  }
}

registerCard(
  {
    type: 'bober-terminal-wg-peers',
    name: 'Bober WireGuard Peers',
    description: 'WireGuard peer table: link, endpoint, handshake and traffic',
  },
  BoberWgPeersCard,
  DOCS_URL,
);
