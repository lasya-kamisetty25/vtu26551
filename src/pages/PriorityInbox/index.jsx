import React, { useEffect, useState } from 'react';
import {
  Box,
  Typography,
  Stack,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  Button,
  Chip,
  Divider,
  Alert,
  Tooltip,
} from '@mui/material';
import StarIcon from '@mui/icons-material/Star';
import DoneAllIcon from '@mui/icons-material/DoneAll';
import RefreshIcon from '@mui/icons-material/Refresh';
import EmojiEventsIcon from '@mui/icons-material/EmojiEvents';
import { usePriorityNotifications } from '../../hooks/usePriorityNotifications';
import { useNotificationContext } from '../../context/NotificationContext';
import NotificationCard from '../../components/NotificationCard';
import LoadingSpinner from '../../components/LoadingSpinner';
import ErrorDisplay from '../../components/ErrorDisplay';
import { TOP_N_OPTIONS, DEFAULT_TOP_N } from '../../utils/constants';
import { logInfo, logUserAction } from '../../services/logger';

function PriorityInbox() {
  const [topN, setTopN] = useState(DEFAULT_TOP_N);
  const { fetchAll, markAllAsViewed } = useNotificationContext();

  const { priorityNotifications, loading, error, total, viewedIds, markAsViewed } =
    usePriorityNotifications(topN);

  useEffect(() => {
    logInfo('PriorityInbox mounted');
    fetchAll();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function handleTopNChange(e) {
    const n = Number(e.target.value);
    logUserAction('TOPN_CHANGE', { topN: n });
    setTopN(n);
  }

  function handleMarkAllRead() {
    logUserAction('MARK_ALL_READ_PRIORITY');
    markAllAsViewed();
  }

  const unreadInView = priorityNotifications.filter(
    (n) => !viewedIds.has(n.ID)
  ).length;

  return (
    <Box>
      {/* Header */}
      <Box
        sx={{
          mb: 3,
          display: 'flex',
          alignItems: 'flex-start',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: 2,
        }}
      >
        <Box>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 0.5 }}>
            <StarIcon sx={{ color: 'warning.main', fontSize: 28 }} />
            <Typography variant="h4" fontWeight={800}>
              Priority Inbox
            </Typography>
          </Box>
          <Typography variant="body2" color="text.secondary">
            Showing top {topN} most important notifications out of {total} total.
            {unreadInView > 0 && (
              <Chip
                label={`${unreadInView} unread`}
                color="error"
                size="small"
                sx={{ ml: 1, fontWeight: 700, height: 20, fontSize: '0.7rem' }}
              />
            )}
          </Typography>
        </Box>

        <Box sx={{ display: 'flex', gap: 1.5, flexWrap: 'wrap', alignItems: 'center' }}>
          {/* Top N selector */}
          <FormControl size="small" variant="outlined">
            <InputLabel id="topn-label">Show Top</InputLabel>
            <Select
              id="topn-select"
              labelId="topn-label"
              label="Show Top"
              value={topN}
              onChange={handleTopNChange}
              sx={{ minWidth: 130, borderRadius: 2.5 }}
            >
              {TOP_N_OPTIONS.map((n) => (
                <MenuItem key={n} value={n}>
                  Top {n}
                </MenuItem>
              ))}
            </Select>
          </FormControl>

          <Tooltip title="Mark all visible as read">
            <Button
              id="mark-all-read-btn"
              variant="outlined"
              startIcon={<DoneAllIcon />}
              onClick={handleMarkAllRead}
              disabled={unreadInView === 0}
              sx={{ borderRadius: 2, textTransform: 'none', fontWeight: 600 }}
            >
              Mark All Read
            </Button>
          </Tooltip>

          <Button
            id="priority-refresh-btn"
            variant="outlined"
            startIcon={<RefreshIcon />}
            onClick={() => fetchAll()}
            disabled={loading}
            sx={{ borderRadius: 2, textTransform: 'none', fontWeight: 600 }}
          >
            Refresh
          </Button>
        </Box>
      </Box>

      {/* Info banner */}
      <Alert
        severity="info"
        icon={<EmojiEventsIcon />}
        variant="outlined"
        sx={{
          mb: 3,
          borderRadius: 3,
          borderColor: 'rgba(99, 102, 241, 0.2)',
          bgcolor: 'rgba(99, 102, 241, 0.05)',
          color: 'text.primary',
          '& .MuiAlert-icon': {
            color: 'primary.main',
          },
        }}
      >
        <strong>Priority ranking:</strong>&nbsp; Placement (High) → Result (Medium) → Event (Low).
        Within each type, newer notifications rank higher.
      </Alert>

      <Divider sx={{ mb: 3 }} />

      {/* States */}
      {loading && <LoadingSpinner message="Computing priority rankings…" />}

      {!loading && error && priorityNotifications.length === 0 && (
        <ErrorDisplay
          title="Failed to load priority inbox"
          message={error}
          onRetry={() => fetchAll()}
        />
      )}

      {!loading && error && priorityNotifications.length > 0 && (
        <Alert
          severity="warning"
          variant="outlined"
          sx={{
            mb: 3,
            borderRadius: 3,
            borderColor: 'rgba(251, 146, 60, 0.2)',
            bgcolor: 'rgba(251, 146, 60, 0.05)',
            color: 'text.primary',
            '& .MuiAlert-icon': {
              color: 'warning.main',
            },
          }}
          action={
            <Button
              color="warning"
              size="small"
              onClick={() => fetchAll()}
              disabled={loading}
              sx={{ fontWeight: 700 }}
            >
              Retry
            </Button>
          }
        >
          Offline Mode: Unable to reach the server. Displaying locally saved priorities.
        </Alert>
      )}

      {!loading && (priorityNotifications.length > 0 || !error) && (
        <>
          {priorityNotifications.length === 0 ? (
            <Box
              sx={{
                textAlign: 'center',
                py: 10,
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: 2,
              }}
            >
              <StarIcon sx={{ fontSize: 72, color: 'text.disabled' }} />
              <Typography variant="h6" color="text.secondary" fontWeight={600}>
                Your priority inbox is empty
              </Typography>
              <Typography variant="body2" color="text.disabled">
                No notifications available to rank yet.
              </Typography>
            </Box>
          ) : (
            <Stack spacing={1.5}>
              {priorityNotifications.map((notif) => (
                <NotificationCard
                  key={notif.ID}
                  notification={notif}
                  isViewed={viewedIds.has(notif.ID)}
                  onView={markAsViewed}
                  rank={notif.priorityRank}
                />
              ))}
            </Stack>
          )}
        </>
      )}
    </Box>
  );
}

export default PriorityInbox;
