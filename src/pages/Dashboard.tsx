/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState } from 'react';
import { useSettings } from '../contexts/SettingsContext';
import { KPMSApiService } from '../services/api';
import {
  Users,
  Briefcase,
  Award,
  DollarSign,
  TrendingUp,
  Inbox,
  Sparkles,
  AlertTriangle,
  Flame,
  Milestone
} from 'lucide-react';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
  Cell,
  PieChart,
  Pie,
  Legend,
  LineChart,
  Line
} from 'recharts';

export const Dashboard: React.FC = () => {
  const { t, theme } = useSettings();
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [data, setData] = useState<any>(null);

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        setLoading(true);
        const res = await KPMSApiService.getDashboard();
        if (res.success) {
          setData(res);
          setError(null);
        } else {
          setError(res.error || 'Failed to fetch dashboard data');
        }
      } catch (err: any) {
        setError(err.message || 'Error occurred connecting to host');
      } finally {
        setLoading(false);
      }
    };
    fetchDashboard();
  }, []);

  if (loading) {
    return (
      <div className="space-y-6 animate-pulse">
        {/* Skeleton grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[...Array(6)].map((_, i) => (
            <div key={i} className="h-28 bg-theme-panel rounded-xl border border-theme-border" />
          ))}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 h-[350px] bg-theme-panel rounded-xl border border-theme-border" />
          <div className="h-[350px] bg-theme-panel rounded-xl border border-theme-border" />
        </div>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="bg-rose-500/10 border border-rose-500/30 rounded-xl p-6 text-rose-300">
        <h3 className="font-bold text-lg mb-2">Error Connecting to Gateway</h3>
        <p className="text-sm">{error || "Data load anomaly"}</p>
        <button
          onClick={() => window.location.reload()}
          className="mt-4 px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white rounded-lg text-xs font-semibold"
        >
          Retry Connection
        </button>
      </div>
    );
  }

  const { stats, departmentScores, dailyTrend, employeeKpis } = data;

  // Custom tooltips for nice visuals
  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-theme-panel border border-theme-border-sub p-3 rounded-lg shadow-xl text-xs font-mono text-theme-text">
          <p className="text-theme-muted mb-1">{label}</p>
          {payload.map((p: any) => (
            <p key={p.name} style={{ color: p.color }}>
              {p.name}: <span className="font-bold">{p.value.toLocaleString()}</span>
            </p>
          ))}
        </div>
      );
    }
    return null;
  };

  // Pie chart representations
  const distributionData = [
    { name: t('excellentKpis'), value: stats.excellentKpis, color: '#10b981' },
    { name: t('warningKpis'), value: stats.warningKpis, color: '#f59e0b' },
    { name: t('criticalKpis'), value: stats.criticalKpis, color: '#f43f5e' }
  ].filter(item => item.value > 0);

  return (
    <div className="space-y-8">
      {/* Page header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-xl md:text-2xl font-bold tracking-tight text-theme-white mb-1">
            {t('dashboard')}
          </h2>
          <p className="text-xs md:text-sm text-theme-muted">
            {t('setupIntro')}
          </p>
        </div>
        <div className="self-start sm:self-auto bg-theme-panel border border-theme-border px-3 md:px-4 py-2 rounded-xl text-xs md:text-sm flex items-center gap-2 shrink-0">
          <span className="w-2 h-2 md:w-2.5 md:h-2.5 rounded-full bg-emerald-500"></span>
          <span className="font-semibold text-theme-muted">Period: June 2026</span>
        </div>
      </div>

      {/* KPI Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {/* Row 1 */}
        <div className="bg-theme-panel border border-theme-border p-6 rounded-2xl relative overflow-hidden group hover:border-theme-border-sub transition-all">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-xs font-medium text-theme-muted uppercase tracking-wider mb-2">{t('totalRevenue')}</p>
              <h3 className="text-xl md:text-3xl font-bold text-theme-white tracking-tight">${stats.totalRevenue.toLocaleString()}</h3>
            </div>
            <div className="p-3 bg-emerald-500/10 rounded-xl text-emerald-400 group-hover:scale-110 transition-transform">
              <DollarSign className="w-5 h-5" />
            </div>
          </div>
          <p className="text-[11px] text-emerald-400 font-mono mt-4 flex items-center gap-1">
            <span>↑ 14.8%</span>
            <span className="text-theme-dim">since last month</span>
          </p>
        </div>

        <div className="bg-theme-panel border border-theme-border p-6 rounded-2xl relative overflow-hidden group hover:border-theme-border-sub transition-all">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-xs font-medium text-theme-muted uppercase tracking-wider mb-2">{t('totalLeads')}</p>
              <h3 className="text-xl md:text-3xl font-bold text-theme-white tracking-tight">{stats.totalLeads.toLocaleString()}</h3>
            </div>
            <div className="p-3 bg-emerald-500/10 rounded-xl text-teal-400 group-hover:scale-110 transition-transform">
              <Inbox className="w-5 h-5" />
            </div>
          </div>
          <p className="text-[11px] text-emerald-400 font-mono mt-4 flex items-center gap-1">
            <span>↑ 8.2%</span>
            <span className="text-theme-dim">conversion rate optimized</span>
          </p>
        </div>

        <div className="bg-theme-panel border border-theme-border p-6 rounded-2xl relative overflow-hidden group hover:border-theme-border-sub transition-all">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-xs font-medium text-theme-muted uppercase tracking-wider mb-2">{t('avgKpiScore')}</p>
              <h3 className="text-xl md:text-3xl font-bold text-theme-white tracking-tight">{stats.avgKpiScore}%</h3>
            </div>
            <div className="p-3 bg-emerald-500/10 rounded-xl text-amber-400 group-hover:scale-110 transition-transform">
              <Award className="w-5 h-5" />
            </div>
          </div>
          <p className="text-[11px] text-emerald-400 font-mono mt-4 flex items-center gap-1">
            <span>★ Excellent</span>
            <span className="text-theme-dim">Sharapat target bounds</span>
          </p>
        </div>

        {/* Row 2 */}
        <div className="bg-theme-panel border border-theme-border p-6 rounded-2xl relative overflow-hidden group hover:border-theme-border-sub transition-all">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-xs font-medium text-theme-muted uppercase tracking-wider mb-2">{t('totalSales')}</p>
              <h3 className="text-xl md:text-3xl font-bold text-theme-white tracking-tight">{stats.totalSales.toLocaleString()}</h3>
            </div>
            <div className="p-3 bg-theme-hover rounded-xl text-blue-400">
              <TrendingUp className="w-5 h-5" />
            </div>
          </div>
          <p className="text-[11px] text-theme-muted font-mono mt-4">
            Orders processed this month
          </p>
        </div>

        <div className="bg-theme-panel border border-theme-border p-6 rounded-2xl relative overflow-hidden group hover:border-theme-border-sub transition-all">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-xs font-medium text-theme-muted uppercase tracking-wider mb-2">{t('totalEmployees')}</p>
              <h3 className="text-xl md:text-3xl font-bold text-theme-white tracking-tight">{stats.totalEmployees}</h3>
            </div>
            <div className="p-3 bg-theme-hover rounded-xl text-purple-400">
              <Users className="w-5 h-5" />
            </div>
          </div>
          <p className="text-[11px] text-theme-muted font-mono mt-4">
            Active tracking profiles
          </p>
        </div>

        <div className="bg-theme-panel border border-theme-border p-6 rounded-2xl relative overflow-hidden group hover:border-theme-border-sub transition-all">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-xs font-medium text-theme-muted uppercase tracking-wider mb-2">{t('totalDepartments')}</p>
              <h3 className="text-xl md:text-3xl font-bold text-theme-white tracking-tight">{stats.totalDepartments}</h3>
            </div>
            <div className="p-3 bg-theme-hover rounded-xl text-pink-400">
              <Briefcase className="w-5 h-5" />
            </div>
          </div>
          <p className="text-[11px] text-theme-muted font-mono mt-4">
            Custom operational workspaces
          </p>
        </div>
      </div>

      {/* Main Charts area */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left pane: Revenue Trend Line */}
        <div className="lg:col-span-2 bg-theme-panel border border-theme-border p-6 rounded-2xl">
          <h4 className="text-sm font-semibold text-theme-white uppercase tracking-wider mb-4">
            {t('revenueTrendLine')}
          </h4>
          <div className="h-[220px] md:h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={dailyTrend}>
                <defs>
                  <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.25}/>
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke={theme === 'dark' ? '#1e293b' : '#e2e8f0'} />
                <XAxis dataKey="date" stroke={theme === 'dark' ? '#64748b' : '#475569'} tickFormatter={(val) => val.split('-')[2] || val} />
                <YAxis stroke={theme === 'dark' ? '#64748b' : '#475569'} />
                <Tooltip content={<CustomTooltip />} />
                <Area type="monotone" name="Revenue Amount" dataKey="revenue" stroke="#10b981" strokeWidth={2.5} fillOpacity={1} fill="url(#colorRevenue)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Right pane: Distribution Pie */}
        <div className="bg-theme-panel border border-theme-border p-6 rounded-2xl flex flex-col justify-between">
          <div>
            <h4 className="text-sm font-semibold text-theme-white uppercase tracking-wider mb-2">
              {t('kpiDistribution')}
            </h4>
            <p className="text-xs text-theme-muted mb-4">
              Monthly operator achievement bands
            </p>
          </div>
          {distributionData.length > 0 ? (
            <div className="flex flex-col items-center">
              <div className="h-44 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={distributionData}
                      cx="50%"
                      cy="50%"
                      innerRadius={55}
                      outerRadius={75}
                      paddingAngle={4}
                      dataKey="value"
                    >
                      {distributionData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="w-full grid grid-cols-3 gap-1 md:gap-2 mt-2">
                {distributionData.map((d, i) => (
                  <div key={i} className="text-center p-2 rounded-lg bg-theme-sub border border-theme-border">
                    <span className="block text-lg font-bold" style={{ color: d.color }}>{d.value}</span>
                    <span className="text-[9px] text-theme-muted uppercase tracking-tight block truncate">{d.name.split(' ')[0]}</span>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="text-center py-12 text-theme-dim text-sm">
              No performance reports computed for period.
            </div>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Department rankings list */}
        <div className="bg-theme-panel border border-theme-border p-6 rounded-2xl">
          <h4 className="text-sm font-semibold text-theme-white uppercase tracking-wider mb-4">
            {t('deptRankTitle')}
          </h4>
          <div className="h-[220px] md:h-[280px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={departmentScores} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" stroke={theme === 'dark' ? '#1e293b' : '#e2e8f0'} horizontal={false} />
                <XAxis type="number" stroke={theme === 'dark' ? '#64748b' : '#475569'} domain={[0, 120]} />
                <YAxis dataKey="department" type="category" stroke={theme === 'dark' ? '#64748b' : '#475569'} width={80} />
                <Tooltip content={<CustomTooltip />} />
                <Bar dataKey="score" name="Average KPI %" radius={[0, 4, 4, 0]}>
                  {departmentScores.map((entry: any, index: number) => {
                    let fill = '#3b82f6';
                    if (entry.score >= 100) fill = '#10b981';
                    else if (entry.score < 70) fill = '#f43f5e';
                    return <Cell key={`cell-${index}`} fill={fill} />;
                  })}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Highest performers roster */}
        <div className="bg-theme-panel border border-theme-border p-6 rounded-2xl flex flex-col justify-between">
          <div>
            <h4 className="text-sm font-semibold text-theme-white uppercase tracking-wider mb-4">
              {t('empRankTitle')}
            </h4>
            <div className="space-y-3.5">
              {employeeKpis && employeeKpis.length > 0 ? (
                employeeKpis.map((emp: any, index: number) => (
                  <div key={index} className="flex items-center justify-between p-3.5 rounded-xl bg-theme-sub border border-theme-border animate-fade-in">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-theme-hover font-bold text-xs flex justify-center items-center text-theme-text border border-theme-border-sub">
                        {index + 1}
                      </div>
                      <div>
                        <h5 className="text-xs font-semibold text-theme-text">{emp.employee}</h5>
                        <p className="text-[10px] text-theme-muted font-mono uppercase tracking-wider">{emp.department}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <span className="block text-xs font-bold text-emerald-500">{emp.kpiScore}%</span>
                      <span className={`text-[9px] font-semibold px-2 py-0.5 rounded-full ${
                        emp.status === 'Excellent' ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400' :
                        emp.status === 'Good' ? 'bg-blue-500/10 text-blue-600 dark:text-blue-400' :
                        'bg-amber-500/10 text-amber-600 dark:text-amber-500'
                      }`}>
                        {emp.status}
                      </span>
                    </div>
                  </div>
                ))
              ) : (
                <div className="text-center py-12 text-sm text-theme-dim">
                  No employee scoring calculated.
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
