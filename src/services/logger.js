// ============================================================
// Logger Service — Centralized logging middleware
//
// This module provides structured logging helpers used throughout
// the application. It wraps the browser console so that:
//   - All logs are consistently formatted
//   - No raw console.log calls exist in application code
//   - Log levels are clearly distinguished
//   - API request/response cycles are traceable
// ============================================================

const LOG_PREFIX = '[AffordMed]';

const LogLevel = {
  INFO: 'INFO',
  WARNING: 'WARNING',
  ERROR: 'ERROR',
  API: 'API',
  NAV: 'NAV',
  ACTION: 'USER_ACTION',
  COMPONENT: 'COMPONENT',
};

function buildEntry(level, message, data) {
  return {
    level,
    message,
    timestamp: new Date().toISOString(),
    ...(data !== undefined && { data }),
  };
}

function emit(level, entry) {
  const tag = `${LOG_PREFIX} [${level}]`;
  switch (level) {
    case LogLevel.ERROR:
      // eslint-disable-next-line no-console
      console.error(tag, entry.message, entry.data ?? '');
      break;
    case LogLevel.WARNING:
      // eslint-disable-next-line no-console
      console.warn(tag, entry.message, entry.data ?? '');
      break;
    default:
      // eslint-disable-next-line no-console
      console.info(tag, entry.message, entry.data ?? '');
  }
}

// ─── Public API ──────────────────────────────────────────────

/**
 * Log an informational message with optional metadata.
 */
export function logInfo(message, data) {
  const entry = buildEntry(LogLevel.INFO, message, data);
  emit(LogLevel.INFO, entry);
}

/**
 * Log a warning — something unexpected but non-fatal.
 */
export function logWarning(message, data) {
  const entry = buildEntry(LogLevel.WARNING, message, data);
  emit(LogLevel.WARNING, entry);
}

/**
 * Log an error — caught exceptions, failed operations.
 */
export function logError(message, data) {
  const entry = buildEntry(LogLevel.ERROR, message, data);
  emit(LogLevel.ERROR, entry);
}

/**
 * Log an outgoing API request.
 */
export function logApiRequest(url, params) {
  const entry = buildEntry(LogLevel.API, `→ REQUEST  ${url}`, { params });
  emit(LogLevel.INFO, entry);
}

/**
 * Log an incoming API response.
 */
export function logApiResponse(url, status, dataSnapshot) {
  const entry = buildEntry(LogLevel.API, `← RESPONSE ${url} [${status}]`, {
    status,
    preview: dataSnapshot,
  });
  emit(LogLevel.INFO, entry);
}

/**
 * Log an API error (network failure, non-2xx response, etc.).
 */
export function logApiError(url, error) {
  const entry = buildEntry(LogLevel.ERROR, `✗ API ERROR ${url}`, {
    message: error?.message,
    status: error?.response?.status,
    data: error?.response?.data,
  });
  emit(LogLevel.ERROR, entry);
}

/**
 * Log a client-side navigation event.
 */
export function logNavigation(from, to) {
  const entry = buildEntry(LogLevel.NAV, `NAVIGATE  ${from} → ${to}`);
  emit(LogLevel.INFO, entry);
}

/**
 * Log a user-initiated action (button click, filter change, etc.).
 */
export function logUserAction(action, data) {
  const entry = buildEntry(LogLevel.ACTION, action, data);
  emit(LogLevel.INFO, entry);
}

/**
 * Log a component-level error (e.g. from an ErrorBoundary).
 */
export function logComponentError(componentName, error, info) {
  const entry = buildEntry(LogLevel.COMPONENT, `Error in <${componentName}>`, {
    error: error?.message,
    componentStack: info?.componentStack,
  });
  emit(LogLevel.ERROR, entry);
}

const logger = {
  logInfo,
  logWarning,
  logError,
  logApiRequest,
  logApiResponse,
  logApiError,
  logNavigation,
  logUserAction,
  logComponentError,
};

export default logger;
