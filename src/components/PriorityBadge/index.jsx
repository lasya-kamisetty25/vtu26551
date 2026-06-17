import React from 'react';
import { Chip, Tooltip } from '@mui/material';
import TrendingUpIcon from '@mui/icons-material/TrendingUp';
import TrendingFlatIcon from '@mui/icons-material/TrendingFlat';
import TrendingDownIcon from '@mui/icons-material/TrendingDown';
import { PRIORITY_WEIGHTS, PRIORITY_LABELS } from '../../utils/constants';

const priorityConfig = {
  3: {
    label: 'High Priority',
    color: 'error',
    icon: <TrendingUpIcon fontSize="small" />,
  },
  2: {
    label: 'Medium Priority',
    color: 'warning',
    icon: <TrendingFlatIcon fontSize="small" />,
  },
  1: {
    label: 'Low Priority',
    color: 'info',
    icon: <TrendingDownIcon fontSize="small" />,
  },
};

/**
 * Displays a color-coded priority chip for a notification type.
 * Optionally shows a rank number (e.g. "#1") for Priority Inbox.
 *
 * @param {string}  type  - Notification type (Placement | Result | Event)
 * @param {number}  [rank] - Optional rank number to display
 * @param {string}  [size] - MUI Chip size ('small' | 'medium')
 */
function PriorityBadge({ type, rank, size = 'small' }) {
  const weight = PRIORITY_WEIGHTS[type] || 0;
  const config = priorityConfig[weight] || {
    label: 'Unknown',
    color: 'default',
    icon: null,
  };

  const label = rank != null ? `#${rank} · ${config.label}` : config.label;

  return (
    <Tooltip title={PRIORITY_LABELS[weight] || type} arrow>
      <Chip
        label={label}
        color={config.color}
        icon={config.icon}
        size={size}
        variant="filled"
        sx={{
          fontWeight: 700,
          fontSize: '0.7rem',
          letterSpacing: 0.3,
          height: size === 'small' ? 24 : 32,
        }}
      />
    </Tooltip>
  );
}

export default PriorityBadge;
