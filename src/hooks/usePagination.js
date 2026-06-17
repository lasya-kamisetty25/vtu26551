// ============================================================
// usePagination — Custom Hook
//
// Generic client-side pagination hook. Accepts any array and
// returns a paginated slice with navigation helpers.
// ============================================================

import { useState, useMemo, useCallback, useEffect } from 'react';
import { logUserAction } from '../services/logger';

/**
 * @param {Array}  data      - Full dataset to paginate.
 * @param {number} pageSize  - Items per page (default 10).
 * @returns Paginated slice + navigation controls.
 */
export function usePagination(data = [], pageSize = 10) {
  const [currentPage, setCurrentPage] = useState(1);

  // Reset to page 1 whenever the source data or page size changes
  useEffect(() => {
    setCurrentPage(1);
  }, [data.length, pageSize]);

  const totalItems = data.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));

  const paginatedData = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return data.slice(start, start + pageSize);
  }, [data, currentPage, pageSize]);

  const goToPage = useCallback(
    (page) => {
      const clamped = Math.min(Math.max(1, page), totalPages);
      logUserAction('PAGINATE', { page: clamped });
      setCurrentPage(clamped);
    },
    [totalPages]
  );

  const nextPage = useCallback(() => {
    setCurrentPage((prev) => Math.min(prev + 1, totalPages));
  }, [totalPages]);

  const prevPage = useCallback(() => {
    setCurrentPage((prev) => Math.max(prev - 1, 1));
  }, []);

  return {
    paginatedData,
    currentPage,
    totalPages,
    totalItems,
    pageSize,
    goToPage,
    nextPage,
    prevPage,
    hasNext: currentPage < totalPages,
    hasPrev: currentPage > 1,
  };
}

export default usePagination;
