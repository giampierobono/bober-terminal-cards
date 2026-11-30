# Changelog

## 1.0.0 — 2026-11-30

First release: 25 terminal-style Lovelace cards, the `custom:bober-terminal` dashboard strategy, and documentation with screenshots for every card.

### Cards

- Breaking: every card is named `bober-terminal-*` (for example `custom:bober-terminal-tile`), so a second card set can use its own `bober-<name>-*` prefix. The strategy stays `custom:bober-terminal`; the `--bober-*` CSS variables are unchanged.
- README: a Customising colours section lists every `--bober-*` variable with its default, and an amber theme example.
- Strategy: an area named "Other" no longer shares the path of the Other view (it gets `area-other`) and keeps its on-count; `1 entity` is singular; climate cards get the instance's temperature unit and the thermostat's `min_temp`/`max_temp` scale.
- `bober-terminal-setpoint`: a `heat_cool` thermostat (no single `temperature`) uses the midpoint of `target_temp_low`/`target_temp_high` as the target and shows `low–high`.
- `bober-terminal-camera`: `idle` counts as live; only `unavailable`, `unknown` and `off` show OFFLINE.
- `bober-terminal-control`: the name keeps at least five characters, the state is cut with an ellipsis, and the full state is a tooltip.
- `bober-terminal-covers`: a row without `label` uses the cover's friendly name, then its entity id.
- `bober-terminal-docker-table`: removed the unused `entity` option.
- Documentation: `docs/cards/<type>.md` for every card, and a rewritten README; the card's `documentationURL` points to its page.

- `bober-terminal-tile`: status tile with label, level tag (`OK`/`WARN`/`FAIL`/`N/A`), value,
  sub-line and optional animated icon. Level from `level`, `good_states`/`bad_states`
  or `warn`/`bad` thresholds (with `invert`); `decimals` and the entity's display
  precision format the value for the user's locale. `label`, `value`, `sub`, `level`,
  `icon`, `icon_color` and `icon_anim` also accept a Home Assistant template. Default size 6×2.
- `bober-terminal-action`: small command button (icon, optional `icon_color`, name, required `tap_action`). 6×1.
- `bober-terminal-button`: large or `size: small` touch button that lights up while its entity
  is on; tap toggles the entity by default; `icon_color` overrides the icon colour.
  6×1 (large), 3×2 (small).
- `bober-terminal-control`: compact row with icon, name and the bracketed state
  (`[ 21.5 °C ]`); tap toggles, hold opens more-info. 6×1.
- `bober-terminal-kv`: key/value list with `ago`, `date`, `raw` and scale/decimals formats and
  `good`/`bad` colouring; tapping a row (or Enter/Space) opens its more-info.
  Relative times refresh every 30 s. 12 columns, auto height.
- `bober-terminal-matrix`: number table, one row per metric and one column per period (`columns`, `rows`
  with `entities`, `scale`, `decimals`, `unit`, `cls`); non-numeric cells show `--`. 12 columns, auto height.
- `bober-terminal-gallery`: grid of `image.*` snapshots with label and age (refreshed every 30 s);
  a failed or missing picture shows `NO DATA`; tapping a thumbnail opens that image's
  more-info. `min` sets the thumbnail width. 12 columns, auto height.
