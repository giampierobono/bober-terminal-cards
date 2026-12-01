import { type BoberHeaderConfig, HeaderCardLogic, type HeaderIssue } from 'bober-core/cards/header';
import { registerCard } from 'bober-core/register';
import { css, html, nothing, type TemplateResult } from 'lit';

import { DOCS_URL } from '../shared/docs';
import { boberStyles } from '../shared/styles';

// Only for the docs test's glob; Task 8 points that test at bober-core and drops this.
export { CONFIG_KEYS } from 'bober-core/cards/header';

/** The terminal text of an issue: its message, or `FAULT: <STATE>` for the problems entity. */
export function issueText(i: HeaderIssue): string {
  return i.kind === 'fault' ? `FAULT: ${i.state.toUpperCase()}` : i.text;
}

/**
 * Connected headers that want the view sweep, in connection order. The first
 * one draws the band, so a page shows exactly one however many headers it has.
 */
const sweepers: BoberHeaderCard[] = [];

/** The header that draws the band, if any. */
const owner = (): BoberHeaderCard | undefined => sweepers[0];

/** Shell-prompt banner with a global verdict; draws the view-wide sweep band. */
export class BoberHeaderCard extends HeaderCardLogic {
  static cardType = 'bober-terminal-header';

  static styles = [
    boberStyles,
    css`
      /* The viewport-fixed .sweep lives in this shadow root: containment on the
         host or ha-card would make them its containing block and trap it. */
      :host {
        content-visibility: visible;
      }
      ha-card {
        padding: 16px 18px;
        content-visibility: visible;
        border-color: rgba(0, 255, 156, 0.35);
      }
      ha-card.bad {
        border-color: rgba(255, 59, 92, 0.85);
      }
      .top {
        display: flex;
        justify-content: space-between;
        flex-wrap: wrap;
        gap: 4px 12px;
        font-size: 10px;
        letter-spacing: 0.2em;
      }
      .stamp {
        white-space: nowrap;
      }
      .prompt {
        font-size: clamp(17px, 3.4vw, 30px);
        font-weight: 700;
        margin: 10px 0 8px;
        letter-spacing: 0.03em;
        overflow-wrap: anywhere;
      }
      .status {
        display: flex;
        justify-content: space-between;
        flex-wrap: wrap;
        gap: 6px 14px;
        font-size: 12px;
      }
      /* One band fixed to the viewport, passing over every card of the view. */
      .sweep {
        position: fixed;
        left: 0;
        right: 0;
        top: 0;
        height: 120px;
        pointer-events: none;
        z-index: 5;
        background: linear-gradient(to bottom, transparent, rgba(0, 255, 156, 0.05), transparent);
        transform: translateY(-120px);
        will-change: transform;
        animation: bober-page-sweep 8s linear infinite;
      }
      @keyframes bober-page-sweep {
        to {
          transform: translateY(100vh);
        }
      }
    `,
  ];

  /** Whether this card's config asks for the sweep (default true). */
  private wantsSweep = false;

  setConfig(config: BoberHeaderConfig): void {
    super.setConfig(config);
    this.wantsSweep = config.sweep !== false;
    this.syncSweep();
  }

  connectedCallback(): void {
    super.connectedCallback();
    this.syncSweep();
    // A header that owned the band before it was moved may still show it.
    this.requestUpdate();
  }

  disconnectedCallback(): void {
    super.disconnectedCallback();
    this.syncSweep();
  }

  /** Adds or removes this card in the registry and re-renders on an owner change. */
  private syncSweep(): void {
    const before = owner();
    const i = sweepers.indexOf(this);
    const want = this.wantsSweep && this.isConnected;
    if (want && i < 0) sweepers.push(this);
    if (!want && i >= 0) sweepers.splice(i, 1);
    const after = owner();
    if (before === after) return;
    before?.requestUpdate();
    after?.requestUpdate();
  }

  /**
   * Red border only while `health_entity` exists and is not `on`, like the
   * source; issues alone, and a missing health entity, keep it.
   */
  protected cardClass(): string {
    return this.healthDown() ? 'bad' : '';
  }

  protected render(): TemplateResult {
    const owns = owner() === this && this.isConnected;
    return html`${super.render()}${owns ? html`<div class="sweep"></div>` : nothing}`;
  }

  protected renderBody(): TemplateResult {
    const c = this.config;
    const m = this.model();
    const verdict = m.ok
      ? html`<span class="g">[ OK ]</span> <span class="w">ALL SYSTEMS NOMINAL</span>`
      : html`<span class="r alarm">[ !! ] ANOMALY DETECTED</span>
          <span class="r">${m.issues.map(issueText).join(' · ') || 'HEALTH CHECK FAILED'}</span>`;
    const up = m.uptime !== null ? html`UPTIME <span class="c">${m.uptime}</span> · ` : nothing;
    return html`<div class="top d">
        <span>${c.tagline ?? 'BOBER TERMINAL'}</span>
        <span>${this.metaText()}</span>
      </div>
      <div class="prompt g">
        <span class="d">${c.prompt ?? 'bober@home:~$'}</span> ${c.command ?? './status'}<span
          class="blink"
          >█</span
        >
      </div>
      <div class="status">
        <span class="verdict">${verdict}</span><span class="stamp d">${up}${m.timeText}</span>
      </div>`;
  }
}

registerCard(
  {
    type: BoberHeaderCard.cardType,
    name: 'Bober Header',
    description: 'Shell-prompt banner with a global verdict and the view sweep',
  },
  BoberHeaderCard,
  DOCS_URL,
);
