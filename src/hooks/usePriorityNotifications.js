// ============================================================
// usePriorityNotifications — Custom Hook
//
// Returns the top-N priority-ranked notifications, each annotated
// with their computed score and display rank number.
// Recalculates automatically when topN or source data changes.
// ============================================================

import { useMemo } from 'react';
import { useNotificationContext } from '../context/NotificationContext';
import { getAnnotatedTopNotifications } from '../utils/priorityEngine';
import { DEFAULT_TOP_N } from '../utils/constants';
import { logInfo } from '../services/logger';

/**
 * @param {number} [topN] - How many top notifications to return. Defaults to DEFAULT_TOP_N.
 * @returns {{
 *   priorityNotifications: Array,
 *   loading: boolean,
 *   error: string|null,
 *   total: number
 * }}
 */
export function usePriorityNotifications(topN = DEFAULT_TOP_N) {
  const { notifications, loading, error, viewedIds, markAsViewed } =
    useNotificationContext();

  const priorityNotifications = useMemo(() => {
    const ranked = getAnnotatedTopNotifications(notifications, topN);
    logInfo(`Priority inbox computed — top ${topN}`, {
      count: ranked.length,
    });
    return ranked;
  }, [notifications, topN]);

  return {
    priorityNotifications,
    loading,
    error,
    total: notifications.length,
    viewedIds,
    markAsViewed,
  };
}

export default usePriorityNotifications;
