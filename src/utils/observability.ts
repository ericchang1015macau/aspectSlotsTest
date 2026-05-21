import type { Page, ConsoleMessage, WebSocket } from '@playwright/test';

export interface ConsoleEvent {
  type: string;
  text: string;
  location?: { url: string; lineNumber: number; columnNumber: number };
}

export interface RequestFailure {
  url: string;
  method: string;
  failure: string;
}

export interface WebSocketEvent {
  url: string;
  /** Frames that contained text we couldn't parse, plus close-with-error events. */
  errors: string[];
  /** Total frames sent / received during observation. */
  framesReceived: number;
  framesSent: number;
  closed: boolean;
  closeCode?: number;
  closeReason?: string;
}

export interface ObservabilityRecord {
  consoleErrors: ConsoleEvent[];
  consoleWarnings: ConsoleEvent[];
  pageErrors: { message: string; stack?: string }[];
  requestFailures: RequestFailure[];
  webSockets: WebSocketEvent[];
}

/**
 * Patterns that are common, harmless, and would otherwise add noise to the
 * sanity report. Tune carefully — anything matched here is fully ignored.
 */
const IGNORED_CONSOLE_PATTERNS: RegExp[] = [
  /favicon\.ico/i,
  /Failed to load resource: the server responded with a status of 404 .*favicon/i,
  /\bDevTools\b/i,
];

function isIgnoredConsole(text: string): boolean {
  return IGNORED_CONSOLE_PATTERNS.some((re) => re.test(text));
}

/**
 * Third-party telemetry beacons (GA, GTM, Sentry, etc.) routinely get
 * `net::ERR_ABORTED` when the page transitions before they finish. They
 * are not real game failures, so filter them from the report.
 */
const IGNORED_REQUEST_HOSTS = [
  'analytics.google.com',
  'www.google-analytics.com',
  'googletagmanager.com',
  'doubleclick.net',
  'sentry.io',
];

function isIgnoredRequestFailure(url: string): boolean {
  try {
    const host = new URL(url).hostname;
    return IGNORED_REQUEST_HOSTS.some((suffix) => host === suffix || host.endsWith('.' + suffix));
  } catch {
    return false;
  }
}

function consoleEventFrom(msg: ConsoleMessage): ConsoleEvent {
  const loc = msg.location();
  return {
    type: msg.type(),
    text: msg.text(),
    location: loc?.url
      ? {
          url: loc.url,
          lineNumber: loc.lineNumber ?? 0,
          columnNumber: loc.columnNumber ?? 0,
        }
      : undefined,
  };
}

/**
 * Attaches listeners to the given page that capture console errors/warnings,
 * uncaught page errors, failed requests, and WebSocket activity.
 *
 * Usage:
 *   const obs = attachObservability(page);
 *   await page.goto(url);
 *   ...
 *   const record = obs.collect();
 *   expect(record.consoleErrors).toEqual([]);
 */
export function attachObservability(page: Page): {
  collect: () => ObservabilityRecord;
  detach: () => void;
} {
  const consoleErrors: ConsoleEvent[] = [];
  const consoleWarnings: ConsoleEvent[] = [];
  const pageErrors: { message: string; stack?: string }[] = [];
  const requestFailures: RequestFailure[] = [];
  const webSockets: Map<WebSocket, WebSocketEvent> = new Map();

  const onConsole = (msg: ConsoleMessage) => {
    if (isIgnoredConsole(msg.text())) return;
    if (msg.type() === 'error') consoleErrors.push(consoleEventFrom(msg));
    else if (msg.type() === 'warning') consoleWarnings.push(consoleEventFrom(msg));
  };

  const onPageError = (err: Error) => {
    pageErrors.push({ message: err.message, stack: err.stack });
  };

  const onRequestFailed = (req: import('@playwright/test').Request) => {
    const url = req.url();
    if (isIgnoredRequestFailure(url)) return;
    const failure = req.failure();
    requestFailures.push({
      url,
      method: req.method(),
      failure: failure?.errorText ?? 'unknown',
    });
  };

  const onWebSocket = (ws: WebSocket) => {
    const record: WebSocketEvent = {
      url: ws.url(),
      errors: [],
      framesReceived: 0,
      framesSent: 0,
      closed: false,
    };
    webSockets.set(ws, record);

    ws.on('framereceived', () => {
      record.framesReceived += 1;
    });
    ws.on('framesent', () => {
      record.framesSent += 1;
    });
    ws.on('socketerror', (err) => {
      record.errors.push(String(err));
    });
    ws.on('close', () => {
      record.closed = true;
    });
  };

  page.on('console', onConsole);
  page.on('pageerror', onPageError);
  page.on('requestfailed', onRequestFailed);
  page.on('websocket', onWebSocket);

  return {
    collect: () => ({
      consoleErrors,
      consoleWarnings,
      pageErrors,
      requestFailures,
      webSockets: Array.from(webSockets.values()),
    }),
    detach: () => {
      page.off('console', onConsole);
      page.off('pageerror', onPageError);
      page.off('requestfailed', onRequestFailed);
      page.off('websocket', onWebSocket);
    },
  };
}

export function summarizeRecord(rec: ObservabilityRecord): string {
  const lines: string[] = [];
  lines.push(`console.errors:    ${rec.consoleErrors.length}`);
  lines.push(`console.warnings:  ${rec.consoleWarnings.length}`);
  lines.push(`page.errors:       ${rec.pageErrors.length}`);
  lines.push(`request.failures:  ${rec.requestFailures.length}`);
  lines.push(`websockets:        ${rec.webSockets.length}`);
  for (const ws of rec.webSockets) {
    lines.push(
      `  - ${ws.url}  sent=${ws.framesSent} recv=${ws.framesReceived} closed=${ws.closed} errors=${ws.errors.length}`,
    );
  }
  return lines.join('\n');
}
