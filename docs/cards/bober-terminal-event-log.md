# bober-terminal-event-log

Terminal log of state changes, one line per event with day separators; it scrolls inside its box.

![bober-terminal-event-log](../images/event-log.png)

The time of each line (with seconds) and the day separators (`30 NOV`, `1 DIC`) follow your Home Assistant profile's language and time format, and numeric `from` and `to` values its number format; see [Numbers and dates](../../README.md#numbers-and-dates).

Advanced card: the `events` attribute shape is in [data formats](../data-formats.md#bober-terminal-event-log).

## Options

| Option   | Type            | Default     | Description                                                                                     |
| -------- | --------------- | ----------- | ----------------------------------------------------------------------------------------------- |
| `entity` | entity          | —           | Required. Sensor with an `events` attribute: a list of `{t, id, name, from, to}`, newest first. |
| `title`  | string          | `EVENT.LOG` | Title line.                                                                                     |
| `rows`   | number          | `25`        | How many events to show, newest first.                                                          |
| `quiet`  | list of strings | none        | Entity id prefixes whose `off` is normal: such a line is dim instead of red.                    |

`quiet` must be a list of strings. Colours of the new state: green for `on`, `none`, `home`, `running`, `ok`; red for `off` (dim when quiet); amber otherwise. Events without a valid ISO `t` are dropped.

The common option `fill` (true or false) is also accepted; see [Common options](../../README.md#common-options).

## Examples

```yaml
type: custom:bober-terminal-event-log
entity: sensor.example_event_log
```

```yaml
type: custom:bober-terminal-event-log
entity: sensor.example_event_log
title: ACTIVITY
rows: 40
quiet:
  - light.
  - media_player.
```

## Tap and hold

The card has no `tap_action` or `hold_action`, and lines are not tappable. The "last Xm ago" text refreshes every minute.

## Editor fields

`title`, `entity`, `rows`. `quiet` is edited in YAML.
