import { describe, expect, it } from 'vitest';

import { planResource, resourceUrl } from '../tools/resource-plan.mjs';

describe('resourceUrl', () => {
  it('adds a version and epoch cache-busting query', () => {
    expect(resourceUrl('0.1.0', 1764441600)).toBe(
      '/local/bober-terminal/bober-terminal-cards.js?v=0.1.0-1764441600',
    );
  });
});

describe('planResource', () => {
  const url = resourceUrl('0.1.0', 2);

  it('creates a module resource when none of ours exists', () => {
    const others = [{ id: 'a', url: '/hacsfiles/button-card/button-card.js', type: 'module' }];
    expect(planResource(others, url)).toEqual({
      type: 'lovelace/resources/create',
      res_type: 'module',
      url,
    });
  });

  it('updates the existing bober-terminal resource', () => {
    const resources = [
      { id: 'a', url: '/hacsfiles/button-card/button-card.js', type: 'module' },
      { id: 'b', url: '/local/bober-terminal/bober-terminal-cards.js?v=0.1.0-1', type: 'module' },
    ];
    expect(planResource(resources, url)).toEqual({
      type: 'lovelace/resources/update',
      resource_id: 'b',
      res_type: 'module',
      url,
    });
  });
});
