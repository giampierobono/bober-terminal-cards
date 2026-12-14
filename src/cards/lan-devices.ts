import { type LanDeviceModel, LanDevicesCardLogic } from 'bober-core/cards/lan-devices';
import { registerCard } from 'bober-core/register';
import { css, html, type TemplateResult } from 'lit';

import { DOCS_URL } from '../shared/docs';
import { boberStyles } from '../shared/styles';
import { ageText } from './wg-peers';

const HEADS = ['IP', 'DEVICE', 'KIND', 'VENDOR', 'LINK', 'SEEN'];

/** Table of the devices on the LAN; rows collapse to two lines on a phone. */
export class BoberLanDevicesCard extends LanDevicesCardLogic {
  static cardType = 'bober-terminal-lan-devices';

  static styles = [
    boberStyles,
    css`
      .devices .row {
        grid-template-columns: 112px minmax(0, 1.4fr) 76px minmax(0, 1.2fr) 52px 44px;
      }
      .sm-only {
        display: none;
      }
      @media (max-width: 760px) {
        .devices .row {
          grid-template-columns: 104px minmax(0, 1fr) auto;
        }
        .devices .row > .xs {
          display: none;
        }
        .devices .row .sm-only {
          display: block;
          grid-column: 2 / -1;
          font-size: 10px;
        }
        .row.head {
          display: none;
        }
      }
    `,
  ];

  private renderRow(d: LanDeviceModel): TemplateResult {
    const on = d.online;
    const seen = ageText(d.seen);
    const tip = [d.name, d.mac].filter(Boolean).join(' · ');
    const details = [d.kind, `seen ${seen}`, d.vendor].filter(Boolean).join(' · ');
    return html`<div class="row">
      <span class=${on ? 'c' : 'd'}>${d.ip ?? '—'}</span>
      <span class="dname ${d.name ? (on ? 'w' : 'd') : 'a'} ell" title=${tip}
        >${d.name ?? '[unnamed]'}</span
      >
      <span class="xs d ell">${d.kind ?? '—'}</span>
      <span class="xs d ell" title=${d.vendor ?? ''}>${d.vendor ?? '—'}</span>
      <span class=${on ? 'g' : 'd'}>${on ? '● ON' : '○ off'}</span>
      <span class="xs ${on ? 'w' : 'd'}">${seen}</span>
      <span class="sm-only d ell">${details}</span>
    </div>`;
  }

  protected renderBody(): TemplateResult {
    const { devices, online, stale } = this.devicesModel();
    return html`<div class="title">
        <span><b>&gt; ${this.config.title || 'LAN.DEVICES'}</b> · arp</span>
        <span
          >${
            stale
              ? html`<span class="r">scan stopped</span>`
              : html`<span class="g">${online} online</span> / ${devices.length} known`
          }</span
        >
      </div>
      <div class="devices">
        <div class="row head">${HEADS.map((h) => html`<span>${h}</span>`)}</div>
        ${
          devices.length
            ? devices.map((d) => this.renderRow(d))
            : html`<div class="d">no devices found</div>`
        }
      </div>`;
  }
}

registerCard(
  {
    type: BoberLanDevicesCard.cardType,
    name: 'Bober LAN Devices',
    description: 'Table of the devices on the network: address, name, maker and last answer',
  },
  BoberLanDevicesCard,
  DOCS_URL,
);
