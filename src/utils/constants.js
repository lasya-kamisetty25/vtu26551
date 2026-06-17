// ============================================================
// Application-wide constants
// All magic numbers and configuration strings live here.
// ============================================================

export const BASE_URL = 'http://4.224.186.213/evaluation-service';

export const ROUTES = {
  DASHBOARD: '/',
  NOTIFICATIONS: '/notifications',
  PRIORITY: '/priority',
};

export const NOTIFICATION_TYPES = {
  PLACEMENT: 'Placement',
  RESULT: 'Result',
  EVENT: 'Event',
};

// Priority weights — Placement is most critical
export const PRIORITY_WEIGHTS = {
  [NOTIFICATION_TYPES.PLACEMENT]: 3,
  [NOTIFICATION_TYPES.RESULT]: 2,
  [NOTIFICATION_TYPES.EVENT]: 1,
};

export const TOP_N_OPTIONS = [10, 15, 20];

export const DEFAULT_TOP_N = 10;

export const DEFAULT_PAGE_SIZE = 10;

export const PAGINATION_OPTIONS = [10, 20, 50];

export const VIEWED_IDS_STORAGE_KEY = 'affordmed_viewed_notification_ids';

export const FILTER_ALL = 'All';

export const SORT_OPTIONS = {
  DATE_DESC: 'date_desc',
  DATE_ASC: 'date_asc',
  PRIORITY_DESC: 'priority_desc',
  PRIORITY_ASC: 'priority_asc',
};

export const TYPE_COLORS = {
  [NOTIFICATION_TYPES.PLACEMENT]: {
    main: '#f43f5e',
    light: 'rgba(244, 63, 94, 0.08)',
    dark: '#be123c',
    chip: 'error',
  },
  [NOTIFICATION_TYPES.RESULT]: {
    main: '#fb923c',
    light: 'rgba(251, 146, 60, 0.08)',
    dark: '#c2410c',
    chip: 'warning',
  },
  [NOTIFICATION_TYPES.EVENT]: {
    main: '#38bdf8',
    light: 'rgba(56, 189, 248, 0.08)',
    dark: '#0369a1',
    chip: 'info',
  },
};

export const PRIORITY_LABELS = {
  3: 'High Priority',
  2: 'Medium Priority',
  1: 'Low Priority',
};
