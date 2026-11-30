# bober-terminal-wg-peers

WireGuard peer table: link, address, endpoint, handshake and traffic.

![bober-terminal-wg-peers](../images/wg-peers.png)

## Options

| Option   | Type   | Default     | Description                                                                               |
| -------- | ------ | ----------- | ----------------------------------------------------------------------------------------- |
| `entity` | entity | —           | Required. Sensor with an `interfaces` attribute: a list of interfaces, each with `peers`. |
| `title`  | string | `WG0.PEERS` | Title line.                                                                               |

The title line counts the connected peers. Each row shows the peer name, its link state, its allowed IPs, the endpoint, the age of the last handshake and the received and sent bytes. On a narrow screen rows collapse to two columns. With no peers the card shows `wireguard peers unavailable`. Received and sent bytes (`1,5K`) follow the profile's number format. The attribute shape is in [data-formats.md](../data-formats.md#bober-terminal-wg-peers).

The common option `fill` (true or false) is also accepted; see [Common options](../../README.md#common-options).

## Examples

```yaml
type: custom:bober-terminal-wg-peers
entity: sensor.example_wireguard
```

```yaml
type: custom:bober-terminal-wg-peers
entity: sensor.example_wireguard
title: VPN.PEERS
```

## Tap and hold

The card has no `tap_action` or `hold_action`, and rows are not tappable.

## Editor fields

`title`, `entity`.
