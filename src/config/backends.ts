/**
 * Known backend hosts used by Aspect Gaming. The launcher and games API share
 * the same hostname; the protocol is always https except for localhost.
 */
export const BACKENDS = {
  test: 'test.aspectgaming.dev',
  uat: 'uat.aspectgaming.com',
  demo: 'demo.playaspect.com',
  as: 'as.agp.xyz',
  eu: 'eu.agp.xyz',
  local: 'localhost:8888',
} as const;

export type BackendKey = keyof typeof BACKENDS;

export function backendBaseUrl(host: string): string {
  const isLocal = host.startsWith('localhost') || host.startsWith('127.0.0.1');
  const protocol = isLocal ? 'http' : 'https';
  return `${protocol}://${host}`;
}
