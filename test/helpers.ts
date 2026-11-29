import type { HassEntity, HomeAssistant } from '../src/shared/types';

export const ent = (
  state: string,
  attributes: Record<string, unknown> = {},
  id = 'sensor.x',
): HassEntity => ({ entity_id: id, state, attributes, last_changed: '', last_updated: '' });

export const hass = (states: Record<string, HassEntity>): HomeAssistant => ({
  states,
  callService: async () => undefined,
});

interface TestCard extends HTMLElement {
  setConfig(config: unknown): void;
  hass?: HomeAssistant;
  updateComplete: Promise<boolean>;
}

/** Creates `<tag>`, applies config and hass, attaches it and waits for the first render. */
export async function mountCard<T extends TestCard>(
  tag: string,
  config: Record<string, unknown>,
  h: HomeAssistant,
): Promise<T> {
  const card = document.createElement(tag) as T;
  card.setConfig({ type: tag, ...config });
  card.hass = h;
  document.body.appendChild(card);
  await card.updateComplete;
  return card;
}

/** Collects `hass-action` events dispatched on the card. */
export function collectActions(card: HTMLElement): CustomEvent[] {
  const events: CustomEvent[] = [];
  card.addEventListener('hass-action', (e) => events.push(e as CustomEvent));
  return events;
}

export function pointer(el: Element, type: string): void {
  el.dispatchEvent(new PointerEvent(type, { bubbles: true, composed: true }));
}
