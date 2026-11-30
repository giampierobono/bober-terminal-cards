import type { HomeAssistant } from '../shared/types';
import { collectGroups } from './collect';
import { homeView, type LovelaceView, viewForGroup } from './view';

export interface StrategyConfig {
  type: string;
  prompt?: unknown;
}

const TYPE = 'bober-terminal';
const TAG = `ll-strategy-dashboard-${TYPE}`;
const DEFAULT_PROMPT = 'bober@home:~$';
const DOCS_URL = 'https://github.com/giampierobono/bober-terminal-cards';

/** `custom:bober-terminal`: a dashboard of one Home view plus one view per area (and Other). */
export class BoberTerminalStrategy extends HTMLElement {
  static async generate(
    config: StrategyConfig,
    hass: HomeAssistant,
  ): Promise<{ title: string; views: LovelaceView[] }> {
    const prompt =
      typeof config.prompt === 'string' && config.prompt !== '' ? config.prompt : DEFAULT_PROMPT;
    const unit = hass.config?.unit_system?.temperature;
    const opts = { prompt, ...(typeof unit === 'string' && unit !== '' ? { unit } : {}) };
    const { areas, other } = collectGroups(hass);
    const views = [homeView(areas, other, opts), ...areas.map((g) => viewForGroup(g, opts))];
    if (other.entities.length > 0) views.push(viewForGroup(other, opts));
    return Promise.resolve({ title: 'Bober Terminal', views });
  }
}

if (!customElements.get(TAG)) customElements.define(TAG, BoberTerminalStrategy);

const strategies = (window.customStrategies ??= []);
if (!strategies.some((s) => s.type === TYPE)) {
  strategies.push({
    type: TYPE,
    strategyType: 'dashboard',
    name: 'Bober Terminal',
    description: 'Terminal-style dashboard generated from your areas and devices',
    documentationURL: `${DOCS_URL}#strategy`,
  });
}
