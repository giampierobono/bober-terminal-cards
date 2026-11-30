# bober-terminal-fan

Fan panel: a spinning rotor, status, mode, thrust bars, a power button, speed buttons and preset buttons.

![bober-terminal-fan](../images/fan.png)

## Options

| Option    | Type            | Default                  | Description                                                                          |
| --------- | --------------- | ------------------------ | ------------------------------------------------------------------------------------ |
| `entity`  | entity          | —                        | The `fan` entity. Without it, or when it does not exist, the card shows `NO ENTITY`. |
| `title`   | string          | `ROTOR`                  | Title line.                                                                          |
| `source`  | string          | the entity id            | Text of the link at the right of the title; it opens the more-info dialog.           |
| `presets` | list of strings | the fan's `preset_modes` | Preset buttons to show. Must be a list.                                              |
| `speeds`  | boolean         | `true`                   | `false` hides the speed buttons. They need a fan with a `percentage_step` below 100. |

The rotor speed follows the fan's `percentage`. Speed buttons set the percentage to a multiple of `percentage_step`; preset buttons call `fan.set_preset_mode`; the power button calls `fan.turn_on` or `fan.turn_off`. Buttons are disabled while the fan is unavailable or unknown.

The common option `fill` (true or false) is also accepted; see [Common options](../../README.md#common-options).

## Examples

```yaml
type: custom:bober-terminal-fan
entity: fan.example_fan
```

```yaml
type: custom:bober-terminal-fan
entity: fan.example_fan
title: EXTRACTOR
speeds: false
presets: [auto, sleep]
```

## Tap and hold

The card has no `tap_action` or `hold_action`. The link in the title opens the more-info dialog.

## Editor fields

`entity`, `title`, `source`, `speeds`. `presets` is edited in YAML.
