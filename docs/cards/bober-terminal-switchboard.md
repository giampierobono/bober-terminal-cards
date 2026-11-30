# bober-terminal-switchboard

Rows of toggle buttons: tap toggles, hold opens the entity; sensors are read-only indicators.

![bober-terminal-switchboard](../images/switchboard.png)

## Options

| Option   | Type   | Default       | Description                                                              |
| -------- | ------ | ------------- | ------------------------------------------------------------------------ |
| `title`  | string | `SWITCHBOARD` | Title line.                                                              |
| `source` | string | —             | Dim text at the right of the title.                                      |
| `rows`   | list   | —             | Required list of rows; see below.                                        |
| `min`    | string | `64px`        | Minimum button width, any CSS length. Buttons wrap when they do not fit. |

Each item of `rows`:

| Option    | Type   | Default | Description                                                             |
| --------- | ------ | ------- | ----------------------------------------------------------------------- |
| `label`   | string | —       | Row heading.                                                            |
| `entity`  | entity | none    | Optional. Its state is shown at the right of the heading, or `OFFLINE`. |
| `buttons` | list   | —       | Required list of buttons; see below.                                    |

Each item of `buttons`:

| Option        | Type   | Default  | Description                                                  |
| ------------- | ------ | -------- | ------------------------------------------------------------ |
| `label`       | string | —        | Text on the button.                                          |
| `entity`      | entity | —        | Required. The entity to toggle, lit while its state is `on`. |
| `hold_entity` | entity | `entity` | Entity opened in the more-info dialog on a hold.             |

A light that is on also shows its brightness and a dot of its colour. An unavailable entity is disabled and struck through. `sensor` and `binary_sensor` buttons have a dashed border and only open more-info.

The common option `fill` (true or false) is also accepted; see [Common options](../../README.md#common-options).

## Examples

```yaml
type: custom:bober-terminal-switchboard
rows:
  - label: LIVING ROOM
    buttons:
      - label: MAIN
        entity: light.example_main
      - label: LAMP
        entity: switch.example_lamp
```

```yaml
type: custom:bober-terminal-switchboard
title: RACK
min: 90px
rows:
  - label: NETWORK
    entity: binary_sensor.example_online
    buttons:
      - label: SWITCH
        entity: switch.example_switch
        hold_entity: sensor.example_switch_power
      - label: DOOR
        entity: binary_sensor.example_door
```

## Tap and hold

The card has no `tap_action` or `hold_action`; each button handles its own. A tap toggles the entity (`switch`, `light`, `input_boolean`, `fan` and `siren` with their own service, other domains with `homeassistant.toggle`). A hold, and a tap on a sensor, opens the more-info dialog of `hold_entity`, or of `entity`.

## Editor fields

`title`, `source`, `min`. `rows` is edited in YAML.
