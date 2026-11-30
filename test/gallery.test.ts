import { afterEach, describe, expect, it, vi } from 'vitest';

import { BoberGalleryCard } from '../src/cards/gallery';
import { collectActions, ent, hass, mountCard, pointer } from './helpers';

const A = 'image.a';
const B = 'image.b';
const IMAGES = [
  { entity: A, label: 'visit' },
  { entity: B, label: '' },
];
const NOW = Date.parse('2026-11-29T12:00:00Z');

const states = () => ({
  [A]: ent('2026-11-29T11:55:00Z', { entity_picture: '/api/image_proxy/image.a?token=1' }, A),
  [B]: ent('2026-11-29T09:00:00Z', {}, B),
});
const mount = (cfg: Record<string, unknown> = {}) =>
  mountCard<BoberGalleryCard>('bober-gallery', { images: IMAGES, ...cfg }, hass(states()));
const shots = (c: HTMLElement) => [...c.shadowRoot!.querySelectorAll<HTMLElement>('.shot')];
const tap = (el: Element, dx = 0) => {
  pointer(el, 'pointerdown', 0, 0);
  if (dx) pointer(el, 'pointermove', 0, dx);
  pointer(el, 'pointerup', 0, dx);
};

afterEach(() => {
  vi.useRealTimers();
  document.body.innerHTML = '';
});

describe('bober-gallery', () => {
  it('renders lazy images, labels, ages and NO DATA', async () => {
    vi.useFakeTimers({ toFake: ['Date', 'setInterval', 'clearInterval'] });
    vi.setSystemTime(NOW);
    const c = await mount({ min: '90px' });
    const [a, b] = shots(c);
    const img = a.querySelector('img')!;
    expect(img.getAttribute('src')).toBe('/api/image_proxy/image.a?token=1');
    expect(img.getAttribute('loading')).toBe('lazy');
    expect(a.querySelector('.cap')!.textContent).toMatch(/visit\s*5m ago/);
    expect(b.querySelector('img')).toBeNull();
    expect(b.querySelector('.empty')!.textContent).toBe('NO DATA');
    expect(b.querySelector('.cap')!.textContent).toMatch(/image\.b\s*3h ago/);
    const grid = c.shadowRoot!.querySelector<HTMLElement>('.gallery')!;
    expect(grid.getAttribute('style')).toContain('--bober-min: 90px');
    expect(c.shadowRoot!.querySelector('.title')!.textContent).toMatch(/SNAPSHOTS.*tap to open/s);
  });

  it('hides an image that fails to load and shows it again for a new URL', async () => {
    const c = await mount();
    const first = shots(c)[0];
    expect(first.querySelector('.empty')!.getAttribute('aria-hidden')).toBe('true');
    first.querySelector('img')!.dispatchEvent(new Event('error'));
    await c.updateComplete;
    expect(shots(c)[0].querySelector('img')).toBeNull();
    expect(shots(c)[0].querySelector('.empty')!.textContent).toBe('NO DATA');
    expect(shots(c)[0].querySelector('.empty')!.hasAttribute('aria-hidden')).toBe(false);
    // The same URL stays hidden; a new URL (a rotated token) renders again.
    c.hass = hass({
      ...states(),
      [A]: ent('2026-11-29T11:55:00Z', { entity_picture: '/new.jpg' }, A),
    });
    await c.updateComplete;
    const img = shots(c)[0].querySelector('img')!;
    expect(img.getAttribute('src')).toBe('/new.jpg');
    expect(shots(c)[0].querySelector('.empty')!.getAttribute('aria-hidden')).toBe('true');
  });

  it('binds a hostile picture URL as an attribute, never as HTML', async () => {
    const c = await mount();
    const evil = '"><script>x</script>';
    c.hass = hass({ ...states(), [A]: ent('1', { entity_picture: evil }, A) });
    await c.updateComplete;
    expect(shots(c)[0].querySelector('img')!.getAttribute('src')).toBe(evil);
    expect(c.shadowRoot!.querySelector('script')).toBeNull();
  });

  it('tap opens more-info of that image and fires no card action', async () => {
    const c = await mount({ tap_action: { action: 'more-info' } });
    const actions = collectActions(c);
    const infos: string[] = [];
    c.addEventListener('hass-more-info', (e) =>
      infos.push((e as CustomEvent<{ entityId: string }>).detail.entityId),
    );
    const [a, b] = shots(c);
    expect(a.hasAttribute('data-bober-own-action')).toBe(true);
    tap(b, 40); // a scroll past 10 px opens nothing
    expect(infos).toEqual([]);
    tap(b);
    tap(a);
    expect(infos).toEqual([B, A]);
    expect(actions).toHaveLength(0);
  });

  it('missing entities show NO DATA and never throw', async () => {
    const c = await mountCard<BoberGalleryCard>('bober-gallery', { images: IMAGES }, hass({}));
    expect(shots(c).map((s) => s.querySelector('.empty')!.textContent)).toEqual([
      'NO DATA',
      'NO DATA',
    ]);
    expect(shots(c)[0].querySelector('.cap')!.textContent).toMatch(/no data/);
  });

  it('ticks every 30 s and watches every image', async () => {
    const c = await mount();
    const p = c as unknown as { tickMs(): number; watchedEntities(): string[] };
    expect(p.tickMs()).toBe(30000);
    expect(p.watchedEntities()).toEqual([A, B]);
  });

  it('re-renders only for image entities', async () => {
    vi.useFakeTimers({ toFake: ['Date', 'setInterval', 'clearInterval'] });
    const c = await mount();
    const spy = vi.spyOn(c as unknown as { renderBody(): unknown }, 'renderBody');
    const same = c.hass!.states;
    c.hass = hass({ ...same, 'sensor.other': ent('1', {}, 'sensor.other') });
    await c.updateComplete;
    expect(spy).toHaveBeenCalledTimes(0);
    c.hass = hass({ ...same, [B]: ent('2026-11-29T11:00:00Z', {}, B) });
    await c.updateComplete;
    expect(spy).toHaveBeenCalledTimes(1);
  });

  it('validates images', () => {
    const card = new BoberGalleryCard();
    expect(() => card.setConfig({ type: 'bober-gallery' } as never)).toThrow(/images/);
    expect(() => card.setConfig({ type: 'bober-gallery', images: 'x' } as never)).toThrow(/images/);
    expect(() => card.setConfig({ type: 'bober-gallery', images: [null] } as never)).toThrow(
      /entity/,
    );
    expect(() => card.setConfig({ type: 'bober-gallery', images: [] })).not.toThrow();
  });

  it('has an editor schema and a stub config', () => {
    const form = BoberGalleryCard.getConfigForm();
    expect(form.schema.map((f) => f.name)).toEqual(['title', 'min']);
    expect(form.computeHelper?.({ name: 'title' })).toMatch(/YAML/);
    expect(form.computeHelper?.({ name: 'min' })).toBeUndefined();
    const stub = BoberGalleryCard.getStubConfig(
      hass({ 'light.k': ent('on', {}, 'light.k'), 'image.i': ent('x', {}, 'image.i') }),
    );
    expect(stub).toMatchObject({ type: 'custom:bober-gallery', images: [{ entity: 'image.i' }] });
    expect(BoberGalleryCard.getStubConfig(hass({}))).toMatchObject({
      images: [{ entity: 'image.example' }],
    });
  });
});
