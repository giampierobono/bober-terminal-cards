import { afterEach, describe, expect, it, vi } from 'vitest';

import {
  BoberWgPeersCard,
  formatBytesShort,
  formatHandshake,
  wgPeers,
} from '../src/cards/wg-peers';
import { collectActions, ent, hass, mountCard } from './helpers';

afterEach(() => {
  document.body.replaceChildren();
});

const E = 'sensor.wireguard_peers';
const states = (interfaces: unknown) => hass({ [E]: ent('ok', { interfaces }, E) });
const mount = (cfg: Record<string, unknown> = {}, h = states([])) =>
  mountCard<BoberWgPeersCard>('bober-terminal-wg-peers', { entity: E, ...cfg }, h);
const q = (el: HTMLElement, sel: string) => [...el.shadowRoot!.querySelectorAll(sel)];
const flat = (el: Element | undefined) => (el?.textContent ?? '').replace(/\s+/g, ' ').trim();

const PEERS = [
  {
    name: 'peer_phone',
    connected: true,
    allowed_ips: '10.8.0.2/32',
    endpoint: '1.2.3.4:51820',
    latest_handshake_age_seconds: 90,
    transfer_rx: 1536,
    transfer_tx: 0,
  },
  { name: 'laptop', connected: false, endpoint: '(none)', latest_handshake_age_seconds: null },
];

describe('formatBytesShort', () => {
  it('uses B K M G T, no decimals for bytes and one above', () => {
    expect(formatBytesShort(undefined, 0)).toBe('0B');
    expect(formatBytesShort(undefined, 1023)).toBe('1023B');
    expect(formatBytesShort(undefined, 1536)).toBe('1.5K');
    expect(formatBytesShort(undefined, 1024 ** 2)).toBe('1.0M');
    expect(formatBytesShort(undefined, 5 * 1024 ** 3)).toBe('5.0G');
    expect(formatBytesShort(undefined, 2 * 1024 ** 4)).toBe('2.0T');
    expect(formatBytesShort(undefined, 1024 ** 6)).toBe('1048576.0T');
  });
  it('rolls over when the rounded value reaches 1024', () => {
    expect(formatBytesShort(undefined, 1023.96 * 1024)).toBe('1.0M');
    expect(formatBytesShort(undefined, 1023.94 * 1024)).toBe('1023.9K');
    expect(formatBytesShort(undefined, 1023.6)).toBe('1.0K');
  });
  it('treats anything non-numeric as 0', () => {
    expect(formatBytesShort(undefined, undefined)).toBe('0B');
    expect(formatBytesShort(undefined, 'x')).toBe('0B');
    expect(formatBytesShort(undefined, null)).toBe('0B');
    expect(formatBytesShort(undefined, {})).toBe('0B');
  });
});

describe('formatBytesShort follows the number format of the profile', () => {
  const it_ = hass({}, { locale: { language: 'it' } });
  it('uses the decimal separator and grouping of the profile', () => {
    expect(formatBytesShort(it_, 1536)).toBe('1,5K');
    expect(formatBytesShort(it_, 1024 ** 6)).toBe('1048576,0T');
    expect(formatBytesShort(it_, 1023)).toBe('1023B');
    expect(formatBytesShort(it_, 12 * 1024 ** 2 + 524288)).toBe('12,5M');
  });
  it('honours none and comma_decimal', () => {
    const none = hass({}, { locale: { language: 'it', number_format: 'none' } });
    const comma = hass({}, { locale: { language: 'it', number_format: 'comma_decimal' } });
    expect(formatBytesShort(none, 1024 ** 6)).toBe('1048576.0T');
    expect(formatBytesShort(comma, 1536)).toBe('1.5K');
  });
  it('en', () => {
    expect(formatBytesShort(hass({}, { locale: { language: 'en' } }), 1024 ** 6)).toBe(
      '1048576.0T',
    );
  });
});

describe('formatHandshake', () => {
  it('gives never for non-numbers and Ns/Nm/Nh/Nd otherwise', () => {
    expect(formatHandshake(undefined)).toBe('never');
    expect(formatHandshake(null)).toBe('never');
    expect(formatHandshake('5')).toBe('never');
    expect(formatHandshake(Number.NaN)).toBe('never');
    expect(formatHandshake(0)).toBe('0s');
    expect(formatHandshake(59.4)).toBe('59s');
    expect(formatHandshake(90)).toBe('2m');
    expect(formatHandshake(3599)).toBe('60m');
    expect(formatHandshake(7200)).toBe('2h');
    expect(formatHandshake(86400 * 3)).toBe('3d');
  });

  it('gives never for infinities and clamps negative ages at 0s', () => {
    expect(formatHandshake(Infinity)).toBe('never');
    expect(formatHandshake(-Infinity)).toBe('never');
    expect(formatHandshake(-5)).toBe('0s');
    expect(formatHandshake(-4000)).toBe('0s');
  });
});

