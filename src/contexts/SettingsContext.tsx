/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { createContext, useContext, useState, useEffect } from 'react';
import { KPMSLanguage, UserRole } from '../types';
import { TRANSLATIONS } from '../utils/translations';

interface AuthUser {
  email: string;
  name: string;
  role: UserRole;
  department: string;
}

interface SettingsContextType {
  language: KPMSLanguage;
  setLanguage: (lang: KPMSLanguage) => void;
  t: (key: string, replacements?: Record<string, string>) => string;
  gasUrl: string;
  setGasUrl: (url: string) => void;
  currentUser: AuthUser | null;
  isLoggedIn: boolean;
  login: (role: UserRole, password: string) => boolean;
  logout: () => void;
  activeMonth: string;
  setActiveMonth: (month: string) => void;
  theme: 'light' | 'dark';
  toggleTheme: () => void;
  currentDate: string;
}

const SettingsContext = createContext<SettingsContextType | undefined>(undefined);

const ACCOUNTS: Record<UserRole, AuthUser> = {
  'Owner': { email: "owner@sharapat.com", name: "Sharapat Owner", role: 'Owner', department: "Management" },
  'Office Manager': { email: "manager@sharapat.com", name: "Office Manager", role: 'Office Manager', department: "Management" }
};

const PASSWORDS: Record<UserRole, string> = {
  'Owner': 'admin123',
  'Office Manager': 'manager123'
};

export const SettingsProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [language, setLanguageState] = useState<KPMSLanguage>('KK');
  const [gasUrl, setGasUrlState] = useState<string>('');
  const [currentUser, setCurrentUser] = useState<AuthUser | null>(null);
  const [isLoggedIn, setIsLoggedIn] = useState<boolean>(false);
  const [activeMonth, setActiveMonth] = useState<string>('2026-06');
  const [theme, setThemeState] = useState<'light' | 'dark'>('dark');

  useEffect(() => {
    const savedLang = localStorage.getItem('sharapat_language');
    if (savedLang === 'KK' || savedLang === 'EN') {
      setLanguageState(savedLang);
    }

    const savedGasUrl = localStorage.getItem('sharapat_gas_deploy_url');
    if (savedGasUrl) {
      setGasUrlState(savedGasUrl);
    }

    const savedTheme = localStorage.getItem('sharapat_theme') as 'light' | 'dark' | null;
    if (savedTheme === 'light' || savedTheme === 'dark') {
      setThemeState(savedTheme);
      if (savedTheme === 'light') {
        document.documentElement.classList.add('light');
      } else {
        document.documentElement.classList.remove('light');
      }
    } else {
      document.documentElement.classList.remove('light');
    }

    const savedRole = localStorage.getItem('sharapat_role') as UserRole | null;
    if (savedRole && (savedRole === 'Owner' || savedRole === 'Office Manager')) {
      setCurrentUser(ACCOUNTS[savedRole]);
      setIsLoggedIn(true);
    }
  }, []);

  const setLanguage = (lang: KPMSLanguage) => {
    setLanguageState(lang);
    localStorage.setItem('sharapat_language', lang);
  };

  const setGasUrl = (url: string) => {
    setGasUrlState(url);
    if (url) {
      localStorage.setItem('sharapat_gas_deploy_url', url);
    } else {
      localStorage.removeItem('sharapat_gas_deploy_url');
    }
  };

  const login = (role: UserRole, password: string): boolean => {
    if (password === PASSWORDS[role]) {
      setCurrentUser(ACCOUNTS[role]);
      setIsLoggedIn(true);
      localStorage.setItem('sharapat_role', role);
      return true;
    }
    return false;
  };

  const logout = () => {
    setCurrentUser(null);
    setIsLoggedIn(false);
    localStorage.removeItem('sharapat_role');
  };

  const toggleTheme = () => {
    const nextTheme = theme === 'dark' ? 'light' : 'dark';
    setThemeState(nextTheme);
    localStorage.setItem('sharapat_theme', nextTheme);
    if (nextTheme === 'light') {
      document.documentElement.classList.add('light');
    } else {
      document.documentElement.classList.remove('light');
    }
  };

  const t = (key: string, replacements?: Record<string, string>): string => {
    let text = TRANSLATIONS[language]?.[key] || TRANSLATIONS['EN']?.[key] || key;
    if (replacements) {
      Object.keys(replacements).forEach(k => {
        text = text.replace(`{${k}}`, replacements[k]);
      });
    }
    return text;
  };

  const currentDate = new Date().toLocaleDateString('en-US', {
    weekday: 'short', year: 'numeric', month: 'short', day: 'numeric'
  });

  return (
    <SettingsContext.Provider value={{
      language,
      setLanguage,
      t,
      gasUrl,
      setGasUrl,
      currentUser,
      isLoggedIn,
      login,
      logout,
      activeMonth,
      setActiveMonth,
      theme,
      toggleTheme,
      currentDate
    }}>
      {children}
    </SettingsContext.Provider>
  );
};

export const useSettings = () => {
  const context = useContext(SettingsContext);
  if (context === undefined) {
    throw new Error('useSettings must be used within a SettingsProvider');
  }
  return context;
};
