import type { ReactiveController, ReactiveControllerHost } from 'lit';

import type { HassConnection, HassUnsubscribe, HomeAssistant } from './types';

const hasMarkup = (text: string): boolean => text.includes('{{') || text.includes('{%');

/** True when `value` is a string with Jinja markup (`{{` or `{%`). */
export function isTemplate(value: unknown): value is string {
  return typeof value === 'string' && hasMarkup(value);
}

/** A result as text: strings as is, other JSON values (numbers, lists) serialised. */
function resultText(result: unknown): string {
  if (result === undefined || result === null) return '';
  return typeof result === 'string' ? result : JSON.stringify(result);
}

/** What the controller renders: the current `hass` and the option's text. */
export interface TemplateSource {
  hass?: HomeAssistant;
  template?: string | null;
}

/** An event of a `render_template` subscription. */
interface RenderTemplateEvent {
  result?: unknown;
  error?: string;
  level?: string;
}

function warn(template: string, error: unknown): void {
  // eslint-disable-next-line no-console -- a broken template has no UI of its own; the console is where Home Assistant users look for it.
  console.warn('bober: template failed', template, error);
}

/**
 * Renders a Home Assistant Jinja template through the websocket
 * `render_template` subscription, like the markdown card.
 *
 * `getSource()` returns the current `hass` and the option's text; it is
 * re-read on connect and before every host update. The controller subscribes
 * while the host is connected, `hass.connection` exists and the text is a
 * template ({@link isTemplate}). It re-subscribes only when the template
 * string (or the connection object) changes, never on a plain `hass` update,
 * and unsubscribes on disconnect.
 *
 * `value` is the latest result, `''` until the first one and after an error;
 * plain text is returned as is. Each result calls `host.requestUpdate()` and
 * sets `pending` until the next host update. A card whose `shouldUpdate()`
 * filters `hass` updates must let `pending` through, because a result can be
 * batched with an unrelated `hass` change (see `bober-header`).
 */
export class TemplateController implements ReactiveController {
  /** True between a result and the host update that renders it. */
  pending = false;

  private connected = false;
  private rendered = '';
  /** The subscribed template and connection, or null when idle. */
  private active: { template: string; connection: HassConnection } | null = null;
  private stop: (() => void) | null = null;

  constructor(
    private readonly host: ReactiveControllerHost,
    private readonly getSource: () => TemplateSource,
  ) {
    host.addController(this);
  }

  /** The rendered text, or the option itself when it is plain text. */
  get value(): string {
    const text = this.getSource().template ?? '';
    if (!hasMarkup(text)) return text;
    return this.active?.template === text ? this.rendered : '';
  }

  hostConnected(): void {
    this.connected = true;
    this.sync();
  }

  hostUpdate(): void {
    this.pending = false;
    this.sync();
  }

  hostDisconnected(): void {
    this.connected = false;
    this.sync();
  }

  private sync(): void {
    const { hass, template } = this.connected ? this.getSource() : {};
    const connection = hass?.connection;
    const want = connection && isTemplate(template) ? { template, connection } : null;
    const same =
      want?.template === this.active?.template && want?.connection === this.active?.connection;
    if (same) return;
    this.stop?.();
    this.stop = null;
    this.rendered = '';
    this.active = want;
    if (want) this.stop = this.subscribe(want.connection, want.template);
  }

  /** Starts one subscription and returns the function that ends it. */
  private subscribe(connection: HassConnection, template: string): () => void {
    let open = true;
    let unsubscribe: HassUnsubscribe | null = null;
    const close = (u: HassUnsubscribe): void => {
      // The connection may already be gone; nothing is left to clean up then.
      try {
        Promise.resolve(u()).catch(() => undefined);
      } catch {
        // Same: a synchronous throw from a closed connection.
      }
    };
    const onEvent = (message: unknown): void => {
      if (!open) return;
      const event = message as RenderTemplateEvent;
      if (event.error !== undefined) {
        warn(template, event.error);
        this.rendered = '';
      } else {
        this.rendered = resultText(event.result);
      }
      this.pending = true;
      this.host.requestUpdate();
    };
    connection
      .subscribeMessage(onEvent, {
        type: 'render_template',
        template,
        report_errors: true,
      })
      .then(
        (u) => {
          if (open) unsubscribe = u;
          else close(u);
        },
        (err: unknown) => {
          if (!open) return;
          warn(template, err);
          this.rendered = '';
          this.pending = true;
          this.host.requestUpdate();
        },
      );
    return () => {
      open = false;
      if (unsubscribe) close(unsubscribe);
      unsubscribe = null;
    };
  }
}
