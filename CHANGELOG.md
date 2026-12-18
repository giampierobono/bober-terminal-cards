# Changelog

## 1.2.1 — 2026-12-18

- The README explains how to install from the HACS default store, without adding a custom repository.
- Documentation only: the cards work exactly as before.

## 1.2.0 — 2026-12-14

- New card `bober-terminal-lan-devices`: the devices on the network with address, name, kind, maker, state and last answer, from a sensor with a `devices` attribute.
- Built on bober-core 1.3.0.

## 1.1.0 — 2026-12-07

- **Panel icon:** `bober-terminal-panel` takes the tile's `icon`, `icon_color` and `icon_anim` options, as plain text or live templates. The icon sits on the right, facing the body (or the title row when there is no body). A panel without `icon` renders exactly as before.
- Built on bober-core 1.2.0.

## 1.0.0 — 2026-11-30

First public release.

- 25 terminal-style Lovelace cards, all named `bober-terminal-*`:
  - **Status:** `tile`, `header`, `kv`, `gauges`, `matrix`, `uplink`, `wg-peers`, `docker-table` and `event-log`.
  - **Controls:** `action`, `button`, `control`, `switchboard`, `select`, `number`, `fan`, `setpoint`, `covers`, `vacuum` and `restart-button`.
  - **Media and time:** `camera`, `gallery`, `clock`, `countdown` and `panel`.
- The `custom:bober-terminal` dashboard strategy builds a home view, one view per area and an Other view from the entities in the instance.
- **Built on Home Assistant itself:**
  - no dependencies;
  - a visual editor for every card;
  - tap and hold actions, and the `fill` option;
  - live templates in the text options that support them.
- **Theming:** colours, font and sizes come from `--bober-*` CSS variables. Any theme can set them, and the [Bober Terminal theme](https://github.com/giampierobono/bober-terminal-theme) is the matching one.
- **Accessibility:** `prefers-reduced-motion` stops all animation.
- **Documentation:** one page per card in `docs/cards/`, with options, YAML examples and screenshots.
- Numbers and dates follow the Home Assistant profile.
- Home Assistant 2025.5 or newer.
