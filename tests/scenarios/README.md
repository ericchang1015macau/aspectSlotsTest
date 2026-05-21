# Phase 2+ scenario scaffolding

Phase 1 (`tests/sanity`) only proves the launcher and games API are healthy and that each game loads + opens its websocket without console errors.

Phase 2 will deepen coverage. Each item below is one of the SanityTest goals from the original requirements doc; the matching `*.spec.ts` file is currently a `test.fixme` skeleton with the relevant context already wired up. Pick one off, replace the `test.fixme` with `test`, and implement the assertions.

| #   | Item                                                                | File                                |
| --- | ------------------------------------------------------------------- | ----------------------------------- |
| 1   | Switch users / currency / stake rate                                | `01-switch-user-currency.spec.ts`   |
| 2   | Multi-language coverage (32 BCP47 codes)                            | `02-multi-language.spec.ts`         |
| 3   | Basic play/spin (bet deducted, win added back)                      | `03-play-spin-balance.spec.ts`      |
| 4   | Help page                                                           | `04-help-page.spec.ts`              |
| 5   | Volume control                                                      | `05-volume-control.spec.ts`         |
| 6   | Bet switching (min / max / default)                                 | `06-bets-switch.spec.ts`            |
| 7   | Buy feature (where supported)                                       | `07-buy-feature.spec.ts`            |
| 8   | History viewing                                                     | `08-history.spec.ts`                |
| 9   | Home button                                                         | `09-home-button.spec.ts`            |
| 10  | Seamless wallet vs transfer wallet                                  | `10-wallet-modes.spec.ts`           |
| 11  | WebSocket / console health (already covered by sanity, kept here as deeper assertions) | `11-websocket-health.spec.ts` |

Each spec is built on top of `tests/fixtures.ts` so `agpConfig` and `agpGames` are already available.
