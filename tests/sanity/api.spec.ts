import { test, expect } from '../fixtures';

/**
 * Sanity #0a — the games-list endpoint must respond with success and contain
 * at least one game across the expected types. This is a precondition for any
 * downstream launcher test, so it runs first.
 */
test('games API responds and contains games', async ({ agpConfig, request }) => {
  const url = `${agpConfig.backendBaseUrl}/agp-api/settings/games?operatorId=0&language=${encodeURIComponent(
    agpConfig.language,
  )}`;
  const response = await request.get(url, { timeout: 30_000 });
  expect(response.ok(), `GET ${url} -> ${response.status()}`).toBeTruthy();

  const body = await response.json();
  expect(body.success).toBe(true);
  expect(Array.isArray(body.games)).toBe(true);
  expect(body.games.length).toBeGreaterThan(0);

  for (const game of body.games) {
    expect(typeof game.gameId).toBe('string');
    expect(typeof game.gameName).toBe('string');
    expect(typeof game.type).toBe('string');
  }

  console.log(
    `[api] backend=${agpConfig.backendHost} language=${agpConfig.language} totalGames=${body.games.length}`,
  );
});
