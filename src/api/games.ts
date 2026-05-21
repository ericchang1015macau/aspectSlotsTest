import { request as plRequest, APIRequestContext } from '@playwright/test';

export type GameType =
  | 'Slots'
  | 'Keno'
  | 'Roulette'
  | 'Arcade'
  | 'Plinko'
  | 'Crash'
  | 'Lottery'
  | 'Scratch Card'
  | string;

export interface Game {
  gameId: string;
  gameName: string;
  type: GameType;
}

export interface GamesResponse {
  success: boolean;
  games: Game[];
  message?: string;
}

export interface FetchGamesOptions {
  /** Backend base URL like `https://uat.aspectgaming.com` */
  baseUrl: string;
  /** Operator id used purely to scope which games are returned (0 by default). */
  operatorId?: number;
  /** Language for localized gameName values. */
  language?: string;
  /** Optional pre-built request context (e.g. the test's `request` fixture). */
  request?: APIRequestContext;
}

/**
 * Fetch the list of all games for a backend via:
 *   GET {baseUrl}/agp-api/settings/games?operatorId=...&language=...
 */
export async function fetchGames(options: FetchGamesOptions): Promise<Game[]> {
  const { baseUrl, operatorId = 0, language = 'en-US' } = options;
  const ctx = options.request ?? (await plRequest.newContext());
  const url = `${baseUrl}/agp-api/settings/games?operatorId=${operatorId}&language=${encodeURIComponent(
    language,
  )}`;

  const response = await ctx.get(url, { timeout: 30_000 });
  if (!response.ok()) {
    const body = await response.text().catch(() => '');
    throw new Error(
      `fetchGames failed: ${response.status()} ${response.statusText()} for ${url}\n${body.slice(0, 500)}`,
    );
  }

  const body = (await response.json()) as GamesResponse;
  if (!body.success || !Array.isArray(body.games)) {
    throw new Error(
      `fetchGames returned non-success payload for ${url}: ${JSON.stringify(body).slice(0, 500)}`,
    );
  }

  if (!options.request) {
    await ctx.dispose();
  }

  return body.games;
}

export function filterGames(
  games: Game[],
  opts: { ids?: string[]; types?: string[]; limit?: number },
): Game[] {
  let out = games;
  if (opts.ids && opts.ids.length > 0) {
    const set = new Set(opts.ids.map(String));
    out = out.filter((g) => set.has(String(g.gameId)));
  }
  if (opts.types && opts.types.length > 0) {
    const set = new Set(opts.types.map((t) => t.toLowerCase()));
    out = out.filter((g) => set.has(String(g.type).toLowerCase()));
  }
  if (opts.limit && opts.limit > 0) {
    out = out.slice(0, opts.limit);
  }
  return out;
}
