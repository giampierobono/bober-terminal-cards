# bober-terminal-control

Compact control row: icon, name and the bracketed current state, e.g. `[ ON ]`.

![bober-terminal-control](../images/control.png)

## Options

| Option        | Type   | Default                | Description                                                         |
| ------------- | ------ | ---------------------- | ------------------------------------------------------------------- |
| `entity`      | entity | —                      | Required. Its state is shown in brackets, uppercase, with its unit. |
| `name`        | string | friendly name, else id | Label of the row.                                                   |
| `icon`        | string | —                      | Icon; a placeholder shows when unset. The state colour tints it.    |
| `tap_action`  | action | `toggle`               | Replaces the default.                                               |
| `hold_action` | action | `more-info`            | Replaces the default.                                               |

The common option `fill` (true or false) is also accepted; see [Common options](../../README.md#common-options).

## Examples

```yaml
type: custom:bober-terminal-control
entity: light.example_lamp
icon: mdi:lightbulb
```

```yaml
type: custom:bober-terminal-control
entity: fan.example_fan
name: EXTRACTOR
tap_action:
  action: more-info
```

## Tap and hold

A tap toggles the entity and a hold opens its more-info dialog, unless `tap_action` or `hold_action` say otherwise. A hold is a press of 500 ms or more. An unavailable entity shows `[ UNAVAILABLE ]`. In a narrow cell the state is cut with an ellipsis before the name shrinks below five characters, and the full state is the tooltip.

## Editor fields

`entity`, `name`, `icon`, `tap_action`, `hold_action`.
