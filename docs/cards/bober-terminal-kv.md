# bober-terminal-kv

Key/value list: one row per entity, with a coloured value; tap a row to open the entity.

![bober-terminal-kv](../images/kv.png)

## Options

| Option   | Type   | Default  | Description                                     |
| -------- | ------ | -------- | ----------------------------------------------- |
| `title`  | string | `STATUS` | Title line.                                     |
| `source` | string | —        | Dim text at the right of the title.             |
| `rows`   | list   | —        | Required list of rows; see below. May be empty. |

Each item of `rows`:

| Option      | Type                   | Default | Description                                                                                                                                                                                                                  |
| ----------- | ---------------------- | ------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `entity`    | entity                 | —       | Required. The entity to show.                                                                                                                                                                                                |
| `label`     | string                 | —       | Required. Text at the left of the row.                                                                                                                                                                                       |
| `attribute` | string                 | none    | Show this attribute instead of the state. A missing attribute shows `--`.                                                                                                                                                    |
| `format`    | `ago`, `date` or `raw` | none    | `ago` shows a timestamp as time elapsed, `date` as a date and time in your profile's format (`30/11/2026 14:05`; a date-only `2026-11-30` shows no time; epoch seconds or milliseconds work), `raw` keeps the text as it is. |
| `scale`     | number                 | `1`     | Multiplies a numeric value.                                                                                                                                                                                                  |
| `decimals`  | number                 | `0`     | Decimals of a numeric value. Setting `scale` or `decimals` turns on number formatting.                                                                                                                                       |
| `unit`      | string                 | entity  | Text after the value. Defaults to the entity's unit; empty for attributes, `ago` and `date`.                                                                                                                                 |
| `good`      | list of strings        | none    | States shown in green.                                                                                                                                                                                                       |
| `bad`       | list of strings        | none    | States shown in red.                                                                                                                                                                                                         |

Numeric states (a `sensor` with a unit or state class, `number`, `input_number`, `counter`), number attributes and `scale`/`decimals` values follow the Home Assistant profile's number format (`21,5`, `1.234`); text states that look numeric (a year, a port, a version) and `format: raw` rows are left as they are. See [Numbers and dates](../../README.md#numbers-and-dates). Without `format`, text values are upper-cased and underscores become spaces. Unavailable and unknown states are dimmed.

The common option `fill` (true or false) is also accepted; see [Common options](../../README.md#common-options).

## Examples

```yaml
type: custom:bober-terminal-kv
title: SERVER
rows:
  - entity: sensor.example_uptime
    label: UPTIME
  - entity: binary_sensor.example_online
    label: ONLINE
    good: ['on']
    bad: ['off']
```

```yaml
type: custom:bober-terminal-kv
rows:
  - entity: sensor.example_backup
    label: LAST BACKUP
    format: ago
  - entity: sensor.example_disk
    label: DISK
    scale: 0.001
    decimals: 1
    unit: GB
```

## Tap and hold

The card has no `tap_action` or `hold_action`. Tapping a row (or pressing Enter or Space on it) opens the more-info dialog of that row's entity.

## Editor fields

`title`, `source`. `rows` is edited in YAML.
