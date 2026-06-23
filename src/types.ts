/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

// User roles in the system
export type UserRole = 'Owner' | 'Office Manager';

// Operational languages
export type KPMSLanguage = 'KK' | 'EN'; // Kazakh, English (Russian can be configured)

// User record matching Google Sheets
export interface UserRecord {
  email: string;
  name: string;
  role: UserRole;
  department: string;
  status: 'Active' | 'Disabled';
  createdAt: string;
}

// System configuration settings
export interface SystemSetting {
  key: string;
  value: string;
  description: string;
}

// Audit logs
export interface AuditLogRecord {
  id?: string;
  timestamp: string;
  user: string;
  action: string;
  entity: string;
  recordId: string;
  details: string;
}

// Unified KPI performance record computed by Engine
export interface KPIRecord {
  id: string;
  employee: string;
  department: string;
  month: string; // YYYY-MM
  kpiName: string; // e.g. "Leads", "Reach", "Views"
  target: number;
  actual: number;
  score: number; // calculated percentage actual/target * 100
  status: 'Excellent' | 'Good' | 'Warning' | 'Critical';
}

// Standard daily report model shared across departments
export interface DailyReportRecord {
  id: string;
  date: string; // YYYY-MM-DD
  department: string; // e.g., 'Sales', 'SMM', etc.
  platform: string; // e.g., 'Instagram', 'TikTok'
  accountName: string;
  marketer: string;
  smmSpecialist: string;
  videographer: string;
  reach: number;
  views: number;
  likes: number;
  comments: number;
  saves: number;
  leads: number;
  stories: number;
  posts: number;
  reels: number;
  startingFollowers: number;
  endingFollowers: number;
  contentHours: number;
  advertisingCost: number;
  orders: number;
  salesAmount: number;
  notes: string;
}

// Dynamic Target schema per Month/Department/Metric
export interface KPITargetRecord {
  id: string;
  month: string; // YYYY-MM
  targetType: 'Department' | 'Employee';
  targetName: string; // Department name or Employee name
  metric: string; // "Leads" | "Reach" | "Views" | "Followers" | "Stories" | "Posts" | "Reels"
  targetValue: number;
}
