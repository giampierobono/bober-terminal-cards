# bober-terminal-panel

Free-form panel: a `> TITLE` row with a `source` on the right, a body of text or markup, and an optional icon beside the body.

![bober-terminal-panel](../images/panel.png)

## Options

| Option        | Type                                 | Default | Description                                                                                                                                              |
| ------------- | ------------------------------------ | ------- | -------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `title`       | string, template                     | —       | Title line.                                                                                                                                              |
| `source`      | string, template                     | —       | Dim text at the right of the title, through the markup whitelist.                                                                                        |
| `body`        | string, template                     | —       | Body text, through the markup whitelist.                                                                                                                 |
| `icon`        | icon, template                       | —       | Optional icon, for example `mdi:weather-sunny`, on the right, facing the body (the title row when there is no body). Nothing is drawn while it is empty. |
| `icon_color`  | string, template                     | theme   | Icon colour (any CSS colour).                                                                                                                            |
| `icon_anim`   | `spin`, `float` or `pulse`, template | none    | Icon animation; any other value means no animation. Reduced motion stops it.                                                                             |
| `entity`      | entity                               | —       | Optional. The default target of the actions.                                                                                                             |
| `size`        | `s`, `m` or `l`                      | `m`     | Base font size.                                                                                                                                          |
| `tap_action`  | action                               | none    | Optional action on a tap.                                                                                                                                |
| `hold_action` | action                               | none    | Optional action on a press held for 500 ms.                                                                                                              |

At least one of `title`, `source` and `body` is required; otherwise the card throws. `title`, `source`, `body`, `icon`, `icon_color` and `icon_anim` accept a Home Assistant template, rendered live. The result of `source` and `body` goes through a whitelist of tags and classes: see the [markup vocabulary](../../README.md#markup-vocabulary). The attribute shapes and more examples are in [data-formats.md](../data-formats.md#bober-terminal-panel).

The common option `fill` (true or false) is also accepted; see [Common options](../../README.md#common-options).

## Examples

```yaml
type: custom:bober-terminal-panel
title: STATUS
body: Everything is fine.
```

```yaml
type: custom:bober-terminal-panel
title: CLIMATE
size: l
source: "{{ states('sensor.example_dock_status') }}"
body: >-
  <div class="t-row"><span class="t-xl g">{{ states('sensor.example_temp') }}</span>
  <span class="d">temperature</span></div>
tap_action:
  action: navigate
  navigation_path: /lovelace/home
```

A panel with an icon, all three icon options templated:

```yaml
type: custom:bober-terminal-panel
title: DRYER
icon: "{{ 'mdi:tumble-dryer' if is_state('sensor.example_dryer', 'running') else 'mdi:power-sleep' }}"
icon_color: "{{ 'var(--bober-green)' if is_state('sensor.example_dryer', 'running') else 'var(--bober-dim)' }}"
icon_anim: "{{ 'pulse' if is_state('sensor.example_dryer', 'running') else '' }}"
body: >-
  <span class="t-xl g">{{ states('sensor.example_dryer') }}</span>
```

## Tap and hold

There is no default action. Set `tap_action` and `hold_action` for any action; the card shows a pointer cursor only when one is set. A hold is a press of 500 ms or more.

## Editor fields

`title`, `source`, `body`, `icon`, `icon_color`, `icon_anim`, `entity`, `size`, `tap_action`, `hold_action`.
