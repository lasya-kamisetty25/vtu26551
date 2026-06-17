import React from 'react';
import {
  Card,
  CardContent,
  CardActionArea,
  Box,
  Typography,
  Chip,
} from '@mui/material';
import WorkIcon from '@mui/icons-material/Work';
import AssessmentIcon from '@mui/icons-material/Assessment';
import EventIcon from '@mui/icons-material/Event';
import NotificationsIcon from '@mui/icons-material/Notifications';
import { NOTIFICATION_TYPES } from '../../utils/constants';
import { getTypeColor, formatTimestamp, getRelativeTime, truncateText } from '../../utils/helpers';
import PriorityBadge from '../PriorityBadge';
import { logUserAction } from '../../services/logger';

const TYPE_ICONS = {
  [NOTIFICATION_TYPES.PLACEMENT]: WorkIcon,
  [NOTIFICATION_TYPES.RESULT]: AssessmentIcon,
  [NOTIFICATION_TYPES.EVENT]: EventIcon,
};

/**
 * Notification card — the primary list item component.
 *
 * Unread: highlighted left border, blue dot indicator, subtle background tint.
 * Read:   muted, no accent.
 *
 * @param {Object}   notification  - Notification data object
 * @param {boolean}  isViewed      - Whether the user has seen this card
 * @param {function} onView        - Called when the card is clicked
 * @param {number}   [rank]        - Optional priority rank for Priority Inbox
 */
function NotificationCard({ notification, isViewed, onView, rank }) {
  const { ID, Type, Message, Timestamp } = notification;
  const color = getTypeColor(Type);
  const TypeIcon = TYPE_ICONS[Type] || NotificationsIcon;

  function handleClick() {
    logUserAction('VIEW_NOTIFICATION', { id: ID, type: Type });
    if (!isViewed && onView) onView(ID);
  }

  return (
    <Card
      elevation={0}
      sx={{
        borderRadius: 3,
        border: '1px solid',
        borderColor: isViewed ? 'rgba(255, 255, 255, 0.05)' : `${color.main}33`,
        borderLeft: `5px solid ${color.main}`,
        bgcolor: isViewed ? '#0f1626' : `${color.light}`,
        transition: 'all 0.25s cubic-bezier(0.4, 0, 0.2, 1)',
        '&:hover': {
          borderColor: color.main,
          boxShadow: `0 8px 30px ${color.main}1a`,
          transform: 'translateY(-2px)',
          '& .icon-container': {
            transform: 'scale(1.06)',
            boxShadow: `0 4px 14px ${color.main}55`,
          },
        },
        position: 'relative',
        overflow: 'visible',
      }}
    >
      <CardActionArea onClick={handleClick} sx={{ borderRadius: 3 }}>
        <CardContent sx={{ p: 2.5 }}>
          <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 2 }}>
            {/* Type icon avatar */}
            <Box
              className="icon-container"
              sx={{
                bgcolor: color.main,
                borderRadius: 2,
                width: 42,
                height: 42,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
                opacity: isViewed ? 0.6 : 1,
                transition: 'all 0.25s cubic-bezier(0.4, 0, 0.2, 1)',
                boxShadow: `0 2px 8px ${color.main}22`,
              }}
            >
              <TypeIcon sx={{ color: '#fff', fontSize: 22 }} />
            </Box>

            {/* Main content */}
            <Box sx={{ flex: 1, minWidth: 0 }}>
              {/* Top row: type chip + priority badge + unread dot */}
              <Box
                sx={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 1.5,
                  flexWrap: 'wrap',
                  mb: 0.75,
                }}
              >
                <Chip
                  label={Type}
                  size="small"
                  sx={{
                    bgcolor: `${color.main}22`,
                    color: color.main,
                    border: `1px solid ${color.main}33`,
                    fontWeight: 800,
                    fontSize: '0.7rem',
                    height: 22,
                    textTransform: 'uppercase',
                    letterSpacing: 0.5,
                  }}
                />
                <PriorityBadge type={Type} rank={rank} size="small" />
                {!isViewed && (
                  <Box
                    sx={{
                      display: 'flex',
                      alignItems: 'center',
                      ml: 'auto',
                    }}
                  >
                    <Box
                      sx={{
                        width: 8,
                        height: 8,
                        borderRadius: '50%',
                        bgcolor: 'primary.main',
                        boxShadow: '0 0 10px #6366f1',
                        animation: 'pulse 1.8s infinite ease-in-out',
                        '@keyframes pulse': {
                          '0%': {
                            transform: 'scale(0.95)',
                            boxShadow: '0 0 0 0 rgba(99, 102, 241, 0.7)',
                          },
                          '70%': {
                            transform: 'scale(1)',
                            boxShadow: '0 0 0 6px rgba(99, 102, 241, 0)',
                          },
                          '100%': {
                            transform: 'scale(0.95)',
                            boxShadow: '0 0 0 0 rgba(99, 102, 241, 0)',
                          },
                        },
                      }}
                    />
                    <Typography
                      variant="caption"
                      color="primary.main"
                      fontWeight={700}
                      sx={{ ml: 1, fontSize: '0.7rem', textTransform: 'uppercase', letterSpacing: 0.5 }}
                    >
                      New
                    </Typography>
                  </Box>
                )}
              </Box>

              {/* Message */}
              <Typography
                variant="body1"
                fontWeight={isViewed ? 400 : 600}
                color={isViewed ? 'text.secondary' : 'text.primary'}
                sx={{ lineHeight: 1.5, mb: 1, fontSize: '0.95rem' }}
              >
                {truncateText(Message, 150)}
              </Typography>

              {/* Timestamp */}
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <Typography variant="caption" color="text.secondary" fontWeight={500}>
                  {getRelativeTime(Timestamp)}
                </Typography>
                <Typography variant="caption" color="text.disabled" sx={{ opacity: 0.5 }}>
                  • {formatTimestamp(Timestamp)}
                </Typography>
              </Box>
            </Box>
          </Box>
        </CardContent>
      </CardActionArea>
    </Card>
  );
}

export default NotificationCard;
