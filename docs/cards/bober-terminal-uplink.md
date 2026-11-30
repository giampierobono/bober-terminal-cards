# bober-terminal-uplink

Route trace between two nodes, with an animated wire that breaks when the route is down.

![bober-terminal-uplink](../images/uplink.png)

Numeric states and attributes follow the Home Assistant profile's number format; see [Numbers and dates](../../README.md#numbers-and-dates).

## Options

| Option   | Type   | Default        | Description                                                       |
| -------- | ------ | -------------- | ----------------------------------------------------------------- |
| `title`  | string | `UPLINK.TRACE` | Title line. The right side reads `all links up` or `N link down`. |
| `note`   | string | none           | Dim text under the routes.                                        |
| `routes` | list   | none           | List of routes; see below.                                        |

Each item of `routes`:

| Option      | Type         | Default | Description                                                |
| ----------- | ------------ | ------- | ---------------------------------------------------------- |
| `ok_entity` | entity       | —       | Required. The route is up while its state is `on`.         |
| `label`     | string       | none    | Text on the wire.                                          |
| `color`     | string       | green   | Wire colour, any CSS colour.                               |
| `cls`       | colour class | `g`     | Colour class of the label, one of `g` `c` `a` `r` `d` `w`. |
| `from`      | node         | —       | Left node; see below.                                      |
| `to`        | node         | —       | Right node; see below.                                     |

Each node (`from`, `to`):

| Option           | Type            | Default | Description                                                                           |
| ---------------- | --------------- | ------- | ------------------------------------------------------------------------------------- |
| `title`          | string          | —       | Small heading.                                                                        |
| `text`           | string          | —       | Main text. Without it the state of `entity` (or its `attribute`) is shown, else `--`. |
| `entity`         | entity          | —       | Source of the main text and of `sub_attributes`.                                      |
| `attribute`      | string          | state   | Attribute of `entity` shown as the main text.                                         |
| `sub`            | string          | —       | Line under the main text.                                                             |
| `sub_entity`     | entity          | —       | Its state is added to the sub line.                                                   |
| `sub_attributes` | list of strings | —       | Attributes of `entity` added to the sub line. Parts are joined by `·`.                |

The wire flows while the route is up and is red and dashed when it is down. On a narrow screen the route turns vertical. With `prefers-reduced-motion` the flow stops.

The common option `fill` (true or false) is also accepted; see [Common options](../../README.md#common-options).

## Examples

```yaml
type: custom:bober-terminal-uplink
routes:
  - ok_entity: binary_sensor.example_internet
    label: CLEARNET
    from:
      title: NODE
      text: home
    to:
      title: WAN
      entity: sensor.example_wan_ip
```

```yaml
type: custom:bober-terminal-uplink
title: VPN.TRACE
note: Tunnel through the exit node.
routes:
  - ok_entity: binary_sensor.example_vpn
    label: TUNNEL
    color: '#00e5ff'
    cls: c
    from:
      title: HOME
      text: router
    to:
      title: EXIT
      entity: sensor.example_vpn_exit
      attribute: country
      sub_entity: sensor.example_vpn_latency
```

## Tap and hold

The card has no `tap_action` or `hold_action`, and is not tappable.

## Editor fields

`title`, `note`. `routes` is edited in YAML.
