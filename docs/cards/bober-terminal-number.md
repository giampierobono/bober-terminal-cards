# bober-terminal-number

Stepper for `number` and `input_number` entities: minus, value and plus.

![bober-terminal-number](../images/number.png)

## Options

| Option   | Type   | Default                 | Description                                                                           |
| -------- | ------ | ----------------------- | ------------------------------------------------------------------------------------- |
| `entity` | entity | —                       | Required. A `number` or `input_number` entity. Without it the card shows `NO ENTITY`. |
| `name`   | string | friendly name           | Heading.                                                                              |
| `step`   | number | entity `step`, else `1` | Amount added or removed by one press.                                                 |

The range `min`–`max` of the entity is shown next to the name, and the buttons stop at it. The value is rounded to the decimals of `step`. With a non-numeric state the buttons are disabled and the value shows `--`.

The common option `fill` (true or false) is also accepted; see [Common options](../../README.md#common-options).

## Examples

```yaml
type: custom:bober-terminal-number
entity: input_number.example_target
```

```yaml
type: custom:bober-terminal-number
entity: number.example_brightness
name: Brightness
step: 5
```

## Tap and hold

The card has no `tap_action` or `hold_action`. The minus and plus buttons call `set_value` on the entity. Tapping the value opens the more-info dialog.

## Editor fields

`entity`, `name`, `step`.