- `bober-terminal-select`: segmented selector for `select` / `input_select`; one button per
  option (all of the entity's, or `options` for a subset and order), the current one lit,
  `min` sets the button width. Tapping the name opens more-info. 12 columns, auto height.
- `bober-terminal-number`: stepper for `number` / `input_number` (minus, value, plus). `step` overrides
  the entity's step (decimals follow it); the buttons stop at the entity's `min` / `max`,
  shown as a range label. Tapping the value opens more-info. 12 columns, auto height.
- `bober-terminal-fan`: fan panel with a spinning rotor (only the blades layer turns, phase kept across
  re-renders), status, mode, thrust bars, power, speed-step and preset buttons. `speeds: false`
  hides the speed buttons; `presets` overrides the entity's. Tapping the source opens
  more-info. 12 columns, auto height.
- `bober-terminal-setpoint`: a value against its target on a 0-100% scale with a tolerance band
  (`direction` below/above/both). Within `tolerance` is on target, under twice it warns,
  beyond that it alarms; the target is `target`, or `target_entity` (+ `target_attribute`).
  Read-only; `max <= min` draws an empty scale. 12 columns, auto height.
- `bober-terminal-countdown`: countdown ring (remaining against total minutes, `H:MM` from an hour)
  with the device status beside it and tappable detail `rows` (more-info). `idle` lists the
  states that mean nothing is running (default `off`, `idle`, `standby`); an unavailable
  status shows `OFF` / `NO SIGNAL` / `OFFLINE`. 12 columns, auto height.
- `bober-terminal-vacuum`: robot vacuum panel with a radar (sweep and blips while cleaning or
  returning, dock view when docked), status, battery bars (`battery_entity`, else the
  `battery_level` attribute), optional `charging_entity` line and start / pause / dock /
  stop buttons (`locate: true` adds LOCATE). Tapping the source opens more-info.
  12 columns, auto height.
- `bober-terminal-switchboard`: rows of toggle buttons
  (`rows: [{label, entity, buttons: [{label, entity, hold_entity}]}]`, `min` button width).
  Tap toggles (`homeassistant.toggle` for other
  domains), hold opens more-info of `hold_entity` or the entity; `binary_sensor` / `sensor`
  buttons are read-only (dashed). Lights show brightness and colour; an unavailable button is
  disabled and struck through; a row `entity` shows its state or `OFFLINE`. 12 columns, auto height.
- `bober-terminal-covers`: cover rows (`rows: [{label, entity, auto_entity, lock_entity}]`) with position bar,
  OPEN / STOP / CLOSE and optional AUTO and LOCK toggles; a locked, offline or end-of-travel
  button is disabled; the row header opens more-info. `source` accepts a Home Assistant
  template. 12 columns, auto height.
- `bober-terminal-gauges`: row of ring gauges (up to 4 columns, 2 on narrow screens) with
  `warn`/`bad` thresholds (`invert` for low-is-bad), `max` and `unit`, plus a footer of
  values (`text`, `rate` or fixed `decimals`, several entities per entry). 12 columns, auto height.
- `bober-terminal-uplink`: route trace of two nodes joined by an animated wire; a route whose
  `ok_entity` is not `on` shows `LINK BROKEN`, turns its target node red and stops the flow.
  Vertical layout below 520 px. 12 columns, auto height.
- `bober-terminal-camera`: live camera stream (Home Assistant's `picture-entity` card, created once
  and restyled black and borderless) under a HUD with `● REC`/`○ OFFLINE`, the label, a
  1 s clock, the name and the state, and `NO SIGNAL` when the camera is down. Optional
  `ptz` pad (`left`/`right`/`up`/`down`) pressing `button` or `input_button` entities.
  12 columns, auto height.
- `bober-terminal-header`: shell-prompt banner (`prompt`, `command` with a blinking cursor, `tagline`,
  `meta`) with a global verdict: `ALL SYSTEMS NOMINAL`, or `ANOMALY DETECTED` with the failed
  `checks`, `limits` (fixed or entity bounds), `problems_entity` and `health_entity`, plus an
  optional uptime and a 1 s clock. Draws the view sweep, one band per page however many headers
  there are (`sweep: false` opts out). `meta` accepts plain text or a Home Assistant template
  (`{{ ... }}`), rendered live over the websocket `render_template` subscription. Full width.
- `bober-terminal-panel`: free-form panel with the `> TITLE` row, `source` and a `body`. Each of
  `title`, `source` and `body` accepts plain text or a Home Assistant template; `title`
  is text only, `source` and `body` go through the `renderMarkup` whitelist. `size`
  `s`/`m`/`l` sets the base font (10/12/16px; `l` with the `t-` classes reaches
  wall-tablet sizes). A title-only panel drops the title margin. `entity`, `tap_action`
  and `hold_action` (default `none`). 12 columns.
- `bober-terminal-docker-table`: Docker process table from a `containers_entity` sensor (list in its
  `containers` attribute) joined by name with an optional `stats_entity` (CPU bar scaled to 25%,
  memory). Faults (restarting or unhealthy) first, then running, then by CPU; the summary line
  counts procs, up and faults and sums CPU and memory. Below 760 px rows collapse to two
  columns with a one-line summary. Malformed data shows `no container data`. 12 columns, auto height.
- `bober-terminal-wg-peers`: WireGuard peer table from an `entity` sensor (`interfaces` attribute, each with
  `peers`): name without `peer_`, `● LIVE` / `○ idle`, VPN IP, endpoint, handshake age and RX / TX;
  the title shows `K live / N known`. Below 760 px rows collapse to two columns with a one-line
  summary. Malformed data shows `wireguard peers unavailable`. 12 columns, auto height.
- `bober-terminal-event-log`: state-change log from an `entity` sensor (`events` attribute, newest first) with
  day separators, `rows` (25) and a YAML-only `quiet` list of entity id prefixes whose `off` is dim,
  not red. Scrolls inside a 420 px box; the title shows `last Xm ago` and refreshes every minute.
  Malformed data shows `waiting for the first state change`. 12 columns, auto height.
- `bober-terminal-restart-button`: container button with icon, name and a `● STATE / HEALTH · cpu · mem · uptime`
  line read from `containers_entity` and `stats_entity` (`containers` attributes) for `container_name`.
  No built-in service: your `tap_action` (with `confirmation`) is fired as a standard action, so tapping
  does nothing without one. Hold opens more-info of the containers sensor. `icon_color`, `border_color`.
  `container_name` falls back to `tap_action.data.name`. Malformed data shows `● UNKNOWN`; a null or
  non-numeric cpu or memory shows `--`. The pointer cursor is always on (the default hold is more-info).
  6 columns, 1 row.
- `bober-terminal-clock`: wall-tablet clock with the time (`time_format`, default `HH:mm`), the date
  (`date_format`, default `ddd D MMMM`, shown uppercase) and a `body` (text or a template, through the
  markup whitelist) below. Format tokens: `YYYY MMMM MMM MM M dddd ddd DD D HH H hh h mm A` and
  `[literal]`, English names. Ticks every 10 s. While `night_entity` is `on` a full-screen black
  overlay shows the dimmed time; a tap hides it for 60 s. 6 columns, auto height.
- Markup vocabulary: new `t-gap` (6px space above the element) and
  `t-track` (wide letter spacing for small labels) classes.
- Visual editors (`getConfigForm`) and stub configs for every card.

### Strategy

- `custom:bober-terminal` dashboard strategy: a Home view with one panel per area (tap opens
  it) plus one `sections` view per area and an "Other" view for entities without an area,
  built from the bober cards. Optional `prompt` (default `bober@home:~$`). Listed as
  "Bober Terminal" in the new-dashboard dialog.

### Shared foundation

- Common option `fill` (YAML only): `fill: false` keeps a card at its content height
  instead of stretching to its grid cell; `fill: true` stretches a card that does
  not by default. Validated in the base class, so every card accepts it.
- `BoberBaseCard`: config validation, re-render only on watched entity changes,
  `ha-card` shell, tap/hold actions, the shared clock (`tickMs()`) and filling the
  grid cell (`fillsCell()`).
- `ActionController`: tap and 500 ms hold with move tolerance, pointer capture,
  contextmenu/click suppression, primary pointer only; with no hold action a long
  press is a tap. Inner clickable elements carry `data-bober-own-action`.
- Locale-aware numbers (`formatNumber`, `formatEntityNumber`, HA's `number_format`).
- Terminal look in `boberStyles` (theme variables `--bober-*`), shared icon and name
  styles, a green focus ring, and no motion under `prefers-reduced-motion`.
- `renderMarkup`: whitelist renderer for template output (tags `span b i div br small`,
  only a `class` from the colour, effect and `t-` size/layout vocabulary; `script`,
  `style`, `template` and `noscript` are dropped with their text; anything else keeps
  only its text). Assigning `innerHTML` is a lint error.

### Docs

- `docs/data-formats.md`: attribute shapes, options and examples of the advanced cards and the
  `bober-terminal-panel` markup vocabulary; `examples/event-log-package.yaml` is a generic template sensor
  for `bober-terminal-event-log`.

### Tooling

- `npm run deploy:dev` (copy the bundle and register the Lovelace resource) and
  `npm run perf` (headless Chromium fps and screenshot harness).
- The ES bundle is fully minified.
- `npm run demo:up` / `demo:down`: throwaway Home Assistant demo container for
  screenshots and almost-empty-instance checks (`DEMO_EMPTY=1`).
- `node tools/screenshots.mjs`: screenshots of every card, the strategy and the GIFs from the demo
  instance into `docs/images/`; the demo now has template sensors for the advanced cards and
  three generated `image.*` entities.
- `npm run screenshots`: demo up, all images, demo down (always). The demo camera frames are
  generated pictures.

## 0.1.0

- Initial project scaffold.
