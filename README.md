# Bober Terminal Cards

Home Assistant Lovelace custom cards with a terminal look.

Status: in development.

## Advanced cards

`bober-docker-table`, `bober-wg-peers`, `bober-event-log`, `bober-restart-button`,
`bober-panel` and `bober-clock` read lists from entity attributes or render templates.
The attribute shapes, options and examples are in [docs/data-formats.md](docs/data-formats.md);
[examples/event-log-package.yaml](examples/event-log-package.yaml) is a template sensor that
feeds the event log.

## bober-panel

A free-form panel: a `> TITLE` row, a `source` on the right and a `body`. `source` and `body`
accept plain text or a Home Assistant template, rendered live; the result goes through a
whitelist, so only these survive:

- tags `span`, `b`, `i`, `div`, `br`, `small`;
- the `class` attribute, limited to `g c a r d w` (colours), `alarm blink` (effects), `ell`
  (ellipsis) and `t-xs t-s t-m t-l t-xl t-row t-line t-gap t-track` (size and layout).

Everything else (`script`, `style`, `href`, `on*`) shows as text or is dropped. `size` is `s`,
`m` (default) or `l`.

```yaml
type: custom:bober-panel
title: DOCK.STATION
size: l
source: "{{ states('sensor.example_dock_status') }}"
body: >-
  <div class="t-row"><span class="t-xl g">{{ states('sensor.example_temp') }}</span>
  <span class="d">temperature</span></div>
tap_action:
  action: navigate
  navigation_path: /lovelace/home
```
