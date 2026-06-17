import React, { useEffect } from 'react';
import {
  Box,
  Grid,
  Typography,
  Divider,
  Stack,
  Button,
  Paper,
  Alert,
} from '@mui/material';
import WorkIcon from '@mui/icons-material/Work';
import AssessmentIcon from '@mui/icons-material/Assessment';
import EventIcon from '@mui/icons-material/Event';
import NotificationsActiveIcon from '@mui/icons-material/NotificationsActive';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import { useNavigate } from 'react-router-dom';
import StatsCard from '../../components/StatsCard';
import NotificationCard from '../../components/NotificationCard';
import LoadingSpinner from '../../components/LoadingSpinner';
import ErrorDisplay from '../../components/ErrorDisplay';
import { useNotifications } from '../../hooks/useNotifications';
import { NOTIFICATION_TYPES, ROUTES } from '../../utils/constants';
import { logInfo } from '../../services/logger';

function Dashboard() {
  const navigate = useNavigate();
  const {
    allNotifications,
    counts,
    loading,
    error,
    fetchAll,
    viewedIds,
    markAsViewed,
  } = useNotifications();

  useEffect(() => {
    logInfo('Dashboard mounted — fetching notifications');
    fetchAll();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Show top 5 most recent for the preview section
  const recentPreview = [...allNotifications]
    .sort((a, b) => new Date(b.Timestamp?.replace(' ', 'T')) - new Date(a.Timestamp?.replace(' ', 'T')))
    .slice(0, 5);

  const now = new Date();
  const greeting =
    now.getHours() < 12
      ? 'Good morning'
      : now.getHours() < 17
      ? 'Good afternoon'
      : 'Good evening';

  const statsCards = [
    {
      label: 'Total Notifications',
      count: counts.total,
      icon: <NotificationsActiveIcon />,
      color: '#6366f1',
      subtitle: `${counts.unread} unread`,
    },
    {
      label: 'Placement',
      count: counts[NOTIFICATION_TYPES.PLACEMENT],
      icon: <WorkIcon />,
      color: '#f43f5e',
      subtitle: 'High priority',
    },
    {
      label: 'Result',
      count: counts[NOTIFICATION_TYPES.RESULT],
      icon: <AssessmentIcon />,
      color: '#fb923c',
      subtitle: 'Medium priority',
    },
    {
      label: 'Event',
      count: counts[NOTIFICATION_TYPES.EVENT],
      icon: <EventIcon />,
      color: '#38bdf8',
      subtitle: 'Low priority',
    },
  ];

  return (
    <Box>
      {/* Header */}
      <Box sx={{ mb: 4 }}>
        <Typography variant="h4" fontWeight={800} color="text.primary">
          {greeting} 👋
        </Typography>
        <Typography variant="body1" color="text.secondary" sx={{ mt: 0.5 }}>
          Here's what's happening on campus today —{' '}
          {now.toLocaleDateString('en-IN', {
            weekday: 'long',
            day: 'numeric',
            month: 'long',
            year: 'numeric',
          })}
        </Typography>
      </Box>

      {/* Stats Cards */}
      <Grid container spacing={3} sx={{ mb: 5 }}>
        {statsCards.map((card) => (
          <Grid item xs={12} sm={6} lg={3} key={card.label}>
            <StatsCard
              count={card.count}
              label={card.label}
              icon={card.icon}
              color={card.color}
              subtitle={card.subtitle}
            />
          </Grid>
        ))}
      </Grid>

      {/* Recent Notifications Preview */}
      <Paper
        elevation={0}
        sx={{
          borderRadius: 3,
          border: '1px solid rgba(255, 255, 255, 0.05)',
          background: '#0f1626',
          p: 3,
        }}
      >
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            mb: 2,
          }}
        >
          <Box>
            <Typography variant="h6" fontWeight={700}>
              Recent Notifications
            </Typography>
            <Typography variant="caption" color="text.secondary">
              5 most recent across all types
            </Typography>
          </Box>
          <Button
            id="view-all-btn"
            variant="outlined"
            size="small"
            endIcon={<ArrowForwardIcon />}
            onClick={() => navigate(ROUTES.NOTIFICATIONS)}
            sx={{ borderRadius: 2, textTransform: 'none', fontWeight: 600 }}
          >
            View All
          </Button>
        </Box>

        <Divider sx={{ mb: 2 }} />

        {loading && <LoadingSpinner message="Loading recent notifications…" />}

        {!loading && error && recentPreview.length === 0 && (
          <ErrorDisplay message={error} onRetry={() => fetchAll()} />
        )}

        {!loading && error && recentPreview.length > 0 && (
          <Alert
            severity="warning"
            variant="outlined"
            sx={{ mb: 2, borderRadius: 2 }}
            action={
              <Button color="inherit" size="small" onClick={() => fetchAll()}>
                Retry
              </Button>
            }
          >
            {error} (Showing offline preview)
          </Alert>
        )}

        {!loading && (recentPreview.length > 0 || !error) && (
          <>
            {recentPreview.length === 0 ? (
              <Box sx={{ textAlign: 'center', py: 5 }}>
                <NotificationsActiveIcon
                  sx={{ fontSize: 56, color: 'text.disabled', mb: 1 }}
                />
                <Typography color="text.secondary">
                  No notifications yet. Check back soon!
                </Typography>
              </Box>
            ) : (
              <Stack spacing={1.5}>
                {recentPreview.map((notif) => (
                  <NotificationCard
                    key={notif.ID}
                    notification={notif}
                    isViewed={viewedIds.has(notif.ID)}
                    onView={markAsViewed}
                  />
                ))}
              </Stack>
            )}
          </>
        )}
      </Paper>
    </Box>
  );
}

export default Dashboard;
