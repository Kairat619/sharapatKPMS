/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState } from 'react';
import { useSettings } from '../contexts/SettingsContext';
import { KPMSApiService } from '../services/api';
import { Building2, Award, Zap, TrendingUp, Info, Package, PlaneTakeoff, ShieldAlert, ShoppingBag } from 'lucide-react';

export const Departments: React.FC = () => {
  const { t } = useSettings();
  const [loading, setLoading] = useState<boolean>(true);
  const [departments, setDepartments] = useState<any[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchDepts = async () => {
      try {
        setLoading(true);
        const data = await KPMSApiService.getDepartments();
        setDepartments(data);
        setError(null);
      } catch (err: any) {
        setError(err.message || 'Error occurred loading department indices.');
      } finally {
        setLoading(false);
      }
    };
    fetchDepts();
  }, []);

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="h-10 bg-theme-panel w-1/4 rounded-lg animate-pulse" />
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[...Array(6)].map((_, i) => (
            <div key={i} className="h-64 bg-theme-panel rounded-xl border border-theme-border animate-pulse" />
          ))}
        </div>
      </div>
    );
  }

  if (error) {
    return <div className="text-rose-400 p-6 bg-rose-500/10 rounded-xl border border-rose-500/20">{error}</div>;
  }

  const getDeptIcon = (name: string) => {
    switch (name) {
      case 'Sales': return <ShoppingBag className="w-5 h-5 text-emerald-400" />;
      case 'SMM': return <Zap className="w-5 h-5 text-blue-400" />;
      case 'Livestream': return <TrendingUp className="w-5 h-5 text-purple-400" />;
      case 'Warehouse': return <Package className="w-5 h-5 text-amber-400" />;
      case 'Logistics': return <PlaneTakeoff className="w-5 h-5 text-pink-400" />;
      default: return <Building2 className="w-5 h-5 text-theme-muted" />;
    }
  };

  return (
    <div className="space-y-8">
      {/* Page Header */}
      <div>
        <h2 className="text-2xl font-bold tracking-tight text-theme-white mb-1">
          {t('departmentAnalytics')}
        </h2>
        <p className="text-sm text-theme-muted">
          Consolidated performance metrics, division leaders, and department scorecards.
        </p>
      </div>

      {/* Grid listing */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {departments.map((dept) => {
          let scoreColor = 'text-blue-400';
          let scoreBg = 'bg-blue-500/10';
          if (dept.score >= 100) {
            scoreColor = 'text-emerald-400';
            scoreBg = 'bg-emerald-500/10';
          } else if (dept.score < 70) {
            scoreColor = 'text-rose-400';
            scoreBg = 'bg-rose-500/10';
          }

          return (
            <div
              key={dept.department}
              className="bg-theme-panel border border-theme-border rounded-2xl p-6 hover:border-theme-border-sub transition duration-150 flex flex-col justify-between space-y-6"
            >
              {/* Header */}
              <div className="flex justify-between items-start">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-theme-hover rounded-xl border border-theme-border-sub">
                    {getDeptIcon(dept.department)}
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-theme-white tracking-tight">{dept.department}</h3>
                    <span className="text-[10px] text-theme-muted font-mono block">
                      {dept.pioneersCount} ACTIVE AGENTS
                    </span>
                  </div>
                </div>
                <div className={`px-3 py-1 rounded-full text-xs font-bold font-mono ${scoreBg} ${scoreColor}`}>
                  {dept.score}% KPI
                </div>
              </div>

              {/* Financial Stats Grid */}
              <div className="grid grid-cols-2 gap-4 border-y border-theme-border/55 py-4 font-mono">
                <div>
                  <span className="text-[10px] text-theme-muted uppercase tracking-tight block mb-0.5">Revenue</span>
                  <span className="text-sm font-bold text-theme-white">${Number(dept.revenue || 0).toLocaleString()}</span>
                </div>
                <div>
                  <span className="text-[10px] text-theme-muted uppercase tracking-tight block mb-0.5">Leads Collected</span>
                  <span className="text-sm font-bold text-theme-white">{Number(dept.leads || 0).toLocaleString()}</span>
                </div>
              </div>

              {/* Performers */}
              <div className="space-y-2.5 text-xs">
                <div className="flex justify-between items-center bg-theme-sub px-3.5 py-2 rounded-xl border border-theme-border">
                  <div className="flex items-center gap-2">
                    <span className="text-emerald-400">🥇</span>
                    <span className="text-theme-muted tracking-tight">Top Operator</span>
                  </div>
                  <span className="font-semibold text-theme-white font-mono">{dept.topPerformer}</span>
                </div>

                <div className="flex justify-between items-center bg-theme-sub px-3.5 py-2 rounded-xl border border-theme-border">
                  <div className="flex items-center gap-2">
                    <span className="text-rose-400">⚠️</span>
                    <span className="text-theme-muted tracking-tight">Requires Check</span>
                  </div>
                  <span className="font-semibold text-theme-white font-mono">{dept.bottomPerformer}</span>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