describe('wgPeers', () => {
  it('flattens the peers of every interface', () => {
    expect(
      wgPeers([{ peers: [{ name: 'a' }] }, { peers: [{ name: 'b' }, { name: 'c' }] }]),
    ).toEqual([{ name: 'a' }, { name: 'b' }, { name: 'c' }]);
  });
  it.each([
    ['a string', 'oops'],
    ['an object', { peers: [{ name: 'a' }] }],
    ['null', null],
    ['a number', 4],
    ['undefined', undefined],
  ])('interfaces as %s gives no peers', (_n, v) => {
    expect(wgPeers(v)).toEqual([]);
  });
  it('skips odd interfaces, non-array peers and non-object peers', () => {
    expect(
      wgPeers([
        null,
        3,
        'x',
        { peers: 'oops' },
        { peers: { a: 1 } },
        { peers: [null, 7, 'x', []] },
      ]),
    ).toEqual([]);
  });
});

describe('render', () => {
  const rows = (card: HTMLElement) => q(card, '.peers .row:not(.head)');

  it('strips the peer_ prefix and shows LIVE green / idle dim', async () => {
    const card = await mount({}, states([{ peers: PEERS }]));
    const [phone, laptop] = rows(card);
    const cells = (r: Element) => [...r.children];
    expect(cells(phone)[0].textContent).toBe('phone');
    expect(cells(phone)[0].classList.contains('w')).toBe(true);
    expect(cells(phone)[1].textContent).toBe('● LIVE');
    expect(cells(phone)[1].classList.contains('g')).toBe(true);
    expect(cells(laptop)[0].textContent).toBe('laptop');
    expect(cells(laptop)[0].classList.contains('d')).toBe(true);
    expect(cells(laptop)[1].textContent).toBe('○ idle');
    expect(cells(laptop)[1].classList.contains('d')).toBe(true);
  });

  it('shows ip, endpoint (dash for none), handshake and rx/tx', async () => {
    const card = await mount({}, states([{ peers: PEERS }]));
    const [phone, laptop] = rows(card).map((r) => [...r.children]);
    expect(phone[2].textContent).toBe('10.8.0.2/32');
    expect(phone[3].textContent).toBe('1.2.3.4:51820');
    expect(phone[4].textContent).toBe('2m');
    expect(flat(phone[5])).toBe('↓1.5K ↑0B');
    expect(phone[5].querySelector('.c')!.textContent).toBe('↓1.5K');
    expect(phone[5].querySelector('.a')!.textContent).toBe('↑0B');
    expect(laptop[2].textContent).toBe('—');
    expect(laptop[3].textContent).toBe('—');
    expect(laptop[4].textContent).toBe('never');
    expect(laptop[4].classList.contains('d')).toBe(true);
    expect(phone[4].classList.contains('w')).toBe(true);
  });

  it('fills the sm-only line', async () => {
    const card = await mount({}, states([{ peers: PEERS }]));
    const [phone, laptop] = rows(card);
    expect(flat(phone.querySelector('.sm-only')!)).toBe('10.8.0.2/32 · hs 2m · ↓1.5K ↑0B');
    expect(flat(laptop.querySelector('.sm-only')!)).toBe('— · hs never · ↓0B ↑0B');
  });

  it('names a nameless peer ?', async () => {
    const card = await mount({}, states([{ peers: [{ connected: true }, { name: 5 }] }]));
    expect(rows(card).map((r) => r.children[0].textContent)).toEqual(['?', '?']);
  });

  it('title reads K live / N known and keeps two flex items', async () => {
    const card = await mount({}, states([{ peers: PEERS }]));
    const title = card.shadowRoot!.querySelector('.title')!;
    expect(title.children).toHaveLength(2);
    expect(flat(title.children[1])).toBe('1 live / 2 known');
    expect(title.children[1].querySelector('.g')!.textContent).toBe('1 live');
    expect(flat(title.children[0])).toBe('> WG0.PEERS · wireguard');
  });

  it('uses the title option', async () => {
    const card = await mount({ title: 'VPN' });
    expect(card.shadowRoot!.querySelector('.title b')!.textContent).toBe('> VPN');
  });

  it('rows are passive', async () => {
    const card = await mount({}, states([{ peers: PEERS }]));
    expect(q(card, '[data-bober-own-action]')).toHaveLength(0);
    expect(q(card, 'button, [role="button"], [tabindex]')).toHaveLength(0);
    const events = collectActions(card);
    rows(card)[0].dispatchEvent(new MouseEvent('click', { bubbles: true, composed: true }));
    expect(events).toHaveLength(0);
  });
});

