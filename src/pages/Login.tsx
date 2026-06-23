/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { useSettings } from '../contexts/SettingsContext';
import { UserRole } from '../types';
import { LogIn, ShieldCheck, Eye, LockKeyhole, AlertOctagon } from 'lucide-react';

export const Login: React.FC = () => {
  const { t, theme, toggleTheme, language, setLanguage, login } = useSettings();
  const [selectedRole, setSelectedRole] = useState<UserRole>('Owner');
  const [password, setPassword] = useState<string>('');
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const success = login(selectedRole, password);
    if (!success) {
      setError('Incorrect password. Please try again.');
    }
  };

  return (
    <div className="min-h-screen bg-theme-main flex items-center justify-center p-4">
      <div className="w-full max-w-sm">
        {/* Brand */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-gradient-to-tr from-emerald-500 to-teal-400 text-white font-bold text-2xl shadow-lg shadow-emerald-500/20 mb-4">
            S
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-theme-white">SHARAPAT</h1>
          <p className="text-xs text-theme-muted font-mono tracking-wider mt-1">KPI Performance Management System</p>
        </div>

        {/* Login card */}
        <form onSubmit={handleSubmit} className="bg-theme-panel border border-theme-border rounded-2xl p-5 md:p-8 space-y-5 md:space-y-6">
          <div className="text-center">
            <h2 className="text-lg font-semibold text-theme-white">Sign In</h2>
            <p className="text-xs text-theme-muted mt-1">Select your role and enter password</p>
          </div>

          {error && (
            <div className="flex items-center gap-2 p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs">
              <AlertOctagon className="w-4 h-4 flex-shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <div>
            <label className="block text-xs font-medium text-theme-muted mb-1.5">User Role</label>
            <div className="relative">
              <ShieldCheck className="absolute left-3 top-2.5 w-4 h-4 text-theme-dim" />
              <select
                value={selectedRole}
                onChange={(e) => setSelectedRole(e.target.value as UserRole)}
                className="w-full bg-theme-hover border border-theme-border-sub rounded-lg pl-10 pr-3 py-2 text-sm text-theme-text focus:outline-none focus:border-emerald-500 cursor-pointer"
              >
                <option value="Owner">Owner (Full Access)</option>
                <option value="Office Manager">Office Manager</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-theme-muted mb-1.5">Password</label>
            <div className="relative">
              <LockKeyhole className="absolute left-3 top-2.5 w-4 h-4 text-theme-dim" />
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter password"
                className="w-full bg-theme-hover border border-theme-border-sub rounded-lg pl-10 pr-4 py-2 text-sm text-theme-text placeholder-theme-dim focus:outline-none focus:border-emerald-500"
              />
            </div>
          </div>

          <button
            type="submit"
            className="w-full flex items-center justify-center gap-2 px-4 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white font-semibold rounded-lg transition-all duration-150 text-sm"
          >
            <LogIn className="w-4 h-4" />
            Sign In
          </button>
        </form>

        {/* Theme + Language controls */}
        <div className="flex items-center justify-center gap-3 mt-6">
          <div className="flex items-center gap-1 bg-theme-hover p-0.5 rounded-lg border border-theme-border">
            <button
              onClick={() => theme === 'light' ? null : toggleTheme()}
              className={`px-2 py-1 rounded-md text-[10px] font-medium transition-all ${theme === 'light' ? 'bg-emerald-600 text-white shadow-md' : 'text-theme-muted hover:text-theme-text'}`}
            >
              ☀️
            </button>
            <button
              onClick={() => theme === 'dark' ? null : toggleTheme()}
              className={`px-2 py-1 rounded-md text-[10px] font-medium transition-all ${theme === 'dark' ? 'bg-emerald-600 text-white shadow-md' : 'text-theme-muted hover:text-theme-text'}`}
            >
              🌙
            </button>
          </div>
          <div className="flex items-center gap-1 bg-theme-hover p-0.5 rounded-lg border border-theme-border">
            <button
              onClick={() => setLanguage('KK')}
              className={`px-2 py-1 rounded-md text-[10px] font-medium transition-all ${language === 'KK' ? 'bg-emerald-600 text-white shadow-md' : 'text-theme-muted hover:text-theme-text'}`}
            >
              KK
            </button>
            <button
              onClick={() => setLanguage('EN')}
              className={`px-2 py-1 rounded-md text-[10px] font-medium transition-all ${language === 'EN' ? 'bg-emerald-600 text-white shadow-md' : 'text-theme-muted hover:text-theme-text'}`}
            >
              EN
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
