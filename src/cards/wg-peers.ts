import { BoberBaseCard } from 'bober-core/base-card';
import {
  computeLabel,
  entityField,
  firstEntityWithAttribute,
  type HaConfigForm,
  textField,
} from 'bober-core/editor';
import { formatNumber } from 'bober-core/format';
import { attributeOf, isItem, type Item } from 'bober-core/lists';
import { registerCard } from 'bober-core/register';
import type { HomeAssistant } from 'bober-core/types';
import { css, html, type TemplateResult } from 'lit';

import { DOCS_URL } from '../shared/docs';
import { boberStyles } from '../shared/styles';

export interface BoberWgPeersConfig {
  type: string;
  entity: string;
  title?: string;
}

/** Every documented top-level option; `test/docs.test.ts` checks the card doc names each. */
export const CONFIG_KEYS = [
  'entity',
  'title',
] as const satisfies readonly (keyof BoberWgPeersConfig)[];

// The default of `T` must be `true`: a key missing from CONFIG_KEYS makes this a type error.
export type ConfigKeysComplete<
  T extends true = [
    Exclude<keyof BoberWgPeersConfig, 'type' | (typeof CONFIG_KEYS)[number]>,
  ] extends [never]
    ? true
    : false,
> = T;

/** A WireGuard peer as the exporter reports it; every field may be missing or odd. */
export type WgPeer = Item;

/** The peers of every interface, flattened. Malformed input (not lists, odd items) yields none. */
export function wgPeers(interfaces: unknown): WgPeer[] {
  if (!Array.isArray(interfaces)) return [];
  return (interfaces as unknown[]).flatMap((i) =>
    isItem(i) && Array.isArray(i.peers) ? (i.peers as unknown[]).filter(isItem) : [],
  );
}

/** Bytes as `B K M G T`: no decimals for bytes, one above, in the user's number format without grouping. Non-numeric counts as 0. */
export function formatBytesShort(hass: HomeAssistant | undefined, b: unknown): string {
  let n = Number(b);
  if (!Number.isFinite(n)) n = 0;
  const units = ['B', 'K', 'M', 'G', 'T'];
  let i = 0;
  // Roll over when the rounded value reaches 1024 (1023.96K is 1.0M).
  while (Number(n.toFixed(i ? 1 : 0)) >= 1024 && i < units.length - 1) {
    n /= 1024;
    i++;
  }
  return `${formatNumber(hass, n, i ? 1 : 0, { grouping: false })}${units[i]}`;
}

/** Age of the last handshake: `never` for a non-number, else `Ns`, `Nm`, `Nh` or `Nd`. */
export function formatHandshake(s: unknown): string {
  if (typeof s !== 'number' || !Number.isFinite(s)) return 'never';
  if (s < 60) return `${Math.round(Math.max(s, 0))}s`;
  if (s < 3600) return `${Math.round(s / 60)}m`;
  if (s < 86400) return `${Math.round(s / 3600)}h`;
  return `${Math.round(s / 86400)}d`;
}

/** `v` as text, or the dash for anything that is not a non-empty string or a number. */
function textOrDash(v: unknown): string {
  return (typeof v === 'string' && v !== '') || typeof v === 'number' ? String(v) : '—';
}

const HEADS = ['PEER', 'LINK', 'VPN IP', 'ENDPOINT', 'HANDSHAKE', 'RX / TX'];

/** WireGuard peer table; rows collapse to two columns on a phone. */
export class BoberWgPeersCard extends BoberBaseCard<BoberWgPeersConfig> {
  static getConfigForm(): HaConfigForm {
    return {
      schema: [textField('title'), entityField('entity')],
      computeLabel,
      computeHelper: (s: { name: string }) =>
        s.name === 'entity'
          ? 'Sensor with an `interfaces` attribute: a list of interfaces, each with `peers`.'
          : undefined,
    };
  }

  static getStubConfig(hass: HomeAssistant): Record<string, unknown> {
    return {
      type: 'custom:bober-terminal-wg-peers',
      entity: firstEntityWithAttribute(hass, 'sensor', 'interfaces') ?? 'sensor.wireguard_peers',
    };
  }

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

  protected validateConfig(config: Partial<BoberWgPeersConfig>): void {
    if (!config.entity) throw new Error('entity is required');
  }

  getCardSize(): number {
    return 3;
  }

  getGridOptions(): { columns: number | 'full'; rows: number | 'auto' } {
    return { columns: 12, rows: 'auto' };
  }

  private renderRow(p: WgPeer): TemplateResult {
    const on = !!p.connected;
    const name = typeof p.name === 'string' && p.name !== '' ? p.name : '?';
    const ep = p.endpoint !== '(none)' ? textOrDash(p.endpoint) : '—';
    const ips = textOrDash(p.allowed_ips);
    const hs = formatHandshake(p.latest_handshake_age_seconds);
    const rxtx = html`<span class="c">↓${formatBytesShort(this.hass, p.transfer_rx)}</span>
      <span class="a">↑${formatBytesShort(this.hass, p.transfer_tx)}</span>`;
    return html`<div class="row">
      <span class="${on ? 'w' : 'd'} ell">${name.replace(/^peer_/, '')}</span>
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
    const peers = wgPeers(attributeOf(this.hass, c.entity, 'interfaces'));
    const live = peers.filter((p) => p.connected).length;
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
