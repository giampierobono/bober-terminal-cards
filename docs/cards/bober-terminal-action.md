# bober-terminal-action

Small command button: an icon, a name and a required tap action.

![bober-terminal-action](../images/action.png)

## Options

| Option        | Type   | Default | Description                                                    |
| ------------- | ------ | ------- | -------------------------------------------------------------- |
| `name`        | string | —       | Required. Text shown next to the icon.                         |
| `icon`        | string | —       | Icon, e.g. `mdi:console`. A placeholder shows when unset.      |
| `icon_color`  | string | red     | Icon colour, any CSS colour.                                   |
| `entity`      | entity | —       | Optional entity; the default target of the actions.            |
| `tap_action`  | action | —       | Required. The card throws `tap_action is required` without it. |
| `hold_action` | action | none    | Optional action on a press held for 500 ms.                    |

The common option `fill` (true or false) is also accepted; see [Common options](../../README.md#common-options).

## Examples

```yaml
type: custom:bober-terminal-action
name: Open the door
icon: mdi:door
tap_action:
  action: perform-action
  perform_action: script.turn_on
  target:
    entity_id: script.example_open_door
```

```yaml
type: custom:bober-terminal-action
name: Lamp
icon: mdi:lamp
icon_color: '#ffb000'
entity: light.example_lamp
tap_action:
  action: toggle
hold_action:
  action: more-info
```

## Tap and hold

There are no default actions: `tap_action` is required and `hold_action` is optional. Both are standard Home Assistant actions, handled by Home Assistant. A tap is a press shorter than 500 ms; a hold fires `hold_action` as soon as 500 ms pass. With no `hold_action` every press is a tap.

## Editor fields

`name`, `icon`, `icon_color`, `entity`, `tap_action`, `hold_action`.
