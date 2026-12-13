# Contributing

## Setup

```sh
npm install
npm run check   # lint, typecheck, tests, build
```

## Code style and lint

`npm run lint` runs ESLint with zero warnings allowed, then `prettier --check`.
`npm run lint:fix` applies every automatic ESLint fix and formats;
`npm run format` only formats. Prettier (`.prettierrc`: single quotes, 100
columns) owns layout; `.editorconfig` gives editors the same basics (UTF-8,
LF, 2-space indent, final newline, no trailing whitespace except in Markdown).

`eslint.config.js`:

- `src/` and `test/` (and the root `*.ts` configs): typescript-eslint
  `strictTypeChecked` + `stylisticTypeChecked`, with type information from
  `tsconfig.json`. Four rule options are tuned, each commented in the config:
  void arrow shorthands (`@click=${() => this.open()}`), numbers in template
  literals, `||` for strings (an empty string means "unset"), and `_name` for
  deliberately unused parameters.
- `src/`: `eslint-plugin-lit` and `eslint-plugin-lit-a11y` (recommended), and
  `no-console` (the version banner in `src/index.ts` is the one exception).
- `test/`: `no-non-null-assertion` is off, since `shadowRoot!.querySelector(...)!`
  on a rendered card is the natural way to write a query that must match.
- `tools/*.mjs` and `*.js` configs: plain JavaScript rules with Node globals.
- Everywhere: sorted imports and exports (`simple-import-sort`), one import per
  module, no `innerHTML`/`outerHTML` assignment, `insertAdjacentHTML`,
  `document.write`, `createContextualFragment`, `parseFromString` or
  `setHTMLUnsafe` (`no-restricted-syntax`), and no `unsafeHTML`, `unsafeSVG`,
  `unsafeMathML` or `unsafeStatic` import (`no-restricted-imports`); markup
  strings go through `renderMarkup`, and `eslint-config-prettier` last so no rule fights
  the formatter.

Fix a finding rather than silencing it. When a disable is the honest answer,
use `// eslint-disable-next-line <rule> -- <reason>`; an unused disable is
itself an error.

### Pre-commit hook

`npm install` (or `npm ci`) installs a git pre-commit hook through
`simple-git-hooks` (the `prepare` script). It runs `lint-staged` on the staged
files: `*.{ts,mjs,js}` get `eslint --fix` then `prettier --write`;
`*.{json,md,yml,yaml,css}` get `prettier --write`. A commit with an unfixable
lint error is refused. Typecheck, tests and the build are too slow for a hook
and run in `npm run check` and CI.

After changing the hook config in `package.json`, run `npx simple-git-hooks`
to reinstall it. In an emergency, `git commit --no-verify` skips the hook (CI
still runs the full check).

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
  "path": "/dashboard-test/sandbox",
  "mobile": true,
  "fps": 56.4,
  "loadMs": 2198,
  "banner": true,
  "consoleErrors": [],
  "screenshot": "perf-dashboard-test-sandbox-mobile.png"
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

## Demo instance

`npm run build && npm run demo:up` starts a throwaway Home Assistant container
`bober-demo` on `127.0.0.1:8124` (bridge network, same image as a local
`homeassistant` container if there is one, else `ghcr.io/home-assistant/home-assistant:stable`).
The config lives in a temp directory with the built bundle in `www/` and the
sibling `../bober-terminal-theme/themes/` folder. Onboarding is done over the
REST API with a throwaway user `demo` and a random password; a long-lived token
is written to `<tmp>/bober-demo/token` (mode 600, never printed). The script
creates the dashboard `/bober-terminal` using the `custom:bober-terminal`
strategy, adds a few areas, and sets the Bober Terminal theme (user data plus
`frontend.set_theme`).

`DEMO_EMPTY=1 npm run demo:up` skips the `demo:` integration, to check the
strategy on an almost empty instance. `npm run demo:down` removes the
container and the temp directory. It refuses to start if port 8124 is taken.

