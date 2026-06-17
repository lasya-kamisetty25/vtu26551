import React from 'react';
import {
  Card,
  CardContent,
  Box,
  Typography,
  Avatar,
} from '@mui/material';

/**
 * Stats summary card used on the Dashboard.
 * Shows an icon, a large count, and a label.
 *
 * @param {string|number} count       - The metric value
 * @param {string}        label       - Card label (e.g. "Total Notifications")
 * @param {ReactNode}     icon        - MUI icon element
 * @param {string}        color       - MUI color string (e.g. 'primary', '#ef5350')
 * @param {string}        [subtitle]  - Optional secondary text
 */
function StatsCard({ count, label, icon, color = 'primary.main', subtitle }) {
  return (
    <Card
      elevation={0}
      sx={{
        borderRadius: 3,
        border: '1px solid',
        borderColor: 'rgba(255, 255, 255, 0.05)',
        height: '100%',
        background: '#0f1626',
        transition: 'all 0.25s cubic-bezier(0.4, 0, 0.2, 1)',
        '&:hover': {
          transform: 'translateY(-4px)',
          boxShadow: '0 12px 30px rgba(0, 0, 0, 0.3)',
          borderColor: `${color}44`,
          '& .avatar-icon': {
            transform: 'scale(1.08)',
            boxShadow: `0 0 16px ${color}80`,
          },
        },
      }}
    >
      <CardContent sx={{ p: 3 }}>
        <Box sx={{ display: 'flex', alignItems: 'flex-start', justify: 'space-between' }}>
          <Box>
            <Typography
              variant="h3"
              fontWeight={800}
              sx={{ color, lineHeight: 1, mb: 0.5 }}
            >
              {count ?? '—'}
            </Typography>
            <Typography variant="body1" fontWeight={600} color="text.primary" sx={{ mt: 1 }}>
              {label}
            </Typography>
            {subtitle && (
              <Typography variant="caption" color="text.secondary">
                {subtitle}
              </Typography>
            )}
          </Box>
          <Avatar
            className="avatar-icon"
            sx={{
              bgcolor: color,
              width: 52,
              height: 52,
              opacity: 0.95,
              boxShadow: `0 4px 14px ${color}33`,
              transition: 'all 0.25s cubic-bezier(0.4, 0, 0.2, 1)',
            }}
          >
            {icon}
          </Avatar>
        </Box>
      </CardContent>
    </Card>
  );
}

export default StatsCard;
