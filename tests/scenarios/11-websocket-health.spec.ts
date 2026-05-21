import { test } from '../fixtures';

/**
 * SanityTest item #11 — Deeper WebSocket / console health.
 *
 * Phase 1 already enforces "no console errors and at least one websocket"
 * inside tests/sanity/load-game.spec.ts. This file is the home for the
 * deeper assertions:
 *
 *   - Heartbeat / ping cadence is within bounds.
 *   - Opcodes used match the documented protocol.
 *   - Reconnect logic kicks in when the socket is force-closed.
 */
test.fixme('websocket sends heartbeat at expected cadence', async () => {
  // TODO
});

test.fixme('client reconnects after forced socket close', async () => {
  // TODO
});
