# bober-terminal-docker-table

Docker process table: containers with state, health, CPU and memory, faults first, then by CPU.

![bober-terminal-docker-table](../images/docker-table.png)

Advanced card: the attribute shapes are in [data formats](../data-formats.md#bober-terminal-docker-table).

## Options

| Option              | Type   | Default      | Description                                                                        |
| ------------------- | ------ | ------------ | ---------------------------------------------------------------------------------- |
| `containers_entity` | entity | —            | Required. Sensor with a `containers` attribute list (name, state, health, status). |
| `stats_entity`      | entity | none         | Sensor with a `containers` attribute list (name, cpu, memory), joined by `name`.   |
| `title`             | string | `PROC.TABLE` | Title line.                                                                        |

A container is a fault when it is `restarting`, unhealthy, or its status text contains `unhealthy`. Without data the card shows `no container data`. On a narrow screen each row collapses to two columns.

The common option `fill` (true or false) is also accepted; see [Common options](../../README.md#common-options).

## Examples

```yaml
type: custom:bober-terminal-docker-table
containers_entity: sensor.example_docker_containers
```

```yaml
type: custom:bober-terminal-docker-table
title: DOCKER
containers_entity: sensor.example_docker_containers
stats_entity: sensor.example_docker_stats
```

## Tap and hold

The card has no `tap_action` or `hold_action`, and rows are not tappable.

## Editor fields

`title`, `containers_entity`, `stats_entity`.
