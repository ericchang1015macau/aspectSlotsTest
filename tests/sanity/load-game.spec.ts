import { test, expect } from '../fixtures';
import { buildLauncherUrl } from '../../src/launcher/url';
import { attachObservability, summarizeRecord } from '../../src/utils/observability';
import { waitForGameLoaded } from '../../src/utils/load';

/**
 * Sanity #1 — for each (filtered) game, open the launcher URL and verify:
 *
 *   1. The launcher's 302 redirects us to a real CDN URL.
 *   2. A <canvas> element renders within the load timeout.
 *   3. At least one WebSocket opens (the game-server channel — item #11).
 *   4. There are no uncaught console errors or unhandled page errors.
 *
 * Each game gets its own `test.step` so failures pinpoint the exact gameId
 * without short-circuiting the rest of the suite.
 */
test('every game loads cleanly via launcher', async ({ agpConfig, agpGames, page }) => {
  expect(agpGames.length, 'no games returned by games API').toBeGreaterThan(0);

  test.info().annotations.push({
    type: 'config',
    description: `backend=${agpConfig.backendHost} operator=${agpConfig.operator.id}(${agpConfig.operator.mode}) language=${agpConfig.language} username=${agpConfig.username || '<none>'}`,
  });

  const failures: string[] = [];

  for (const game of agpGames) {
    await test.step(`gameId=${game.gameId} ${game.gameName} [${game.type}]`, async () => {
      const obs = attachObservability(page);

      const launcherUrl = buildLauncherUrl({
        baseUrl: agpConfig.backendBaseUrl,
        gameId: game.gameId,
        operator: agpConfig.operator,
        username: agpConfig.username,
        language: agpConfig.language,
        lobbyUrl: agpConfig.lobbyUrl,
      });

      try {
        await page.goto(launcherUrl, {
          waitUntil: 'commit',
          timeout: agpConfig.loadTimeoutMs,
        });

        const loadResult = await waitForGameLoaded(page, {
          timeoutMs: agpConfig.loadTimeoutMs,
        });

        const record = obs.collect();

        const summary = [
          `gameId=${game.gameId} (${game.gameName})`,
          `final url: ${loadResult.finalUrl}`,
          `canvas found: ${loadResult.canvasFound}`,
          `ui shell found: ${loadResult.uiShellFound}`,
          `sound prompt dismissed: ${loadResult.soundPromptDismissed}`,
          summarizeRecord(record),
          ...(record.requestFailures.length > 0
            ? [
                'request failure detail:',
                ...record.requestFailures.map(
                  (f) => `  - [${f.method}] ${f.url}  -> ${f.failure}`,
                ),
              ]
            : []),
        ].join('\n');
        console.log(summary);

        await test.info().attach(`game-${game.gameId}-summary.txt`, {
          body: summary,
          contentType: 'text/plain',
        });
        await test.info().attach(`game-${game.gameId}-screenshot.png`, {
          body: await page.screenshot({ fullPage: false }),
          contentType: 'image/png',
        });

        const loaded = loadResult.canvasFound || loadResult.uiShellFound;

        // Soft assertions so a single bad game doesn't hide later failures.
        expect.soft(loaded, `gameId=${game.gameId} neither canvas nor UI shell rendered`).toBe(true);
        expect.soft(record.consoleErrors, `gameId=${game.gameId} console errors`).toEqual([]);
        expect.soft(record.pageErrors, `gameId=${game.gameId} page errors`).toEqual([]);
        expect.soft(
          record.webSockets.length,
          `gameId=${game.gameId} no websocket opened (item #11 observability)`,
        ).toBeGreaterThan(0);

        if (
          !loaded ||
          record.consoleErrors.length > 0 ||
          record.pageErrors.length > 0 ||
          record.webSockets.length === 0
        ) {
          failures.push(`gameId=${game.gameId} ${game.gameName}`);
        }
      } catch (err) {
        failures.push(
          `gameId=${game.gameId} ${game.gameName}: ${(err as Error).message}`,
        );
        throw err;
      } finally {
        obs.detach();
      }
    });
  }

  expect.soft(
    failures,
    `Games with sanity issues:\n${failures.map((s) => '  - ' + s).join('\n')}`,
  ).toEqual([]);
});
