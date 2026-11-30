# bober-terminal-gauges

Row of ring gauges with warn and bad thresholds, and an optional footer of values.

![bober-terminal-gauges](../images/gauges.png)

## Options

| Option   | Type   | Default  | Description                                                              |
| -------- | ------ | -------- | ------------------------------------------------------------------------ |
| `title`  | string | `GAUGES` | Title line.                                                              |
| `source` | string | —        | Dim text at the right of the title.                                      |
| `items`  | list   | —        | Required list of gauges; see below. The first four set the column count. |
| `footer` | list   | none     | Values shown under the rings; see below. Must be a list.                 |

Each item of `items`:

| Option   | Type    | Default | Description                                                                   |
| -------- | ------- | ------- | ----------------------------------------------------------------------------- |
| `entity` | entity  | —       | Required. Its state is read as a number; a non-number shows `--`.             |
| `label`  | string  | —       | Text under the ring.                                                          |
| `max`    | number  | `100`   | Value at which the ring is full.                                              |
| `unit`   | string  | `%`     | Small text inside the ring.                                                   |
| `warn`   | number  | none    | Threshold of the amber level.                                                 |
| `bad`    | number  | none    | Threshold of the red level.                                                   |
| `invert` | boolean | `false` | `true` turns the thresholds into lower bounds: the level applies at or below. |

Each item of `footer`:

| Option     | Type             | Default | Description                                                           |
| ---------- | ---------------- | ------- | --------------------------------------------------------------------- |
| `label`    | string           | —       | Text before the value.                                                |
| `entity`   | entity           | —       | Entity whose state is shown.                                          |
| `entities` | list of entities | —       | Several entities, shown side by side; takes precedence over `entity`. |
| `unit`     | string           | —       | Text after the value.                                                 |
| `format`   | `text` or `rate` | `text`  | `rate` formats a number as a data rate (`1,5 KB/s`).                  |
| `cls`      | colour class     | `w`     | One of `g` `c` `a` `r` `d` `w`.                                       |
| `decimals` | number           | —       | Decimals of the value, for `text`.                                    |

Numbers (the ring value, the footer) follow the Home Assistant profile's number format; see [Numbers and dates](../../README.md#numbers-and-dates).

The common option `fill` (true or false) is also accepted; see [Common options](../../README.md#common-options).

## Examples

```yaml
type: custom:bober-terminal-gauges
items:
  - entity: sensor.example_cpu
    label: CPU
    warn: 70
    bad: 90
```

```yaml
type: custom:bober-terminal-gauges
title: HOST
items:
  - entity: sensor.example_cpu
    label: CPU
    warn: 70
    bad: 90
  - entity: sensor.example_battery
    label: BATT
    warn: 30
    bad: 15
    invert: true
footer:
  - label: LOAD
    entity: sensor.example_load
    decimals: 2
  - label: NET
    entities: [sensor.example_down, sensor.example_up]
    format: rate
```

## Tap and hold

The card has no `tap_action` or `hold_action`, and rings are not tappable.

## Editor fields

`title`, `source`. `items` and `footer` are edited in YAML.
