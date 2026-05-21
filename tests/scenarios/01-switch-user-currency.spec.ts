import { test, expect } from '../fixtures';
import { TEST_CURRENCIES, usernameForCurrency } from '../../src/config/users';
import { OPERATORS } from '../../src/config/operators';
import { buildLauncherUrl } from '../../src/launcher/url';

/**
 * SanityTest item #1 — switch users with different currency / stake rate.
 *
 * Phase 1 leaves this as a scaffold. Implementation outline:
 *   1. Pick a representative slot game (e.g. gameId=1).
 *   2. For each currency in TEST_CURRENCIES, build a launcher URL with
 *      operatorId=1 (seamless) and username=aspect_{currency}.
 *   3. Open the game, read the displayed balance + denomination,
 *      and assert it matches the expected stake rate for that currency.
 */
for (const currency of TEST_CURRENCIES) {
  test.fixme(`switch user — ${currency}`, async ({ agpConfig, page }) => {
    const operator = OPERATORS.seamless;
    const username = usernameForCurrency(currency);
    const url = buildLauncherUrl({
      baseUrl: agpConfig.backendBaseUrl,
      gameId: '1',
      operator,
      username,
      language: agpConfig.language,
      lobbyUrl: agpConfig.lobbyUrl,
    });
    await page.goto(url);
    expect(page).toBeTruthy();
  });
}
