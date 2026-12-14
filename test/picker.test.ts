import '../src/index';

import { existsSync } from 'node:fs';
import { resolve } from 'node:path';

import { describe, expect, it } from 'vitest';

const DOCS_URL = 'https://github.com/giampierobono/bober-terminal-cards/blob/main/docs/cards';

/** The picker entries as registered on `main`, before the move to bober-core: [type, name, description]. */
const EXPECTED: readonly (readonly [string, string, string])[] = [
  ['bober-terminal-action', 'Bober Action', 'Small command button with icon and name'],
  ['bober-terminal-button', 'Bober Button', 'Large or small touch button that lights up while on'],
  ['bober-terminal-camera', 'Bober Camera', 'Live camera with a HUD and an optional pan/tilt pad'],
  [
    'bober-terminal-clock',
    'Bober Clock',
    'Wall clock with date, a templated body and a full-screen night overlay',
  ],
  ['bober-terminal-control', 'Bober Control', 'Compact control with name and bracketed state'],
  [
    'bober-terminal-countdown',
    'Bober Countdown',
    'Countdown ring with the device status and detail rows',
  ],
  [
    'bober-terminal-covers',
    'Bober Covers',
    'Cover rows with position bar, open/stop/close and optional auto and lock toggles',
  ],
  [
    'bober-terminal-docker-table',
    'Bober Docker Table',
    'Docker process table: faults first, then by CPU',
  ],
  [
    'bober-terminal-event-log',
    'Bober Event Log',
    'Terminal log of state changes with day separators and quiet entities',
  ],
  ['bober-terminal-fan', 'Bober Fan', 'Fan panel with a spinning rotor, speed steps and presets'],
  ['bober-terminal-gallery', 'Bober Gallery', 'Grid of snapshot images with age; tap to open'],
  [
    'bober-terminal-gauges',
    'Bober Gauges',
    'Row of ring gauges with thresholds and a footer of values',
  ],
  [
    'bober-terminal-header',
    'Bober Header',
    'Shell-prompt banner with a global verdict and the view sweep',
  ],
  ['bober-terminal-kv', 'Bober Key/Value', 'Key/value list; tap a row to open its entity'],
  [
    'bober-terminal-matrix',
    'Bober Matrix',
    'Number table: one row per metric, one column per period',
  ],
  ['bober-terminal-number', 'Bober Number', 'Stepper for number and input_number entities'],
  [
    'bober-terminal-panel',
    'Bober Panel',
    'Free-form panel: title row, source and a templated markup body',
  ],
  [
    'bober-terminal-restart-button',
    'Bober Restart Button',
    'Container restart button with live state, cpu, memory and uptime',
  ],
  [
    'bober-terminal-select',
    'Bober Select',
    'Segmented selector for select and input_select entities',
  ],
  [
    'bober-terminal-setpoint',
    'Bober Setpoint',
    'A value against its target on a scale with a tolerance band',
  ],
  [
    'bober-terminal-switchboard',
    'Bober Switchboard',
    'Rows of toggle buttons; tap toggles, hold opens the entity',
  ],
  ['bober-terminal-tile', 'Bober Tile', 'Status tile with level, value and optional animated icon'],
  [
    'bober-terminal-uplink',
    'Bober Uplink',
    'Route trace between two nodes with an animated wire that breaks when down',
  ],
  [
    'bober-terminal-vacuum',
    'Bober Vacuum',
    'Robot vacuum panel with a radar, battery bars and control buttons',
  ],
  [
    'bober-terminal-lan-devices',
    'Bober LAN Devices',
    'Table of the devices on the network: address, name, maker and last answer',
  ],
  [
    'bober-terminal-wg-peers',
    'Bober WireGuard Peers',
    'WireGuard peer table: link, endpoint, handshake and traffic',
  ],
];

describe('card picker', () => {
  it('registers the same 26 picker entries', () => {
    const cards = window.customCards ?? [];
    expect(cards).toHaveLength(26);
    expect(cards.map((c) => c.type).sort()).toEqual(EXPECTED.map(([t]) => t).sort());
    for (const [type, name, description] of EXPECTED) {
      const card = cards.find((c) => c.type === type);
      expect(card, type).toBeDefined();
      expect(card?.name).toBe(name);
      expect(card?.description).toBe(description);
      expect(card?.documentationURL).toBe(`${DOCS_URL}/${type}.md`);
      expect(existsSync(resolve(__dirname, '..', 'docs', 'cards', `${type}.md`)), type).toBe(true);
    }
  });
});
