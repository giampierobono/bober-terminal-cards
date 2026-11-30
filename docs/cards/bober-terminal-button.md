# bober-terminal-button

Large or small touch button that lights up while its entity is `on`.

![bober-terminal-button](../images/button.png)

## Options

| Option        | Type               | Default | Description                                                       |
| ------------- | ------------------ | ------- | ----------------------------------------------------------------- |
| `name`        | string             | —       | Required. Text on the button.                                     |
| `icon`        | string             | —       | Icon, e.g. `mdi:lightbulb`. A placeholder shows when unset.       |
| `icon_color`  | string             | —       | Icon colour, any CSS colour.                                      |
| `entity`      | entity             | —       | Optional. The button is lit while its state is `on`.              |
| `size`        | `large` or `small` | `large` | `large` is a wide single-row button, `small` a compact one.       |
| `tap_action`  | action             | toggle  | With an `entity` the default is `toggle`; without one, no action. |
| `hold_action` | action             | none    | Optional action on a press held for 500 ms.                       |

The common option `fill` (true or false) is also accepted; see [Common options](../../README.md#common-options).

## Examples

```yaml
type: custom:bober-terminal-button
name: Lamp
icon: mdi:lightbulb
entity: light.example_lamp
```

```yaml
type: custom:bober-terminal-button
name: Scene
size: small
icon: mdi:movie
tap_action:
  action: perform-action
  perform_action: scene.turn_on
  target:
    entity_id: scene.example_movie
```

## Tap and hold

With an `entity` and no `tap_action`, a tap toggles the entity. Set `tap_action` to replace that. `hold_action` is optional; with none, every press is a tap. A hold is a press of 500 ms or more.

## Editor fields

`name`, `icon`, `icon_color`, `entity`, `size`, `tap_action`. `hold_action` is edited in YAML.
