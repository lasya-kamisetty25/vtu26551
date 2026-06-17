// ============================================================
// useNotifications — Custom Hook
//
// Derives the filtered + searched notification list from context.
// Keeps filtering logic out of page components.
// ============================================================

import { useMemo } from 'react';
import { useNotificationContext } from '../context/NotificationContext';
import { FILTER_ALL, SORT_OPTIONS, NOTIFICATION_TYPES } from '../utils/constants';
import { matchesSearch, parseTimestampMs } from '../utils/helpers';
import { calculatePriority } from '../utils/priorityEngine';
import { logInfo } from '../services/logger';

export function useNotifications() {
  const {
    notifications,
    loading,
    error,
    filter,
    searchQuery,
    sortOrder,
    viewedIds,
    fetchAll,
    markAsViewed,
    setFilter,
    setSearchQuery,
    setSortOrder,
    addNotification,
  } = useNotificationContext();

  // Derive filtered + sorted list
  const processedNotifications = useMemo(() => {
    let result = [...notifications];

    // Step 1: Apply type filter
    if (filter && filter !== FILTER_ALL) {
      result = result.filter((n) => n.Type === filter);
    }

    // Step 2: Apply search query
    if (searchQuery && searchQuery.trim()) {
      result = result.filter((n) => matchesSearch(n, searchQuery));
    }

    // Step 3: Apply sort
    result.sort((a, b) => {
      switch (sortOrder) {
        case SORT_OPTIONS.DATE_ASC:
          return parseTimestampMs(a.Timestamp) - parseTimestampMs(b.Timestamp);
        case SORT_OPTIONS.DATE_DESC:
          return parseTimestampMs(b.Timestamp) - parseTimestampMs(a.Timestamp);
        case SORT_OPTIONS.PRIORITY_DESC:
          return calculatePriority(b) - calculatePriority(a);
        case SORT_OPTIONS.PRIORITY_ASC:
          return calculatePriority(a) - calculatePriority(b);
        default:
          return parseTimestampMs(b.Timestamp) - parseTimestampMs(a.Timestamp);
      }
    });

    return result;
  }, [notifications, filter, searchQuery, sortOrder]);

  // Counts per type — always computed from the full list
  const counts = useMemo(() => {
    const base = {
      total: notifications.length,
      [NOTIFICATION_TYPES.PLACEMENT]: 0,
      [NOTIFICATION_TYPES.RESULT]: 0,
      [NOTIFICATION_TYPES.EVENT]: 0,
      unread: 0,
    };
    notifications.forEach((n) => {
      if (base[n.Type] !== undefined) base[n.Type]++;
      if (!viewedIds.has(n.ID)) base.unread++;
    });
    logInfo('Notification counts computed', base);
    return base;
  }, [notifications, viewedIds]);

  return {
    notifications: processedNotifications,
    allNotifications: notifications,
    counts,
    loading,
    error,
    filter,
    searchQuery,
    sortOrder,
    viewedIds,
    fetchAll,
    markAsViewed,
    setFilter,
    setSearchQuery,
    setSortOrder,
    addNotification,
  };
}

export default useNotifications;
