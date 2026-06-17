// ============================================================
// NotificationContext
//
// Global state container for the entire notification system.
// Responsibilities:
//   - Fetch & cache all notifications
//   - Track which notifications have been viewed (localStorage)
//   - Manage active type filter and search query
//   - Expose actions to child components via context
// ============================================================

import React, {
  createContext,
  useContext,
  useCallback,
  useEffect,
  useReducer,
} from 'react';

import { fetchNotifications } from '../services/api';
import { logInfo, logError, logUserAction, logWarning } from '../services/logger';
import {
  VIEWED_IDS_STORAGE_KEY,
  FILTER_ALL,
  SORT_OPTIONS,
} from '../utils/constants';

// ─── Initial State ────────────────────────────────────────────

const initialState = {
  notifications: [],     // combined raw + custom list
  customNotifications: [], // custom notifications created locally
  loading: false,
  error: null,
  viewedIds: new Set(),  // Set<string> of viewed notification IDs
  filter: FILTER_ALL,    // active type filter
  searchQuery: '',
  sortOrder: SORT_OPTIONS.DATE_DESC,
  lastFetched: null,
};

// ─── Action Types ─────────────────────────────────────────────

const Actions = {
  FETCH_START: 'FETCH_START',
  FETCH_SUCCESS: 'FETCH_SUCCESS',
  FETCH_ERROR: 'FETCH_ERROR',
  MARK_VIEWED: 'MARK_VIEWED',
  MARK_ALL_VIEWED: 'MARK_ALL_VIEWED',
  SET_FILTER: 'SET_FILTER',
  SET_SEARCH: 'SET_SEARCH',
  SET_SORT: 'SET_SORT',
  LOAD_VIEWED_IDS: 'LOAD_VIEWED_IDS',
  ADD_NOTIFICATION: 'ADD_NOTIFICATION',
  LOAD_CUSTOM_NOTIFICATIONS: 'LOAD_CUSTOM_NOTIFICATIONS',
};

// ─── Reducer ─────────────────────────────────────────────────

function reducer(state, action) {
  switch (action.type) {
    case Actions.FETCH_START:
      return { ...state, loading: true, error: null };

    case Actions.FETCH_SUCCESS:
      return {
        ...state,
        loading: false,
        notifications: [...state.customNotifications, ...action.payload],
        lastFetched: new Date().toISOString(),
        error: null,
      };

    case Actions.FETCH_ERROR:
      return { ...state, loading: false, error: action.payload };

    case Actions.MARK_VIEWED: {
      const updated = new Set(state.viewedIds);
      updated.add(action.payload);
      return { ...state, viewedIds: updated };
    }

    case Actions.MARK_ALL_VIEWED: {
      const allIds = new Set(state.notifications.map((n) => n.ID));
      return { ...state, viewedIds: allIds };
    }

    case Actions.SET_FILTER:
      return { ...state, filter: action.payload };

    case Actions.SET_SEARCH:
      return { ...state, searchQuery: action.payload };

    case Actions.SET_SORT:
      return { ...state, sortOrder: action.payload };

    case Actions.LOAD_VIEWED_IDS:
      return { ...state, viewedIds: new Set(action.payload) };

    case Actions.ADD_NOTIFICATION: {
      const updatedCustom = [action.payload, ...state.customNotifications];
      const rawNotifications = state.notifications.filter(
        (n) => !state.customNotifications.some((c) => c.ID === n.ID)
      );
      return {
        ...state,
        customNotifications: updatedCustom,
        notifications: [...updatedCustom, ...rawNotifications],
      };
    }

    case Actions.LOAD_CUSTOM_NOTIFICATIONS: {
      const custom = action.payload;
      const rawNotifications = state.notifications.filter(
        (n) => !custom.some((c) => c.ID === n.ID)
      );
      return {
        ...state,
        customNotifications: custom,
        notifications: [...custom, ...rawNotifications],
      };
    }

    default:
      logWarning('NotificationContext: unknown action type', action.type);
      return state;
  }
}

// ─── Context ─────────────────────────────────────────────────

const NotificationContext = createContext(null);

// ─── Provider ────────────────────────────────────────────────

