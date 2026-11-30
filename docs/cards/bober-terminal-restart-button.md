# bober-terminal-restart-button

Container restart button with a live line of state, cpu, memory and uptime.

![bober-terminal-restart-button](../images/restart-button.png)

## Options

| Option              | Type   | Default                            | Description                                                                                |
| ------------------- | ------ | ---------------------------------- | ------------------------------------------------------------------------------------------ |
| `name`              | string | —                                  | Text on the button.                                                                        |
| `icon`              | string | `mdi:restart`                      | Icon.                                                                                      |
| `container_name`    | string | `tap_action.data.name`             | Container to show.                                                                         |
| `containers_entity` | entity | —                                  | Required. Sensor with a `containers` attribute: `[{name, state, health, status}]`.         |
| `stats_entity`      | entity | —                                  | Required. Sensor with a `containers` attribute: `[{name, cpu_percent, memory_usage_mib}]`. |
| `icon_color`        | string | green                              | Icon colour, any CSS colour.                                                               |
| `border_color`      | string | dim green                          | Border colour, any CSS colour.                                                             |
| `tap_action`        | action | none                               | The restart action; see below.                                                             |
| `hold_action`       | action | more-info of the containers sensor | Optional action on a press held for 500 ms.                                                |

The state line shows `● STATE` (green when running, red and blinking when restarting or unhealthy, dim otherwise), then cpu, memory and uptime (numbers in the profile's number format). A container that is not found shows `● UNKNOWN` and `--`. The list shapes are in [data-formats.md](../data-formats.md#bober-terminal-restart-button).

The common option `fill` (true or false) is also accepted; see [Common options](../../README.md#common-options).

## Examples

```yaml
type: custom:bober-terminal-restart-button
name: Web
container_name: web
containers_entity: sensor.example_docker_containers
stats_entity: sensor.example_docker_stats
tap_action:
  action: perform-action
  perform_action: rest_command.example_restart
  data:
    name: web
  confirmation:
    text: Restart web?
```

## Tap and hold

The card never calls a service by itself: there is no default `tap_action`. Set it to `perform-action` and add a `confirmation` so Home Assistant asks first. `container_name` can be left out when `tap_action.data.name` holds the container. A hold opens the more-info dialog of `containers_entity`.

## Editor fields

`name`, `icon`, `container_name`, `containers_entity`, `stats_entity`, `icon_color`, `border_color`, `tap_action`, `hold_action`.
