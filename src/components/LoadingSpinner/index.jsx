import React from 'react';
import { Box, CircularProgress, Typography } from '@mui/material';

/**
 * Centered loading spinner with optional message.
 * Used as a full-area placeholder during API calls.
 */
function LoadingSpinner({ message = 'Loading notifications…', size = 48 }) {
  return (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        minHeight: 280,
        gap: 2,
      }}
    >
      <CircularProgress size={size} thickness={4} color="primary" />
      {message && (
        <Typography variant="body2" color="text.secondary">
          {message}
        </Typography>
      )}
    </Box>
  );
}

export default LoadingSpinner;
