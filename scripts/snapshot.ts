#!/usr/bin/env ts-node
import { chromium } from '@playwright/test';
import { loadRuntimeConfig } from '../src/config/runtime';
import { fetchGames, filterGames } from '../src/api/games';
import { buildLauncherUrl } from '../src/launcher/url';
import { attachObservability, summarizeRecord } from '../src/utils/observability';
import { waitForGameLoaded } from '../src/utils/load';
import { mkdirSync } from 'fs';
import { resolve } from 'path';

async function main() {
  const cfg = loadRuntimeConfig();
  const all = await fetchGames({
    baseUrl: cfg.backendBaseUrl,
    operatorId: 0,
    language: cfg.language,
  });
  const games = filterGames(all, {
    ids: cfg.filterGameIds,
    types: cfg.filterGameTypes,
    limit: cfg.gameLimit || 1,
  });

  const outDir = resolve(process.env.SNAPSHOT_DIR || '/opt/cursor/artifacts');
  mkdirSync(outDir, { recursive: true });

  const browser = await chromium.launch();
  for (const game of games) {
    const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 } });
    const page = await ctx.newPage();
    const obs = attachObservability(page);
    const url = buildLauncherUrl({
      baseUrl: cfg.backendBaseUrl,
      gameId: game.gameId,
      operator: cfg.operator,
      username: cfg.username,
      language: cfg.language,
      lobbyUrl: cfg.lobbyUrl,
    });
    console.log(`\n${game.gameId} ${game.gameName}`);
    console.log(url);
    await page.goto(url, { waitUntil: 'commit', timeout: cfg.loadTimeoutMs });
    const r = await waitForGameLoaded(page, { timeoutMs: cfg.loadTimeoutMs });
    const filename = `sanity_game_${game.gameId}_${game.gameName.replace(/[^a-z0-9]/gi, '_').toLowerCase()}.png`;
    const path = resolve(outDir, filename);
    await page.screenshot({ path, fullPage: false });
    const rec = obs.collect();
    console.log(`canvas=${r.canvasFound} ui=${r.uiShellFound} promptDismissed=${r.soundPromptDismissed}`);
    console.log(summarizeRecord(rec));
    console.log(`-> ${path}`);
    await ctx.close();
  }
  await browser.close();
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
