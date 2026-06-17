import React from 'react';
import {
  Box,
  ToggleButtonGroup,
  ToggleButton,
  Typography,
} from '@mui/material';
import WorkIcon from '@mui/icons-material/Work';
import AssessmentIcon from '@mui/icons-material/Assessment';
import EventIcon from '@mui/icons-material/Event';
import AllInboxIcon from '@mui/icons-material/AllInbox';
import { NOTIFICATION_TYPES, FILTER_ALL } from '../../utils/constants';
import { logUserAction } from '../../services/logger';

const filterOptions = [
  { value: FILTER_ALL, label: 'All', icon: <AllInboxIcon fontSize="small" /> },
  {
    value: NOTIFICATION_TYPES.PLACEMENT,
    label: 'Placement',
    icon: <WorkIcon fontSize="small" />,
  },
  {
    value: NOTIFICATION_TYPES.RESULT,
    label: 'Result',
    icon: <AssessmentIcon fontSize="small" />,
  },
  {
    value: NOTIFICATION_TYPES.EVENT,
    label: 'Event',
    icon: <EventIcon fontSize="small" />,
  },
];

/**
 * Type-filter toggle button group.
 *
 * @param {string}   value    - Active filter value
 * @param {function} onChange - Called with the new filter value
 */
function NotificationFilter({ value = FILTER_ALL, onChange }) {
  function handleChange(_, newValue) {
    // ToggleButtonGroup returns null if the active button is clicked again — ignore
    if (!newValue) return;
    logUserAction('FILTER_CHANGE', { filter: newValue });
    if (onChange) onChange(newValue);
  }

  return (
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexWrap: 'wrap' }}>
      <Typography
        variant="caption"
        color="text.secondary"
        fontWeight={600}
        sx={{ mr: 0.5 }}
      >
        Filter:
      </Typography>
      <ToggleButtonGroup
        value={value}
        exclusive
        onChange={handleChange}
        aria-label="notification type filter"
        size="small"
        sx={{
          bgcolor: 'rgba(255, 255, 255, 0.02)',
          borderRadius: 2,
          p: '3px',
          border: '1px solid rgba(255, 255, 255, 0.05)',
          '& .MuiToggleButton-root': {
            borderRadius: 1.5,
            px: 2,
            py: 0.6,
            gap: 0.5,
            fontSize: '0.8rem',
            fontWeight: 600,
            textTransform: 'none',
            border: 'none',
            color: 'text.secondary',
            transition: 'all 0.2s ease',
            '&:hover': {
              bgcolor: 'rgba(255, 255, 255, 0.05)',
              color: 'text.primary',
            },
          },
          '& .MuiToggleButton-root.Mui-selected': {
            bgcolor: 'primary.main',
            color: 'white',
            boxShadow: '0 2px 8px rgba(99, 102, 241, 0.4)',
            '&:hover': { bgcolor: 'primary.dark' },
          },
        }}
      >
        {filterOptions.map((opt) => (
          <ToggleButton
            key={opt.value}
            value={opt.value}
            id={`filter-btn-${opt.value.toLowerCase()}`}
            aria-label={`filter by ${opt.label}`}
          >
            {opt.icon}
            <span style={{ marginLeft: 4 }}>{opt.label}</span>
          </ToggleButton>
        ))}
      </ToggleButtonGroup>
    </Box>
  );
}

export default NotificationFilter;
