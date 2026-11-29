import type { ReactiveController, ReactiveControllerHost } from 'lit';

import type { ActionConfig } from './types';

export type ActionKind = 'tap' | 'hold';

export interface ActionsConfig {
  entity?: string;
  tap_action?: ActionConfig;
  hold_action?: ActionConfig;
}

/** `detail` of the `hass-action` event that Home Assistant handles. */
export interface HassActionDetail {
  config: ActionsConfig;
  action: ActionKind;
}

/** Hold threshold in milliseconds. */
export const HOLD_MS = 500;
/** Maximum pointer travel (Euclidean distance, px) before a press is cancelled. */
export const MOVE_TOLERANCE_PX = 10;
/** Attribute marking inner elements that handle their own actions. */
export const OWN_ACTION_ATTR = 'data-bober-own-action';

/** Dispatches the standard Home Assistant `hass-action` event, unless the action is missing or `none`. */
export function fireAction(node: HTMLElement, config: ActionsConfig, action: ActionKind): void {
  const chosen = action === 'tap' ? config.tap_action : config.hold_action;
  if (!chosen || chosen.action === 'none') return;
  node.dispatchEvent(
    new CustomEvent<HassActionDetail>('hass-action', {
      bubbles: true,
      composed: true,
      detail: { config, action },
    }),
  );
}

/** Options of an {@link ActionController}. */
export interface ActionControllerOptions {
  /** The element that receives the press; (re-)bound after every host update. */
  getTarget: () => HTMLElement | null;
  /** Called with `tap` or `hold`. */
  onAction: (a: ActionKind) => void;
  /** Whether the target gets `tabindex="0"` and `role="button"`. Default: always. */
  isInteractive?: () => boolean;
  /**
   * Whether a hold action exists. When false the hold timer is never armed, so a
   * press of any length is a tap. Default: always.
   */
  hasHold?: () => boolean;
}

/**
 * Turns pointer and keyboard input on a target element into tap/hold actions.
 *
 * - The target comes from `getTarget()` and is (re-)bound after every host update.
 * - A press held for 500 ms fires `hold` immediately; releasing earlier fires `tap`.
 *   When `hasHold()` is false there is no timer and any press length is a tap.
 * - Moving more than 10 px (Euclidean distance) or `pointercancel` cancels the press.
 * - Only the primary pointer counts: events with `isPrimary === false` (a second
 *   finger, a pen next to a mouse) are ignored.
 * - During a press and after a hold, `contextmenu` is suppressed; after a hold the
 *   following `click` is suppressed too.
 * - The pointer is captured on press (when supported) so a mouse dragged off the
 *   target still delivers move/up; losing capture cancels the press.
 * - Events whose path (inside the target) contains an element with
 *   `data-bober-own-action` are ignored. Inner clickable elements (buttons, rows,
 *   sliders) MUST carry that attribute: pointer capture retargets the mouse's
 *   `click` to the target, so an unmarked inner element would also fire the
 *   card's own tap.
 * - Enter/Space on the target itself fires `tap`.
 * - `isInteractive()` decides whether the target gets `tabindex="0"` and
 *   `role="button"` (default: always).
 */
export class ActionController implements ReactiveController {
  private target: HTMLElement | null = null;
  private timer: ReturnType<typeof setTimeout> | null = null;
  private pressed = false;
  private held = false;
  private suppress = false;
  private startX = 0;
  private startY = 0;
  private captured: number | null = null;
  private readonly getTarget: () => HTMLElement | null;
  private readonly onAction: (a: ActionKind) => void;
  private readonly isInteractive: () => boolean;
  private readonly hasHold: () => boolean;

  constructor(
    host: ReactiveControllerHost & HTMLElement,
    { getTarget, onAction, isInteractive, hasHold }: ActionControllerOptions,
  ) {
    this.getTarget = getTarget;
    this.onAction = onAction;
    this.isInteractive = isInteractive ?? (() => true);
    this.hasHold = hasHold ?? (() => true);
    host.addController(this);
  }

  hostConnected(): void {
    // Re-attach after a reconnect; the rendered target survives in the shadow root.
    // Before the first render getTarget() returns null and nothing is bound.
    this.sync();
  }

  hostUpdated(): void {
    this.sync();
  }

  hostDisconnected(): void {
    this.cancel();
    this.bind(null);
  }

