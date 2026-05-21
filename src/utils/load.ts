import type { Page } from '@playwright/test';

/**
 * Heuristics for determining a game has reached a "loaded enough" state.
 *
 * Aspect Gaming front-ends mix DOM HTML (for the UI shell — balance, bet,
 * loading screen, sound prompt) with a `<canvas>` (for the slot reels /
 * game render). Different games render in different orders, and most games
 * gate canvas creation behind a "Would you like sound?" prompt.
 *
 * "Loaded enough" therefore means *any* of:
 *
 *   1. A `<canvas>` element exists in the DOM.
 *   2. The DOM-based UI shell rendered (we look for a few well-known
 *      labels that appear across the catalogue: BALANCE / BET / WIN /
 *      LOADING / a sound prompt YES/NO).
 *
 * If a sound prompt is detected, we auto-dismiss it so the game proceeds
 * far enough that errors surface. We also wait an additional settle window
 * so initial WebSocket handshake / asset download errors have a chance to
 * appear in the console.
 */
export interface GameLoadResult {
  canvasFound: boolean;
  uiShellFound: boolean;
  soundPromptDismissed: boolean;
  finalUrl: string;
}

const UI_SHELL_LABELS = ['BALANCE', 'BET', 'WIN', 'LOADING'];

export async function waitForGameLoaded(
  page: Page,
  opts: { timeoutMs: number },
): Promise<GameLoadResult> {
  const deadline = Date.now() + opts.timeoutMs;

  await page.waitForLoadState('domcontentloaded', {
    timeout: Math.max(1, opts.timeoutMs),
  });

  let canvasFound = false;
  let uiShellFound = false;

  while (Date.now() < deadline) {
    canvasFound = (await page.locator('canvas').count()) > 0;
    if (!uiShellFound) {
      uiShellFound = await hasUiShell(page);
    }
    if (canvasFound || uiShellFound) break;
    await page.waitForTimeout(500);
  }

  // Try to dismiss the "Would you like sound?" prompt so the game can advance.
  // We try once; if the prompt isn't there we silently continue.
  const soundPromptDismissed = await dismissSoundPrompt(page);

  // After dismissing, give the canvas one more chance to render and let
  // initial WS handshake / asset errors surface.
  if (!canvasFound) {
    const inner = Math.min(15_000, Math.max(0, deadline - Date.now()));
    if (inner > 0) {
      try {
        await page.locator('canvas').first().waitFor({ state: 'attached', timeout: inner });
        canvasFound = true;
      } catch {
        // best-effort
      }
    }
  }

  await page.waitForTimeout(2_000);

  return {
    canvasFound,
    uiShellFound,
    soundPromptDismissed,
    finalUrl: page.url(),
  };
}

async function hasUiShell(page: Page): Promise<boolean> {
  for (const label of UI_SHELL_LABELS) {
    const count = await page.getByText(label, { exact: false }).count().catch(() => 0);
    if (count > 0) return true;
  }
  return false;
}

/**
 * Click "NO" (or "YES" as a fallback) on the "Would you like sound?" prompt
 * if it's visible. Returns true if a button was clicked. Tries multiple
 * locator strategies because the prompt's markup varies across games.
 */
async function dismissSoundPrompt(page: Page): Promise<boolean> {
  const labels = ['NO', 'No', 'no', 'YES', 'Yes', 'yes'];
  for (const label of labels) {
    const candidates = [
      page.getByRole('button', { name: label }).first(),
      page.locator(`button:text-is("${label}")`).first(),
      page.locator(`text="${label}"`).first(),
      page.getByText(label, { exact: true }).first(),
    ];
    for (const candidate of candidates) {
      try {
        if (!(await candidate.count())) continue;
        await candidate.click({ timeout: 2_000, force: true });
        return true;
      } catch {
        // try next strategy
      }
    }
  }
  return false;
}
