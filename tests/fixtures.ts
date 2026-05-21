import { test as base } from '@playwright/test';
import { loadRuntimeConfig, RuntimeConfig } from '../src/config/runtime';
import { fetchGames, filterGames, Game } from '../src/api/games';

export interface AgpFixtures {
  agpConfig: RuntimeConfig;
  agpGames: Game[];
}

/**
 * Test extends the base Playwright test with two fixtures:
 *
 *   - agpConfig: parsed runtime config (.env + process.env)
 *   - agpGames:  the (filtered) list of games that the sanity run should cover
 */
export const test = base.extend<AgpFixtures>({
  agpConfig: async ({}, use) => {
    await use(loadRuntimeConfig());
  },

  agpGames: async ({ agpConfig, request }, use) => {
    const all = await fetchGames({
      baseUrl: agpConfig.backendBaseUrl,
      operatorId: 0,
      language: agpConfig.language,
      request,
    });

    const filtered = filterGames(all, {
      ids: agpConfig.filterGameIds,
      types: agpConfig.filterGameTypes,
      limit: agpConfig.gameLimit,
    });

    await use(filtered);
  },
});

export const expect = test.expect;
