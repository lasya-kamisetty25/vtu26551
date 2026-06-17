// ============================================================
// Priority Engine
// Encapsulates all priority-calculation logic for notifications.
//
// Algorithm:
//   priority_score = (type_weight × 10^12) + timestamp_ms
//
// type_weight (from constants):
//   Placement = 3  (highest)
//   Result    = 2
//   Event     = 1  (lowest)
//
// Multiplying by 10^12 ensures the type weight dominates over
// any timestamp difference. Within the same type, a more recent
// notification always ranks higher.
//
// Time Complexity:
//   calculatePriority  → O(1)
//   sortNotifications  → O(n log n)
//   getTopNotifications → O(n log n) then O(k) slice
// ============================================================

import { PRIORITY_WEIGHTS } from './constants';
import { parseTimestampMs } from './helpers';

const TYPE_WEIGHT_MULTIPLIER = 1_000_000_000_000; // 10^12

/**
 * Calculate a numeric priority score for a single notification.
 *
 * @param {Object} notification - A notification object with Type and Timestamp.
 * @returns {number} A score where higher = more important.
 */
export function calculatePriority(notification) {
  const typeWeight = PRIORITY_WEIGHTS[notification.Type] || 0;
  const timestampMs = parseTimestampMs(notification.Timestamp);
  return typeWeight * TYPE_WEIGHT_MULTIPLIER + timestampMs;
}

/**
 * Sort an array of notifications by priority (descending — highest first).
 * Returns a NEW array; does not mutate the input.
 *
 * @param {Array} notifications - Array of notification objects.
 * @returns {Array} Sorted notifications array.
 */
export function sortNotifications(notifications) {
  if (!Array.isArray(notifications) || notifications.length === 0) return [];

  return [...notifications].sort((a, b) => {
    const scoreA = calculatePriority(a);
    const scoreB = calculatePriority(b);

    // Primary: higher score first
    if (scoreB !== scoreA) return scoreB - scoreA;

    // Tiebreaker: lexicographic ID to guarantee stable ordering
    return (b.ID || '').localeCompare(a.ID || '');
  });
}

/**
 * Return the top N notifications by priority.
 * Efficiently handles newly arriving notifications by re-sorting the full list.
 *
 * @param {Array} notifications - Array of notification objects.
 * @param {number} [topN=10] - Number of top notifications to return.
 * @returns {Array} Up to topN notifications, sorted by priority desc.
 */
export function getTopNotifications(notifications, topN = 10) {
  if (!Array.isArray(notifications) || notifications.length === 0) return [];

  const n = Math.max(1, Math.floor(topN)); // guard against bad input
  return sortNotifications(notifications).slice(0, n);
}

/**
 * Attach a computed `priorityScore` and `priorityRank` field to each notification.
 * Useful for rendering rank badges in the Priority Inbox.
 *
 * @param {Array} notifications - Raw notifications.
 * @param {number} [topN=10] - How many to include.
 * @returns {Array} Annotated notifications with `priorityScore` and `priorityRank`.
 */
export function getAnnotatedTopNotifications(notifications, topN = 10) {
  const sorted = getTopNotifications(notifications, topN);
  return sorted.map((notif, index) => ({
    ...notif,
    priorityScore: calculatePriority(notif),
    priorityRank: index + 1,
  }));
}
