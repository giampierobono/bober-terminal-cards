# bober-terminal-camera

Live camera stream with a HUD (REC or OFFLINE, label, clock, name, state) and an optional pan/tilt pad. The HUD clock shows seconds in your Home Assistant profile's time format (24 or 12 hour); see [Numbers and dates](../../README.md#numbers-and-dates).

![bober-terminal-camera](../images/camera.png)

## Options

| Option   | Type   | Default | Description                                                                                                     |
| -------- | ------ | ------- | --------------------------------------------------------------------------------------------------------------- |
| `entity` | entity | —       | Required. A `camera` entity.                                                                                    |
| `label`  | string | `CAM`   | Text after REC / OFFLINE in the HUD.                                                                            |
| `aspect` | string | `16x9`  | Aspect ratio of the stream, e.g. `16x9`, `4x3` or `56%`.                                                        |
| `ptz`    | map    | none    | Pan/tilt pad. Keys `left`, `right`, `up`, `down`, each a `button.*` or `input_button.*` entity that is pressed. |

`ptz` must be a map; a missing direction leaves a gap in the pad. A button is disabled while its entity is missing or unavailable.

The common option `fill` (true or false) is also accepted; see [Common options](../../README.md#common-options).

## Examples

```yaml
type: custom:bober-terminal-camera
entity: camera.example_porch
label: PORCH
```

```yaml
type: custom:bober-terminal-camera
entity: camera.example_garden
aspect: 4x3
ptz:
  left: button.example_ptz_left
  right: button.example_ptz_right
  up: button.example_ptz_up
  down: button.example_ptz_down
```

## Tap and hold

The card has no `tap_action` or `hold_action`. A tap on the stream opens the camera's more-info dialog (a `picture-entity` card inside). The pad buttons call `press` on their entity. The state shows `NO SIGNAL` and OFFLINE for `unavailable`, `unknown` and `off`. A camera that is `idle` (the usual state of many integrations while the picture works) counts as live.

## Editor fields

`entity`, `label`, `aspect`. `ptz` is edited in YAML.
