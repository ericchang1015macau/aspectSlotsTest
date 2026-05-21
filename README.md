# aspectSlotsTest

Playwright + TypeScript sanity-test framework for the Aspect Gaming launcher-loaded games (Slots / Keno / Roulette / Arcade / Plinko / Crash / Scratch Card).

This repository implements **Phase 1 (SanityTest)** from the original requirements doc and scaffolds the remaining items so future phases can be filled in incrementally.

## Phase 1 — what this proves today

For a configurable backend, operator, language, and a (filtered) set of games:

1. `GET /agp-api/settings/games` returns `success: true` with a non-empty `games[]`.
2. `GET /agp-launcher/{gameId}/?...` responds with a `302` redirect to the CDN game URL, preserving the language query param.
3. Loading the launcher URL in a real browser:
   - finishes the redirect chain,
   - renders a `<canvas>` element within the timeout,
   - opens at least one WebSocket (the game-server channel),
   - produces zero uncaught console errors and zero unhandled page errors.

Every game gets a `test.step` so failures pinpoint the exact `gameId`. Screenshots and per-game summaries are attached to the HTML report.

## Repo layout

```
playwright.config.ts        Playwright config (sanity desktop + mobile projects)
tests/
  fixtures.ts               agpConfig + agpGames fixtures
  sanity/                   Phase 1 specs (always-on)
    api.spec.ts             games API responds with success + games[]
    launcher.spec.ts        launcher returns 302 to CDN
    load-game.spec.ts       open each game, monitor console + websockets
  scenarios/                Phase 2+ scaffolds (test.fixme placeholders)
    01..11-*.spec.ts        one file per SanityTest item
src/
  config/
    backends.ts             known backend hosts (uat / test / demo / as / eu / local)
    operators.ts            operatorId 0/1/8 → fun / seamless / transfer
    languages.ts            32 BCP47 codes
    users.ts                aspect_{currency} username helper
    runtime.ts              .env-driven runtime config
  api/games.ts              fetch + filter games list
  launcher/url.ts           build launcher URL
  utils/
    observability.ts        console / pageerror / requestfailed / websocket capture
    load.ts                 "game loaded" heuristic (canvas + settle window)
scripts/fetch-games.ts      CLI: dump game list for a backend
```

## Quick start

```bash
# 1. install deps + chromium browser
npm ci
npm run install:browsers

# 2. configure (edit .env or export inline)
cp .env.example .env

# 3. run Phase 1 sanity (small sample of games)
npm run test:sanity

# 4. open the HTML report
npm run report
```

## Configuration

All configuration is read from environment variables (see `.env.example`):

| Var                 | Meaning                                                                                | Default                  |
| ------------------- | -------------------------------------------------------------------------------------- | ------------------------ |
| `AGP_BACKEND`       | Backend host (no protocol). E.g. `uat.aspectgaming.com`.                               | `uat.aspectgaming.com`   |
| `AGP_OPERATOR_ID`   | `0` fun, `1` seamless wallet, `8` transfer wallet.                                     | `0`                      |
| `AGP_LANGUAGE`      | BCP47 code (see `src/config/languages.ts` for the 32 supported codes).                 | `en-US`                  |
| `AGP_USERNAME`      | `aspect_{currency}`. Required for `operatorId=1`.                                      | `<empty>`                |
| `AGP_LOBBY_URL`     | Lobby URL the home button redirects to.                                                | `<empty>`                |
| `AGP_GAME_IDS`      | CSV of gameIds to limit to. Empty = all games.                                         | `<empty>`                |
| `AGP_GAME_TYPES`    | CSV of game types to include (Slots, Roulette…).                                       | `<empty>`                |
| `AGP_GAME_LIMIT`    | Cap the number of games tested (sample). `0` to disable.                               | `5`                      |
| `AGP_LOAD_TIMEOUT_MS` | Per-game load timeout in ms.                                                         | `60000`                  |

## Useful commands

```bash
# fetch + print the games list for the configured backend
npm run fetch:games

# run only the fast pre-flight specs (no browser-loaded games)
npm run test:smoke

# run sanity in headed mode to watch one in real time
AGP_GAME_LIMIT=1 npm run test:headed

# run against a different backend / language
AGP_BACKEND=test.aspectgaming.dev AGP_LANGUAGE=zh-TW npm run test:sanity

# type-check only
npm run lint:tsc
```

## URL specs (for reference)

```
{backend}/agp-launcher/{gameId}/?operatorId={operatorId}&username={username}&language={language}&lobbyUrl={lobbyUrl}
{backend}/agp-api/settings/games?operatorId=0&language=en-US
```

`backend` ∈ { `test.aspectgaming.dev`, `uat.aspectgaming.com`, `demo.playaspect.com`, `as.agp.xyz`, `eu.agp.xyz`, `localhost:8888` }.

`operatorId`:

- `0` — fun mode (no username, no records)
- `1` — real seamless wallet (username e.g. `aspect_USD`)
- `8` — real transfer wallet (token from transfer-wallet login)

## Phase 2+ roadmap

Each of the original SanityTest items has a placeholder spec under `tests/scenarios/`. They are marked `test.fixme` so they show up in the report but don't fail the run. See `tests/scenarios/README.md` for the full mapping.
