import { test } from '../fixtures';

/**
 * SanityTest item #3 — basic play/spin balance accounting.
 *
 * Implementation outline:
 *   1. Launch a slot in seamless mode.
 *   2. Read pre-spin balance from the game's WebSocket "balance" message
 *      (sniff via page.on('websocket') frames).
 *   3. Click the spin button (canvas button — coordinate-driven for now).
 *   4. Wait for spin-result message; compute expected balance =
 *      pre - bet + win. Assert post-spin balance matches.
 *   5. Repeat N spins; tolerate WS message ordering.
 *
 * Notes:
 *   - This is intentionally a scaffold; implementing it requires a
 *     small message-parser per game family (slots / keno / etc).
 *   - Use src/utils/observability.ts to capture frames.
 */
test.fixme('balance is debited by bet and credited by win', async () => {
  // TODO: implement message capture + canvas click harness
});
