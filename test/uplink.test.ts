import { afterEach, describe, expect, it, vi } from 'vitest';

import { BoberUplinkCard, nodeSub, nodeText } from '../src/cards/uplink';
import { collectActions, ent, hass, mountCard, root } from './helpers';

afterEach(() => {
  document.body.replaceChildren();
});

const h = hass({
  'sensor.ip': ent('1.2.3.4', { org: 'Acme', city: 'Rome', zero: 0, flag: false }, 'sensor.ip'),
  'sensor.st': ent('connected', {}, 'sensor.st'),
  'binary_sensor.up': ent('on', {}, 'binary_sensor.up'),
  'binary_sensor.down': ent('off', {}, 'binary_sensor.down'),
});

describe('nodeText / nodeSub', () => {
  it('text wins over attribute, then the state, then --', () => {
    expect(nodeText(h, { text: 'T', entity: 'sensor.ip', attribute: 'org' })).toBe('T');
    expect(nodeText(h, { entity: 'sensor.ip', attribute: 'org' })).toBe('Acme');
    expect(nodeText(h, { entity: 'sensor.ip' })).toBe('1.2.3.4');
    expect(nodeText(h, { entity: 'sensor.ip', attribute: 'missing' })).toBe('--');
    expect(nodeText(h, { entity: 'sensor.none' })).toBe('--');
    expect(nodeText(h, null)).toBe('--');
    expect(nodeText(undefined, { entity: 'sensor.ip' })).toBe('--');
  });
  it('joins sub, sub_entity and sub_attributes, skipping empty values', () => {
    expect(
      nodeSub(h, {
        sub: 'lan',
        sub_entity: 'sensor.st',
        entity: 'sensor.ip',
        sub_attributes: ['org', 'nope', 'city', 'flag'],
      }),
    ).toBe('lan · connected · Acme · Rome');
    expect(nodeSub(h, { sub: '', sub_entity: 'sensor.none' })).toBe('');
    expect(nodeSub(h, null)).toBe('');
  });
});

describe('nodeText / nodeSub numbers', () => {
  const nums = hass({
    'sensor.ping': ent(
      '12.5',
      { loss: 3.4, big: 1234, text: '1234', unit_of_measurement: 'ms' },
      'sensor.ping',
    ),
    'sensor.year': ent('2026', {}, 'sensor.year'),
  });
  const withLocale = (locale: Record<string, unknown>) => ({
    ...nums,
    locale: { language: 'it', ...locale },
  });
  it('formats numeric states and attributes with the profile', () => {
    expect(nodeText(withLocale({}), { entity: 'sensor.ping' })).toBe('12,5');
    expect(nodeText(withLocale({}), { entity: 'sensor.ping', attribute: 'big' })).toBe('1.234');
    expect(
      nodeSub(withLocale({}), {
        sub_entity: 'sensor.ping',
        entity: 'sensor.ping',
        sub_attributes: ['loss'],
      }),
    ).toBe('12,5 · 3,4');
    expect(
      nodeText(withLocale({ language: 'en' }), { entity: 'sensor.ping', attribute: 'big' }),
    ).toBe('1,234');
    expect(
      nodeText(withLocale({ number_format: 'none' }), { entity: 'sensor.ping', attribute: 'big' }),
    ).toBe('1234');
    expect(
      nodeText(withLocale({ number_format: 'comma_decimal' }), { entity: 'sensor.ping' }),
    ).toBe('12.5');
  });
  it('leaves text states and numeric-looking strings alone', () => {
    expect(nodeText(withLocale({}), { entity: 'sensor.year' })).toBe('2026');
    expect(nodeText(withLocale({}), { entity: 'sensor.ping', attribute: 'text' })).toBe('1234');
  });
  it('leaves addresses and words alone', () => {
    expect(nodeText(withLocale({}), { entity: 'sensor.none' })).toBe('--');
    expect(nodeText({ ...h, locale: { language: 'it' } }, { entity: 'sensor.ip' })).toBe('1.2.3.4');
  });
});

