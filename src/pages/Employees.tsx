/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState } from 'react';
import { useSettings } from '../contexts/SettingsContext';
import { KPMSApiService } from '../services/api';
import { Search, Filter, ChevronDown, ChevronUp, User, Layout, ArrowUpDown, Award, DollarSign, ListFilter, Percent } from 'lucide-react';

export const Employees: React.FC = () => {
  const { t } = useSettings();
  const [loading, setLoading] = useState<boolean>(true);
  const [employees, setEmployees] = useState<any[]>([]);
  const [search, setSearch] = useState<string>('');
  const [deptFilter, setDeptFilter] = useState<string>('All');
  const [sortBy, setSortBy] = useState<'score' | 'revenue' | 'leads'>('score');
  const [expandedEmployee, setExpandedEmployee] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchEmployees = async () => {
      try {
        setLoading(true);
        const data = await KPMSApiService.getEmployees();
        setEmployees(data);
        setError(null);
      } catch (err: any) {
        setError(err.message || 'Error occurred fetching employee metrics.');
      } finally {
        setLoading(false);
      }
    };
    fetchEmployees();
  }, []);

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="h-10 bg-theme-panel w-1/4 rounded-lg animate-pulse" />
        <div className="h-12 bg-theme-panel rounded-xl border border-theme-border animate-pulse" />
        <div className="space-y-3">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="h-16 bg-theme-panel rounded-xl border border-theme-border animate-pulse" />
          ))}
        </div>
      </div>
    );
  }

  if (error) {
    return <div className="text-rose-400 p-6 bg-rose-500/10 rounded-xl border border-rose-500/20">{error}</div>;
  }

  const departments = ['All', 'Sales', 'Livestream', 'SMM', 'Marketing', 'Warehouse', 'Logistics', 'Management'];

  // Sorting and Filtering logic
  const filteredEmployees = employees
    .filter(emp => {
      const matchesSearch = emp.employee.toLowerCase().includes(search.toLowerCase()) || 
                            emp.department.toLowerCase().includes(search.toLowerCase());
      const matchesDept = deptFilter === 'All' || emp.department === deptFilter;
      return matchesSearch && matchesDept;
    })
    .sort((a, b) => {
      if (sortBy === 'score') return b.kpiScore - a.kpiScore;
      if (sortBy === 'revenue') return b.revenueGenerated - a.revenueGenerated;
      if (sortBy === 'leads') return b.leadsGenerated - a.leadsGenerated;
      return 0;
    });

  const getStatusStyle = (status: string) => {
    switch (status) {
      case 'Excellent': return 'bg-emerald-500/10 text-emerald-400 border-emerald-500/35';
      case 'Good': return 'bg-blue-500/10 text-blue-400 border-blue-500/35';
      case 'Warning': return 'bg-amber-500/10 text-amber-500 border-amber-500/35';
      default: return 'bg-rose-500/10 text-rose-300 border-rose-500/35';
    }
  };

  const toggleExpand = (name: string) => {
    setExpandedEmployee(expandedEmployee === name ? null : name);
  };

  return (
    <div className="space-y-8">
      {/* Upper header */}
      <div>
        <h2 className="text-2xl font-bold tracking-tight text-theme-white mb-1">
          {t('employeePerformance')}
        </h2>
        <p className="text-sm text-theme-muted">
          Individual KPI scorecards, multi-tier weighted formulas, and contribution rankings.
        </p>
      </div>

      {/* Lookup Controls */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 bg-theme-panel p-4 rounded-xl border border-theme-border">
        {/* Search */}
        <div className="md:col-span-2 relative">
          <Search className="absolute left-3 top-2.5 w-4.5 h-4.5 text-theme-dim" />
          <input
            type="text"
            placeholder={t('searchPlaceholder')}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-theme-hover border border-theme-border-sub rounded-lg pl-10 pr-4 py-2 text-sm text-theme-text focus:outline-none focus:border-emerald-500 placeholder-gray-500"
          />
        </div>

        {/* Dept Filter */}
        <div className="relative">
          <ListFilter className="absolute left-3 top-2.5 w-4.5 h-4.5 text-theme-dim" />
          <select
            value={deptFilter}
            onChange={(e) => setDeptFilter(e.target.value)}
            className="w-full bg-theme-hover border border-theme-border-sub rounded-lg pl-10 pr-3 py-2 text-sm text-theme-text focus:outline-none focus:border-emerald-500 cursor-pointer"
          >
            {departments.map(d => (
              <option key={d} value={d}>
                {d === 'All' ? t('allDepts') : d}
              </option>
            ))}
          </select>
        </div>

        {/* Sort selector */}
        <div className="relative">
          <ArrowUpDown className="absolute left-3 top-2.5 w-4.5 h-4.5 text-theme-dim" />
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as any)}
            className="w-full bg-theme-hover border border-theme-border-sub rounded-lg pl-10 pr-3 py-2 text-sm text-theme-text focus:outline-none focus:border-emerald-500 cursor-pointer"
          >
            <option value="score">Sort by KPI Score</option>
            <option value="revenue">Sort by Revenue</option>
            <option value="leads">Sort by Leads</option>
          </select>
        </div>
      </div>

      {/* Roster list */}
      <div className="space-y-3">
        {filteredEmployees.length > 0 ? (
          filteredEmployees.map((emp, index) => {
            const isExpanded = expandedEmployee === emp.employee;
            return (
              <div
                key={emp.employee}
                className="bg-theme-panel border border-theme-border rounded-2xl hover:border-theme-border-sub transition duration-150 overflow-hidden"
              >
                {/* Roster brief */}
                <div
                  onClick={() => toggleExpand(emp.employee)}
                  className="p-5 flex flex-col md:flex-row justify-between md:items-center gap-4 cursor-pointer"
                >
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 rounded-full bg-theme-hover font-bold text-sm text-theme-muted flex justify-center items-center border border-theme-border">
                      {index + 1}
                    </div>
                    <div>
                      <h4 className="text-sm font-semibold text-theme-white">{emp.employee}</h4>
                      <p className="text-[11px] text-theme-muted font-mono tracking-wider transition-colors">
                        {emp.department} • June 2026
                      </p>
                    </div>
                  </div>

                  {/* Summary Indicators */}
                  <div className="grid grid-cols-3 md:flex md:items-center gap-6 text-xs font-mono">
                    <div className="text-center md:text-right">
                      <span className="block text-[10px] text-theme-muted uppercase tracking-tight mb-0.5">KPI Score</span>
                      <span className="text-sm font-bold text-emerald-400">{emp.kpiScore}%</span>
                    </div>
                    <div className="text-center md:text-right">
                      <span className="block text-[10px] text-theme-muted uppercase tracking-tight mb-0.5">Revenue</span>
                      <span className="text-sm font-bold text-theme-white">${emp.revenueGenerated.toLocaleString()}</span>
                    </div>
                    <div className="text-center md:text-right">
                      <span className="block text-[10px] text-theme-muted uppercase tracking-tight mb-0.5">Leads</span>
                      <span className="text-sm font-bold text-theme-white">{emp.leadsGenerated}</span>
                    </div>
                  </div>

                  {/* Accordion toggler and status */}
                  <div className="flex items-center justify-between md:justify-end gap-3 pt-3 md:pt-0 border-t md:border-none border-gray-800">
                    <span className={`px-3 py-1 rounded-full text-xs font-semibold border ${getStatusStyle(emp.status)}`}>
                      {emp.status}
                    </span>
                    {isExpanded ? (
                      <ChevronUp className="w-5 h-5 text-theme-muted" />
                    ) : (
                      <ChevronDown className="w-5 h-5 text-theme-muted" />
                    )}
                  </div>
                </div>

                {/* Extended Details pane */}
                {isExpanded && (
                  <div className="px-4 md:px-5 pb-5 pt-1 border-t border-theme-border/55 bg-theme-sub text-xs">
                    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-3 lg:grid-cols-6 gap-3 md:gap-4 py-4">
                      {/* Mapping the constituent KPI values */}
                      {Object.entries(emp.metrics).map(([metricKey, mVal]: any) => (
                        <div key={metricKey} className="p-2.5 md:p-3 bg-theme-panel rounded-xl border border-theme-border flex flex-col justify-between">
                          <div>
                            <span className="text-[10px] text-theme-muted uppercase tracking-wider block font-medium mb-1 truncate">{metricKey}</span>
                            <span className="text-xs font-bold text-theme-white block">
                              {mVal.actual.toLocaleString()}
                              <span className="text-theme-dim font-normal text-[10px]"> / {mVal.target.toLocaleString()}</span>
                            </span>
                          </div>
                          <div className="mt-3 flex items-center justify-between">
                            <span className="text-[10px] text-theme-muted">Achieved</span>
                            <span className={`font-mono font-bold text-[11px] ${
                              mVal.score >= 100 ? 'text-emerald-400' : mVal.score >= 70 ? 'text-amber-500' : 'text-rose-400'
                            }`}>{mVal.score}%</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            );
          })
        ) : (
          <div className="text-center py-12 text-sm text-theme-dim bg-theme-panel border border-theme-border rounded-2xl">
            No matches found for employee search or active filters.
          </div>
        )}
      </div>
    </div>
  );
};
