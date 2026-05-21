import { test, expect } from '../fixtures';
import { buildLauncherUrl } from '../../src/launcher/url';

/**
 * SanityTest item #9 — Home button.
 *
 * Implementation outline:
 *   - Launch a game with a known lobbyUrl.
 *   - Click the home button (canvas).
 *   - Assert the page navigates to the expected lobbyUrl.
 */
test.fixme('home button navigates to lobbyUrl', async ({ agpConfig, agpGames, page }) => {
  const game = agpGames[0];
  const url = buildLauncherUrl({
    baseUrl: agpConfig.backendBaseUrl,
    gameId: game.gameId,
    operator: agpConfig.operator,
    username: agpConfig.username,
    language: agpConfig.language,
    lobbyUrl: agpConfig.lobbyUrl || 'https://example.com/lobby',
  });
  await page.goto(url);
  expect(page).toBeTruthy();
});
