import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import {
  AppBar,
  Box,
  Drawer,
  IconButton,
  List,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Toolbar,
  Typography,
  Badge,
  Divider,
  Tooltip,
  useMediaQuery,
  useTheme,
  Avatar,
  Chip,
} from '@mui/material';
import MenuIcon from '@mui/icons-material/Menu';
import DashboardIcon from '@mui/icons-material/Dashboard';
import NotificationsIcon from '@mui/icons-material/Notifications';
import StarIcon from '@mui/icons-material/Star';
import SchoolIcon from '@mui/icons-material/School';
import CloseIcon from '@mui/icons-material/Close';
import { ROUTES } from '../utils/constants';
import { logNavigation } from '../services/logger';
import { useNotificationContext } from '../context/NotificationContext';

const DRAWER_WIDTH = 260;

const navItems = [
  {
    label: 'Dashboard',
    path: ROUTES.DASHBOARD,
    icon: <DashboardIcon />,
    id: 'nav-dashboard',
  },
  {
    label: 'All Notifications',
    path: ROUTES.NOTIFICATIONS,
    icon: <NotificationsIcon />,
    id: 'nav-notifications',
    showBadge: true,
  },
  {
    label: 'Priority Inbox',
    path: ROUTES.PRIORITY,
    icon: <StarIcon />,
    id: 'nav-priority',
    showBadge: true,
  },
];

