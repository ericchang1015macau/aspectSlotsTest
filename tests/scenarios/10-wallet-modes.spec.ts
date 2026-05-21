import { test } from '../fixtures';

/**
 * SanityTest item #10 — Seamless vs transfer wallet.
 *
 * Implementation outline:
 *   - For seamless (operatorId=1) verify the launcher accepts a username and
 *     the game shows a balance.
 *   - For transfer (operatorId=8) first call the transfer-wallet login
 *     endpoint to obtain a token, then load the launcher with that token,
 *     and verify deposit/withdraw flows.
 */
test.fixme('seamless wallet shows balance', async () => {
  // TODO
});

test.fixme('transfer wallet login + deposit + withdraw', async () => {
  // TODO
});
