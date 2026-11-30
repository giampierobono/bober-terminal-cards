# bober-terminal-matrix

Number table: one row per metric, one column per period.

![bober-terminal-matrix](../images/matrix.png)

## Options

| Option    | Type            | Default | Description                                         |
| --------- | --------------- | ------- | --------------------------------------------------- |
| `title`   | string          | `STATS` | Title line.                                         |
| `source`  | string          | —       | Dim text at the right of the title.                 |
| `columns` | list of strings | —       | Required column headings. Hidden on narrow screens. |
| `rows`    | list            | —       | Required list of rows; see below. May be empty.     |

Each item of `rows`:

| Option     | Type             | Default | Description                                                                         |
| ---------- | ---------------- | ------- | ----------------------------------------------------------------------------------- |
| `label`    | string           | —       | Text at the left of the row.                                                        |
| `entities` | list of entities | —       | Required. One entity per column, in order. Use `null` to leave a cell empty (`--`). |
| `unit`     | string           | none    | Small text after each number.                                                       |
| `scale`    | number           | `1`     | Multiplies each value.                                                              |
| `decimals` | number           | `0`     | Decimals of each value.                                                             |
| `cls`      | colour class     | `w`     | One of `g` `c` `a` `r` `d` `w`.                                                     |

A cell whose state is not a number shows `--`.

The common option `fill` (true or false) is also accepted; see [Common options](../../README.md#common-options).

## Examples

```yaml
type: custom:bober-terminal-matrix
title: ENERGY
columns: [TODAY, WEEK]
rows:
  - label: HOUSE
    entities: [sensor.example_house_today, sensor.example_house_week]
    unit: kWh
    decimals: 1
```

```yaml
type: custom:bober-terminal-matrix
columns: [DOWN, UP]
rows:
  - label: WAN
    entities: [sensor.example_wan_down, sensor.example_wan_up]
    unit: Mbps
    cls: c
  - label: VPN
    entities: [sensor.example_vpn_down, null]
    unit: Mbps
```

## Tap and hold

The card has no `tap_action` or `hold_action`, and cells are not tappable.

## Editor fields

`title`, `source`. `columns` and `rows` are edited in YAML.
