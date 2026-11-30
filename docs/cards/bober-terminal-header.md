# bober-terminal-header

Shell-prompt banner with a global verdict (`[ OK ]` or an anomaly list); it also draws the view-wide sweep band. The clock beside the verdict shows the date and the time with seconds in your Home Assistant profile's date and time format (`30/11/2026 14:05:09`, or `11/30/2026, 2:05:09 PM`); see [Numbers and dates](../../README.md#numbers-and-dates).

![bober-terminal-header](../images/header.png)

## Options

| Option            | Type    | Default          | Description                                                                                                                                                                                                                                      |
| ----------------- | ------- | ---------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `entity`          | entity  | —                | Optional. Re-renders the card on its changes.                                                                                                                                                                                                    |
| `prompt`          | string  | `bober@home:~$`  | Prompt text.                                                                                                                                                                                                                                     |
| `command`         | string  | `./status`       | Command typed after the prompt.                                                                                                                                                                                                                  |
| `tagline`         | string  | `BOBER TERMINAL` | Text at the top left.                                                                                                                                                                                                                            |
| `meta`            | string  | —                | Text or Home Assistant template at the top right.                                                                                                                                                                                                |
| `health_entity`   | entity  | none             | Healthy while `on`. Any other state makes the verdict an anomaly and the border red. Without this option the border stays normal. A `health_entity` that is set but missing from Home Assistant gives the anomaly verdict, with a normal border. |
| `checks`          | list    | none             | Entity checks; see below.                                                                                                                                                                                                                        |
| `limits`          | list    | none             | Numeric bounds; see below.                                                                                                                                                                                                                       |
| `problems_entity` | entity  | none             | Its state is a fault, shown as `FAULT: <STATE>`, unless it is `none`, `unknown`, `unavailable` or empty.                                                                                                                                         |
| `uptime_entity`   | entity  | none             | Its state is shown as `UPTIME` beside the timestamp.                                                                                                                                                                                             |
| `sweep`           | boolean | `true`           | `false` stops this header from drawing the sweep band. One band per view, however many headers.                                                                                                                                                  |

`checks` and `limits` must be lists. Issues are listed in this order: checks, limits, problems entity.

Each item of `checks`:

| Option    | Type            | Default       | Description                                                            |
| --------- | --------------- | ------------- | ---------------------------------------------------------------------- |
| `entity`  | entity          | —             | Required.                                                              |
| `message` | string          | the entity id | Text listed when the check fails.                                      |
| `ok`      | string          | `on`          | The state that passes; any other state fails.                          |
| `bad`     | list of strings | none          | If set, the check fails only in one of these states (`ok` is ignored). |

Each item of `limits`:

| Option       | Type   | Default       | Description                                                      |
| ------------ | ------ | ------------- | ---------------------------------------------------------------- |
| `entity`     | entity | —             | Required. Its state is read as a number.                         |
| `min`        | number | none          | Fails at or below this value.                                    |
| `max`        | number | none          | Fails at or above this value.                                    |
| `min_entity` | entity | none          | Takes the lower bound from this entity's state instead of `min`. |
| `max_entity` | entity | none          | Takes the upper bound from this entity's state instead of `max`. |
| `offset`     | number | `0`           | Added to a bound that comes from `min_entity` or `max_entity`.   |
| `message`    | string | the entity id | Text listed when the limit is crossed.                           |

The common option `fill` (true or false) is also accepted; see [Common options](../../README.md#common-options).

## Examples

```yaml
type: custom:bober-terminal-header
health_entity: binary_sensor.example_healthy
uptime_entity: sensor.example_uptime
```

```yaml
type: custom:bober-terminal-header
prompt: 'admin@home:~$'
command: ./check
tagline: HOME
meta: "{{ now().strftime('%H:%M') }}"
checks:
  - entity: binary_sensor.example_door
    message: DOOR OPEN
    ok: 'off'
limits:
  - entity: sensor.example_freezer
    max: -10
    message: FREEZER WARM
```

## Tap and hold

The card has no `tap_action` or `hold_action`.

## Editor fields

`prompt`, `command`, `tagline`, `meta`, `health_entity`, `problems_entity`, `uptime_entity`, `sweep`. `entity`, `checks` and `limits` are edited in YAML.
