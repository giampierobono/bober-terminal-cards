import { expect, it } from 'vitest';

import { registerCard } from '../src/shared/register';

it('defines the element once and lists it in customCards', () => {
  class A extends HTMLElement {}
  registerCard({ type: 'bober-test', name: 'Bober Test', description: 'x' }, A);
  registerCard({ type: 'bober-test', name: 'Bober Test', description: 'x' }, A);
  expect(customElements.get('bober-test')).toBe(A);
  expect(window.customCards!.filter((c) => c.type === 'bober-test')).toHaveLength(1);
  expect(window.customCards!.find((c) => c.type === 'bober-test')).toEqual({
    type: 'bober-test',
    name: 'Bober Test',
    description: 'x',
    preview: true,
    documentationURL:
      'https://github.com/giampierobono/bober-terminal-cards/blob/main/docs/cards/bober-test.md',
  });
});
