import { test, expect } from '../fixtures';
import { SUPPORTED_LANGUAGES } from '../../src/config/languages';
import { buildLauncherUrl } from '../../src/launcher/url';
import { attachObservability } from '../../src/utils/observability';
import { waitForGameLoaded } from '../../src/utils/load';

/**
 * SanityTest item #2 — load every supported language.
 *
 * Implementation outline (Phase 2):
 *   - Pick a small sample of games covering each game type.
 *   - For each (game, language) pair, load the launcher URL and verify
 *     no console errors and a canvas renders.
 *   - Optionally OCR / DOM-scrape the help text to assert the language
 *     actually changed (today most strings live inside the canvas).
 */
for (const lang of SUPPORTED_LANGUAGES) {
  test.fixme(`game loads in ${lang}`, async ({ agpConfig, agpGames, page }) => {
    const game = agpGames[0];
    const url = buildLauncherUrl({
      baseUrl: agpConfig.backendBaseUrl,
      gameId: game.gameId,
      operator: agpConfig.operator,
      username: agpConfig.username,
      language: lang,
      lobbyUrl: agpConfig.lobbyUrl,
    });
    const obs = attachObservability(page);
    await page.goto(url, { waitUntil: 'commit' });
    const { canvasFound } = await waitForGameLoaded(page, {
      timeoutMs: agpConfig.loadTimeoutMs,
    });
    expect(canvasFound).toBe(true);
    expect(obs.collect().consoleErrors).toEqual([]);
  });
}
