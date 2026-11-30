# Changelog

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
- Numbers and dates follow the Home Assistant profile (number, date and time format).
- Home Assistant 2025.5 or newer.
