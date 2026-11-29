# Contributing

## Setup

```sh
npm install
npm run check   # lint, typecheck, tests, build
```

## Dev loop against a live Home Assistant

`npm run deploy:dev` builds the bundle, copies it into your Home Assistant
`www/` folder and registers it as a Lovelace module resource.

1. Copy `.env.example` to `.env` (git-ignored) and fill in:

   | Variable           | Meaning                                                                             |
   | ------------------ | ----------------------------------------------------------------------------------- |
   | `BOBER_DEV_TARGET` | Directory served as `/local/bober-terminal/`, i.e. `<ha_config>/www/bober-terminal` |
   | `HA_URL`           | Base URL of the instance, e.g. `http://localhost:8123`                              |
   | `HA_TOKEN`         | Long-lived access token of an admin user (Profile > Security)                       |

2. Export the variables (for example `set -a; . ./.env; set +a`) and run:

   ```sh
   npm run deploy:dev
   ```

   - `tools/deploy-dev.mjs` copies `dist/bober-terminal-cards.js` into
     `$BOBER_DEV_TARGET` (exits 1 if the variable is unset).
   - `tools/register-resource.mjs` connects over the websocket API and creates
     the module resource `/local/bober-terminal/bober-terminal-cards.js?v=<version>-<epoch>`,
     or updates the existing `/local/bober-terminal/` resource with a fresh
     cache-busting query. Running it repeatedly never adds a second resource.

3. Reload the dashboard in the browser (a hard refresh is not needed, the
   query string changes on every deploy). The console prints
   `BOBER-TERMINAL-CARDS <version>` when the bundle loads.

The resource needs Lovelace `resource_mode: storage` (the default), since YAML
resource mode cannot be changed over the websocket API.

## Perf and screenshot harness

`npm run perf -- <dashboard-path> [--mobile] [--seconds 5] [--out shot.png]`
opens a dashboard in headless Chromium (via `playwright-core`, no browser
download) and prints one JSON line:

```json
{
  "path": "/my-dashboard/sandbox",
  "mobile": true,
  "fps": 56.4,
  "loadMs": 2198,
  "banner": true,
  "consoleErrors": [],
  "screenshot": "perf-my-dashboard-sandbox-mobile.png"
}
```

- Needs `HA_URL`, `HA_TOKEN` and `CHROMIUM_PATH` (e.g. `/usr/bin/chromium`).
  The token is written into `localStorage.hassTokens` before navigation, so no
  login form is involved.
- `loadMs` is the time from navigation start until the first `ha-card` exists
  (searched through the nested shadow roots). After a 1.5 s settle, CPU is
  throttled 4x over CDP and `fps` counts `requestAnimationFrame` frames over
  `--seconds`.
- `banner` says whether `BOBER-TERMINAL-CARDS` was logged; `consoleErrors`
  lists console errors, warnings and uncaught page errors.
- `--mobile` emulates a 390×844 touch phone at device scale factor 3;
  otherwise the viewport is 1440×900. The full-page screenshot goes to
  `--out`, default `perf-<path-slug>[-mobile].png` (git-ignored).
- The harness only reads: it never clicks or toggles anything. It exits 1 if
  navigation, auth or rendering fails.

## Writing a card

Each card lives in `src/cards/<name>.ts`, extends `BoberBaseCard` and calls
`registerCard()`; import it from `src/index.ts`. The shared pieces:

- `src/shared/base-card.ts`: override `renderBody()` and, as needed,
  `validateConfig()`, `watchedEntities()`, `defaultActions()`, `cardClass()`,
  `tickMs()` (shared clock, e.g. `CLOCK_MS` for relative times), `fillsCell()`
  (default true: the card fills its sections/layout-card cell), `getCardSize()`
  and `getGridOptions()`.
- `src/shared/actions.ts`: tap/hold on `ha-card`. Inner clickable elements must
  carry `data-bober-own-action`, otherwise the captured pointer's click also
  fires the card's tap.
- `src/shared/styles.ts`: `boberStyles` (in `BoberBaseCard.styles`), plus
  `iconStyles` and `nameStyles`; `src/shared/icon.ts`: `renderIcon(icon, sizePx)`.
  Only use the theme variables `--bober-green|cyan|amber|red|dim|text|bright|font`
  (checked by `test/theme-vars.test.ts`).
- `src/shared/format.ts`: state colours, relative times and dates,
  `formatEntityNumber` / `formatNumber` for numbers in the user's locale, and
  `toStateList` for state lists from YAML.
- `src/shared/editor.ts`: `getConfigForm(): HaConfigForm` field helpers.
