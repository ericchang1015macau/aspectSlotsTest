# AGENTS.md

Notes for future Cursor cloud agents working in this repo.

## Project shape

Playwright + TypeScript framework that drives the Aspect Gaming launcher to load CDN-hosted games and verify health (console / WebSocket / canvas render). See `README.md` for the user-facing doc.

## Environment setup

- Node ≥ 20 (the dev image has 22.x; that's fine).
- Install deps with `npm ci`.
- Install browsers with `npm run install:browsers`. This calls `playwright install --with-deps chromium`. Chromium is sufficient for sanity; Firefox/WebKit are not exercised today.
- Network access to `*.aspectgaming.com`, `*.aspectgaming.dev`, `*.playaspect.com`, `*.agp.xyz`, and the `rzama.xyz` CDN is required for live runs.

## Run / test

- Type-check: `npm run lint:tsc`.
- Fast smoke (API + launcher 302 only, no browser): `npm run test:smoke`.
- Phase 1 sanity (browser-loaded games): `npm run test:sanity`.
- Single-game headed debug: `AGP_GAME_IDS=1 AGP_GAME_LIMIT=1 npm run test:headed`.
- Reports land in `playwright-report/` (HTML), `test-results/results.json`, and per-game attachments in the HTML report.

Sanity tests are deliberately tolerant: each game runs inside its own `test.step` with `expect.soft`, so one bad game does not short-circuit the rest.

## Code conventions

- TypeScript strict mode is on; keep it that way.
- All runtime configuration goes through `src/config/runtime.ts`. Don't read `process.env` directly inside specs — extend the runtime config instead.
- Use the `test` / `expect` exports from `tests/fixtures.ts` (which provide `agpConfig` + `agpGames`) instead of the bare `@playwright/test` ones inside test files.
- Phase 2+ scenarios live under `tests/scenarios/` and start as `test.fixme`. Promote them to `test` when implemented.

## Cursor Cloud specific instructions

- Live backends: when verifying a change in this repo, prefer `AGP_BACKEND=uat.aspectgaming.com` with `AGP_GAME_LIMIT=2` to keep the run fast.
- Browser binaries are not pre-installed on a fresh cloud agent VM. After `npm ci`, always run `npm run install:browsers` before any Playwright invocation.
- Manual GUI testing is not required for changes that only affect spec/config wiring; the Playwright reporters and the per-game screenshot attachments are sufficient evidence.
- Do not add tests that hit `operatorId=1` or `operatorId=8` without a valid username/token plumbed through `.env`. Phase 1 only exercises `operatorId=0`.
