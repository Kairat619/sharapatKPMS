/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { useSettings } from '../contexts/SettingsContext';
import {
  LayoutDashboard,
  FilePlus2,
  Users2,
  Crown,
  TrendingUp,
  FileSpreadsheet,
  Settings2,
  UserCheck,
  Building,
  Globe2,
  Eye,
  ShieldCheck,
  Sun,
  Moon,
  LogOut,
  CalendarDays
} from 'lucide-react';

interface DashboardLayoutProps {
  children: React.ReactNode;
  activePage: string;
  setActivePage: (page: string) => void;
}

interface MenuItem {
  id: string;
  label: string;
  icon: React.FC<{ className?: string }>;
  roles: string[];
}

export const DashboardLayout: React.FC<DashboardLayoutProps> = ({
  children,
  activePage,
  setActivePage
}) => {
  const {
    t,
    language,
    setLanguage,
    currentUser,
    logout,
    theme,
    toggleTheme,
    currentDate
  } = useSettings();

  const menuItems: MenuItem[] = [
    { id: 'dashboard', label: t('dashboard'), icon: LayoutDashboard, roles: ['Owner'] },
    { id: 'daily-reports', label: t('dailyReports'), icon: FilePlus2, roles: ['Owner', 'Office Manager'] },
    { id: 'employees', label: t('employeePerformance'), icon: Users2, roles: ['Owner', 'Office Manager'] },
    { id: 'departments', label: t('departmentAnalytics'), icon: Building, roles: ['Owner', 'Office Manager'] },
    { id: 'leaderboard', label: t('leaderboard'), icon: Crown, roles: ['Owner', 'Office Manager'] },
    { id: 'revenue', label: t('revenueAnalytics'), icon: TrendingUp, roles: ['Owner', 'Office Manager'] },
    { id: 'reports', label: t('reportsCenter'), icon: FileSpreadsheet, roles: ['Owner', 'Office Manager'] },
    { id: 'users', label: t('userManagement'), icon: UserCheck, roles: ['Owner'] },
    { id: 'settings', label: t('settings'), icon: Settings2, roles: ['Owner'] }
  ];

  const filteredMenuItems = menuItems.filter(item =>
    item.roles.includes(currentUser!.role)
  );

  return (
    <div className="flex h-screen bg-theme-main text-theme-text overflow-hidden font-sans">
      {/* Sidebar navigation */}
      <aside className="w-64 bg-theme-panel border-r border-theme-border flex flex-col justify-between shrink-0">
        <div>
          {/* Brand header */}
          <div className="p-6 border-b border-theme-border">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-emerald-500 to-teal-400 flex items-center justify-center font-bold text-white shadow-lg shadow-emerald-500/20">
                S
               </div>
              <div>
                <h1 className="font-bold tracking-tight text-theme-white text-base leading-none">SHARAPAT</h1>
                <span className="text-[10px] text-emerald-600 dark:text-emerald-400 font-mono tracking-wider">K P M S</span>
              </div>
            </div>
            <p className="mt-2 text-[11px] text-theme-muted leading-tight">
              {t('brandSubtitle')}
            </p>
          </div>

          {/* Navigation Links */}
          <nav className="p-4 space-y-1 overflow-y-auto">
            {filteredMenuItems.map(item => {
              const Icon = item.icon;
              const isActive = activePage === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setActivePage(item.id)}
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm transition-all duration-150 ${
                    isActive
                      ? 'bg-emerald-600/10 dark:bg-emerald-600/15 text-emerald-600 dark:text-emerald-400 border-l-2 border-emerald-500 font-medium pl-3'
                      : 'text-theme-muted hover:bg-theme-hover hover:text-theme-text'
                  }`}
                >
                  <Icon className={`w-4 h-4 ${isActive ? 'text-emerald-600 dark:text-emerald-400' : 'text-theme-muted'}`} />
                  {item.label}
                </button>
              );
            })}
          </nav>
        </div>
      </aside>

      {/* Main viewport area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top bar header */}
        <header className="h-16 bg-theme-panel border-b border-theme-border flex items-center justify-between px-8 shrink-0">
          {/* Left: user name + role badge */}
          <div className="flex items-center gap-3">
            <span className="text-sm font-semibold text-theme-text opacity-90">
              {t('welcomeBack', { name: currentUser!.name })}
            </span>
            <div className="flex items-center gap-1.5 bg-theme-dark-only border border-theme-border-dark-only px-2.5 py-1 rounded-full">
              {currentUser!.role === 'Owner' ? (
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" />
              ) : (
                <Eye className="w-3.5 h-3.5 text-blue-500" />
              )}
              <span className="text-[11px] font-mono uppercase tracking-wider text-theme-text opacity-90">
                {currentUser!.role}
              </span>
            </div>
          </div>

          {/* Right: date + theme + language + logout */}
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-1.5 text-xs text-theme-muted">
              <CalendarDays className="w-3.5 h-3.5" />
              <span className="font-medium">{currentDate}</span>
            </div>

            {/* Theme selector */}
            <div className="flex items-center gap-1 bg-theme-hover p-0.5 rounded-lg border border-theme-border">
              <button
                onClick={() => theme === 'light' ? null : toggleTheme()}
                className={`flex items-center gap-1 px-2 py-1 rounded-md text-[10px] font-medium transition-all ${
                  theme === 'light' ? 'bg-emerald-600 text-white shadow-md' : 'text-theme-muted hover:text-theme-text'
                }`}
              >
                <Sun className="w-3 h-3" />
              </button>
              <button
                onClick={() => theme === 'dark' ? null : toggleTheme()}
                className={`flex items-center gap-1 px-2 py-1 rounded-md text-[10px] font-medium transition-all ${
                  theme === 'dark' ? 'bg-emerald-600 text-white shadow-md' : 'text-theme-muted hover:text-theme-text'
                }`}
              >
                <Moon className="w-3 h-3" />
              </button>
            </div>

            {/* Language selector */}
            <div className="flex items-center gap-1 bg-theme-hover p-0.5 rounded-lg border border-theme-border">
              <button
                onClick={() => setLanguage('KK')}
                className={`px-2 py-1 rounded-md text-[10px] font-medium transition-all ${
                  language === 'KK' ? 'bg-emerald-600 text-white shadow-md' : 'text-theme-muted hover:text-theme-text'
                }`}
              >
                KK
              </button>
              <button
                onClick={() => setLanguage('EN')}
                className={`px-2 py-1 rounded-md text-[10px] font-medium transition-all ${
                  language === 'EN' ? 'bg-emerald-600 text-white shadow-md' : 'text-theme-muted hover:text-theme-text'
                }`}
              >
                EN
              </button>
            </div>

            {/* Logout */}
            <button
              onClick={logout}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 text-xs font-semibold rounded-lg border border-rose-500/25 transition-all duration-150"
            >
              <LogOut className="w-3.5 h-3.5" />
              Logout
            </button>
          </div>
        </header>

        {/* Content body with responsive scrolling details */}
        <main className="flex-1 overflow-y-auto p-8 bg-theme-main">
          {children}
        </main>
      </div>
    </div>
  );
};