  private sync(): void {
    const next = this.getTarget();
    if (next !== this.target) this.bind(next);
    if (!this.target) return;
    if (this.isInteractive()) {
      if (this.target.getAttribute('tabindex') !== '0') this.target.setAttribute('tabindex', '0');
      if (this.target.getAttribute('role') !== 'button') this.target.setAttribute('role', 'button');
    } else {
      this.target.removeAttribute('tabindex');
      this.target.removeAttribute('role');
    }
  }

  private bind(next: HTMLElement | null): void {
    const prev = this.target;
    if (prev) {
      prev.removeEventListener('pointerdown', this.onDown);
      prev.removeEventListener('pointermove', this.onMove);
      prev.removeEventListener('pointerup', this.onUp);
      prev.removeEventListener('pointercancel', this.onCancel);
      prev.removeEventListener('lostpointercapture', this.onLostCapture);
      prev.removeEventListener('click', this.onClick, true);
      prev.removeEventListener('contextmenu', this.onContextMenu, true);
      prev.removeEventListener('keydown', this.onKeyDown);
    }
    this.target = next;
    if (next) {
      next.addEventListener('pointerdown', this.onDown);
      next.addEventListener('pointermove', this.onMove);
      next.addEventListener('pointerup', this.onUp);
      next.addEventListener('pointercancel', this.onCancel);
      next.addEventListener('lostpointercapture', this.onLostCapture);
      next.addEventListener('click', this.onClick, true);
      next.addEventListener('contextmenu', this.onContextMenu, true);
      next.addEventListener('keydown', this.onKeyDown);
    }
  }

  private isOwnAction(ev: Event): boolean {
    for (const node of ev.composedPath()) {
      if (node === this.target) return false;
      if (node instanceof Element && node.hasAttribute(OWN_ACTION_ATTR)) return true;
    }
    return false;
  }

  private cancel(): void {
    if (this.timer !== null) clearTimeout(this.timer);
    this.timer = null;
    this.pressed = false;
    const id = this.captured;
    this.captured = null;
    if (id !== null) {
      try {
        this.target?.releasePointerCapture(id);
      } catch {
        // The pointer may already be gone; nothing to release.
      }
    }
  }

  /** Keeps move/up events on the target when a mouse is dragged off it. */
  private capture(ev: PointerEvent): void {
    try {
      this.target?.setPointerCapture(ev.pointerId);
      this.captured = ev.pointerId;
    } catch {
      // Not supported (e.g. synthetic events or test DOMs); fall back to plain listeners.
    }
  }

  private readonly onDown = (ev: PointerEvent): void => {
    if (!ev.isPrimary) return;
    this.cancel();
    this.held = false;
    this.suppress = false;
    if (ev.button > 0 || this.isOwnAction(ev)) return;
    this.pressed = true;
    this.startX = ev.clientX;
    this.startY = ev.clientY;
    this.capture(ev);
    if (!this.hasHold()) return;
    this.timer = setTimeout(() => {
      this.timer = null;
      this.held = true;
      this.suppress = true;
      this.onAction('hold');
    }, HOLD_MS);
  };

  /** Whether the pointer travelled further than {@link MOVE_TOLERANCE_PX} since the press. */
  private movedTooFar(ev: PointerEvent): boolean {
    return Math.hypot(ev.clientX - this.startX, ev.clientY - this.startY) > MOVE_TOLERANCE_PX;
  }

  private readonly onMove = (ev: PointerEvent): void => {
    if (!this.pressed || !ev.isPrimary) return;
    if (this.movedTooFar(ev)) this.cancel();
  };

  private readonly onUp = (ev: PointerEvent): void => {
    if (!this.pressed || !ev.isPrimary) return;
    const tap = !this.held && !this.movedTooFar(ev);
    this.cancel();
    if (tap) this.onAction('tap');
  };

  private readonly onCancel = (ev: PointerEvent): void => {
    if (!ev.isPrimary) return;
    this.cancel();
  };

  private readonly onLostCapture = (): void => {
    this.cancel();
  };

  private readonly onClick = (ev: MouseEvent): void => {
    if (!this.suppress) return;
    this.suppress = false;
    ev.preventDefault();
    ev.stopPropagation();
  };

  private readonly onContextMenu = (ev: MouseEvent): void => {
    // Touch browsers fire contextmenu (~400 ms) before the hold timer; block it during a press too.
    if (!this.held && !this.pressed) return;
    ev.preventDefault();
    ev.stopPropagation();
  };

  private readonly onKeyDown = (ev: KeyboardEvent): void => {
    if (ev.target !== this.target || ev.repeat) return;
    if (ev.key !== 'Enter' && ev.key !== ' ') return;
    ev.preventDefault();
    this.onAction('tap');
  };
}
