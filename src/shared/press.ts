import { type ElementPart, noChange } from 'lit';
import { AsyncDirective } from 'lit/async-directive.js';
import { directive, type PartInfo, PartType } from 'lit/directive.js';

import { type ActionKind, OWN_ACTION_ATTR, PressTracker } from './actions';

/** Handlers of a {@link press} element. A missing `hold` makes any press length a tap. */
export interface PressHandlers {
  tap?: () => void;
  hold?: () => void;
}

class PressDirective extends AsyncDirective {
  private handlers: PressHandlers = {};
  private element: HTMLElement | null = null;
  private readonly tracker = new PressTracker({
    onAction: (a: ActionKind) => {
      (a === 'tap' ? this.handlers.tap : this.handlers.hold)?.();
    },
    hasHold: () => this.handlers.hold !== undefined,
  });

  constructor(partInfo: PartInfo) {
    super(partInfo);
    if (partInfo.type !== PartType.ELEMENT) {
      throw new Error('press() must be used in element position: <button ${press({...})}>');
    }
  }

  render(_handlers: PressHandlers): typeof noChange {
    return noChange;
  }

  override update(part: ElementPart, [handlers]: [PressHandlers]): typeof noChange {
    // Read at action time, so the handlers of the latest render always run.
    this.handlers = handlers;
    if (part.element !== this.element) {
      this.element = part.element as HTMLElement;
      this.element.setAttribute(OWN_ACTION_ATTR, '');
    }
    if (this.isConnected) this.tracker.attach(this.element);
    return noChange;
  }

  protected override disconnected(): void {
    this.tracker.attach(null);
  }

  protected override reconnected(): void {
    this.tracker.attach(this.element);
  }
}

/**
 * Tap and hold on an inner element, with the same rules as a card's own action
 * (see `PressTracker`: 500 ms hold, 10 px cancel, primary pointer only,
 * contextmenu and the click after a hold suppressed, Enter/Space tap, nothing
 * on a disabled element):
 *
 * ```ts
 * html`<button class="btn" ?disabled=${atMax} ${press({ tap: () => this.step(1) })}>+</button>`
 * ```
 *
 * It sets `data-bober-own-action` on the element, so the card's own tap or hold
 * never fires as well. Listeners are removed when the element leaves the DOM.
 */
export const press = directive(PressDirective);
