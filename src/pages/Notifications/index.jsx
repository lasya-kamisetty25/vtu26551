import React, { useEffect, useState } from 'react';
import {
  Box,
  Typography,
  Stack,
  MenuItem,
  Select,
  FormControl,
  InputLabel,
  Button,
  Paper,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  RadioGroup,
  FormControlLabel,
  Radio,
  FormLabel,
  Alert,
} from '@mui/material';
import SortIcon from '@mui/icons-material/Sort';
import FilterListIcon from '@mui/icons-material/FilterList';
import InboxIcon from '@mui/icons-material/Inbox';
import RefreshIcon from '@mui/icons-material/Refresh';
import AddIcon from '@mui/icons-material/Add';
import NotificationCard from '../../components/NotificationCard';
import NotificationFilter from '../../components/NotificationFilter';
import SearchBar from '../../components/SearchBar';
import PaginationControls from '../../components/PaginationControls';
import LoadingSpinner from '../../components/LoadingSpinner';
import ErrorDisplay from '../../components/ErrorDisplay';
import { useNotifications } from '../../hooks/useNotifications';
import { usePagination } from '../../hooks/usePagination';
import { SORT_OPTIONS, DEFAULT_PAGE_SIZE } from '../../utils/constants';
import { logInfo, logUserAction } from '../../services/logger';

const SORT_LABELS = {
  [SORT_OPTIONS.DATE_DESC]: 'Newest First',
  [SORT_OPTIONS.DATE_ASC]: 'Oldest First',
  [SORT_OPTIONS.PRIORITY_DESC]: 'Priority (High → Low)',
  [SORT_OPTIONS.PRIORITY_ASC]: 'Priority (Low → High)',
};

