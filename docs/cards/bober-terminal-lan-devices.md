# bober-terminal-lan-devices

Table of the devices on the local network: address, name, kind, maker and last answer.

![bober-terminal-lan-devices](../images/lan-devices.png)

## Options

| Option   | Type   | Default       | Description                                                     |
| -------- | ------ | ------------- | --------------------------------------------------------------- |
| `entity` | entity | —             | Required. Sensor with a `devices` attribute: a list of devices. |
| `title`  | string | `LAN.DEVICES` | Title line.                                                     |

The title line counts the online and known devices, or says `scan stopped` while the sensor has no state. Each row shows the address, the name (`[unnamed]` without one), the kind, the maker of the network card, `● ON` or `○ off` and the time since the last answer. The tooltip of the name gives the MAC address. On a narrow screen rows collapse to two lines. With no devices the card shows `no devices found`. The attribute shape is in [data-formats.md](../data-formats.md#bober-terminal-lan-devices).

The common option `fill` (true or false) is also accepted; see [Common options](../../README.md#common-options).

## Examples

```yaml
type: custom:bober-terminal-lan-devices
entity: sensor.lan_devices
```

```yaml
type: custom:bober-terminal-lan-devices
entity: sensor.lan_devices
title: HOME.NET
```

## Tap and hold

The card has no `tap_action` or `hold_action`, and rows are not tappable.

## Editor fields

`title`, `entity`.
