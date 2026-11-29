import {
  html,
  LitElement,
  type CSSResultGroup,
  type PropertyValues,
  type TemplateResult,
} from 'lit';
import { property, state } from 'lit/decorators.js';
import { ActionController, fireAction, type ActionKind, type ActionsConfig } from './actions';
import { ClockController } from './clock';
import { boberStyles } from './styles';
import type { ActionConfig, HassEntity, HomeAssistant } from './types';

interface CardActions {
  tap_action?: ActionConfig;
  hold_action?: ActionConfig;
}

/**
 * Base class for every Bober card: config handling, hass diffing, the ha-card
 * shell, tap/hold actions and an optional clock.
 *
 * A card subclass implements `renderBody()` and may override:
 * - `validateConfig()` — throw a readable `Error` for invalid configs;
 * - `watchedEntities()` — entities whose changes re-render (default: `entity`);
 * - `defaultActions()` — tap/hold used when the config has none;
 * - `cardClass()` — extra classes on `ha-card`;
 * - `tickMs()` — period of the shared clock (default: none);
 * - `fillsCell()` — stretch to the grid cell's height (default: yes);
 * - `getCardSize()` / `getGridOptions()` — masonry and sections sizes.
 *
 * Styles: start from `BoberBaseCard.styles` (it holds `boberStyles`) and add
 * `iconStyles` / `nameStyles` from `./styles` and `renderIcon()` from `./icon`
 * where the card has an icon or a name.
 *
 * Inner clickable elements (buttons, rows, sliders) MUST carry the
 * `data-bober-own-action` attribute. The card's ActionController captures the
 * pointer on `ha-card`, which retargets a mouse's `click` to `ha-card`; an
 * unmarked inner element would therefore also fire the card's own tap action.
 */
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

  private readonly clock = new ClockController(this, () => (this.config ? this.tickMs() : null));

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

  /**
   * Period in ms of the shared clock that re-renders the card (e.g. for relative
   * times), or `null` for no clock (the default). Use `CLOCK_MS` from `./clock`.
   * Re-read after every update, so it may depend on the config.
   */
  protected tickMs(): number | null {
    return null;
  }

  /**
   * Skips renders when only `hass` changed and no watched entity did. A clock
   * tick (or any other plain `requestUpdate()`) has no changed properties and
   * always renders.
   */
  protected shouldUpdate(changed: PropertyValues<this>): boolean {
    if (!this.config) return false;
    if (changed.size === 0) return true;
    for (const key of changed.keys()) {
      if (key !== 'hass') return true;
    }
    if (!changed.has('hass')) return true;
    const prev = changed.get('hass') as HomeAssistant | undefined;
    const next = this.hass;
    if (!prev || !next) return true;
    return this.watchedEntities().some((id) => prev.states[id] !== next.states[id]);
  }

  /**
   * Whether the card stretches to the height of its grid cell (sections row
   * span, layout-card area, horizontal-stack row). It sets the host attribute
   * `data-bober-fill`, styled in `boberStyles`; where the cell has no definite
   * height the card keeps its content height. Card CSS should centre its
   * content vertically where that makes sense. Default: true.
   */
  protected fillsCell(): boolean {
    return true;
  }

  protected willUpdate(changed: PropertyValues<this>): void {
    super.willUpdate(changed);
    this.toggleAttribute('data-bober-fill', this.fillsCell());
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