function MainLayout({ children }) {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const [mobileOpen, setMobileOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const { notifications, viewedIds } = useNotificationContext();

  const unreadCount = notifications.filter((n) => !viewedIds.has(n.ID)).length;

  function handleNavClick(path, label) {
    logNavigation(location.pathname, path);
    navigate(path);
    if (isMobile) setMobileOpen(false);
  }

  const drawerContent = (
    <Box sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      {/* Brand */}
      <Box
        sx={{
          p: 2.5,
          display: 'flex',
          alignItems: 'center',
          gap: 1.5,
          background: 'linear-gradient(135deg, #0f1626 0%, #080c14 100%)',
          borderBottom: '1px solid rgba(255, 255, 255, 0.05)',
        }}
      >
        <Avatar
          sx={{
            bgcolor: 'rgba(99, 102, 241, 0.15)',
            width: 40,
            height: 40,
            border: '1px solid rgba(99, 102, 241, 0.3)',
          }}
        >
          <SchoolIcon sx={{ color: '#6366f1', fontSize: 22 }} />
        </Avatar>
        <Box>
          <Typography variant="subtitle1" fontWeight={800} color="#fff" lineHeight={1.2}>
            AffordMed
          </Typography>
          <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.6)' }}>
            Campus Portal
          </Typography>
        </Box>
        {isMobile && (
          <IconButton
            onClick={() => setMobileOpen(false)}
            sx={{ ml: 'auto', color: '#fff' }}
            size="small"
          >
            <CloseIcon />
          </IconButton>
        )}
      </Box>

      <Divider />

      {/* Unread summary */}
      {unreadCount > 0 && (
        <Box sx={{ px: 2, py: 1.5 }}>
          <Chip
            icon={<NotificationsIcon sx={{ fontSize: 16 }} />}
            label={`${unreadCount} unread`}
            color="primary"
            size="small"
            variant="outlined"
            sx={{ fontWeight: 700, width: '100%' }}
          />
        </Box>
      )}

      <Divider />

      {/* Nav links */}
      <List sx={{ px: 1, py: 1.5, flex: 1 }}>
        {navItems.map((item) => {
          const isActive = location.pathname === item.path;
          return (
            <ListItem key={item.path} disablePadding sx={{ mb: 0.5 }}>
              <ListItemButton
                id={item.id}
                onClick={() => handleNavClick(item.path, item.label)}
                selected={isActive}
                sx={{
                  borderRadius: 2,
                  py: 1,
                  '&.Mui-selected': {
                    bgcolor: 'primary.main',
                    color: '#fff',
                    '& .MuiListItemIcon-root': { color: '#fff' },
                    '&:hover': { bgcolor: 'primary.dark' },
                  },
                  '&:hover:not(.Mui-selected)': {
                    bgcolor: 'action.hover',
                  },
                }}
              >
                <ListItemIcon
                  sx={{
                    minWidth: 38,
                    color: isActive ? '#fff' : 'text.secondary',
                  }}
                >
                  {item.showBadge && unreadCount > 0 ? (
                    <Badge badgeContent={unreadCount} color="error" max={99}>
                      {item.icon}
                    </Badge>
                  ) : (
                    item.icon
                  )}
                </ListItemIcon>
                <ListItemText
                  primary={item.label}
                  primaryTypographyProps={{
                    fontWeight: isActive ? 700 : 500,
                    fontSize: '0.9rem',
                  }}
                />
              </ListItemButton>
            </ListItem>
          );
        })}
      </List>

      <Divider />
      <Box sx={{ p: 2 }}>
        <Typography variant="caption" color="text.disabled">
          v1.0.0 · AffordMed Evaluation
        </Typography>
      </Box>
    </Box>
  );

  return (
    <Box sx={{ display: 'flex', minHeight: '100vh' }}>
      {/* AppBar */}
      <AppBar
        position="fixed"
        elevation={0}
        sx={{
          zIndex: theme.zIndex.drawer + 1,
          background: 'rgba(8, 12, 20, 0.8)',
          backdropFilter: 'blur(12px)',
          borderBottom: '1px solid rgba(255, 255, 255, 0.05)',
        }}
      >
        <Toolbar sx={{ gap: 2 }}>
          {isMobile && (
            <IconButton
              id="mobile-menu-btn"
              color="inherit"
              edge="start"
              onClick={() => setMobileOpen(true)}
            >
              <MenuIcon />
            </IconButton>
          )}
          <SchoolIcon sx={{ display: { xs: 'none', md: 'block' }, color: 'primary.main' }} />
          <Typography variant="h6" fontWeight={800} sx={{ flexGrow: 1, letterSpacing: '-0.01em' }}>
            AffordMed Campus Notifications
          </Typography>
          <Tooltip title={`${unreadCount} unread notifications`}>
            <Badge badgeContent={unreadCount} color="error" max={99}>
              <NotificationsIcon sx={{ color: 'text.primary' }} />
            </Badge>
          </Tooltip>
        </Toolbar>
      </AppBar>

      {/* Sidebar — permanent on desktop, temporary drawer on mobile */}
      <Box
        component="nav"
        sx={{ width: { md: DRAWER_WIDTH }, flexShrink: { md: 0 } }}
      >
        {isMobile ? (
          <Drawer
            variant="temporary"
            open={mobileOpen}
            onClose={() => setMobileOpen(false)}
            ModalProps={{ keepMounted: true }}
            sx={{
              '& .MuiDrawer-paper': {
                width: DRAWER_WIDTH,
                boxSizing: 'border-box',
              },
            }}
          >
            {drawerContent}
          </Drawer>
        ) : (
          <Drawer
            variant="permanent"
            sx={{
              '& .MuiDrawer-paper': {
                width: DRAWER_WIDTH,
                boxSizing: 'border-box',
                borderRight: '1px solid',
                borderColor: 'divider',
                top: 64, // below AppBar
                height: 'calc(100% - 64px)',
              },
            }}
            open
          >
            {drawerContent}
          </Drawer>
        )}
      </Box>

      {/* Main content */}
      <Box
        component="main"
        sx={{
          flexGrow: 1,
          mt: '64px',
          ml: { md: 0 },
          width: { md: `calc(100% - ${DRAWER_WIDTH}px)` },
          bgcolor: 'background.default',
          minHeight: 'calc(100vh - 64px)',
        }}
      >
        <Box sx={{ p: { xs: 2, sm: 3 } }}>{children}</Box>
      </Box>
    </Box>
  );
}

export default MainLayout;