function Notifications() {
  const [pageSize, setPageSize] = useState(DEFAULT_PAGE_SIZE);
  const [open, setOpen] = useState(false);
  const [newType, setNewType] = useState('Placement');
  const [newMessage, setNewMessage] = useState('');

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
  } = useNotifications();

  const {
    paginatedData,
    currentPage,
    totalPages,
    totalItems,
    goToPage,
  } = usePagination(notifications, pageSize);

  function handleSubmit() {
    if (!newMessage.trim()) return;
    addNotification(newType, newMessage.trim());
    setNewMessage('');
    setOpen(false);
  }

  useEffect(() => {
    logInfo('Notifications page mounted');
    fetchAll();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function handleSortChange(e) {
    logUserAction('SORT_CHANGE', { sort: e.target.value });
    setSortOrder(e.target.value);
  }

  function handlePageSizeChange(size) {
    setPageSize(size);
    goToPage(1);
  }

  return (
    <Box>
      {/* Page Header */}
      <Box sx={{ mb: 3, display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', flexWrap: 'wrap', gap: 2 }}>
        <Box>
          <Typography variant="h4" fontWeight={800}>
            All Notifications
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
            {loading ? 'Loading…' : `${totalItems} notification${totalItems !== 1 ? 's' : ''} found`}
          </Typography>
        </Box>
        <Stack direction="row" spacing={1.5}>
          <Button
            id="add-notification-btn"
            variant="contained"
            color="primary"
            startIcon={<AddIcon />}
            onClick={() => setOpen(true)}
            sx={{ borderRadius: 2, textTransform: 'none', fontWeight: 600 }}
          >
            Add Notification
          </Button>
          <Button
            id="refresh-notifications-btn"
            variant="outlined"
            startIcon={<RefreshIcon />}
            onClick={() => fetchAll()}
            disabled={loading}
            sx={{ borderRadius: 2, textTransform: 'none', fontWeight: 600 }}
          >
            Refresh
          </Button>
        </Stack>
      </Box>

      {/* Filters toolbar */}
      <Paper
        elevation={0}
        sx={{
          p: 2.5,
          mb: 3,
          borderRadius: 3,
          border: '1px solid rgba(255, 255, 255, 0.05)',
          background: '#0f1626',
        }}
      >
        <Stack spacing={2}>
          {/* Row 1: Search */}
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <FilterListIcon color="action" />
            <Typography variant="body2" fontWeight={600} color="text.secondary" sx={{ mr: 1 }}>
              Filters
            </Typography>
          </Box>

          <Box
            sx={{
              display: 'flex',
              flexWrap: 'wrap',
              gap: 2,
              alignItems: 'center',
            }}
          >
            {/* Search */}
            <SearchBar
              value={searchQuery}
              onChange={setSearchQuery}
              placeholder="Search by message or type…"
            />

            {/* Type filter */}
            <NotificationFilter value={filter} onChange={setFilter} />

            {/* Sort */}
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <SortIcon color="action" fontSize="small" />
              <FormControl size="small" variant="outlined">
                <InputLabel id="sort-label">Sort</InputLabel>
                <Select
                  id="sort-select"
                  labelId="sort-label"
                  label="Sort"
                  value={sortOrder}
                  onChange={handleSortChange}
                  sx={{ minWidth: 190, borderRadius: 2.5 }}
                >
                  {Object.entries(SORT_LABELS).map(([val, lbl]) => (
                    <MenuItem key={val} value={val}>
                      {lbl}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Box>
          </Box>
        </Stack>
      </Paper>

      {/* States */}
      {loading && <LoadingSpinner message="Fetching notifications…" />}

      {!loading && error && notifications.length === 0 && (
        <ErrorDisplay
          title="Failed to load notifications"
          message={error}
          onRetry={() => fetchAll()}
        />
      )}

      {!loading && error && notifications.length > 0 && (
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
          Offline Mode: Unable to reach the server. Displaying locally saved notifications.
        </Alert>
      )}

      {/* Notification list */}
      {!loading && (notifications.length > 0 || !error) && (
        <>
          {paginatedData.length === 0 ? (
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
              <InboxIcon sx={{ fontSize: 72, color: 'text.disabled' }} />
              <Typography variant="h6" color="text.secondary" fontWeight={600}>
                No notifications found
              </Typography>
              <Typography variant="body2" color="text.disabled">
                Try adjusting your filters or search query.
              </Typography>
              <Button
                variant="outlined"
                onClick={() => {
                  setFilter('All');
                  setSearchQuery('');
                }}
                sx={{ borderRadius: 2, textTransform: 'none' }}
              >
                Clear Filters
              </Button>
            </Box>
          ) : (
            <>
              <Stack spacing={1.5}>
                {paginatedData.map((notif) => (
                  <NotificationCard
                    key={notif.ID}
                    notification={notif}
                    isViewed={viewedIds.has(notif.ID)}
                    onView={markAsViewed}
                  />
                ))}
              </Stack>

              <PaginationControls
                currentPage={currentPage}
                totalPages={totalPages}
                totalItems={totalItems}
                pageSize={pageSize}
                onPageChange={goToPage}
                onPageSizeChange={handlePageSizeChange}
              />
            </>
          )}
        </>
      )}
      {/* Add Notification Dialog */}
      <Dialog
        open={open}
        onClose={() => setOpen(false)}
        maxWidth="sm"
        fullWidth
        PaperProps={{
          sx: {
            borderRadius: 3,
            bgcolor: '#0f1626',
            border: '1px solid rgba(255, 255, 255, 0.05)',
            p: 1.5,
          },
        }}
      >
        <DialogTitle sx={{ fontWeight: 800, fontSize: '1.4rem', color: 'text.primary' }}>
          Create New Notification
        </DialogTitle>
        <DialogContent sx={{ mt: 1 }}>
          <Stack spacing={3}>
            <FormControl component="fieldset">
              <FormLabel component="legend" sx={{ fontWeight: 700, mb: 1, color: 'text.secondary', fontSize: '0.85rem', textTransform: 'uppercase', letterSpacing: 0.5 }}>
                Category / Type
              </FormLabel>
              <RadioGroup
                row
                value={newType}
                onChange={(e) => setNewType(e.target.value)}
              >
                <FormControlLabel
                  value="Placement"
                  control={<Radio size="small" color="error" />}
                  label={<Typography sx={{ fontWeight: 600, fontSize: '0.9rem' }}>Placement</Typography>}
                />
                <FormControlLabel
                  value="Result"
                  control={<Radio size="small" color="warning" />}
                  label={<Typography sx={{ fontWeight: 600, fontSize: '0.9rem' }}>Result</Typography>}
                />
                <FormControlLabel
                  value="Event"
                  control={<Radio size="small" color="info" />}
                  label={<Typography sx={{ fontWeight: 600, fontSize: '0.9rem' }}>Event</Typography>}
                />
              </RadioGroup>
            </FormControl>

            <TextField
              id="new-notification-message"
              label="Notification Message"
              placeholder="Enter details of placement, results, or events..."
              multiline
              rows={3}
              value={newMessage}
              onChange={(e) => setNewMessage(e.target.value)}
              fullWidth
              variant="outlined"
              sx={{
                '& .MuiOutlinedInput-root': {
                  borderRadius: 2.5,
                  bgcolor: 'rgba(255, 255, 255, 0.02)',
                },
              }}
            />
          </Stack>
        </DialogContent>
        <DialogActions sx={{ p: 2, gap: 1 }}>
          <Button
            onClick={() => setOpen(false)}
            variant="outlined"
            sx={{ borderRadius: 2, color: 'text.secondary', borderColor: 'rgba(255,255,255,0.1)' }}
          >
            Cancel
          </Button>
          <Button
            onClick={handleSubmit}
            variant="contained"
            color="primary"
            disabled={!newMessage.trim()}
            sx={{ borderRadius: 2 }}
          >
            Submit
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}

export default Notifications;
