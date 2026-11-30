# bober-terminal-countdown

Countdown ring: the time remaining against the total, the device status and optional detail rows.

![bober-terminal-countdown](../images/countdown.png)

## Options

| Option             | Type            | Default                  | Description                                                                                                                                   |
| ------------------ | --------------- | ------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------- |
| `title`            | string          | `TIMER`                  | Title line.                                                                                                                                   |
| `source`           | string          | —                        | Dim text at the right of the title.                                                                                                           |
| `remaining_entity` | entity          | —                        | Minutes left, read from its state. Shown as `42` below an hour and `H:MM` from an hour up.                                                    |
| `total_entity`     | entity          | —                        | Total minutes; the ring fills with remaining over total.                                                                                      |
| `status_entity`    | entity          | —                        | Device status text, shown under STATUS. `unavailable` and `unknown` show OFFLINE.                                                             |
| `idle`             | list of strings | `off`, `idle`, `standby` | Statuses (case-insensitive) that mean idle: the ring shows IDLE.                                                                              |
| `rows`             | list            | none                     | Detail rows, each with `entity` (required), `label` and `unit` (default: the entity's unit). A row shows its state, or `--` when unavailable. |

Row values follow the Home Assistant profile's number format when they are numeric states (a sensor with a unit, a number). The ring shows DONE when the device is neither idle nor running. `idle` and `rows` must be lists.

The common option `fill` (true or false) is also accepted; see [Common options](../../README.md#common-options).

## Examples

```yaml
type: custom:bober-terminal-countdown
title: WASHER
remaining_entity: sensor.example_washer_remaining
total_entity: sensor.example_washer_total
status_entity: sensor.example_washer_status
```

```yaml
type: custom:bober-terminal-countdown
remaining_entity: sensor.example_oven_remaining
status_entity: sensor.example_oven_status
idle: [off, standby, ready]
rows:
  - label: TEMP
    entity: sensor.example_oven_temperature
    unit: °C
```

## Tap and hold

The card has no `tap_action` or `hold_action`. A tap on a detail row opens that row's more-info dialog.

## Editor fields

`title`, `source`, `remaining_entity`, `total_entity`, `status_entity`. `idle` and `rows` are edited in YAML.
