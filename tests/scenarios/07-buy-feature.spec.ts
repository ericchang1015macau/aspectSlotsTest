import { test } from '../fixtures';

/**
 * SanityTest item #7 — Buy feature (only on supporting games).
 *
 * Implementation outline:
 *   - Filter agpGames for titles known to support buy-feature
 *     (ideally exposed via a future GET /agp-api/settings/games response field).
 *   - Trigger buy-feature, assert the bonus round entry message + balance debit.
 */
test.fixme('buy feature debits balance and triggers bonus round', async () => {
  // TODO
});
