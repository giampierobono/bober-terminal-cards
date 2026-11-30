import { BoberBaseCard } from 'bober-core/base-card';
import type { HomeAssistant } from 'bober-core/types';
import { html, type TemplateResult } from 'lit';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { boberStyles } from '../src/shared/styles';
import { ent, hass, mountCard } from './helpers';

// The base-card behaviour is tested in bober-core; these cases cover the terminal's
// own CSS and the terminal's registered cards.

interface TestConfig {
  type: string;
  entity?: string;
}

class TestCard extends BoberBaseCard<TestConfig> {
  renderBody(): TemplateResult {
    return html`<span class="state">${this.stateObj()?.state}</span>`;
  }
}
customElements.define('bober-base-test-card', TestCard);

const on = ent('on', {}, 'light.a');

const mount = (config: TestConfig, h?: HomeAssistant): Promise<TestCard> =>
  mountCard<TestCard>('bober-base-test-card', { ...config }, h);

describe('BoberBaseCard', () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => {
    vi.useRealTimers();
    document.body.replaceChildren();
  });

  it('fills its grid cell by default', async () => {
    const card = await mount({ type: 'custom:test', entity: 'light.a' }, hass({ 'light.a': on }));
    expect(card.hasAttribute('data-bober-fill')).toBe(true);
    const css = boberStyles.cssText.replace(/\s+/g, ' ');
    expect(css).toContain(':host([data-bober-fill]) { height: 100%; height: stretch; }');
    // Safari resolves -webkit-fill-available taller than the grid cell, which opens gaps between rows.
    expect(css).not.toContain('-webkit-fill-available');
    expect(css).toContain(
      ':host([data-bober-fill]) ha-card { height: 100%; box-sizing: border-box; }',
    );
  });

  it('every registered card accepts fill: false and rejects a non-boolean fill', async () => {
    await import('../src/index');
    const types = window.customCards!.map((c) => c.type).filter((t) => t.startsWith('bober-'));
    expect(types.length).toBeGreaterThan(20);
    for (const type of types) {
      const card = document.createElement(type) as unknown as {
        setConfig(c: Record<string, unknown>): void;
      };
      const base = {
        type: `custom:${type}`,
        entity: 'sensor.x',
        tap_action: { action: 'none' },
      };
      // Some cards need more than this (rows, ...): `fill` must change nothing about
      // their own verdict, and a bad `fill` is rejected before their validation runs.
      const verdict = (extra: Record<string, unknown>): string | null => {
        try {
          card.setConfig({ ...base, ...extra });
          return null;
        } catch (e) {
          return (e as Error).message;
        }
      };
      expect(verdict({ fill: false }), type).toBe(verdict({}));
      expect(verdict({ fill: true }), type).toBe(verdict({}));
      expect(verdict({ fill: 'no' }), type).toBe('fill must be true or false');
    }
  });
});
