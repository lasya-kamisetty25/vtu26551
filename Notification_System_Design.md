# Notification System Design

## 1. Architecture Overview

The AffordMed Campus Notification Platform is a single-page React application structured around a clean separation of concerns:

```
┌─────────────────────────────────────────────┐
│                  React App                  │
│                                             │
│  ┌──────────┐  ┌────────────┐  ┌─────────┐ │
│  │ Dashboard│  │Notifications│  │Priority │ │
│  │  Page    │  │   Page     │  │  Inbox  │ │
│  └────┬─────┘  └─────┬──────┘  └────┬────┘ │
│       │              │               │      │
│  ┌────▼──────────────▼───────────────▼────┐ │
│  │         NotificationContext            │ │
│  │  (useReducer — single source of truth) │ │
│  └──────────────────┬─────────────────────┘ │
│                     │                       │
│  ┌──────────────────▼─────────────────────┐ │
│  │              API Service               │ │
│  │    (Axios + Request/Response/Error     │ │
│  │           Interceptors)                │ │
│  └──────────────────┬─────────────────────┘ │
│                     │                       │
│  ┌──────────────────▼─────────────────────┐ │
│  │            Logger Middleware           │ │
│  │  (logInfo / logError / logApiRequest…) │ │
│  └────────────────────────────────────────┘ │
└─────────────────────────────────────────────┘
              │
      HTTP GET /notifications
              │
┌─────────────▼─────────────────┐
│  AffordMed Evaluation Service │
│  http://4.224.186.213/...     │
└───────────────────────────────┘
```

---

## 2. Priority Strategy

### Weights

| Type      | Weight |
|-----------|--------|
| Placement | 3      |
| Result    | 2      |
| Event     | 1      |

### Formula

```
priority_score = (type_weight × 10^12) + timestamp_milliseconds
```

**Why 10^12 as the multiplier?**

The current unix timestamp in milliseconds is approximately `1.75 × 10^12`. Multiplying the type weight by `10^12` produces a number of the same order of magnitude but always larger than any possible timestamp difference between two notifications of the same type.

This means:

- A `Placement` notification from 10 years ago **always outranks** a `Result` notification from right now.
- Within the same type, a notification from `17:51:18` outranks one from `09:00:00` on the same day.
- The sort is deterministic and numerically stable.

### Examples

```
Placement (2026-04-22 17:51:18) → score = 3×10¹² + 1745339478000 ≈ 4.745×10¹²
Placement (2026-04-01 09:00:00) → score = 3×10¹² + 1743487200000 ≈ 4.743×10¹²
Result    (2026-04-22 17:51:18) → score = 2×10¹² + 1745339478000 ≈ 3.745×10¹²
Event     (2026-04-22 17:51:18) → score = 1×10¹² + 1745339478000 ≈ 2.745×10¹²
```

Rank order: `Placement Recent > Placement Older > Result Recent > Event Recent` ✓

---

## 3. Data Flow

```
User opens app
     │
     ▼
NotificationProvider mounts
     │
     ├─ Reads localStorage → restores viewedIds (Set<UUID>)
     │
     ▼
Page component mounts (Dashboard / Notifications / Priority Inbox)
     │
     ▼
fetchAll() dispatched
     │
     ▼
api.js → Axios GET /notifications
     │
     ├─ Request interceptor → logApiRequest()
     ├─ Response interceptor → logApiResponse()
     └─ Error interceptor → logApiError() + normalised error object
     │
     ▼
FETCH_SUCCESS dispatched → state.notifications updated
     │
     ▼
Custom hooks derive processed data:
  useNotifications()         → filter + search + sort
  usePriorityNotifications() → priority score + rank annotation
  usePagination()            → page slice
     │
     ▼
Components render NotificationCard list
     │
User clicks a card
     │
     ▼
markAsViewed(id) → MARK_VIEWED reducer action
     │
     ▼
viewedIds Set updated → persisted to localStorage
     │
     ▼
NotificationCard re-renders with isViewed=true (muted appearance)
```

---

## 4. Sorting Logic

The `sortNotifications()` function in `priorityEngine.js` uses a single-pass comparison:

```js
[...notifications].sort((a, b) => {
  const scoreA = calculatePriority(a);  // O(1)
  const scoreB = calculatePriority(b);  // O(1)

  if (scoreB !== scoreA) return scoreB - scoreA;   // descending
  return b.ID.localeCompare(a.ID);                 // stable tiebreaker
});
```

The original array is **never mutated** (spread `[...]` before sort).

---

## 5. Time Complexity

| Operation                        | Complexity   | Notes                                          |
|----------------------------------|--------------|------------------------------------------------|
| `calculatePriority(n)`           | O(1)         | Two lookups + arithmetic                       |
| `sortNotifications(list)`        | O(n log n)   | Standard V8 TimSort                            |
| `getTopNotifications(list, k)`   | O(n log n)   | Full sort then O(k) slice                      |
| Filter by type                   | O(n)         | Single pass                                    |
| Search (message + type)          | O(n × m)     | m = query length; bounded by truncateText      |
| Pagination slice                 | O(k)         | k = page size                                  |
| markAsViewed                     | O(1)         | Set.add()                                      |
| localStorage persist             | O(v)         | v = number of viewed IDs                       |

**Overall page render after a new fetch:** O(n log n) dominated by sort.

---

## 6. Scalability

### Current scale (100–10,000 notifications)
The client-side sort and filter perform well. At 10,000 items, `O(n log n)` ≈ 132,000 comparisons — imperceptible to users.

### At 100,000+ notifications
Recommended improvements:
1. **Server-side pagination** — pass `?page=&limit=` to the API, sort on server.
2. **Server-side filtering** — pass `?notification_type=Placement` to reduce payload.
3. **Cursor-based pagination** — replace page-number pagination with `?after=<timestamp>` for infinite scroll.
4. **Web Worker** — move sort/filter off the main thread for very large datasets.
5. **Virtual list (react-window)** — render only visible DOM nodes.

### State management scaling
- Context API is appropriate for this scale.
- For 10+ pages with complex cross-cutting concerns, migrate to **Zustand** or **Redux Toolkit**.

---

## 7. Future Improvements

| Area                    | Improvement                                                                 |
|-------------------------|-----------------------------------------------------------------------------|
| Real-time updates       | WebSocket / Server-Sent Events for push notifications                       |
| Notification categories | Sub-types (e.g. "Amazon Hiring" under Placement)                           |
| User preferences        | Configurable priority weights per user role                                 |
| Offline support         | Service Worker + IndexedDB cache for offline reads                          |
| Accessibility           | ARIA live regions for new notification announcements                        |
| Analytics               | Track click-through rates per notification type                             |
| Dark mode               | MUI `useColorScheme()` or system-preference detection                       |
| Test coverage           | Jest unit tests for `priorityEngine.js`, React Testing Library for pages    |
| Performance             | `React.memo` on `NotificationCard`, `useMemo` on sort/filter               |
| Error boundary          | Wrap pages in class-based ErrorBoundary using `logComponentError()`         |
