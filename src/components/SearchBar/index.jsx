import React, { useState, useCallback } from 'react';
import { InputBase, Paper, IconButton, Tooltip } from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';
import ClearIcon from '@mui/icons-material/Clear';
import { logUserAction } from '../../services/logger';

/**
 * Debounced search bar. Calls onChange after the user stops typing.
 *
 * @param {function} onChange   - Called with the current search string
 * @param {string}   [value]    - Controlled value
 * @param {string}   [placeholder]
 * @param {number}   [debounceMs] - Delay before firing onChange (default 350ms)
 */
function SearchBar({
  onChange,
  value = '',
  placeholder = 'Search notifications…',
  debounceMs = 350,
}) {
  const [localValue, setLocalValue] = useState(value);
  const [timerId, setTimerId] = useState(null);

  const handleChange = useCallback(
    (e) => {
      const newVal = e.target.value;
      setLocalValue(newVal);

      if (timerId) clearTimeout(timerId);
      const id = setTimeout(() => {
        logUserAction('SEARCH', { query: newVal });
        if (onChange) onChange(newVal);
      }, debounceMs);
      setTimerId(id);
    },
    [timerId, onChange, debounceMs]
  );

  const handleClear = useCallback(() => {
    setLocalValue('');
    if (timerId) clearTimeout(timerId);
    logUserAction('SEARCH_CLEAR');
    if (onChange) onChange('');
  }, [timerId, onChange]);

  return (
    <Paper
      elevation={0}
      sx={{
        display: 'flex',
        alignItems: 'center',
        borderRadius: 2.5,
        border: '1px solid',
        borderColor: 'rgba(255, 255, 255, 0.05)',
        px: 1.5,
        py: 0.5,
        transition: 'all 0.2s ease',
        '&:focus-within': {
          borderColor: 'primary.main',
          boxShadow: '0 0 0 3px rgba(99,102,241,0.2)',
        },
        bgcolor: 'rgba(255, 255, 255, 0.02)',
        minWidth: { xs: '100%', sm: 320 },
      }}
    >
      <SearchIcon sx={{ color: 'text.disabled', mr: 1 }} />
      <InputBase
        id="notification-search-input"
        fullWidth
        placeholder={placeholder}
        value={localValue}
        onChange={handleChange}
        inputProps={{ 'aria-label': 'search notifications' }}
        sx={{ fontSize: '0.95rem' }}
      />
      {localValue && (
        <Tooltip title="Clear search">
          <IconButton size="small" onClick={handleClear} edge="end">
            <ClearIcon fontSize="small" />
          </IconButton>
        </Tooltip>
      )}
    </Paper>
  );
}

export default SearchBar;
