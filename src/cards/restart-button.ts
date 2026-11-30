import {
  type ContainerModel,
  type ContainerStatus,
  RestartButtonCardLogic,
} from 'bober-core/cards/restart-button';
import { renderIcon } from 'bober-core/icon';
import { registerCard } from 'bober-core/register';
import { css, html, type TemplateResult } from 'lit';

import { DOCS_URL } from '../shared/docs';
import { boberStyles, iconStyles, nameStyles } from '../shared/styles';

// Only for the docs test's glob; Task 8 points that test at bober-core and drops this.
export { CONFIG_KEYS } from 'bober-core/cards/restart-button';

/** The details line of a container: `cls` and `text` are the state, `sub` the dim rest. */
export interface ContainerDetails {
  cls: string;
  text: string;
  sub: string;
}

const STATUS_CLASS: Record<ContainerStatus, string> = {
  alarm: 'r alarm',
  running: 'g',
  other: 'd',
};

/**
 * `● STATE / HEALTH · cpu X% · NM · uptime`: the state is red and blinking on alarm, green
 * when running, dim otherwise; missing numbers are `--`.
 */
export function containerLook(m: ContainerModel): ContainerDetails {
  const healthText = m.health ? ` / ${m.health.toUpperCase()}` : '';
  const cpu = m.cpuText === null ? '--' : `${m.cpuText}%`;
  const mem = m.memText === null ? '--' : `${m.memText}M`;
  return {
    cls: STATUS_CLASS[m.status],
    text: `● ${m.state.toUpperCase()}${healthText}`,
    sub: ` · cpu ${cpu} · ${mem}${m.uptime ? ` · ${m.uptime}` : ''}`,
  };
}

/** Container restart button: icon, name and a live `● STATE · cpu · mem · uptime` line. */
export class BoberRestartButtonCard extends RestartButtonCardLogic {
  static cardType = 'bober-terminal-restart-button';

  static styles = [
    boberStyles,
    iconStyles,
    nameStyles,
    css`
      ha-card.bober-card {
        padding: 8px 10px;
        min-height: 50px;
        box-sizing: border-box;
        cursor: pointer;
        border-color: rgba(0, 255, 156, 0.22);
        display: grid;
        grid-template-areas: 'i n' 'i details';
        grid-template-columns: 22px minmax(0, 1fr);
        grid-template-rows: min-content min-content;
        column-gap: 8px;
        row-gap: 1px;
        align-content: center;
      }
      ha-icon {
        grid-area: i;
        align-self: center;
        justify-self: center;
        color: var(--bober-green, #00ff9c);
      }
      .name {
        grid-area: n;
        align-self: end;
        font-size: 11.5px;
        font-weight: 600;
        letter-spacing: 0.08em;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }
      .details {
        grid-area: details;
        justify-self: start;
        align-self: start;
        max-width: 100%;
        font-size: 9.5px;
        line-height: 1.25;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }
    `,
  ];

  protected cardStyle(): Record<string, string> {
    const c = this.config;
    return c.border_color ? { 'border-color': c.border_color } : {};
  }

  protected renderBody(): TemplateResult {
    const c = this.config;
    const d = containerLook(this.model());
    const style: Record<string, string> = c.icon_color ? { color: c.icon_color } : {};
    return html`${renderIcon(c.icon || 'mdi:restart', 18, { placeholder: true, style })}
      <span class="name">${c.name ?? ''}</span>
      <span class="details"
        ><span class=${d.cls}>${d.text}</span><span class="d">${d.sub}</span></span
      >`;
  }
}

registerCard(
  {
    type: BoberRestartButtonCard.cardType,
    name: 'Bober Restart Button',
    description: 'Container restart button with live state, cpu, memory and uptime',
  },
  BoberRestartButtonCard,
  DOCS_URL,
);
