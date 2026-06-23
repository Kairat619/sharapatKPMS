/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState } from 'react';
import { useSettings } from '../contexts/SettingsContext';
import { KPMSApiService } from '../services/api';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar, Cell, Legend } from 'recharts';
import { DollarSign, Percent, TrendingUp, ShoppingBag, Landmark, ArrowUpRight, Award, HelpCircle } from 'lucide-react';

export const RevenueAnalytics: React.FC = () => {
  const { t, theme } = useSettings();
  const [loading, setLoading] = useState<boolean>(true);
  const [analytics, setAnalytics] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchAnalytics = async () => {
      try {
        setLoading(true);
        const res = await KPMSApiService.getAnalytics();
        if (res.success) {
          setAnalytics(res);
          setError(null);
        } else {
          setError(res.error || 'Failed loading analytics data.');
        }
      } catch (err: any) {
        setError(err.message || 'Error occurred retrieving performance ratios.');
      } finally {
        setLoading(false);
      }
    };
    fetchAnalytics();
  }, []);

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="h-10 bg-theme-panel w-1/4 rounded-lg animate-pulse" />
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="h-28 bg-theme-panel rounded-xl border border-theme-border animate-pulse" />
          ))}
        </div>
        <div className="h-[350px] bg-theme-panel rounded-xl border border-theme-border animate-pulse" />
      </div>
    );
  }

  if (error || !analytics) {
    return <div className="text-rose-400 p-6 bg-rose-500/10 rounded-xl border border-rose-500/20">{error}</div>;
  }

  const { ratios, financialTrend } = analytics;

  return (
    <div className="space-y-8">
      {/* Page Header */}
      <div>
        <h2 className="text-2xl font-bold tracking-tight text-theme-white mb-1">
          {t('revenueAnalytics')}
        </h2>
        <p className="text-sm text-theme-muted">
          Financial ratios, marketing conversion efficiencies, and client acquisition statistics.
        </p>
      </div>

      {/* Ratios Metrics Bento Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        
        {/* Metric 1 */}
        <div className="bg-theme-panel border border-theme-border p-6 rounded-2xl group hover:border-theme-border-sub transition duration-150">
          <div className="flex justify-between items-start">
            <div>
              <span className="text-[10px] text-theme-muted uppercase tracking-widest font-mono block mb-1">
                {t('roas')}
              </span>
              <h3 className="text-xl md:text-xl md:text-2xl font-black text-emerald-500 tracking-tight">{ratios.roas}x</h3>
            </div>
            <div className="p-2.5 bg-emerald-500/10 text-emerald-500 rounded-xl">
              <TrendingUp className="w-4.5 h-4.5" />
            </div>
          </div>
          <p className="text-[10px] text-theme-dim mt-4 leading-relaxed font-mono">
            Return on ad spend limit 4.5x target
          </p>
        </div>

        {/* Metric 2 */}
        <div className="bg-theme-panel border border-theme-border p-6 rounded-2xl group hover:border-theme-border-sub transition duration-150">
          <div className="flex justify-between items-start">
            <div>
              <span className="text-[10px] text-theme-muted uppercase tracking-widest font-mono block mb-1">
                {t('conversionRate')}
              </span>
              <h3 className="text-xl md:text-2xl font-black text-theme-white tracking-tight">{ratios.conversionRate}%</h3>
            </div>
            <div className="p-2.5 bg-blue-500/10 text-blue-500 rounded-xl">
              <Percent className="w-4.5 h-4.5" />
            </div>
          </div>
          <p className="text-[10px] text-theme-dim mt-4 leading-relaxed font-mono">
            Lead to finalized order ratio
          </p>
        </div>

        {/* Metric 3 */}
        <div className="bg-theme-panel border border-theme-border p-6 rounded-2xl group hover:border-theme-border-sub transition duration-150">
          <div className="flex justify-between items-start">
            <div>
              <span className="text-[10px] text-theme-muted uppercase tracking-widest font-mono block mb-1">
                {t('costPerLead')}
              </span>
              <h3 className="text-xl md:text-2xl font-black text-rose-500 tracking-tight">${ratios.costPerLead}</h3>
            </div>
            <div className="p-2.5 bg-rose-500/10 text-rose-500 rounded-xl">
              <Award className="w-4.5 h-4.5" />
            </div>
          </div>
          <p className="text-[10px] text-theme-dim mt-4 leading-relaxed font-mono">
            Average cost per verified click lead
          </p>
        </div>

        {/* Metric 4 */}
        <div className="bg-theme-panel border border-theme-border p-6 rounded-2xl group hover:border-theme-border-sub transition duration-150">
          <div className="flex justify-between items-start">
            <div>
              <span className="text-[10px] text-theme-muted uppercase tracking-widest font-mono block mb-1">
                {t('salesGrowth')}
              </span>
              <h3 className="text-xl md:text-2xl font-black text-theme-white tracking-tight">+{ratios.salesGrowth}%</h3>
            </div>
            <div className="p-2.5 bg-theme-hover text-theme-text rounded-xl">
              <ArrowUpRight className="w-4.5 h-4.5" />
            </div>
          </div>
          <p className="text-[10px] text-theme-dim mt-4 leading-relaxed font-mono">
            Monthly aggregate sales velocity
          </p>
        </div>

      </div>

      {/* Charts section */}
      <div className="bg-theme-panel border border-theme-border p-6 rounded-2xl">
        <div className="flex justify-between items-center mb-6">
          <div>
            <h4 className="text-sm font-bold text-theme-white uppercase tracking-wider">
              {t('efficiencySummary')}
            </h4>
            <p className="text-xs text-theme-muted mt-0.5">Dual-axis revenue vs adspend curves</p>
          </div>
        </div>
        <div className="h-[220px] md:h-[310px]">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={financialTrend}>
              <defs>
                <linearGradient id="colorRev" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#10b981" stopOpacity={0.25}/>
                  <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                </linearGradient>
                <linearGradient id="colorCost" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#ef4444" stopOpacity={0.25}/>
                  <stop offset="95%" stopColor="#ef4444" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke={theme === 'dark' ? '#1e293b' : '#e2e8f0'} />
              <XAxis dataKey="month" stroke={theme === 'dark' ? '#64748b' : '#475569'} />
              <YAxis stroke={theme === 'dark' ? '#64748b' : '#475569'} />
              <Tooltip
                contentStyle={{
                  backgroundColor: theme === 'dark' ? '#1e293b' : '#ffffff',
                  borderColor: theme === 'dark' ? '#2d3d5a' : '#cbd5e1',
                  color: theme === 'dark' ? '#f1f5f9' : '#0f172a',
                  borderRadius: '8px'
                }}
              />
              <Legend />
              <Area type="monotone" name="Revenue generated ($)" dataKey="revenue" stroke="#10b981" strokeWidth={2.5} fillOpacity={1} fill="url(#colorRev)" />
              <Area type="monotone" name="Advertising Spend ($)" dataKey="cost" stroke="#ef4444" strokeWidth={2} fillOpacity={1} fill="url(#colorCost)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
};
