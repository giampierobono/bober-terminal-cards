import { type GaugeFooterModel, type GaugeModel, GaugesCardLogic } from 'bober-core/cards/gauges';
import { registerCard } from 'bober-core/register';
import { css, html, nothing, type TemplateResult } from 'lit';

import { DOCS_URL } from '../shared/docs';
import { LEVEL_COLOR, renderRing, renderTitle } from '../shared/panel';
import { boberStyles } from '../shared/styles';

// Only for the docs test's glob; Task 8 points that test at bober-core and drops this.
export { CONFIG_KEYS } from 'bober-core/cards/gauges';

/** The ring of a gauge: level colour, `--` without a value, `%` without a unit. */
export function gaugeLook(m: GaugeModel): { color: string; big: string; sub: string } {
  return { color: LEVEL_COLOR[m.level], big: m.valueText ?? '--', sub: m.unit ?? '%' };
}

/** The values of a footer entry, space-separated, `--` for each missing one. */
export function footerText(f: GaugeFooterModel): string {
  return f.values.map((v) => v ?? '--').join(' ');
}

/** Row of ring gauges with an optional footer of values (load, rates, ...). */
export class BoberGaugesCard extends GaugesCardLogic {
  static cardType = 'bober-terminal-gauges';

  static styles = [
    boberStyles,
    css`
      .gauges {
        display: grid;
        grid-template-columns: repeat(var(--bober-n, 4), minmax(0, 1fr));
        gap: 10px;
      }
      .gauge {
        text-align: center;
        min-width: 0;
      }
      .gauge .ring-wrap {
        max-width: 132px;
        margin: 0 auto;
      }
      .gauge .lbl {
        font-size: 10px;
        letter-spacing: 0.2em;
        margin-top: 2px;
      }
      .footer {
        display: flex;
        flex-wrap: wrap;
        justify-content: space-between;
        gap: 4px 14px;
        margin-top: 12px;
        font-size: 11px;
      }
      @media (max-width: 760px) {
        .gauges {
          grid-template-columns: repeat(2, minmax(0, 1fr));
        }
      }
    `,
  ];

  private renderGauge(m: GaugeModel): TemplateResult {
    const look = gaugeLook(m);
    return html`<div class="gauge">
      <div class="ring-wrap">
        ${renderRing({
          pct: m.pct,
          color: look.color,
          big: look.big,
          sub: look.sub,
        })}
      </div>
      <div class="lbl d">${m.label}</div>
    </div>`;
  }

  private renderFooter(f: GaugeFooterModel): TemplateResult {
    return html`<span
      >${f.label} <span class=${f.cls ?? 'w'}>${footerText(f)}${f.unit}</span></span
    >`;
  }

  protected renderBody(): TemplateResult {
    const c = this.config;
    const footer = this.footer();
    return html`${renderTitle(c.title ?? 'GAUGES', c.source)}
      <div class="gauges" style="--bober-n: ${Math.max(1, Math.min(c.items.length, 4))}">
        ${this.gauges().map((m) => this.renderGauge(m))}
      </div>
      ${
        footer.length
          ? html`<div class="footer d">${footer.map((f) => this.renderFooter(f))}</div>`
          : nothing
      }`;
  }
}

registerCard(
  {
    type: BoberGaugesCard.cardType,
    name: 'Bober Gauges',
    description: 'Row of ring gauges with thresholds and a footer of values',
  },
  BoberGaugesCard,
  DOCS_URL,
);
