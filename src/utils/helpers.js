// ============================================================
// General helper / utility functions
// Pure functions — no side effects, no external dependencies
// ============================================================

import { NOTIFICATION_TYPES, PRIORITY_WEIGHTS, TYPE_COLORS } from './constants';

/**
 * Format an ISO-like timestamp string into a human-readable local date/time.
 * Handles both "2026-04-22 17:51:18" and ISO 8601 formats.
 */
export function formatTimestamp(raw) {
  if (!raw) return 'Unknown date';
  // Replace space separator with 'T' so Date can parse it consistently
  const normalized = raw.replace(' ', 'T');
  const date = new Date(normalized);
  if (isNaN(date.getTime())) return raw;

  return date.toLocaleString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  });
}

/**
 * Returns the unix timestamp in milliseconds from a raw timestamp string.
 * Used by the priority engine for recency comparison.
 */
export function parseTimestampMs(raw) {
  if (!raw) return 0;
  return new Date(raw.replace(' ', 'T')).getTime() || 0;
}

/**
 * Returns the MUI color config for a given notification type.
 * Falls back to a neutral palette if the type is unrecognised.
 */
export function getTypeColor(type) {
  return (
    TYPE_COLORS[type] || {
      main: '#757575',
      light: '#f5f5f5',
      dark: '#424242',
      chip: 'default',
    }
  );
}

/**
 * Returns the MUI icon name string for a notification type.
 * Callers import the icon themselves; this just maps the string.
 */
export function getTypeIconName(type) {
  switch (type) {
    case NOTIFICATION_TYPES.PLACEMENT:
      return 'Work';
    case NOTIFICATION_TYPES.RESULT:
      return 'Assessment';
    case NOTIFICATION_TYPES.EVENT:
      return 'Event';
    default:
      return 'Notifications';
  }
}

/**
 * Truncate a long string and append ellipsis.
 */
export function truncateText(text, maxLength = 120) {
  if (!text || text.length <= maxLength) return text;
  return text.slice(0, maxLength).trimEnd() + '…';
}

/**
 * Returns a relative time label (e.g. "2 hours ago") for a raw timestamp.
 */
export function getRelativeTime(raw) {
  if (!raw) return '';
  const date = new Date(raw.replace(' ', 'T'));
  if (isNaN(date.getTime())) return '';

  const diffMs = Date.now() - date.getTime();
  const diffSec = Math.floor(diffMs / 1000);
  const diffMin = Math.floor(diffSec / 60);
  const diffHr = Math.floor(diffMin / 60);
  const diffDay = Math.floor(diffHr / 24);

  if (diffSec < 60) return 'Just now';
  if (diffMin < 60) return `${diffMin} min ago`;
  if (diffHr < 24) return `${diffHr} hr ago`;
  if (diffDay < 7) return `${diffDay} day${diffDay !== 1 ? 's' : ''} ago`;
  return formatTimestamp(raw);
}

/**
 * Group an array of notifications by their Type field.
 * Returns { Placement: [...], Result: [...], Event: [...] }
 */
export function groupByType(notifications) {
  return notifications.reduce(
    (acc, notif) => {
      const key = notif.Type || 'Unknown';
      if (!acc[key]) acc[key] = [];
      acc[key].push(notif);
      return acc;
    },
    {}
  );
}

/**
 * Returns whether a notification matches the given search query
 * (checks message and type, case-insensitive).
 */
export function matchesSearch(notification, query) {
  if (!query || !query.trim()) return true;
  const q = query.toLowerCase();
  return (
    (notification.Message || '').toLowerCase().includes(q) ||
    (notification.Type || '').toLowerCase().includes(q)
  );
}

/**
 * Returns the numeric weight for a notification type.
 */
export function getTypeWeight(type) {
  return PRIORITY_WEIGHTS[type] || 0;
}
