# bober-terminal-clock

Wall-tablet clock: the time, the date, a free-form templated body and an optional full-screen night overlay.

![bober-terminal-clock](../images/clock.png)

Advanced card: see [data formats](../data-formats.md#bober-terminal-clock).

## Options

| Option         | Type   | Default      | Description                                                                                                                                            |
| -------------- | ------ | ------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `entity`       | entity | —            | Optional. Re-renders the card on its changes; the target of `tap_action` and `hold_action`.                                                            |
| `body`         | string | —            | Text or a Home Assistant template shown under the date, through the markup whitelist (see the [markup vocabulary](../../README.md#markup-vocabulary)). |
| `night_entity` | entity | —            | `input_boolean` or `binary_sensor`. While it is `on`, a full-screen overlay shows the time.                                                            |
| `time_format`  | string | `HH:mm`      | Tokens `HH H hh h mm A`; `[text]` is literal.                                                                                                          |
| `date_format`  | string | `ddd D MMMM` | Tokens `dddd ddd D DD MMMM MMM MM M YYYY`; names are English.                                                                                          |
| `tap_action`   | action | none         | Optional action on the clock.                                                                                                                          |
| `hold_action`  | action | none         | Optional action on a press held for 500 ms.                                                                                                            |

`time_format` and `date_format` must be text. Other letters in a format are tokens too; wrap fixed text in `[...]`.

The time shrinks to fit its cell, down to 36 px. Long formats such as `hh:mm A` need a wide cell (about 8 of 12 columns); in a narrower one they become small.

The common option `fill` (true or false) is also accepted; see [Common options](../../README.md#common-options).

## Examples

```yaml
type: custom:bober-terminal-clock
time_format: HH:mm
date_format: ddd D MMMM
body: "{{ states('sensor.example_outdoor_temp') }} °C outside"
```

```yaml
type: custom:bober-terminal-clock
night_entity: input_boolean.example_night
tap_action:
  action: navigate
  navigation_path: /lovelace/home
```

## Tap and hold

`tap_action` and `hold_action` apply to the clock itself and are off by default. While the night overlay is up, a tap or Enter/Space on it hides it for 60 seconds and does not reach the card below. The overlay returns when `night_entity` turns `on` again.

## Editor fields

`body`, `night_entity`, `time_format`, `date_format`. `entity`, `tap_action` and `hold_action` are edited in YAML.
