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
