import type { OperatorProfile } from '../config/operators';

export interface BuildLauncherUrlOptions {
  /** Backend base URL like `https://uat.aspectgaming.com` */
  baseUrl: string;
  gameId: string | number;
  operator: OperatorProfile;
  username?: string;
  language: string;
  lobbyUrl?: string;
}

/**
 * Build the launcher URL:
 *
 *   {baseUrl}/agp-launcher/{gameId}/?operatorId={...}&username={...}&language={...}&lobbyUrl={...}
 *
 * The launcher backend will respond with a 302 redirect to the actual game's
 * CDN-hosted index.html, which is what the browser ultimately loads.
 */
export function buildLauncherUrl(opts: BuildLauncherUrlOptions): string {
  const { baseUrl, gameId, operator, language } = opts;
  const params = new URLSearchParams();
  params.set('operatorId', String(operator.id));
  params.set('username', opts.username ?? '');
  params.set('language', language);
  params.set('lobbyUrl', opts.lobbyUrl ?? '');
  return `${baseUrl}/agp-launcher/${encodeURIComponent(String(gameId))}/?${params.toString()}`;
}