The first `up` can take several minutes (image start, onboarding). The temp
directory `<tmp>/bober-demo` (mode 700) holds the demo user's `password` and
`token` files, so run `demo:down` when you are done. If `up` fails or is
interrupted it cleans up after itself; if a half-started demo is left anyway
(for example after a crash), `up` tells you to run `npm run demo:down` first.

## Writing a card

The look-neutral logic comes from [`bober-core`](https://github.com/giampierobono/bober-core); the look (CSS, panels, words, casing) stays
in this repo. The core documents its side:

- [card pages](https://github.com/giampierobono/bober-core#card-catalogue): the options, model and methods of each logic class, with an
  example;
- [shared modules](https://github.com/giampierobono/bober-core/blob/main/docs/modules.md): `base-card`, `press`, `template`, `markup`, `format` and the rest;
- [dashboard strategy](https://github.com/giampierobono/bober-core/blob/main/docs/strategy.md).

Each card lives in `src/cards/<name>.ts`:

1. Extend the `<Name>CardLogic` class from `bober-core/cards/<name>` and set
   `static cardType = 'bober-terminal-<name>'`.
2. Draw it in `renderBody()`. Read the state through the class's model accessors and act through its
   command methods, instead of calling services in the render.
3. Call `registerCard({ type: Card.cardType, ... }, Card, DOCS_URL)`, with `DOCS_URL` from
   `src/shared/docs.ts`, and import the file from `src/index.ts`.

The dependency is pinned to a tag, `git+https://github.com/giampierobono/bober-core.git#v1.2.0`; never use `v1.0.0`, whose decorators break
under a git install. To change shared logic, edit `bober-core`, tag a new version there, and bump the
tag in this repo's `package.json`.

What this repo adds:

- `src/shared/panel.ts`: `renderTitle(title, source)` (the `> TITLE` header),
  `renderRing({ pct, color, big, sub })` (layout options `bigSize`, `bigY`,
  `subY`, `subSize` in viewBox units and `glowPx`) and `LEVEL_COLOR` for SVG
  colours.
- `src/shared/styles.ts`: `boberStyles` (the core ships no CSS, so every card
  lists `boberStyles` first in its `static styles`), plus `iconStyles`,
  `nameStyles` and `panelStyles` (`.btn`, `.seg`, `.scale`, `.bars`, `.panel`).
  Only use the theme variables `--bober-green|cyan|amber|red|dim|text|bright|font`
  (checked by `test/theme-vars.test.ts`).
- `src/shared/format.ts`: the terminal's wording and casing (`OK`/`FAIL`,
  `5M AGO`, upper-cased dates, `--`) over the core's neutral values.
- `src/strategy/`: the `custom:bober-terminal` dashboard. Every word comes from
  `TERMINAL_COPY` (`copy.ts`), and the `headerExtras` option `{ sweep: true }`
  adds the view-wide sweep to each header card.
- The looks of the [markup vocabulary](https://github.com/giampierobono/bober-core/blob/main/docs/modules.md#markup), in `boberStyles`:
  the sizes `t-xs` (0.8em), `t-s` (0.9em), `t-m` (1.15em), `t-l` (1.5em) and
  `t-xl` (2.2em), the layouts `t-row` (wrapping flex row, 1.2em column gap) and
  `t-line` (block), and the spacing `t-gap` (6px above) and `t-track` (wide
  letter spacing).

Text from an option or a template becomes elements only through the core's
`renderMarkup()`. Assigning `innerHTML` (and the other string-to-DOM sinks and
Lit's unsafe directives) is an ESLint error.

## Screenshots and GIFs

`npm run screenshots` builds nothing: run `npm run build` first. It starts the throwaway
demo instance (`demo:up`), takes every image in `docs/images/` (and the theme shots in
`../bober-terminal-theme/docs/images/`), then removes the demo, even when a step fails.
Needs Docker, Chromium (`CHROMIUM_PATH`, default `/usr/bin/chromium`), `ffmpeg`, and once
`npx playwright-core install ffmpeg` for the video recording. Images come only from the demo
instance, never from a real one. Do not tap anything in the demo script.
