# AffordMed Campus Notification Platform

> A production-grade React.js application for the AffordMed Campus Hiring Evaluation.
> Students receive real-time notifications for Placement, Result, and Event categories with an intelligent Priority Inbox.

---

## Table of Contents

1. [Tech Stack](#tech-stack)
2. [Folder Structure](#folder-structure)
3. [Installation Guide](#installation-guide)
4. [Running the App](#running-the-app)
5. [Features](#features)
6. [Screenshots Checklist](#screenshots-checklist)
7. [Testing Instructions](#testing-instructions)
8. [Git Commit Sequence](#git-commit-sequence)
9. [API Reference](#api-reference)
10. [Priority Algorithm](#priority-algorithm)

---

## Tech Stack

| Concern           | Technology                    |
|-------------------|-------------------------------|
| Framework         | React.js 18                   |
| Language          | JavaScript (ES2020+)          |
| UI Library        | Material UI v5                |
| HTTP Client       | Axios                         |
| Routing           | React Router DOM v6           |
| State Management  | Context API + useReducer      |
| Persistence       | localStorage                  |
| Logging           | Custom middleware (logger.js) |
| Fonts             | Inter (Google Fonts)          |

---

## Folder Structure

```
src/
├── components/
│   ├── NotificationCard/index.jsx    # Main notification list item
│   ├── PriorityBadge/index.jsx       # Color-coded priority chip
│   ├── NotificationFilter/index.jsx  # Type filter toggle buttons
│   ├── SearchBar/index.jsx           # Debounced search input
│   ├── StatsCard/index.jsx           # Dashboard metric card
│   ├── LoadingSpinner/index.jsx      # Centered loading indicator
│   ├── PaginationControls/index.jsx  # MUI Pagination wrapper
│   └── ErrorDisplay/index.jsx        # Error + retry display
│
├── pages/
│   ├── Dashboard/index.jsx           # Route: /
│   ├── Notifications/index.jsx       # Route: /notifications
│   └── PriorityInbox/index.jsx       # Route: /priority
│
├── hooks/
│   ├── useNotifications.js           # Filtered + sorted notification list
│   ├── usePriorityNotifications.js   # Top-N priority-ranked list
│   └── usePagination.js              # Generic pagination hook
│
├── services/
│   ├── api.js                        # Axios instance + interceptors
│   └── logger.js                     # Logging middleware
│
├── context/
│   └── NotificationContext.js        # Global state (useReducer)
│
├── utils/
│   ├── priorityEngine.js             # Priority algorithm
│   ├── constants.js                  # App-wide constants
│   └── helpers.js                    # Pure utility functions
│
├── layouts/
│   └── MainLayout.js                 # AppBar + responsive Drawer
│
├── routes/
│   └── AppRoutes.js                  # React Router v6 routes
│
├── App.js                            # ThemeProvider + root providers
└── index.js                          # React 18 entry point
```

---

## Installation Guide

### Prerequisites

- Node.js >= 16.x
- npm >= 8.x

### Steps

```bash
# 1. Clone or navigate to the project directory
cd afford

# 2. Install all dependencies
npm install

# 3. Start the development server
npm start
```

The app will open automatically at **http://localhost:3000**

---

## Running the App

```bash
# Development server (hot reload)
npm start

# Production build
npm run build

# Run tests
npm test
```

---

## Features

### Dashboard (`/`)
- Greeting with current date and time
- 4 stats cards: Total, Placement, Result, Event counts
- Unread count badge in sidebar and AppBar
- Recent Notifications preview (top 5 by date)

### All Notifications (`/notifications`)
- Full paginated notification list
- Debounced search (searches message + type)
- Type filter: All / Placement / Result / Event
- Sort by: Newest First / Oldest First / Priority High→Low / Priority Low→High
- Configurable page size (10 / 20 / 50)
- Loading, error (with retry), and empty states

### Priority Inbox (`/priority`)
- Dynamic Top N selector: Top 10 / Top 15 / Top 20
- Ranked by: Type weight (Placement > Result > Event) then recency
- Priority rank badge on each card (#1, #2, …)
- Mark All Read button
- Unread highlight (colored left border + blue dot)

### Viewed / Unread System
- Click any card to mark it as read
- Unread: highlighted border, colored background, blue dot
- Read: muted appearance
- Persisted in `localStorage` — survives page refresh

---

## Screenshots Checklist

Take screenshots of the following to demonstrate all features:

- [ ] **Dashboard** — all 4 stats cards filled with data
- [ ] **Dashboard** — Recent Notifications preview section
- [ ] **All Notifications** — full list with search bar and filter visible
- [ ] **All Notifications** — type filter active (e.g. Placement only)
- [ ] **All Notifications** — search query active with filtered results
- [ ] **All Notifications** — pagination controls at bottom
- [ ] **All Notifications** — empty state (apply impossible filter)
- [ ] **All Notifications** — loading state (briefly visible on slow connection)
- [ ] **Priority Inbox** — Top 10 ranked list with #1 badge visible
- [ ] **Priority Inbox** — Top 15 selected from dropdown
- [ ] **Priority Inbox** — Top 20 selected from dropdown
- [ ] **Priority Inbox** — Unread notifications highlighted
- [ ] **Priority Inbox** — After clicking a card (card goes muted/read)
- [ ] **Sidebar** — unread badge count visible on nav items
- [ ] **Mobile view** — hamburger menu and temporary drawer (DevTools → Mobile)
- [ ] **Browser DevTools Console** — Logger middleware output visible

---

## Testing Instructions

### Manual Testing Flow

1. **Start the app:** `npm start` → http://localhost:3000

2. **Dashboard:**
   - Verify all 4 stats cards show numbers
   - Check greeting changes based on time of day

3. **All Notifications:**
   - Type in Search bar → list filters within 350ms
   - Click Placement filter → only Placement cards shown
   - Change Sort to "Priority (High → Low)" → Placement cards appear first
   - Change page size to 20 → more cards per page
   - Click Next page / Previous page

4. **Priority Inbox:**
   - Change dropdown from Top 10 → Top 15 → 5 more cards appear
   - Verify rank #1 is a Placement notification (if any exist)
   - Click a card → card becomes muted (read state)
   - Refresh page → card stays muted (localStorage persisted)
   - Click "Mark All Read" → all cards become muted

5. **Error state:**
   - Disconnect WiFi or block the API URL in DevTools
   - Refresh the page → Error display with Retry button shown
   - Reconnect and click Retry → data loads

6. **Logger verification:**
   - Open DevTools → Console
   - Filter by `[AffordMed]`
   - Should see: API request logs, response logs, navigation logs, user action logs

7. **Responsive design:**
   - Open DevTools → Toggle device toolbar (Ctrl+Shift+M)
   - Select "iPhone SE" → sidebar should be hidden, hamburger visible
   - Tap hamburger → drawer slides in from left

---

## Git Commit Sequence

```bash
git init
git add .
git commit -m "chore: bootstrap CRA project and install dependencies"

git add src/utils/constants.js src/utils/helpers.js src/utils/priorityEngine.js
git commit -m "feat(utils): add constants, helpers, and priority engine"

git add src/services/logger.js src/services/api.js
git commit -m "feat(services): add logging middleware and Axios API layer"

git add src/context/NotificationContext.js
git commit -m "feat(context): add NotificationContext with useReducer state management"

git add src/hooks/
git commit -m "feat(hooks): add useNotifications, usePriorityNotifications, usePagination"

git add src/components/
git commit -m "feat(components): add all reusable UI components"

git add src/layouts/MainLayout.js src/routes/AppRoutes.js
git commit -m "feat(layout): add responsive MainLayout with AppBar and Drawer"

git add src/pages/
git commit -m "feat(pages): add Dashboard, Notifications, and PriorityInbox pages"

git add src/App.js src/index.js public/index.html
git commit -m "feat(app): wire up ThemeProvider, providers, and entry point"

git add Notification_System_Design.md README.md
git commit -m "docs: add system design document and README"
```

---

## API Reference

### Base URL
```
http://4.224.186.213/evaluation-service
```

### GET `/notifications`

Fetch all campus notifications.

**Query Parameters:**

| Parameter           | Type   | Description              |
|---------------------|--------|--------------------------|
| `page`              | number | Page number (1-based)    |
| `limit`             | number | Items per page           |
| `notification_type` | string | Filter: Placement/Result/Event |

**Response Shape:**
```json
[
  {
    "ID": "uuid-string",
    "Type": "Placement",
    "Message": "Amazon is hiring from campus",
    "Timestamp": "2026-04-22 17:51:18"
  }
]
```

---

## Priority Algorithm

```
priority_score = (type_weight × 1,000,000,000,000) + timestamp_ms

type_weight:  Placement=3  |  Result=2  |  Event=1

timestamp_ms: Date.parse(notification.Timestamp)
```

The large multiplier (10¹²) guarantees type weight always dominates over any timestamp difference. Within the same type, newer timestamps produce higher scores.

**Time Complexity:** O(n log n) sort, O(1) per-item score calculation.

---

*Built for AffordMed Campus Hiring Evaluation — June 2026*
