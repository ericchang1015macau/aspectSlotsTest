import { test, expect } from '../fixtures';
import { buildLauncherUrl } from '../../src/launcher/url';

/**
 * Sanity #0b — verify that the launcher endpoint responds with a 302 redirect
 * to a CDN-hosted game URL. We don't load the game in a browser here; this is
 * a fast pre-flight that catches gateway/launcher misconfigurations.
 */
test('launcher returns a 302 redirect to a CDN game URL', async ({
  agpConfig,
  agpGames,
  request,
}) => {
  expect(agpGames.length, 'no games returned by games API').toBeGreaterThan(0);

  for (const game of agpGames) {
    const launcherUrl = buildLauncherUrl({
      baseUrl: agpConfig.backendBaseUrl,
      gameId: game.gameId,
      operator: agpConfig.operator,
      username: agpConfig.username,
      language: agpConfig.language,
      lobbyUrl: agpConfig.lobbyUrl,
    });

    const response = await request.fetch(launcherUrl, {
      maxRedirects: 0,
      timeout: 30_000,
    });

    const status = response.status();
    const location = response.headers()['location'] ?? '';

    expect.soft(
      status,
      `launcher for gameId=${game.gameId} (${game.gameName}) status=${status} location=${location}`,
    ).toBe(302);

    expect.soft(
      location,
      `launcher for gameId=${game.gameId} (${game.gameName}) had empty Location`,
    ).not.toBe('');

    if (location) {
      const url = new URL(location);
      expect.soft(
        url.searchParams.get('language'),
        `launcher redirect for ${game.gameId} should preserve language`,
      ).toBe(agpConfig.language);
    }
  }
});
