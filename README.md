# Bober Terminal Cards

Native Lit cards for Home Assistant with a terminal look: green-on-black text, shell-prompt
headers and state read at a glance. 25 cards, a dashboard strategy that builds a whole dashboard
for you, and a matching [theme](https://github.com/giampierobono/bober-terminal-theme).

![Bober Terminal header sweep](docs/images/header-sweep.gif)

## Features

- 25 cards for tiles, buttons, gauges, tables, logs, cameras, climate and network status.
- A dashboard strategy: pick **Bober Terminal** when you add a dashboard and get a home view,
  one view per area and a view for everything else.
- Native Home Assistant: no extra dependencies, a visual editor for every card, `fill` and
  tap/hold actions everywhere they make sense.
- Live Home Assistant templates in the text options of the cards that say so.
- Light on the browser: one sweep animation per view, and `prefers-reduced-motion` stops all
  animation.

![Cards tour](docs/images/cards-tour.gif)

## Installation

### HACS (custom repository)

1. In HACS open the three-dot menu, then **Custom repositories**.
2. Add `giampierobono/bober-terminal-cards` with the category **Dashboard**.
3. Find **Bober Terminal Cards** in HACS, download it and reload the browser.

HACS adds the resource automatically; this is a global setting of Home Assistant, not per
dashboard. If your dashboards are in YAML mode, add the resource yourself in
`configuration.yaml`:

```yaml
lovelace:
  resources:
    - url: /hacsfiles/bober-terminal-cards/bober-terminal-cards.js
      type: module
```

Once the package is accepted into the HACS default store, it will be listed there and the
custom repository step goes away.

### Manual

1. Download `bober-terminal-cards.js` from the latest
   [release](https://github.com/giampierobono/bober-terminal-cards/releases).
2. Copy it to `config/www/bober-terminal-cards.js`.
3. Add it in **Settings → Dashboards → Resources** as `/local/bober-terminal-cards.js`, type
   **JavaScript module**, then reload the browser. In YAML mode add the same entry under
   `lovelace: resources:` with `url: /local/bober-terminal-cards.js` and `type: module`.

Requires Home Assistant 2025.5 or later.

## Strategy

The quick start: let the strategy build a dashboard from your areas and devices.

1. Go to **Settings → Dashboards → Add dashboard → Bober Terminal**.
2. Give it a name and create it. Open it.

It generates:

- a **Home** view with one panel per area, plus one for Other when it has entities; each area
  panel shows how many lights, switches and fans are on, and every panel opens its view;
- one view per area, with the area's entities grouped under headings (`CONTROLS`, `CLIMATE`,
  `FANS / VACUUMS`, `COVERS`, `SENSORS`, `CAMERAS`) and a `bober-header` on top;
- an **Other** view for supported entities that belong to no area. It appears only when it has
  entities.

On an instance with no areas and no supported entities you still get a Home view, with a
`NO.DEVICES` panel, never an error.

What is skipped: entities of domains the strategy does not map (see the table below), and, for
entities that have a registry entry, hidden entities and entities in the `config` or
`diagnostic` category. That last rule applies only to entities with a registry entry; an entity
without one (for example a YAML-defined helper) is kept.

An entity goes to its own area. Without one it takes its device's area. An entity whose own
`area_id` names an area that does not exist goes to Other, without looking at its device.

| Entity                                | Card                                      |
| ------------------------------------- | ----------------------------------------- |
| `light`, `switch`, `input_boolean`    | `bober-control`                           |
| `select`, `input_select`              | `bober-select`                            |
| `number`, `input_number`              | `bober-number`                            |
| `climate`                             | `bober-setpoint` (current against target) |
| `fan`                                 | `bober-fan`                               |
| `vacuum`                              | `bober-vacuum`                            |
| `cover`                               | one `bober-covers` with a row per cover   |
| `sensor` with a unit or a state class | `bober-tile`                              |
| `binary_sensor`                       | `bober-tile`                              |
| other `sensor`                        | rows of one `bober-kv`                    |
| `camera`                              | `bober-camera`                            |
| `image`                               | one `bober-gallery`                       |

Sensors are classified by their attributes, not their current state, so an unavailable sensor
still gets the right card. Climate cards use the temperature unit of your instance and the
thermostat's own `min_temp`/`max_temp` as the scale. A thermostat in `heat_cool` mode shows the
middle of its low/high range as the target. Binary sensors of a problem-type device class (`battery`, `gas`,
`moisture`, `problem`, `smoke` and similar) are red while `on`.

### Options

The strategy can also be written in raw YAML (take control of a dashboard, then use the raw
configuration editor):

```yaml
strategy:
  type: custom:bober-terminal
  prompt: 'bober@home:~$'
```

`prompt` is the text of the `bober-header` shown on every view; it defaults to `bober@home:~$`.

![Strategy home view](docs/images/strategy-home.png)
![Strategy area view](docs/images/strategy-area.png)
![Strategy climate cards](docs/images/strategy-area-2.png)

On a phone the same views stack in one column:

<img src="docs/images/strategy-mobile.png" width="240" alt="Strategy home view on a phone"> <img src="docs/images/strategy-area-mobile.png" width="240" alt="Strategy area view on a phone">

The generated dashboard is a normal dashboard of `sections` views. Take control of it in the
dashboard menu to edit it by hand.

## Theme

The cards look best with the matching Bober Terminal theme, which sets the colours and fonts
they use:
[giampierobono/bober-terminal-theme](https://github.com/giampierobono/bober-terminal-theme).
The cards also work without it, using their built-in colour fallbacks.

## Customising colours

The cards read their colours, font and a few sizes from CSS variables named `--bober-*`. Each one
has a built-in default, so the cards also work without any theme. The Bober Terminal theme sets
the palette ones; any other Home Assistant theme can set them too. In a theme file, drop the
leading `--` (`bober-amber: "#ffb000"` sets `--bober-amber`).

| Variable            | Default                                                                   | What it affects                                                                  |
| ------------------- | ------------------------------------------------------------------------- | -------------------------------------------------------------------------------- |
| `--bober-green`     | `#00ff9c`                                                                 | Main accent: values, titles, OK level, active buttons.                           |
| `--bober-cyan`      | `#00e5ff`                                                                 | Secondary accent: targets, info level, units, some icons.                        |
| `--bober-amber`     | `#ffb000`                                                                 | Warning level.                                                                   |
| `--bober-red`       | `#ff3b5c`                                                                 | Failure and alarm level, unavailable states.                                     |
| `--bober-dim`       | `#4f7a66`                                                                 | Labels, secondary text, off states.                                              |
| `--bober-text`      | `#a8ffd2`                                                                 | Default text colour of the cards.                                                |
| `--bober-bright`    | `#e6fff3`                                                                 | Names and other emphasised text.                                                 |
| `--bober-font`      | `'JetBrains Mono', 'Fira Code', 'Cascadia Code', ui-monospace, monospace` | Font family of the cards (and of the clock card).                                |
| `--bober-icon-size` | `24px`                                                                    | Size of icons. Cards set it themselves from their `icon` options.                |
| `--bober-seg-min`   | `52px`                                                                    | Minimum width of the buttons in a button row. Cards set it themselves.           |
| `--bober-min`       | `120px`                                                                   | Minimum image width of `bober-gallery`. Set it with the card's `min` option.     |
| `--bober-n`         | `4`                                                                       | Number of columns of `bober-gauges`. The card sets it from its number of gauges. |

The last four are set by the cards from their options; change them in the card, not in a theme.
The thin card borders, glow and scanline shading use fixed green tints and do not follow
`--bober-green`.

A theme can be chosen for the whole app (Profile, or the `frontend.set_theme` action), or per
view with `theme:` in the view's configuration. A strategy dashboard has no `theme:` option of its
own: take control of it in the dashboard menu, then add `theme:` to each view.

An amber variant of the theme. Save it as `themes/bober-amber.yaml` in your configuration folder
(`frontend: themes: !include_dir_merge_named themes`), reload themes, and pick it:

```yaml
Bober Amber:
  bober-green: '#ffb000'
  bober-cyan: '#ffd966'
  bober-amber: '#ff7a00'
  bober-text: '#ffd9a0'
  bober-bright: '#fff3dc'
  bober-dim: '#7a5c1f'
```

To start from the complete Bober Terminal theme, copy its file and change these values.

## Card catalogue

Every card has its own page with all options, YAML examples and editor fields.

| Card                                                         | Preview                                                                           | What it does                                                                      |
| ------------------------------------------------------------ | --------------------------------------------------------------------------------- | --------------------------------------------------------------------------------- |
| [`bober-action`](docs/cards/bober-action.md)                 | <img src="docs/images/action.png" width="240" alt="bober-action">                 | Small command button with icon and name.                                          |
| [`bober-button`](docs/cards/bober-button.md)                 | <img src="docs/images/button.png" width="240" alt="bober-button">                 | Large or small touch button that lights up while on.                              |
| [`bober-camera`](docs/cards/bober-camera.md)                 | <img src="docs/images/camera.png" width="240" alt="bober-camera">                 | Live camera with a HUD and an optional pan/tilt pad.                              |
| [`bober-clock`](docs/cards/bober-clock.md)                   | <img src="docs/images/clock.png" width="240" alt="bober-clock">                   | Wall clock with date, a templated body and a full-screen night overlay.           |
| [`bober-control`](docs/cards/bober-control.md)               | <img src="docs/images/control.png" width="240" alt="bober-control">               | Compact control with name and bracketed state.                                    |
| [`bober-countdown`](docs/cards/bober-countdown.md)           | <img src="docs/images/countdown.png" width="240" alt="bober-countdown">           | Countdown ring with the device status and detail rows.                            |
| [`bober-covers`](docs/cards/bober-covers.md)                 | <img src="docs/images/covers.png" width="240" alt="bober-covers">                 | Cover rows with position bar, open/stop/close and optional auto and lock toggles. |
| [`bober-docker-table`](docs/cards/bober-docker-table.md)     | <img src="docs/images/docker-table.png" width="240" alt="bober-docker-table">     | Docker process table: faults first, then by CPU.                                  |
| [`bober-event-log`](docs/cards/bober-event-log.md)           | <img src="docs/images/event-log.png" width="240" alt="bober-event-log">           | Terminal log of state changes with day separators and quiet entities.             |
| [`bober-fan`](docs/cards/bober-fan.md)                       | <img src="docs/images/fan.png" width="240" alt="bober-fan">                       | Fan panel with a spinning rotor, speed steps and presets.                         |
| [`bober-gallery`](docs/cards/bober-gallery.md)               | <img src="docs/images/gallery.png" width="240" alt="bober-gallery">               | Grid of snapshot images with age; tap to open.                                    |
| [`bober-gauges`](docs/cards/bober-gauges.md)                 | <img src="docs/images/gauges.png" width="240" alt="bober-gauges">                 | Row of ring gauges with thresholds and a footer of values.                        |
| [`bober-header`](docs/cards/bober-header.md)                 | <img src="docs/images/header.png" width="240" alt="bober-header">                 | Shell-prompt banner with a global verdict and the view sweep.                     |
| [`bober-kv`](docs/cards/bober-kv.md)                         | <img src="docs/images/kv.png" width="240" alt="bober-kv">                         | Key/value list; tap a row to open its entity.                                     |
| [`bober-matrix`](docs/cards/bober-matrix.md)                 | <img src="docs/images/matrix.png" width="240" alt="bober-matrix">                 | Number table: one row per metric, one column per period.                          |
| [`bober-number`](docs/cards/bober-number.md)                 | <img src="docs/images/number.png" width="240" alt="bober-number">                 | Stepper for number and input_number entities.                                     |
| [`bober-panel`](docs/cards/bober-panel.md)                   | <img src="docs/images/panel.png" width="240" alt="bober-panel">                   | Free-form panel: title row, source and a templated markup body.                   |
| [`bober-restart-button`](docs/cards/bober-restart-button.md) | <img src="docs/images/restart-button.png" width="240" alt="bober-restart-button"> | Container restart button with live state, cpu, memory and uptime.                 |
| [`bober-select`](docs/cards/bober-select.md)                 | <img src="docs/images/select.png" width="240" alt="bober-select">                 | Segmented selector for select and input_select entities.                          |
| [`bober-setpoint`](docs/cards/bober-setpoint.md)             | <img src="docs/images/setpoint.png" width="240" alt="bober-setpoint">             | A value against its target on a scale with a tolerance band.                      |
| [`bober-switchboard`](docs/cards/bober-switchboard.md)       | <img src="docs/images/switchboard.png" width="240" alt="bober-switchboard">       | Rows of toggle buttons; tap toggles, hold opens the entity.                       |
| [`bober-tile`](docs/cards/bober-tile.md)                     | <img src="docs/images/tile.png" width="240" alt="bober-tile">                     | Status tile with level, value and optional animated icon.                         |
| [`bober-uplink`](docs/cards/bober-uplink.md)                 | <img src="docs/images/uplink.png" width="240" alt="bober-uplink">                 | Route trace between two nodes with an animated wire that breaks when down.        |
| [`bober-vacuum`](docs/cards/bober-vacuum.md)                 | <img src="docs/images/vacuum.png" width="240" alt="bober-vacuum">                 | Robot vacuum panel with a radar, battery bars and control buttons.                |
| [`bober-wg-peers`](docs/cards/bober-wg-peers.md)             | <img src="docs/images/wg-peers.png" width="240" alt="bober-wg-peers">             | WireGuard peer table: link, endpoint, handshake and traffic.                      |

## Common options

Every card is added with `type: custom:<card type>`; each has a visual editor, and YAML for the
options the editor does not show.

- `tap_action` and `hold_action`: the standard Home Assistant
  [actions](https://www.home-assistant.io/dashboards/actions/) (`toggle`, `more-info`,
  `navigate`, `perform-action`, `url`, `none`). A hold is a press of 500 ms or more; with no
  `hold_action`, every press is a tap. Each card page says which actions the card has and what
  the default is. Cards without actions do not accept them.
- `fill`: `true` or `false`. In a `sections` view a card stretches to the height of its grid
  cell by default (where that suits the card). `fill: false` keeps it at its content height,
  `fill: true` stretches a card that does not by default. YAML only.
- Templates: where a card page says an option is a template, it accepts a Home Assistant
  [template](https://www.home-assistant.io/docs/configuration/templating/) such as
  `"{{ states('sensor.example_temp') }}"`, rendered live and re-rendered when its entities change.
  Text options of `bober-panel` and `bober-clock` go through the
  [markup vocabulary](#markup-vocabulary) below.

## Markup vocabulary

`source` and `body` of `bober-panel`, and `body` of `bober-clock`, accept plain text or a Home
Assistant template, rendered live; the result goes through a whitelist, so only these survive:

- tags `span`, `b`, `i`, `div`, `br`, `small`;
- the `class` attribute, limited to `g c a r d w` (colours), `alarm blink` (effects), `ell`
  (ellipsis) and `t-xs t-s t-m t-l t-xl t-row t-line t-gap t-track` (size and layout).

Everything else (`script`, `style`, `href`, `on*`) shows as text or is dropped.

```yaml
type: custom:bober-panel
title: STATUS
size: l
source: "{{ states('sensor.example_dock_status') }}"
body: >-
  <div class="t-row"><span class="t-xl g">{{ states('sensor.example_temp') }}</span>
  <span class="d">temperature</span></div>
tap_action:
  action: navigate
  navigation_path: /lovelace/home
```

## Advanced cards

`bober-docker-table`, `bober-wg-peers`, `bober-event-log`, `bober-restart-button`,
`bober-panel` and `bober-clock` read lists from entity attributes or render templates.
The attribute shapes, options and examples are in [docs/data-formats.md](docs/data-formats.md);
[examples/event-log-package.yaml](examples/event-log-package.yaml) is a template sensor that
feeds the event log.

## Performance notes

- One sweep animation per view: the `bober-header` card draws it, and no other card runs an
  endless animation of its own while idle.
- Cards outside the screen skip rendering work (`content-visibility`).
- `prefers-reduced-motion: reduce` stops every animation, including the sweep, the animated
  icons and the uplink wire.

## Development

See [CONTRIBUTING.md](CONTRIBUTING.md) for setup, code style, tests, the live dev loop and the demo instance.
The short version:

```sh
npm install
npm run check        # lint, typecheck, tests, build
npm run demo:up      # throwaway Home Assistant demo instance on 127.0.0.1:8124
npm run screenshots  # regenerate docs/images from the demo instance
npm run demo:down
```

## License

[MIT](LICENSE)
