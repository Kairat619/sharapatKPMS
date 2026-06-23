/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState } from 'react';
import { useSettings } from '../contexts/SettingsContext';
import { KPMSApiService } from '../services/api';
import { Settings2, Save, Sparkles, BookOpen, Key, Link2, CircleAlert, CheckCircle, FileJson, Copy, Check } from 'lucide-react';
import { GOOGLE_APPS_SCRIPT_CODE } from '../backend/apps-script-code';

export const Settings: React.FC = () => {
  const { t, gasUrl, setGasUrl } = useSettings();
  const [targetUrl, setTargetUrl] = useState<string>(gasUrl);
  const [activeTab, setActiveTab] = useState<'kpi' | 'guides'>('kpi');
  const [loading, setLoading] = useState<boolean>(false);
  const [notif, setNotif] = useState<{ type: 'success' | 'error'; msg: string } | null>(null);

  // KPIs benchmarks settings variables
  const [excellent, setExcellent] = useState<string>('100');
  const [good, setGood] = useState<string>('90');
  const [warning, setWarning] = useState<string>('70');
  const [bonus, setBonus] = useState<string>('10');
  const [currency, setCurrency] = useState<string>('USD');
  const [copied, setCopied] = useState<boolean>(false);

  const handleCopyScript = () => {
    navigator.clipboard.writeText(GOOGLE_APPS_SCRIPT_CODE);
    setCopied(true);
    setTimeout(() => {
      setCopied(false);
    }, 2500);
  };

  useEffect(() => {
    const fetchSettings = async () => {
      try {
        const data = await KPMSApiService.getSettings();
        data.forEach((s: any) => {
          if (s.Key === 'ExcellentThreshold') setExcellent(s.Value);
          if (s.Key === 'GoodThreshold') setGood(s.Value);
          if (s.Key === 'WarningThreshold') setWarning(s.Value);
          if (s.Key === 'BonusPercentage') setBonus(s.Value);
          if (s.Key === 'Currency') setCurrency(s.Value);
        });
      } catch (e) {
        // Safe lock
      }
    };
    fetchSettings();
  }, []);

  const handleSaveGasUrl = (e: React.FormEvent) => {
    e.preventDefault();
    setGasUrl(targetUrl);
    setNotif({
      type: 'success',
      msg: targetUrl ? 'Production Apps Script API Endpoint Activated' : 'Local Mock Simulation Restored'
    });
  };

  const handleSaveKPIThresholds = async () => {
    try {
      setLoading(true);
      await KPMSApiService.saveSetting('ExcellentThreshold', excellent);
      await KPMSApiService.saveSetting('GoodThreshold', good);
      await KPMSApiService.saveSetting('WarningThreshold', warning);
      await KPMSApiService.saveSetting('BonusPercentage', bonus);
      await KPMSApiService.saveSetting('Currency', currency);
      
      setNotif({ type: 'success', msg: 'System thresholds updated inside Master Sheet successfully!' });
    } catch (err: any) {
      setNotif({ type: 'error', msg: err.message || 'Error occurred updating system setting rows.' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-8 max-w-5xl mx-auto">
      {/* Header */}
      <div>
        <h2 className="text-2xl font-bold tracking-tight text-theme-white mb-1">
          {t('settings')}
        </h2>
        <p className="text-sm text-theme-muted">
          Set up spreadsheet sync parameters, modify ranking thresholds, and review documentation.
        </p>
      </div>

      {notif && (
        <div className={`p-4 rounded-xl border flex items-center gap-2.5 text-xs ${
          notif.type === 'success' ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400' : 'bg-rose-500/10 border-rose-500/30 text-rose-300'
        }`}>
          {notif.type === 'success' ? <CheckCircle className="w-4 h-4 flex-shrink-0" /> : <CircleAlert className="w-4 h-4 flex-shrink-0" />}
          <span>{notif.msg}</span>
        </div>
      )}

      {/* Tabs */}
      <div className="flex border-b border-theme-border gap-3 md:gap-6 text-[11px] md:text-sm font-semibold overflow-x-auto">
        <button
          onClick={() => setActiveTab('kpi')}
          className={`pb-3 flex items-center gap-1.5 md:gap-2 border-b-2 transition shrink-0 ${
            activeTab === 'kpi' ? 'border-emerald-500 text-emerald-400 font-bold' : 'border-transparent text-theme-muted hover:text-white'
          }`}
        >
          <Settings2 className="w-3.5 h-3.5 md:w-4 md:h-4 shrink-0" />
          <span>General & KPI Metrics</span>
        </button>
        <button
          onClick={() => setActiveTab('guides')}
          className={`pb-3 flex items-center gap-1.5 md:gap-2 border-b-2 transition shrink-0 ${
            activeTab === 'guides' ? 'border-emerald-500 text-emerald-400 font-bold' : 'border-transparent text-theme-muted hover:text-white'
          }`}
        >
          <BookOpen className="w-3.5 h-3.5 md:w-4 md:h-4 shrink-0" />
          <span>Installation & Deploys Guide</span>
        </button>
      </div>

      {activeTab === 'kpi' ? (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          {/* left column */}
          <div className="lg:col-span-2 space-y-6">
            {/* Google Apps Script Integration */}
            <div className="bg-theme-panel border border-theme-border p-6 rounded-2xl">
              <div className="flex items-center gap-2 mb-4">
                <Link2 className="w-4.5 h-4.5 text-emerald-400" />
                <h3 className="font-bold text-theme-white text-sm uppercase tracking-wider">{t('setupNeeded')}</h3>
              </div>
              <p className="text-xs text-theme-muted mb-4 leading-relaxed">
                Configure your deployed REST Endpoint here. Once entered, the app transitions off local mock simulations and routes directly to Google Sheets database worksheets.
              </p>

              <form onSubmit={handleSaveGasUrl} className="space-y-4 text-xs">
                <div>
                  <label className="block text-theme-muted mb-1 font-medium">{t('gasUrlLabel')}</label>
                  <input
                    type="url"
                    placeholder="https://script.google.com/macros/s/AKfycb.../exec"
                    value={targetUrl}
                    onChange={(e) => setTargetUrl(e.target.value)}
                    className="w-full bg-theme-hover border border-theme-border-sub rounded-lg px-3 py-2.5 text-sm text-theme-white placeholder-theme-dim focus:outline-none focus:border-emerald-500"
                  />
                </div>
                <div className="flex justify-between items-center bg-theme-sub p-3 rounded-xl border border-theme-border">
                  <span className={`text-[10px] font-semibold ${gasUrl ? 'text-emerald-400' : 'text-amber-500'}`}>
                    {gasUrl ? t('isProductionMessage') : t('isMockMessage')}
                  </span>
                  <button
                    type="submit"
                    className="px-4 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg font-bold"
                  >
                    {t('testAndSave')}
                  </button>
                </div>
              </form>
            </div>

            {/* Threshold rules config */}
            <div className="bg-theme-panel border border-theme-border p-6 rounded-2xl">
              <div className="flex items-center gap-2 mb-4">
                <Key className="w-4.5 h-4.5 text-emerald-400" />
                <h3 className="font-bold text-theme-white text-sm uppercase tracking-wider">KPI Threshold Bounds</h3>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
                <div>
                  <label className="block text-theme-muted mb-1 font-medium">Excellent Ratio (percent)</label>
                  <input
                    type="number"
                    value={excellent}
                    onChange={(e) => setExcellent(e.target.value)}
                    className="w-full bg-theme-hover border border-theme-border-sub rounded-lg px-3 py-2 text-theme-text"
                  />
                </div>
                <div>
                  <label className="block text-theme-muted mb-1 font-medium">Good Ratio (percent)</label>
                  <input
                    type="number"
                    value={good}
                    onChange={(e) => setGood(e.target.value)}
                    className="w-full bg-theme-hover border border-theme-border-sub rounded-lg px-3 py-2 text-theme-text"
                  />
                </div>
                <div>
                  <label className="block text-theme-muted mb-1 font-medium">Warning Ratio (percent)</label>
                  <input
                    type="number"
                    value={warning}
                    onChange={(e) => setWarning(e.target.value)}
                    className="w-full bg-theme-hover border border-theme-border-sub rounded-lg px-3 py-2 text-theme-text"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs pt-4">
                <div>
                  <label className="block text-theme-muted mb-1 font-medium">Bonus Percentage (%)</label>
                  <input
                    type="number"
                    value={bonus}
                    onChange={(e) => setBonus(e.target.value)}
                    className="w-full bg-theme-hover border border-theme-border-sub rounded-lg px-3 py-2 text-theme-text"
                  />
                </div>
                <div>
                  <label className="block text-theme-muted mb-1 font-medium">Standard Currency Code</label>
                  <input
                    type="text"
                    value={currency}
                    onChange={(e) => setCurrency(e.target.value)}
                    className="w-full bg-theme-hover border border-theme-border-sub rounded-lg px-3 py-2 text-theme-text"
                  />
                </div>
              </div>

              <div className="mt-6 pt-4 border-t border-theme-border/55 flex justify-end">
                <button
                  type="button"
                  onClick={handleSaveKPIThresholds}
                  disabled={loading}
                  className="flex items-center gap-2 px-5 py-2.5 bg-[#172554] hover:bg-blue-900 border border-blue-800 text-blue-300 font-bold text-xs rounded-xl transition"
                >
                  <Save className="w-4 h-4 text-blue-300" />
                  Save Database Parameters
                </button>
              </div>
            </div>
          </div>

          {/* info sidebar */}
          <div className="bg-theme-panel border border-theme-border p-6 rounded-2xl h-fit space-y-4">
            <h4 className="text-xs font-bold text-theme-white uppercase tracking-wider">Dynamic KPI Formula Weights</h4>
            <p className="text-xs text-theme-muted leading-relaxed">
              Standard formulas calculated inside code using the requested corporate coefficients:
            </p>
            <div className="space-y-2 text-xs font-mono">
              <div className="flex justify-between border-b border-gray-800 pb-2">
                <span className="text-theme-muted">Marketer Lead count</span>
                <span className="text-emerald-400">30%</span>
              </div>
              <div className="flex justify-between border-b border-gray-800 pb-2">
                <span className="text-theme-muted">SMM Specialist Reach</span>
                <span className="text-emerald-400">20%</span>
              </div>
              <div className="flex justify-between border-b border-gray-800 pb-2">
                <span className="text-theme-muted">Social Video Views</span>
                <span className="text-emerald-400">15%</span>
              </div>
              <div className="flex justify-between border-b border-gray-800 pb-2">
                <span className="text-theme-muted">Follower Growth</span>
                <span className="text-emerald-400">15%</span>
              </div>
              <div className="flex justify-between border-b border-gray-800 pb-2">
                <span className="text-theme-muted">Stories Count</span>
                <span className="text-emerald-400">10%</span>
              </div>
              <div className="flex justify-between pb-2">
                <span className="text-theme-muted">Posts + Reels</span>
                <span className="text-emerald-400">10%</span>
              </div>
            </div>
          </div>

        </div>
      ) : (
        /* Guides tab */
        <div className="bg-theme-panel p-8 border border-theme-border rounded-2xl text-xs space-y-8 max-w-4xl leading-relaxed text-theme-muted">
          
          {/* English Guides */}
          <section className="space-y-4">
            <h3 className="text-lg font-bold text-theme-white border-b border-theme-border pb-2 text-emerald-400">
              🇬🇧 English Setup and Deployment Guide
            </h3>
            <div className="space-y-4">
              <div>
                <h4 className="font-bold text-theme-white text-sm flex items-center gap-1.5 mb-1.5">
                  <span className="w-5 h-5 rounded bg-emerald-500/10 text-emerald-400 text-xs font-mono flex items-center justify-center">1</span>
                  Create Your master Google Sheets database
                </h4>
                <p>
                  Create a clean Google Sheet or open your existing sheet at: <code className="bg-gray-800 text-theme-muted px-1 py-0.5 rounded font-mono">https://docs.google.com/spreadsheets/d/1MjuY7TCC-vRriF-K3yAbyOZFZyC3QaZO</code>.
                </p>
              </div>

              <div>
                <h4 className="font-bold text-theme-white text-sm flex items-center gap-1.5 mb-1.5">
                  <span className="w-5 h-5 rounded bg-emerald-500/10 text-emerald-400 text-xs font-mono flex items-center justify-center">2</span>
                  Embed the Apps Script Database Core
                </h4>
                <p>
                  Inside the Google Sheet container, click on <b>Extensions</b> &rarr; <b>Apps Script</b>. Delete any existing template code inside the text workspace. You can copy the clean, deployment-ready code directly using the button below to avoid syntax/export errors:
                </p>
                <div className="mt-2.5 flex flex-wrap items-center gap-2.5">
                  <button
                    onClick={handleCopyScript}
                    className="flex items-center gap-2 px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 active:scale-95 text-white font-semibold rounded-lg shadow-sm transition-all focus:outline-none cursor-pointer duration-150 text-xs"
                  >
                    {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                    {copied ? "Copied to Clipboard!" : "Copy Apps Script Code"}
                  </button>
                  <span className="text-theme-muted text-[11px]">
                    (Pasting this code will avoid any "Unexpected token 'export'" errors)
                  </span>
                </div>
              </div>

              <div>
                <h4 className="font-bold text-theme-white text-sm flex items-center gap-1.5 mb-1.5">
                  <span className="w-5 h-5 rounded bg-emerald-500/10 text-emerald-400 text-xs font-mono flex items-center justify-center">3</span>
                  Deploy as a Public REST API Web App
                </h4>
                <p className="space-y-1">
                  Click on the blue <b>Deploy</b> button at the top right, then select <b>New deployment</b>. Select <b>Web app</b> from the settings gear icon. Configure the settings exactly as follows:
                </p>
                <ul className="list-disc pl-5 space-y-1 mt-1 text-theme-muted">
                  <li>Description: <code className="font-mono text-theme-muted">Sharapat KPMS API Gateway</code></li>
                  <li>Execute as: <b>Me (your active Gmail profile)</b></li>
                  <li>Who has access: <b>Anyone</b></li>
                </ul>
                <p className="mt-2 text-amber-400 p-2 bg-amber-500/10 border border-amber-500/25 rounded-lg flex items-start gap-1.5">
                  <span className="font-bold">Important note:</span> You must select "Anyone" so that the React client can communicate with the Apps Script REST gateway from Vercel without trigger limits.
                </p>
              </div>

              <div>
                <h4 className="font-bold text-theme-white text-sm flex items-center gap-1.5 mb-1.5">
                  <span className="w-5 h-5 rounded bg-emerald-500/10 text-emerald-400 text-xs font-mono flex items-center justify-center">4</span>
                  Authorize & Copy Endpoint URL
                </h4>
                <p>
                  Click on Deploy, authorize access permissions for your sheet database by clicking the prompts (Advanced &rarr; Go to Sharapat KPI), copy the generated <b>Web App URL</b> from the build success screen, paste it inside the <i>General & KPI Metrics</i> tab on this page, and click test, and you are live!
                </p>
              </div>
            </div>
          </section>

          {/* Kazakh Guides */}
          <section className="space-y-4 pt-4 border-t border-theme-border/55">
            <h3 className="text-lg font-bold text-theme-white border-b border-theme-border pb-2 text-emerald-400">
              🇰🇿 Жүйені орнату және пайдалану бойынша нұсқаулық
            </h3>
            <div className="space-y-4">
              <div>
                <h4 className="font-bold text-theme-white text-sm flex items-center gap-1.5 mb-1.5">
                  <span className="w-5 h-5 rounded bg-emerald-500/10 text-emerald-400 text-xs font-mono flex items-center justify-center">1</span>
                  Google Sheets деректер жинағын ашу
                </h4>
                <p>
                  Google Sheet кестесін ашыңыз немесе өз парақшаңызды келесі сілтеме арқылы ашып дайындаңыз: <code className="bg-gray-800 text-theme-muted px-1 py-0.5 rounded font-mono">https://docs.google.com/spreadsheets/d/1MjuY7TCC-vRriF-K3yAbyOZFZyC3QaZO</code>.
                </p>
              </div>

              <div>
                <h4 className="font-bold text-theme-white text-sm flex items-center gap-1.5 mb-1.5">
                  <span className="w-5 h-5 rounded bg-emerald-500/10 text-emerald-400 text-xs font-mono flex items-center justify-center">2</span>
                  Ақпараттық қабатты баптау (Apps Script)
                </h4>
                <p>
                  Google кестесінің мәзір жолағында <b>Extensions</b> &rarr; <b>Apps Script</b> таңдаңыз. Бастапқы шаблондық кодтарды өшіріп, төмендегі түйме арқылы таза кодты көшіріп орнатыңыз ("Unexpected token 'export'" қателігін тудырмас үшін):
                </p>
                <div className="mt-2.5 flex flex-wrap items-center gap-2.5">
                  <button
                    onClick={handleCopyScript}
                    className="flex items-center gap-2 px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 active:scale-95 text-white font-semibold rounded-lg shadow-sm transition-all focus:outline-none cursor-pointer duration-150 text-xs"
                  >
                    {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                    {copied ? "Буферге көшірілді!" : "Apps Script кодын көшіру"}
                  </button>
                  <span className="text-theme-muted text-[11px]">
                    (TypeScript-тің экспортталған орамасынсыз таза код)
                  </span>
                </div>
              </div>

              <div>
                <h4 className="font-bold text-theme-white text-sm flex items-center gap-1.5 mb-1.5">
                  <span className="w-5 h-5 rounded bg-emerald-500/10 text-emerald-400 text-xs font-mono flex items-center justify-center">3</span>
                  Веб-API жүйесін іске қосу (Deployment)
                </h4>
                <p className="space-y-1">
                  Оң жақ жоғары бұрыштағы көк <b>Deploy</b> түймесіне басып, <b>New deployment</b> таңдаңыз. Тісті дөңгелектен <b>Web app</b> таңдап, баптауларды келесідей орындаңыз:
                </p>
                <ul className="list-disc pl-5 space-y-1 mt-1 text-theme-muted">
                  <li>Сипаттама (Description): <code className="font-mono text-theme-muted">Sharapat KPMS API Gateway</code></li>
                  <li>Парақшаны басқарушы (Execute as): <b>Me (өз Gmail аккаунтыңыз)</b></li>
                  <li>Рұқсат шегі (Who has access): <b>Anyone</b></li>
                </ul>
                <p className="mt-2 text-amber-300 p-2 bg-amber-500/10 border border-amber-500/35 rounded-lg">
                  Мәліметтерді еш кедергісіз сақтау үшін <b>Who has access: Anyone</b> болуын қатаң тексеріңіз.
                </p>
              </div>

              <div>
                <h4 className="font-bold text-theme-white text-sm flex items-center gap-1.5 mb-1.5">
                  <span className="w-5 h-5 rounded bg-emerald-500/10 text-emerald-400 text-xs font-mono flex items-center justify-center">4</span>
                  Эндпоинт сілтемесін құрылғыға қосу
                </h4>
                <p>
                  Рұқсаттар бергеннен кейін (Advanced &rarr; Go to Sharapat KPI), Apps Script ұсынған <b>Web App URL</b> сілтемесін көшіріп, осы парақшадағы <i>General & KPI Metrics</i> бөліміне қосыңыз. Осы сәттен бастап жүйе нақты уақытта Google Sheets дерек қорына қосылады!
                </p>
              </div>
            </div>
          </section>

        </div>
      )}
    </div>
  );
};
