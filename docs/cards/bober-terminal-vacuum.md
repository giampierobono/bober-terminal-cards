# bober-terminal-vacuum

Robot vacuum panel: a radar, the status, a battery bar and start, pause, dock and stop buttons.

![bober-terminal-vacuum](../images/vacuum.png)

## Options

| Option            | Type    | Default                   | Description                                                         |
| ----------------- | ------- | ------------------------- | ------------------------------------------------------------------- |
| `entity`          | entity  | —                         | Required. A `vacuum` entity. Without it the card shows `NO ENTITY`. |
| `title`           | string  | `RADAR`                   | Title line.                                                         |
| `source`          | string  | the entity id             | Link text at the right of the title; tapping it opens more-info.    |
| `battery_entity`  | entity  | `battery_level` attribute | Sensor with the battery percentage.                                 |
| `charging_entity` | entity  | none                      | Entity whose state is shown under the battery bar, upper-cased.     |
| `locate`          | boolean | `false`                   | `true` adds a LOCATE button.                                        |

The radar sweeps while the vacuum cleans or returns to the dock, and shows a dock when it is docked. The colour follows the state: green while cleaning or docked, cyan while returning, red on error or offline, amber otherwise. The battery is red at 15% or less and amber at 35% or less.

The common option `fill` (true or false) is also accepted; see [Common options](../../README.md#common-options).

## Examples

```yaml
type: custom:bober-terminal-vacuum
entity: vacuum.example_robot
```

```yaml
type: custom:bober-terminal-vacuum
entity: vacuum.example_robot
title: ROBOT
source: Hallway
battery_entity: sensor.example_robot_battery
charging_entity: sensor.example_robot_charging
locate: true
```

## Tap and hold

The card has no `tap_action` or `hold_action`. The buttons call the `start`, `pause`, `return_to_base` and `stop` services of the `vacuum` domain (and `locate` when enabled); a button that makes no sense in the current state is disabled. Tapping the `source` link opens the more-info dialog.

## Editor fields

`entity`, `title`, `source`, `battery_entity`, `charging_entity`, `locate`.
