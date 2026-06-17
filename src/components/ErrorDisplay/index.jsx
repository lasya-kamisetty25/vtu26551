import React from 'react';
import {
  Box,
  Alert,
  AlertTitle,
  Button,
  Typography,
} from '@mui/material';
import RefreshIcon from '@mui/icons-material/Refresh';
import WifiOffIcon from '@mui/icons-material/WifiOff';
import { logUserAction } from '../../services/logger';

/**
 * Error display component with retry capability.
 * Shown whenever an API call fails or data is invalid.
 */
function ErrorDisplay({
  message = 'Something went wrong. Please try again.',
  onRetry,
  title = 'Unable to load notifications',
}) {
  function handleRetry() {
    logUserAction('RETRY_FETCH', { message });
    if (onRetry) onRetry();
  }

  return (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        minHeight: 280,
        gap: 3,
        px: 2,
      }}
    >
      <WifiOffIcon sx={{ fontSize: 64, color: 'error.light', opacity: 0.7 }} />

      <Alert
        severity="error"
        variant="outlined"
        sx={{ maxWidth: 480, width: '100%', borderRadius: 2 }}
      >
        <AlertTitle sx={{ fontWeight: 700 }}>{title}</AlertTitle>
        <Typography variant="body2">{message}</Typography>
      </Alert>

      {onRetry && (
        <Button
          id="error-retry-btn"
          variant="contained"
          color="primary"
          startIcon={<RefreshIcon />}
          onClick={handleRetry}
          sx={{ borderRadius: 3, px: 4 }}
        >
          Retry
        </Button>
      )}
    </Box>
  );
}

export default ErrorDisplay;
