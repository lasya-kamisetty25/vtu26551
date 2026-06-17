import React from 'react';
import { Box, Pagination, Select, MenuItem, Typography, FormControl } from '@mui/material';
import { logUserAction } from '../../services/logger';
import { PAGINATION_OPTIONS } from '../../utils/constants';

/**
 * Pagination controls with page selector and items-per-page dropdown.
 *
 * @param {number}   currentPage  - 1-based current page
 * @param {number}   totalPages   - Total number of pages
 * @param {number}   totalItems   - Total items count (for display)
 * @param {number}   pageSize     - Current items per page
 * @param {function} onPageChange - Called with new page number
 * @param {function} onPageSizeChange - Called with new page size
 */
function PaginationControls({
  currentPage,
  totalPages,
  totalItems,
  pageSize,
  onPageChange,
  onPageSizeChange,
}) {
  function handlePageChange(_, page) {
    logUserAction('PAGE_CHANGE', { page });
    onPageChange(page);
  }

  function handleSizeChange(e) {
    const size = Number(e.target.value);
    logUserAction('PAGE_SIZE_CHANGE', { size });
    onPageSizeChange(size);
  }

  const start = (currentPage - 1) * pageSize + 1;
  const end = Math.min(currentPage * pageSize, totalItems);

  return (
    <Box
      sx={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        flexWrap: 'wrap',
        gap: 2,
        mt: 2,
        pt: 2,
        borderTop: '1px solid',
        borderColor: 'divider',
      }}
    >
      <Typography variant="body2" color="text.secondary">
        Showing <strong>{totalItems === 0 ? 0 : start}–{end}</strong> of{' '}
        <strong>{totalItems}</strong> notifications
      </Typography>

      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <Typography variant="body2" color="text.secondary">
            Per page:
          </Typography>
          <FormControl size="small" variant="outlined">
            <Select
              id="page-size-select"
              value={pageSize}
              onChange={handleSizeChange}
              sx={{ minWidth: 70, borderRadius: 2 }}
            >
              {PAGINATION_OPTIONS.map((opt) => (
                <MenuItem key={opt} value={opt}>
                  {opt}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
        </Box>

        <Pagination
          count={totalPages}
          page={currentPage}
          onChange={handlePageChange}
          color="primary"
          shape="rounded"
          size="small"
          showFirstButton
          showLastButton
        />
      </Box>
    </Box>
  );
}

export default PaginationControls;
