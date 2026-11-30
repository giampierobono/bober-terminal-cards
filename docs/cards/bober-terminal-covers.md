# bober-terminal-covers

Rows of covers with a position bar, OPEN / STOP / CLOSE buttons and optional AUTO and LOCK toggles.

![bober-terminal-covers](../images/covers.png)

## Options

| Option   | Type   | Default  | Description                                                        |
| -------- | ------ | -------- | ------------------------------------------------------------------ |
| `title`  | string | `COVERS` | Title line.                                                        |
| `source` | string | —        | Plain text or a Home Assistant template at the right of the title. |
| `rows`   | list   | —        | Required list of cover rows; see below.                            |

Each item of `rows`:

| Option        | Type   | Default     | Description                                                                                    |
| ------------- | ------ | ----------- | ---------------------------------------------------------------------------------------------- |
| `label`       | string | entity name | Row name. Without it the row shows the cover's friendly name, else its entity id.              |
| `entity`      | entity | —           | Required. A `cover` entity.                                                                    |
| `auto_entity` | entity | none        | Adds an AUTO button that toggles this entity; lit while it is `on`.                            |
| `lock_entity` | entity | none        | Adds a LOCK button that toggles this entity. While it is `on`, all cover buttons are disabled. |

OPEN is disabled at 100%, CLOSE at 0%; all three are disabled for an unavailable cover. The position comes from `current_position`, else 100 for `open` and 0 for `closed`.

The common option `fill` (true or false) is also accepted; see [Common options](../../README.md#common-options).

## Examples

```yaml
type: custom:bober-terminal-covers
rows:
  - label: LIVING ROOM
    entity: cover.example_living_room
```

```yaml
type: custom:bober-terminal-covers
title: SHUTTERS
source: "{{ states('sensor.example_wind') }} km/h"
rows:
  - label: BEDROOM
    entity: cover.example_bedroom
    auto_entity: input_boolean.example_bedroom_auto
    lock_entity: input_boolean.example_bedroom_lock
```

## Tap and hold

The card has no `tap_action` or `hold_action`. A tap on a row's name line opens that cover's more-info dialog. The buttons call `cover.open_cover`, `cover.stop_cover` and `cover.close_cover`; AUTO and LOCK call `toggle` (`switch.toggle` for a `switch` entity, `homeassistant.toggle` otherwise).

## Editor fields

`title`, `source`. `rows` is edited in YAML.
