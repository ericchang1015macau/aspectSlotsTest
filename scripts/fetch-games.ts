#!/usr/bin/env ts-node
import { loadRuntimeConfig } from '../src/config/runtime';
import { fetchGames } from '../src/api/games';

async function main() {
  const cfg = loadRuntimeConfig();
  const games = await fetchGames({
    baseUrl: cfg.backendBaseUrl,
    operatorId: 0,
    language: cfg.language,
  });
  console.log(`# backend=${cfg.backendHost} language=${cfg.language} totalGames=${games.length}`);
  const byType = games.reduce<Record<string, number>>((acc, g) => {
    acc[g.type] = (acc[g.type] ?? 0) + 1;
    return acc;
  }, {});
  console.log('# by type:', JSON.stringify(byType));
  for (const g of games) {
    console.log(`${g.gameId}\t${g.type}\t${g.gameName}`);
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
