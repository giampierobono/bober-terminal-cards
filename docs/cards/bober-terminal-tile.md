# bober-terminal-tile

Status tile with a level, a value and an optional animated icon.

![bober-terminal-tile](../images/tile.png)

## Options

| Option        | Type                                 | Default         | Description                                                                     |
| ------------- | ------------------------------------ | --------------- | ------------------------------------------------------------------------------- |
| `entity`      | entity                               | —               | Optional. Gives the value and the level.                                        |
| `label`       | string, template                     | friendly name   | Heading.                                                                        |
| `value`       | string, template                     | entity state    | Replaces the value text.                                                        |
| `sub`         | string, template                     | none            | Dim line under the value.                                                       |
| `unit`        | string                               | entity unit     | Text after the value.                                                           |
| `decimals`    | number                               | locale default  | Decimals of a numeric state, written in the profile's number format.            |
| `level`       | `ok`, `warn`, `bad`, `off`, template | from the entity | Forces the level. Without it the level comes from the options below.            |
| `warn`        | number                               | none            | Numeric state at which the level becomes amber.                                 |
| `bad`         | number                               | none            | Numeric state at which the level becomes red.                                   |
| `invert`      | boolean                              | `false`         | `true` makes `warn` and `bad` lower bounds: the level applies at or below them. |
| `good_states` | list of strings                      | none            | States that are green.                                                          |
| `bad_states`  | list of strings                      | none            | States that are red.                                                            |
| `icon`        | string, template                     | none            | Icon, e.g. `mdi:server`.                                                        |
| `icon_color`  | string, template                     | text colour     | Icon colour, any CSS colour.                                                    |
| `icon_anim`   | `spin`, `float`, `pulse`, template   | none            | Icon animation.                                                                 |
| `tap_action`  | action                               | more-info       | Action on a tap.                                                                |
| `hold_action` | action                               | none            | Optional action on a press held for 500 ms.                                     |

Without `level`, a tile with no `entity` is green, and an unavailable or missing entity is dim (`N/A`). Otherwise `bad_states`, then `good_states`, then the numeric thresholds decide; anything else is green. The templated options are rendered live.

The common option `fill` (true or false) is also accepted; see [Common options](../../README.md#common-options).

## Examples

```yaml
type: custom:bober-terminal-tile
entity: sensor.example_cpu_temperature
label: CPU
warn: 65
bad: 80
icon: mdi:chip
```

```yaml
type: custom:bober-terminal-tile
entity: binary_sensor.example_door
label: Door
good_states: ['off']
bad_states: ['on']
sub: '{{ relative_time(states.binary_sensor.example_door.last_changed) }}'
icon: mdi:door
icon_anim: pulse
```

## Tap and hold

With no `tap_action`, a tap opens the more-info dialog of the entity. `hold_action` is optional; with none, every press is a tap. A hold is a press of 500 ms or more.

## Editor fields

`entity`, `label`, `sub`, `unit`, `decimals`, `warn`, `bad`, `invert`, `icon`, `icon_color`, `icon_anim`, `tap_action`. `value`, `level`, `good_states`, `bad_states` and `hold_action` are edited in YAML.
