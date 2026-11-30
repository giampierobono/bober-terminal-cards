# bober-terminal-select

Segmented selector for `select` and `input_select` entities: one button per option, the current one lit.

![bober-terminal-select](../images/select.png)

## Options

| Option    | Type            | Default        | Description                                                                           |
| --------- | --------------- | -------------- | ------------------------------------------------------------------------------------- |
| `entity`  | entity          | —              | Required. A `select` or `input_select` entity. Without it the card shows `NO ENTITY`. |
| `name`    | string          | friendly name  | Heading.                                                                              |
| `options` | list of strings | entity options | Options to show, in order. Defaults to the `options` attribute of the entity.         |
| `min`     | string          | `52px`         | Minimum button width, any CSS length. Buttons wrap when they do not fit.              |

The current state is shown at the right of the heading. Underscores in options are shown as spaces. Buttons are disabled while the entity is unavailable.

The common option `fill` (true or false) is also accepted; see [Common options](../../README.md#common-options).

## Examples

```yaml
type: custom:bober-terminal-select
entity: input_select.example_mode
```

```yaml
type: custom:bober-terminal-select
entity: select.example_scene
name: Scene
options: [day, evening, night]
min: 80px
```

## Tap and hold

The card has no `tap_action` or `hold_action`. Tapping an option calls `select_option` on the entity. Tapping the name opens the more-info dialog.

## Editor fields

`entity`, `name`, `min`. `options` is edited in YAML.
