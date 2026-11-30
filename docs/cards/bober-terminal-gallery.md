# bober-terminal-gallery

Grid of `image` snapshots, each with a label and its age.

![bober-terminal-gallery](../images/gallery.png)

## Options

| Option   | Type   | Default     | Description                                                                           |
| -------- | ------ | ----------- | ------------------------------------------------------------------------------------- |
| `title`  | string | `SNAPSHOTS` | Title line.                                                                           |
| `images` | list   | —           | Required list of images; see below.                                                   |
| `min`    | string | `120px`     | Minimum width of a snapshot, any CSS length; the grid fits as many columns as it can. |

Each item of `images`:

| Option   | Type   | Default   | Description                                        |
| -------- | ------ | --------- | -------------------------------------------------- |
| `entity` | entity | —         | Required. An `image` entity; its picture is shown. |
| `label`  | string | entity id | Caption.                                           |

The age comes from the entity's state. A snapshot with no picture, or one that fails to load, shows `NO DATA`.

The common option `fill` (true or false) is also accepted; see [Common options](../../README.md#common-options).

## Examples

```yaml
type: custom:bober-terminal-gallery
images:
  - entity: image.example_porch_last
    label: PORCH
```

```yaml
type: custom:bober-terminal-gallery
title: CAMERAS
min: 160px
images:
  - entity: image.example_porch_last
    label: PORCH
  - entity: image.example_garden_last
    label: GARDEN
```

## Tap and hold

The card has no `tap_action` or `hold_action`. A tap on a snapshot opens that entity's more-info dialog.

## Editor fields

`title`, `min`. `images` is edited in YAML.
