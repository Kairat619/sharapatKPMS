/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { useSettings, SettingsProvider } from './contexts/SettingsContext';
import { DashboardLayout } from './layouts/DashboardLayout';
import { Login } from './pages/Login';
import { Dashboard } from './pages/Dashboard';
import { DailyReports } from './pages/DailyReports';
import { Employees } from './pages/Employees';
import { Departments } from './pages/Departments';
import { Leaderboard } from './pages/Leaderboard';
import { RevenueAnalytics } from './pages/RevenueAnalytics';
import { Reports } from './pages/Reports';
import { Users } from './pages/Users';
import { Settings } from './pages/Settings';

function AppContent() {
  const { isLoggedIn, currentUser } = useSettings();
  const [activePage, setActivePage] = useState<string>('daily-reports');

  if (!isLoggedIn || !currentUser) {
    return <Login />;
  }

  const renderPage = () => {
    switch (activePage) {
      case 'dashboard':
        return <Dashboard />;
      case 'daily-reports':
        return <DailyReports />;
      case 'employees':
        return <Employees />;
      case 'departments':
        return <Departments />;
      case 'leaderboard':
        return <Leaderboard />;
      case 'revenue':
        return <RevenueAnalytics />;
      case 'reports':
        return <Reports />;
      case 'users':
        return <Users />;
      case 'settings':
        return <Settings />;
      default:
        return <DailyReports />;
    }
  };

  return (
    <DashboardLayout activePage={activePage} setActivePage={setActivePage}>
      {renderPage()}
    </DashboardLayout>
  );
}

export default function App() {
  return (
    <SettingsProvider>
      <AppContent />
    </SettingsProvider>
  );
}
