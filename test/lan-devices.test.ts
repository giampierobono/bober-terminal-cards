import '../src/cards/lan-devices';

import { afterEach, describe, expect, it } from 'vitest';

import type { BoberLanDevicesCard } from '../src/cards/lan-devices';
import { ent, hass, mountCard } from './helpers';

afterEach(() => {
  document.body.replaceChildren();
});

const E = 'sensor.lan_devices';
const states = (devices: unknown, state = '1') => hass({ [E]: ent(state, { devices }, E) });
const mount = (cfg: Record<string, unknown> = {}, h = states([])) =>
  mountCard<BoberLanDevicesCard>('bober-terminal-lan-devices', { entity: E, ...cfg }, h);
const q = (el: HTMLElement, sel: string) => [...el.shadowRoot!.querySelectorAll(sel)];
const flat = (el: Element | undefined) => (el?.textContent ?? '').replace(/\s+/g, ' ').trim();

const DEVICES = [
  {
    name: 'Living room TV',
    ip: '192.0.2.10',
    mac: '02:00:00:00:00:01',
    kind: 'tv',
    vendor: 'Example Inc.',
    online: true,
    last_seen_age: 42,
  },
  { name: '', ip: '192.0.2.11', mac: '02:00:00:00:00:02', online: false, last_seen_age: 7200 },
];

describe('bober-terminal-lan-devices', () => {
  it('shows a row per device with its address, maker and last answer', async () => {
    const rows = q(await mount({}, states(DEVICES)), '.devices .row:not(.head)');
    expect(rows).toHaveLength(2);
    for (const t of ['Living room TV', '192.0.2.10', 'tv', 'Example Inc.', '● ON', '42s'])
      expect(flat(rows[0])).toContain(t);
    for (const t of ['[unnamed]', '192.0.2.11', '○ off', '2h']) expect(flat(rows[1])).toContain(t);
  });
  it('puts the last answer before the maker on a phone, where a long maker is cut', async () => {
    const line = flat(q(await mount({}, states(DEVICES)), '.sm-only')[0]);
    expect(line).toMatch(/tv · seen 42s · Example Inc\.$/);
  });
  it('gives the MAC address in the tooltip of the name', async () => {
    const el = await mount({}, states(DEVICES));
    expect(q(el, '.dname')[0].getAttribute('title')).toBe('Living room TV · 02:00:00:00:00:01');
    expect(q(el, '.dname')[1].getAttribute('title')).toBe('02:00:00:00:00:02');
  });
  it('counts online and known devices under the default title', async () => {
    const title = flat(q(await mount({}, states(DEVICES)), '.title')[0]);
    expect(title).toContain('LAN.DEVICES');
    expect(title).toContain('1 online / 2 known');
  });
  it('takes a title', async () => {
    expect(flat(q(await mount({ title: 'Home' }), '.title')[0])).toContain('Home');
  });
  it('says when the scan stopped instead of counting', async () => {
    const title = flat(q(await mount({}, states(DEVICES, 'unknown')), '.title')[0]);
    expect(title).toContain('scan stopped');
    expect(title).not.toContain('online');
  });
  it('has an empty state', async () => {
    expect(flat((await mount()).shadowRoot!.querySelector('ha-card')!)).toContain(
      'no devices found',
    );
  });
  it('writes names as text, never as markup', async () => {
    const el = await mount({}, states([{ name: '<img src=x>', ip: '192.0.2.1' }]));
    expect(q(el, 'img')).toHaveLength(0);
  });
});
