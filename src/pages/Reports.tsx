/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState } from 'react';
import { useSettings } from '../contexts/SettingsContext';
import { KPMSApiService } from '../services/api';
import { FileSpreadsheet, Download, RefreshCw, FileText, Printer, CheckCircle, ShieldAlert } from 'lucide-react';

export const Reports: React.FC = () => {
  const { t } = useSettings();
  const [loading, setLoading] = useState<boolean>(true);
  const [data, setData] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);

  const fetchReportsData = async () => {
    try {
      setLoading(true);
      const res = await KPMSApiService.getReports();
      setData(res);
      setError(null);
    } catch (err: any) {
      setError(err.message || 'Error occurred pulling report archives.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReportsData();
  }, []);

  // Universal CSV Downloader
  const downloadCsv = (filterType: 'all' | 'sales' | 'smm' | 'audits') => {
    if (!data) return;
    
    let rows: any[] = [];
    let headers: string[] = [];
    let filename = 'Sharapat_KPMS_Report.csv';

    if (filterType === 'audits') {
      rows = data.audits;
      headers = ['Timestamp', 'User', 'Action', 'Entity', 'RecordID', 'Details'];
      filename = 'Sharapat_Security_Audit_Logs.csv';
    } else {
      rows = data.reports;
      if (filterType !== 'all') {
        rows = rows.filter(r => r.department.toLowerCase() === filterType.toLowerCase());
      }
      headers = [
        'ID', 'Date', 'Department', 'Platform', 'AccountName', 'Marketer', 'SMMSpecialist', 
        'Videographer', 'Reach', 'Views', 'Likes', 'Comments', 'Saves', 'Leads', 'Stories', 
        'Posts', 'Reels', 'StartingFollowers', 'EndingFollowers', 'ContentHours', 'AdCost', 'Orders', 'SalesAmount'
      ];
      filename = `Sharapat_${filterType.toUpperCase()}_Records_${new Date().toISOString().substring(0, 10)}.csv`;
    }

    // Generate CSV string
    const csvContent = [
      headers.join(','),
      ...rows.map(r => {
        if (filterType === 'audits') {
          return [
            `"${r.timestamp || ''}"`,
            `"${r.user || ''}"`,
            `"${r.action || ''}"`,
            `"${r.entity || ''}"`,
            `"${r.recordId || ''}"`,
            `"${(r.details || '').replace(/"/g, '""')}"`
          ].join(',');
        } else {
          return [
            `"${r.id || ''}"`,
            `"${r.date || ''}"`,
            `"${r.department || ''}"`,
            `"${r.platform || ''}"`,
            `"${r.accountName || ''}"`,
            `"${r.marketer || ''}"`,
            `"${r.smmSpecialist || ''}"`,
            `"${r.videographer || ''}"`,
            r.reach, r.views, r.likes, r.comments, r.saves, r.leads, r.stories, r.posts, r.reels,
            r.startingFollowers, r.endingFollowers, r.contentHours, r.advertisingCost, r.orders, r.salesAmount
          ].join(',');
        }
      })
    ].join('\n');

    // Trigger standard download anchor tag
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', filename);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handlePrint = () => {
    window.print();
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="h-10 bg-theme-panel w-1/4 rounded-lg animate-pulse" />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="h-64 bg-theme-panel rounded-xl animate-pulse" />
          <div className="h-64 bg-theme-panel rounded-xl animate-pulse" />
        </div>
      </div>
    );
  }

  if (error || !data) {
    return <div className="text-rose-400 p-6 bg-rose-500/10 rounded-xl border border-rose-500/20">{error}</div>;
  }

  return (
    <div className="space-y-8 print:bg-white print:text-black">
      {/* Page Header */}
      <div className="flex justify-between items-center print:hidden">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-theme-white mb-1">
            {t('reportsCenter')}
          </h2>
          <p className="text-sm text-theme-muted">
            {t('reportsSubtitle')}
          </p>
        </div>
        <button
          onClick={fetchReportsData}
          className="p-2 bg-theme-panel hover:bg-theme-hover text-theme-muted hover:text-white rounded-lg border border-theme-border transition"
        >
          <RefreshCw className="w-4 h-4" />
        </button>
      </div>

      {/* Export Options Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 print:hidden">
        
        {/* Export Card 1 */}
        <div className="bg-theme-panel border border-theme-border p-6 rounded-2xl flex flex-col justify-between hover:border-emerald-500/45 transition">
          <div>
            <FileSpreadsheet className="w-8 h-8 text-emerald-400 mb-3" />
            <h4 className="font-bold text-theme-white tracking-tight">{t('monthlyReport')}</h4>
            <p className="text-xs text-theme-muted mt-1">Export consolidated Monthly KPI stats matching June 2026.</p>
          </div>
          <button
            onClick={() => downloadCsv('all')}
            className="mt-6 w-full flex items-center justify-center gap-2 py-2 bg-emerald-600/15 hover:bg-emerald-600 text-emerald-400 hover:text-white text-xs font-semibold rounded-lg transition"
          >
            <Download className="w-3.5 h-3.5" />
            {t('exportCsv')}
          </button>
        </div>

        {/* Export Card 2 */}
        <div className="bg-theme-panel border border-theme-border p-6 rounded-2xl flex flex-col justify-between hover:border-emerald-500/45 transition">
          <div>
            <FileSpreadsheet className="w-8 h-8 text-blue-400 mb-3" />
            <h4 className="font-bold text-theme-white tracking-tight">{t('deptReport')}</h4>
            <p className="text-xs text-theme-muted mt-1">Export Sales department records with conversions and financial data.</p>
          </div>
          <button
            onClick={() => downloadCsv('sales')}
            className="mt-6 w-full flex items-center justify-center gap-2 py-2 bg-emerald-600/15 hover:bg-emerald-600 text-emerald-400 hover:text-white text-xs font-semibold rounded-lg transition"
          >
            <Download className="w-3.5 h-3.5" />
            {t('exportCsv')}
          </button>
        </div>

        {/* Export Card 3 */}
        <div className="bg-theme-panel border border-theme-border p-6 rounded-2xl flex flex-col justify-between hover:border-emerald-500/45 transition">
          <div>
            <FileSpreadsheet className="w-8 h-8 text-purple-400 mb-3" />
            <h4 className="font-bold text-theme-white tracking-tight">{t('empReport')}</h4>
            <p className="text-xs text-theme-muted mt-1">Export social/organic SMM specific metrics reports sheet.</p>
          </div>
          <button
            onClick={() => downloadCsv('smm')}
            className="mt-6 w-full flex items-center justify-center gap-2 py-2 bg-emerald-600/15 hover:bg-emerald-600 text-emerald-400 hover:text-white text-xs font-semibold rounded-lg transition"
          >
            <Download className="w-3.5 h-3.5" />
            {t('exportCsv')}
          </button>
        </div>

        {/* Export Card 4 */}
        <div className="bg-theme-panel border border-theme-border p-6 rounded-2xl flex flex-col justify-between hover:border-emerald-500/45 transition">
          <div>
            <FileText className="w-8 h-8 text-amber-500 mb-3" />
            <h4 className="font-bold text-theme-white tracking-tight">Print Layout</h4>
            <p className="text-xs text-theme-muted mt-1">Trigger system printing on active viewport lists cleanly.</p>
          </div>
          <button
            onClick={handlePrint}
            className="mt-6 w-full flex items-center justify-center gap-2 py-2 bg-theme-hover hover:bg-theme-accent-hover text-gray-200 text-xs font-semibold rounded-lg transition"
          >
            <Printer className="w-3.5 h-3.5 text-amber-400" />
            {t('exportPdf')}
          </button>
        </div>

      </div>

      {/* Audit logs listing */}
      <div className="bg-theme-panel border border-theme-border rounded-2xl p-6 print:p-0 print:border-none print:bg-transparent">
        <div className="flex justify-between items-center mb-6 print:hidden">
          <div>
            <h3 className="text-base font-bold text-theme-white tracking-tight">{t('auditLogs')}</h3>
            <p className="text-xs text-theme-muted mt-0.5">Real-time mutation actions triggered inside sheets.</p>
          </div>
          <button
            onClick={() => downloadCsv('audits')}
            className="flex items-center gap-2 px-3 py-1.5 bg-theme-hover border border-theme-border-sub hover:bg-gray-800 text-gray-200 text-xs font-semibold rounded-lg transition"
          >
            <Download className="w-3.5 h-3.5" />
            Download Audit Logs
          </button>
        </div>

        {/* Table representation */}
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs font-mono text-theme-muted border-collapse min-w-[600px]">
            <thead>
              <tr className="border-b border-theme-border text-theme-muted uppercase tracking-widest text-[9px] font-bold">
                <th className="py-2.5 px-3 md:py-3 md:px-4">{t('logTimestamp')}</th>
                <th className="py-2.5 px-3 md:py-3 md:px-4">{t('logUser')}</th>
                <th className="py-2.5 px-3 md:py-3 md:px-4">{t('logAction')}</th>
                <th className="py-2.5 px-3 md:py-3 md:px-4">{t('logEntity')}</th>
                <th className="py-2.5 px-3 md:py-3 md:px-4">Record ID</th>
                <th className="py-2.5 px-3 md:py-3 md:px-4 print:hidden">{t('logDetails')}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#1e293b]/55">
              {data.audits && data.audits.length > 0 ? (
                data.audits.map((item: any, idx: number) => {
                  let badge = 'text-blue-400';
                  if (item.action === 'Create' || item.action === 'CreateUser') badge = 'text-emerald-400';
                  if (item.action === 'Delete') badge = 'text-rose-400';

                  return (
                    <tr key={idx} className="hover:bg-theme-hover/30 transition">
                      <td className="py-2.5 px-3 md:py-3 md:px-4 text-[10px] text-theme-dim">
                        {new Date(item.timestamp).toLocaleString()}
                      </td>
                      <td className="py-2.5 px-3 md:py-3 md:px-4 font-semibold text-theme-white">
                        {item.user}
                      </td>
                      <td className={`py-2.5 px-3 md:py-3 md:px-4 font-bold ${badge}`}>
                        {item.action}
                      </td>
                      <td className="py-2.5 px-3 md:py-3 md:px-4 text-theme-muted">
                        {item.entity}
                      </td>
                      <td className="py-2.5 px-3 md:py-3 md:px-4 text-[11px] text-emerald-400 font-semibold uppercase">
                        {item.recordId}
                      </td>
                      <td className="py-2.5 px-3 md:py-3 md:px-4 text-theme-dim max-w-xs truncate print:hidden" title={item.details}>
                        {item.details}
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-theme-dim">
                    No historical corporate audits logged inside sheet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
