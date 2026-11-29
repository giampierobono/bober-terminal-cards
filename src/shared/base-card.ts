import {
  html,
  LitElement,
  type CSSResultGroup,
  type PropertyValues,
  type TemplateResult,
} from 'lit';
import { property, state } from 'lit/decorators.js';
import { ActionController, fireAction, type ActionKind, type ActionsConfig } from './actions';
import { boberStyles } from './styles';
import type { ActionConfig, HassEntity, HomeAssistant } from './types';

interface CardActions {
  tap_action?: ActionConfig;
  hold_action?: ActionConfig;
}

/** Base class for every Bober card: config handling, hass diffing, ha-card shell and tap/hold. */
export abstract class BoberBaseCard<
  C extends { type: string; entity?: string },
> extends LitElement {
  static styles: CSSResultGroup = [boberStyles];

  @property({ attribute: false }) hass?: HomeAssistant;
  @state() protected config!: C;

  private readonly actionController = new ActionController(this, {
    getTarget: () => this.shadowRoot?.querySelector<HTMLElement>('ha-card') ?? null,
    onAction: (a) => this.handleAction(a),
    isInteractive: () => this.hasActions(),
    hasHold: () => this.hasHold(),
  });

  setConfig(config: C): void {
    this.validateConfig(config);
    this.config = { ...config };
  }

  /** Throws an `Error` for invalid configs. Default: accepts everything. */
  protected validateConfig(config: C): void {
    void config;
  }

  /** Entity ids whose state changes trigger a re-render. */
  protected watchedEntities(): string[] {
    return this.config?.entity ? [this.config.entity] : [];
  }

  protected shouldUpdate(changed: PropertyValues<this>): boolean {
    if (!this.config) return false;
    for (const key of changed.keys()) {
      if (key !== 'hass') return true;
    }
    if (!changed.has('hass')) return true;
    const prev = changed.get('hass') as HomeAssistant | undefined;
    const next = this.hass;
    if (!prev || !next) return true;
    return this.watchedEntities().some((id) => prev.states[id] !== next.states[id]);
  }

  protected stateObj(id = this.config.entity): HassEntity | undefined {
    return id ? this.hass?.states[id] : undefined;
  }

  protected abstract renderBody(): TemplateResult;

  protected cardClass(): string {
    return '';
  }

  protected render(): TemplateResult {
    const hold = this.hasActions() ? 'hold' : '';
    return html`<ha-card class="bober-card ${hold} ${this.cardClass()}"
      >${this.renderBody()}</ha-card
    >`;
  }

  /** Card-specific default actions; the config's own tap/hold actions override them. */
  protected defaultActions(): CardActions {
    return {};
  }

  getCardSize(): number {
    return 2;
  }

  getGridOptions(): { columns: number | 'full'; rows: number | 'auto' } {
    return { columns: 6, rows: 'auto' };
  }

  private mergedActions(): ActionsConfig {
    const own = this.config as CardActions;
    const merged: ActionsConfig = { entity: this.config.entity, ...this.defaultActions() };
    if (own.tap_action) merged.tap_action = own.tap_action;
    if (own.hold_action) merged.hold_action = own.hold_action;
    return merged;
  }

  private hasActions(): boolean {
    if (!this.config) return false;
    const { tap_action, hold_action } = this.mergedActions();
    return [tap_action, hold_action].some((a) => !!a && a.action !== 'none');
  }

  private hasHold(): boolean {
    if (!this.config) return false;
    const { hold_action } = this.mergedActions();
    return !!hold_action && hold_action.action !== 'none';
  }

  private handleAction(action: ActionKind): void {
    if (!this.config) return;
    fireAction(this, this.mergedActions(), action);
  }
}
