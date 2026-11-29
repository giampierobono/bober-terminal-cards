/* eslint-disable @typescript-eslint/no-explicit-any */

export interface HassEntity {
  entity_id: string;
  state: string;
  attributes: Record<string, any>;
  last_changed: string;
  last_updated: string;
}

/** Slice of an entity registry display entry (`hass.entities[id]`). */
export interface HassEntityRegistryDisplay {
  entity_id: string;
  display_precision?: number;
  [key: string]: unknown;
}

/** Minimal slice of the Home Assistant frontend object that the cards use. */
export interface HomeAssistant {
  states: Record<string, HassEntity>;
  callService(domain: string, service: string, data?: Record<string, unknown>): Promise<unknown>;
  /**
   * The user's locale settings. `number_format` is `language` (default), `system`,
   * `none`, `comma_decimal`, `decimal_comma`, `space_comma` or `quote_decimal`.
   */
  locale?: { language: string; number_format?: string; [key: string]: unknown };
  /** Entity registry display entries (`display_precision` set in the entity settings). */
  entities?: Record<string, HassEntityRegistryDisplay>;
  themes?: Record<string, unknown>;
  user?: { id: string; name: string; is_admin: boolean; [key: string]: unknown };
}

/** Standard Home Assistant action configuration. */
export interface ActionConfig {
  action: 'more-info' | 'toggle' | 'perform-action' | 'navigate' | 'url' | 'none' | 'assist';
  entity?: string;
  perform_action?: string;
  service?: string;
  data?: Record<string, unknown>;
  target?: Record<string, unknown>;
  navigation_path?: string;
  url_path?: string;
  confirmation?: boolean | { text?: string; exemptions?: { user: string }[] };
  [key: string]: unknown;
}

export type Level = 'ok' | 'warn' | 'bad' | 'off';

/** Colour class: green, cyan, amber, red, dim, white. */
export type ColorClass = 'g' | 'c' | 'a' | 'r' | 'd' | 'w';
