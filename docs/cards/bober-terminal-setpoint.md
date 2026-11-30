# bober-terminal-setpoint

A value against its target on a scale, with a tolerance band and a verdict. Read-only.

![bober-terminal-setpoint](../images/setpoint.png)

## Options

| Option             | Type                       | Default     | Description                                                                                                                                |
| ------------------ | -------------------------- | ----------- | ------------------------------------------------------------------------------------------------------------------------------------------ |
| `entity`           | entity                     | —           | The current value. Without a numeric value the verdict is `NO DATA`.                                                                       |
| `target_entity`    | entity                     | none        | Entity that gives the target. Ignored when `target` is set.                                                                                |
| `title`            | string                     | `SETPOINT`  | Title line.                                                                                                                                |
| `source`           | string                     | —           | Dim text at the right of the title.                                                                                                        |
| `attribute`        | string                     | state       | Read this attribute of `entity` instead of its state.                                                                                      |
| `target_attribute` | string                     | state       | Read this attribute of `target_entity` instead of its state.                                                                               |
| `target`           | number                     | none        | Fixed target. Without any target the verdict is `NO TARGET`.                                                                               |
| `min`              | number                     | `0`         | Left end of the scale.                                                                                                                     |
| `max`              | number                     | `100`       | Right end of the scale.                                                                                                                    |
| `unit`             | string                     | entity unit | Text after the numbers.                                                                                                                    |
| `tolerance`        | number                     | `5`         | Distance from the target that still counts as on target. Twice it is the red level.                                                        |
| `decimals`         | number                     | `0`         | Decimals of the numbers.                                                                                                                   |
| `direction`        | `below`, `above` or `both` | `both`      | Which readings count as off target. `below`: only readings above the target; `above`: only readings below the target; `both`: either side. |

The level is green within `tolerance` of the target, amber up to twice that, and red beyond. The verdict reads `ON TARGET`, `ABOVE TARGET` or `BELOW TARGET`.

A thermostat in `heat_cool` mode has no single `temperature`, only `target_temp_low` and `target_temp_high`. When `target_attribute` is `temperature`, that attribute is missing and both of those attributes are numbers, the card uses their midpoint as the target. It shows the range as `low–high` under the target and, unless you set `tolerance`, uses half the span as the tolerance, so a reading inside the range is on target.

The common option `fill` (true or false) is also accepted; see [Common options](../../README.md#common-options).

## Examples

```yaml
type: custom:bober-terminal-setpoint
entity: sensor.example_temperature
target: 21
min: 10
max: 30
tolerance: 1
decimals: 1
```

```yaml
type: custom:bober-terminal-setpoint
title: BOILER
entity: sensor.example_boiler
target_entity: number.example_boiler_target
direction: below
unit: °C
```

## Tap and hold

The card has no `tap_action` or `hold_action`, and is not tappable.

## Editor fields

`entity`, `target_entity`, `title`, `source`, `attribute`, `target_attribute`, `target`, `min`, `max`, `unit`, `tolerance`, `decimals`, `direction`.