export function NotificationProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, initialState);

  // Hydrate viewedIds and customNotifications from localStorage on mount
  useEffect(() => {
    try {
      const stored = localStorage.getItem(VIEWED_IDS_STORAGE_KEY);
      if (stored) {
        const ids = JSON.parse(stored);
        if (Array.isArray(ids)) {
          dispatch({ type: Actions.LOAD_VIEWED_IDS, payload: ids });
          logInfo('Loaded viewed IDs from localStorage', { count: ids.length });
        }
      }

      const storedCustom = localStorage.getItem('affordmed_custom_notifications');
      if (storedCustom) {
        const custom = JSON.parse(storedCustom);
        if (Array.isArray(custom)) {
          dispatch({ type: Actions.LOAD_CUSTOM_NOTIFICATIONS, payload: custom });
          logInfo('Loaded custom notifications from localStorage', { count: custom.length });
        }
      }
    } catch (err) {
      logError('Failed to load from localStorage', err);
    }
  }, []);

  // Persist viewedIds to localStorage whenever they change
  useEffect(() => {
    try {
      localStorage.setItem(
        VIEWED_IDS_STORAGE_KEY,
        JSON.stringify([...state.viewedIds])
      );
    } catch (err) {
      logError('Failed to persist viewedIds to localStorage', err);
    }
  }, [state.viewedIds]);

  // Persist customNotifications to localStorage when they change
  useEffect(() => {
    try {
      localStorage.setItem(
        'affordmed_custom_notifications',
        JSON.stringify(state.customNotifications)
      );
    } catch (err) {
      logError('Failed to persist customNotifications', err);
    }
  }, [state.customNotifications]);

  // ─── Actions ───────────────────────────────────────────────

  const fetchAll = useCallback(async (params = {}) => {
    logInfo('Fetching all notifications', params);
    dispatch({ type: Actions.FETCH_START });
    try {
      const data = await fetchNotifications(params);
      dispatch({ type: Actions.FETCH_SUCCESS, payload: data });
      logInfo('Notifications fetched successfully', { count: data.length });
    } catch (err) {
      const message =
        err?.message || 'Failed to load notifications. Please try again.';
      dispatch({ type: Actions.FETCH_ERROR, payload: message });
      logError('fetchAll failed', err);
    }
  }, []);

  const markAsViewed = useCallback((id) => {
    logUserAction('MARK_VIEWED', { id });
    dispatch({ type: Actions.MARK_VIEWED, payload: id });
  }, []);

  const markAllAsViewed = useCallback(() => {
    logUserAction('MARK_ALL_VIEWED');
    dispatch({ type: Actions.MARK_ALL_VIEWED });
  }, []);

  const setFilter = useCallback((filter) => {
    logUserAction('SET_FILTER', { filter });
    dispatch({ type: Actions.SET_FILTER, payload: filter });
  }, []);

  const setSearchQuery = useCallback((query) => {
    dispatch({ type: Actions.SET_SEARCH, payload: query });
  }, []);

  const setSortOrder = useCallback((order) => {
    logUserAction('SET_SORT', { order });
    dispatch({ type: Actions.SET_SORT, payload: order });
  }, []);

  const addNotification = useCallback((type, message) => {
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const day = String(now.getDate()).padStart(2, '0');
    const hours = String(now.getHours()).padStart(2, '0');
    const minutes = String(now.getMinutes()).padStart(2, '0');
    const seconds = String(now.getSeconds()).padStart(2, '0');
    const localTimestamp = `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`;

    const newNotif = {
      ID: `local-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      Type: type,
      Message: message,
      Timestamp: localTimestamp,
    };
    logUserAction('ADD_NOTIFICATION', { type, message });
    dispatch({ type: Actions.ADD_NOTIFICATION, payload: newNotif });
  }, []);

  const value = {
    ...state,
    fetchAll,
    markAsViewed,
    markAllAsViewed,
    setFilter,
    setSearchQuery,
    setSortOrder,
    addNotification,
  };

  return (
    <NotificationContext.Provider value={value}>
      {children}
    </NotificationContext.Provider>
  );
}

// ─── Consumer Hook ────────────────────────────────────────────

export function useNotificationContext() {
  const ctx = useContext(NotificationContext);
  if (!ctx) {
    throw new Error(
      'useNotificationContext must be used within a NotificationProvider'
    );
  }
  return ctx;
}

export default NotificationContext;
