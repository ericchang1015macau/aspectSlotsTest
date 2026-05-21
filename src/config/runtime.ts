import * as dotenv from 'dotenv';
import { backendBaseUrl, BACKENDS } from './backends';
import { operatorById, OperatorProfile, OPERATORS } from './operators';

dotenv.config({ path: '.env.local' });
dotenv.config();

function asInt(value: string | undefined, fallback: number): number {
  if (!value) return fallback;
  const n = Number.parseInt(value, 10);
  return Number.isFinite(n) ? n : fallback;
}

function asList(value: string | undefined): string[] {
  if (!value) return [];
  return value
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
}

export interface RuntimeConfig {
  backendHost: string;
  backendBaseUrl: string;
  operator: OperatorProfile;
  language: string;
  username: string;
  lobbyUrl: string;
  filterGameIds: string[];
  filterGameTypes: string[];
  gameLimit: number;
  loadTimeoutMs: number;
}

export function loadRuntimeConfig(): RuntimeConfig {
  const host = process.env.AGP_BACKEND?.trim() || BACKENDS.uat;
  const operatorId = asInt(process.env.AGP_OPERATOR_ID, 0);
  const operator = operatorById(operatorId) ?? OPERATORS.fun;
  const language = process.env.AGP_LANGUAGE?.trim() || 'en-US';
  const username = process.env.AGP_USERNAME?.trim() || '';
  const lobbyUrl = process.env.AGP_LOBBY_URL?.trim() || '';

  if (operator.requiresUsername && !username) {
    // Don't throw — sanity tests should still report the misconfiguration
    // through assertions rather than crashing at import time.
    console.warn(
      `[runtime] operatorId=${operator.id} (${operator.mode}) requires AGP_USERNAME, but none was set.`,
    );
  }

  return {
    backendHost: host,
    backendBaseUrl: backendBaseUrl(host),
    operator,
    language,
    username,
    lobbyUrl,
    filterGameIds: asList(process.env.AGP_GAME_IDS),
    filterGameTypes: asList(process.env.AGP_GAME_TYPES),
    gameLimit: asInt(process.env.AGP_GAME_LIMIT, 5),
    loadTimeoutMs: asInt(process.env.AGP_LOAD_TIMEOUT_MS, 60_000),
  };
}
