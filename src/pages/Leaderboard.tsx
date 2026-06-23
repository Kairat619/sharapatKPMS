/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState } from 'react';
import { useSettings } from '../contexts/SettingsContext';
import { KPMSApiService } from '../services/api';
import { Crown, Sparkles, Medal, ShieldAlert, Heart, Calendar } from 'lucide-react';

export const Leaderboard: React.FC = () => {
  const { t } = useSettings();
  const [loading, setLoading] = useState<boolean>(true);
  const [leaderboard, setLeaderboard] = useState<any[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchLeaderboard = async () => {
      try {
        setLoading(true);
        const data = await KPMSApiService.getLeaderboard();
        setLeaderboard(data);
        setError(null);
      } catch (err: any) {
        setError(err.message || 'Error loading championship board.');
      } finally {
        setLoading(false);
      }
    };
    fetchLeaderboard();
  }, []);

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="h-10 bg-theme-panel w-1/3 rounded-lg animate-pulse" />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="h-64 bg-theme-panel rounded-xl border border-theme-border animate-pulse" />
          ))}
        </div>
      </div>
    );
  }

  if (error) {
    return <div className="text-rose-400 p-6 bg-rose-500/10 rounded-xl border border-rose-500/20">{error}</div>;
  }

  const firstPlace = leaderboard[0];
  const secondPlace = leaderboard[1];
  const thirdPlace = leaderboard[2];
  const remaining = leaderboard.slice(3);

  return (
    <div className="space-y-8 max-w-5xl mx-auto">
      {/* Header */}
      <div className="text-center space-y-2">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 text-[11px] font-bold uppercase tracking-wider">
          <Sparkles className="w-3.5 h-3.5" />
          {t('leaderboardTitle')}
        </div>
        <h2 className="text-xl md:text-3xl font-black tracking-tight text-white">
          Championship Standings
        </h2>
        <p className="text-xs md:text-sm text-theme-muted max-w-2xl mx-auto px-4">
          {t('leaderboardSubtitle')}
        </p>
      </div>

      {/* Podium Block */}
      {leaderboard.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-end pt-8">
          
          {/* Second Place */}
          {secondPlace && (
            <div className="bg-theme-panel border border-theme-border p-6 rounded-2xl relative flex flex-col justify-between h-[280px] order-2 md:order-1 hover:border-[#3b82f6] transition duration-150 shadow-lg">
              <div className="absolute top-0 right-0 p-4">
                <span className="text-3xl">🥈</span>
              </div>
              <div className="space-y-2">
                <Medal className="w-8 h-8 text-blue-400" />
                <h3 className="text-lg font-bold text-theme-white tracking-tight">{secondPlace.employee}</h3>
                <p className="text-[10px] text-blue-400 uppercase tracking-widest font-mono">{secondPlace.department}</p>
              </div>
              <div className="border-t border-theme-border/55 pt-4 space-y-2 font-mono text-xs">
                <div className="flex justify-between">
                  <span className="text-theme-muted">KPI Score:</span>
                  <span className="text-blue-400 font-bold">{secondPlace.kpiScore}%</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-theme-muted">Revenue:</span>
                  <span className="text-white font-semibold">${secondPlace.revenueGenerated.toLocaleString()}</span>
                </div>
              </div>
            </div>
          )}

          {/* First Place */}
          {firstPlace && (
            <div className="bg-theme-panel border-2 border-emerald-500/60 p-8 rounded-2xl relative flex flex-col justify-between h-[320px] order-1 md:order-2 hover:border-emerald-500 transition duration-150 shadow-2xl shadow-emerald-500/10">
              <div className="absolute top-0 right-0 p-4">
                <span className="text-4xl animate-bounce">👑</span>
              </div>
              <div className="space-y-2">
                <Crown className="w-10 h-10 text-emerald-400 animate-pulse" />
                <h3 className="text-xl font-black text-theme-white tracking-tight">{firstPlace.employee}</h3>
                <p className="text-xs text-emerald-400 uppercase tracking-widest font-bold font-mono">MVP • {firstPlace.department}</p>
              </div>
              <div className="border-t border-emerald-500/20 pt-4 space-y-2 font-mono text-xs">
                <div className="flex justify-between text-sm">
                  <span className="text-theme-muted">KPI Score:</span>
                  <span className="text-emerald-400 font-black">{firstPlace.kpiScore}%</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-theme-muted">Revenue Generated:</span>
                  <span className="text-white font-bold">${firstPlace.revenueGenerated.toLocaleString()}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-theme-muted">Leads Generated:</span>
                  <span className="text-white font-bold">{firstPlace.leadsGenerated}</span>
                </div>
              </div>
            </div>
          )}

          {/* Third Place */}
          {thirdPlace && (
            <div className="bg-theme-panel border border-theme-border p-6 rounded-2xl relative flex flex-col justify-between h-[260px] order-2 md:order-3 hover:border-[#f59e0b] transition duration-150 shadow-lg">
              <div className="absolute top-0 right-0 p-4">
                <span className="text-3xl">🥉</span>
              </div>
              <div className="space-y-2">
                <Medal className="w-8 h-8 text-amber-500" />
                <h3 className="text-lg font-bold text-theme-white tracking-tight">{thirdPlace.employee}</h3>
                <p className="text-[10px] text-amber-500 uppercase tracking-widest font-mono">{thirdPlace.department}</p>
              </div>
              <div className="border-t border-theme-border/55 pt-4 space-y-2 font-mono text-xs">
                <div className="flex justify-between">
                  <span className="text-theme-muted">KPI Score:</span>
                  <span className="text-amber-500 font-bold">{thirdPlace.kpiScore}%</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-theme-muted">Revenue:</span>
                  <span className="text-white font-semibold">${thirdPlace.revenueGenerated.toLocaleString()}</span>
                </div>
              </div>
            </div>
          )}

        </div>
      ) : (
        <div className="text-center py-12 text-theme-dim bg-theme-panel border border-theme-border rounded-2xl">
          No standing data compiled matching the current tracking cycle.
        </div>
      )}

      {/* Roster lists for remaining participants */}
      {remaining.length > 0 && (
        <div className="bg-theme-panel border border-theme-border rounded-2xl p-6">
          <h4 className="text-sm font-semibold text-theme-white uppercase tracking-wider mb-4">Contenders</h4>
          <div className="space-y-2.5">
            {remaining.map((emp, index) => (
              <div key={emp.employee} className="flex justify-between items-center p-3.5 bg-theme-sub border border-theme-border rounded-xl hover:border-gray-700 transition">
                <div className="flex items-center gap-3">
                  <span className="text-xs font-mono font-bold text-theme-dim">#{index + 4}</span>
                  <div>
                    <h5 className="text-xs font-semibold text-gray-200">{emp.employee}</h5>
                    <p className="text-[10px] text-theme-muted font-mono tracking-wider">{emp.department}</p>
                  </div>
                </div>
                <div className="flex items-center gap-6 font-mono text-xs">
                  <div className="text-right">
                    <span className="block text-[10px] text-theme-dim">REVENUE</span>
                    <span className="text-white font-semibold">${emp.revenueGenerated.toLocaleString()}</span>
                  </div>
                  <div className="text-right">
                    <span className="block text-[10px] text-theme-dim">SCORE</span>
                    <span className="text-emerald-400 font-bold">{emp.kpiScore}%</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