describe('bober-terminal-uplink', () => {
  const route = (extra: Record<string, unknown> = {}) => ({
    ok_entity: 'binary_sensor.up',
    label: 'CLEARNET',
    color: '#00e5ff',
    cls: 'c',
    from: { title: 'NODE', text: 'me', sub: 'lan' },
    to: { title: 'WAN', entity: 'sensor.ip', sub_attributes: ['org', 'city'] },
    ...extra,
  });

  it('renders an up route with flowing wire, label and header', async () => {
    const c = await mountCard('bober-terminal-uplink', { routes: [route()] }, h);
    const r = root(c);
    expect(r.textContent).toContain('> UPLINK.TRACE');
    expect(r.querySelector('.title .g')!.textContent).toBe('all links up');
    const nodes = [...r.querySelectorAll('.node')];
    expect(nodes[0].className).toContain('c');
    expect(nodes[1].className).toContain('c');
    expect(nodes[1].querySelector('.nx')!.textContent).toBe('1.2.3.4');
    expect(nodes[1].querySelector('.ns')!.textContent).toBe('Acme · Rome');
    const wire = r.querySelector<HTMLElement>('.wire')!;
    expect(wire.className).toContain('flow');
    expect(wire.getAttribute('style')).toContain('--c: #00e5ff');
    expect(r.querySelector('.tag')!.textContent).toBe('CLEARNET');
  });

  it('shows a broken route in red with an alarm, and the to node red', async () => {
    const c = await mountCard(
      'bober-terminal-uplink',
      {
        routes: [
          route({ ok_entity: 'binary_sensor.down' }),
          route({ ok_entity: 'binary_sensor.none' }),
          route(),
        ],
      },
      h,
    );
    const r = root(c);
    const tags = [...r.querySelectorAll('.tag')];
    expect(tags[0].textContent).toBe('LINK BROKEN');
    expect(tags[0].className).toContain('alarm');
    expect(tags[0].className).toContain('r');
    expect(tags[2].textContent).toBe('CLEARNET');
    const wires = [...r.querySelectorAll('.wire')];
    expect(wires[0].className).toContain('broken');
    expect(wires[0].className).not.toContain('flow');
    const routes = [...r.querySelectorAll('.route')];
    expect(routes[0].querySelectorAll('.node')[1].className).toContain('r');
    expect(routes[0].querySelectorAll('.node')[0].className).toContain('c');
    const head = r.querySelector('.title .r')!;
    expect(head.textContent).toBe('2 link down');
    expect(head.className).toContain('alarm');
  });

  it('defaults cls and colour, and shows the note only when set', async () => {
    const c = await mountCard(
      'bober-terminal-uplink',
      { routes: [{ ok_entity: 'binary_sensor.up', from: {}, to: {} }], note: 'a note' },
      h,
    );
    const r = root(c);
    expect(r.querySelector('.node')!.className).toContain('g');
    expect(r.querySelector('.wire')!.getAttribute('style')).toContain('--bober-green');
    expect(r.querySelector('.note')!.textContent).toBe('a note');
    // One line, clipped with an ellipsis, like the original.
    expect(r.querySelector('.note')!.classList.contains('ell')).toBe(true);
    const none = await mountCard('bober-terminal-uplink', {}, h);
    expect(root(none).querySelector('.note')).toBeNull();
    expect(root(none).querySelector('.title .g')!.textContent).toBe('all links up');
  });

  it('never throws on missing hass or entities and has no inner actions', async () => {
    const c = await mountCard('bober-terminal-uplink', { routes: [route(), null] });
    expect(root(c).querySelector('.title .r')!.textContent).toBe('1 link down');
    expect(root(c).querySelectorAll('.nx')[1].textContent).toBe('--');
    expect(collectActions(c)).toEqual([]);
  });

  it('watches route and node entities, and re-renders only for them', async () => {
    const c = await mountCard(
      'bober-terminal-uplink',
      {
        routes: [
          route({
            from: { sub_entity: 'sensor.st' },
            to: { entity: 'sensor.ip' },
          }),
        ],
      },
      h,
    );
    const watched = (c as unknown as { watchedEntities(): string[] }).watchedEntities();
    expect(watched).toEqual(['binary_sensor.up', 'sensor.st', 'sensor.ip']);
    const spy = vi.spyOn(c as unknown as { renderBody(): unknown }, 'renderBody');
    c.hass = hass({ ...h.states, 'sensor.other': ent('1', {}, 'sensor.other') });
    await c.updateComplete;
    expect(spy).toHaveBeenCalledTimes(0);
    c.hass = hass({ ...h.states, 'sensor.st': ent('down', {}, 'sensor.st') });
    await c.updateComplete;
    expect(spy).toHaveBeenCalledTimes(1);
    expect(root(c).textContent).toContain('down');
    c.hass = hass({ ...h.states, 'binary_sensor.up': ent('off', {}, 'binary_sensor.up') });
    await c.updateComplete;
    expect(root(c).querySelector('.tag')!.textContent).toBe('LINK BROKEN');
  });

  it('has an editor schema and a stub config', () => {
    const form = BoberUplinkCard.getConfigForm();
    expect(form.schema.map((f) => f.name)).toEqual(['title', 'note']);
    expect(form.computeHelper?.({ name: 'title' })).toMatch(/YAML/);
    expect(form.computeHelper?.({ name: 'note' })).toBeUndefined();
    const stub = BoberUplinkCard.getStubConfig(
      hass({
        'light.k': ent('on', {}, 'light.k'),
        'binary_sensor.b': ent('on', {}, 'binary_sensor.b'),
      }),
    );
    expect(stub).toMatchObject({
      type: 'custom:bober-terminal-uplink',
      routes: [{ ok_entity: 'binary_sensor.b' }],
    });
    expect(BoberUplinkCard.getStubConfig(hass({}))).toMatchObject({
      routes: [{ ok_entity: 'binary_sensor.internet_ok' }],
    });
  });

  it('rejects a non-list routes option', () => {
    const card = new BoberUplinkCard();
    expect(() => card.setConfig({ type: 'bober-terminal-uplink', routes: 'x' } as never)).toThrow(
      /routes/,
    );
    expect(() =>
      card.setConfig({ type: 'bober-terminal-uplink', routes: null } as never),
    ).not.toThrow();
  });
});
