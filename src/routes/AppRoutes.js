import React, { useEffect, useRef } from 'react';
import { Routes, Route, useLocation, Navigate } from 'react-router-dom';
import { ROUTES } from '../utils/constants';
import { logNavigation } from '../services/logger';
import MainLayout from '../layouts/MainLayout';
import Dashboard from '../pages/Dashboard';
import Notifications from '../pages/Notifications';
import PriorityInbox from '../pages/PriorityInbox';

function AppRoutes() {
  const location = useLocation();
  const prevPathRef = useRef(location.pathname);

  // Log every navigation event
  useEffect(() => {
    if (prevPathRef.current !== location.pathname) {
      logNavigation(prevPathRef.current, location.pathname);
      prevPathRef.current = location.pathname;
    }
  }, [location.pathname]);

  return (
    <MainLayout>
      <Routes>
        <Route path={ROUTES.DASHBOARD} element={<Dashboard />} />
        <Route path={ROUTES.NOTIFICATIONS} element={<Notifications />} />
        <Route path={ROUTES.PRIORITY} element={<PriorityInbox />} />
        {/* Catch-all: redirect unknown routes to dashboard */}
        <Route path="*" element={<Navigate to={ROUTES.DASHBOARD} replace />} />
      </Routes>
    </MainLayout>
  );
}

export default AppRoutes;