describe('malformed data', () => {
  const EMPTY = 'wireguard peers unavailable';
  it.each([
    ['a string', 'oops'],
    ['an object', { peers: [{ name: 'a' }] }],
    ['null', null],
    ['a number', 5],
    ['peers not an array', [{ peers: 'oops' }, { peers: { a: 1 } }, { peers: null }]],
    ['null or numeric peers', [{ peers: [null, 4, 'x'] }, null, 7]],
  ])('interfaces as %s shows the empty line', async (_n, v) => {
    const card = await mount({}, states(v));
    expect(card.shadowRoot!.textContent).toContain(EMPTY);
    expect(q(card, '.peers .row:not(.head)')).toHaveLength(0);
    expect(flat(card.shadowRoot!.querySelector('.title')!)).toContain('0 live / 0 known');
  });

  it('a missing entity shows the empty line', async () => {
    const card = await mount({}, hass({}));
    expect(card.shadowRoot!.textContent).toContain(EMPTY);
  });

  it('odd field types never print NaN or throw', async () => {
    const card = await mount(
      {},
      states([
        {
          peers: [
            {
              name: 'p',
              allowed_ips: 5,
              endpoint: {},
              latest_handshake_age_seconds: 'x',
              transfer_rx: 'big',
              transfer_tx: {},
            },
          ],
        },
      ]),
    );
    const row = q(card, '.peers .row:not(.head)')[0];
    expect(row.textContent).not.toContain('NaN');
    expect(row.textContent).not.toContain('[object');
    expect(flat(row.querySelector('.sm-only')!)).toBe('5 · hs never · ↓0B ↑0B');
  });
});

describe('responsive css', () => {
  const css = (BoberWgPeersCard.styles as unknown as { cssText?: string }[])
    .map((s) => s.cssText ?? '')
    .join('');
  it('has the six-column grid, the hidden sm-only and the 760px block', () => {
    expect(css).toMatch(
      /\.peers \.row \{\s*grid-template-columns: minmax\(0, 1\.3fr\) 70px 110px minmax\(0, 1\.4fr\) 92px minmax\(0, 1fr\)/,
    );
    expect(css).toMatch(/\.sm-only \{\s*display: none;/);
    const block = /@media \(max-width: 760px\) \{([\s\S]*?)\n {6}\}/.exec(css)?.[1] ?? '';
    expect(block).toMatch(/\.peers \.row \{\s*grid-template-columns: minmax\(0, 1fr\) auto;/);
    expect(block).toMatch(/\.peers \.row > \.xs \{\s*display: none;/);
    expect(block).toMatch(
      /\.sm-only \{\s*display: block;\s*grid-column: 1 \/ -1;\s*font-size: 10px;/,
    );
    expect(block).toMatch(/\.row\.head \{\s*display: none;/);
  });
});

describe('config and watching', () => {
  it('requires entity with a readable error', () => {
    const card = document.createElement('bober-terminal-wg-peers') as unknown as {
      setConfig(c: unknown): void;
    };
    expect(() => {
      card.setConfig({ type: 'bober-terminal-wg-peers' });
    }).toThrow('entity');
  });

  it('watchedEntities returns [entity]', async () => {
    const card = await mount();
    expect((card as unknown as { watchedEntities(): string[] }).watchedEntities()).toEqual([E]);
  });

  it('re-renders only for its entity', async () => {
    const e = ent('ok', { interfaces: [] }, E);
    const card = await mount({}, hass({ [E]: e }));
    const spy = vi.spyOn(card as unknown as { renderBody(): unknown }, 'renderBody');
    card.hass = hass({ [E]: e, 'sensor.other': ent('1', {}, 'sensor.other') });
    await card.updateComplete;
    expect(spy).not.toHaveBeenCalled();
    card.hass = hass({ [E]: ent('ok', { interfaces: [{ peers: [{ name: 'a' }] }] }, E) });
    await card.updateComplete;
    expect(spy).toHaveBeenCalledTimes(1);
  });
});

describe('editor', () => {
  it('schema and stub', () => {
    const f = BoberWgPeersCard.getConfigForm();
    expect(f.schema.map((s) => s.name)).toEqual(['title', 'entity']);
    expect(f.schema[1].selector).toEqual({ entity: {} });
    expect(f.computeHelper?.({ name: 'entity' })).toMatch(/interfaces/);
    expect(BoberWgPeersCard.getStubConfig(hass({}))).toEqual({
      type: 'custom:bober-terminal-wg-peers',
      entity: 'sensor.wireguard_peers',
    });
    const plain = hass({ 'sensor.t': ent('1', {}, 'sensor.t') });
    expect(BoberWgPeersCard.getStubConfig(plain).entity).toBe('sensor.wireguard_peers');
    const withAttr = hass({
      'sensor.t': ent('1', {}, 'sensor.t'),
      'sensor.u': ent('1', { interfaces: [] }, 'sensor.u'),
    });
    expect(BoberWgPeersCard.getStubConfig(withAttr).entity).toBe('sensor.u');
  });
});

describe('empty title', () => {
  it('falls back to the default title', async () => {
    const card = await mount({ title: '' });
    expect(card.shadowRoot!.textContent).toContain('> WG0.PEERS');
  });
});
