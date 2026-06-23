/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { useSettings } from '../contexts/SettingsContext';
import { KPMSApiService } from '../services/api';
import { DailyReportRecord } from '../types';
import {
  Save,
  Copy,
  CheckCircle,
  AlertOctagon,
  Sparkles,
  ClipboardCheck,
  Calendar,
  Layers,
  BarChart2,
  DollarSign,
  Undo2,
  Percent,
  Calculator,
  Info,
  Check,
  CheckSquare,
  Square,
  ChevronDown,
  ChevronUp
} from 'lucide-react';

const INITIAL_FORM_STATE: Partial<DailyReportRecord> = {
  date: new Date().toISOString().substring(0, 10),
  department: 'Sales',
  platform: 'Instagram',
  accountName: 'sharapat_official',
  marketer: '',
  smmSpecialist: '',
  videographer: '',
  reach: 0,
  views: 0,
  likes: 0,
  comments: 0,
  saves: 0,
  leads: 0,
  stories: 0,
  posts: 0,
  reels: 0,
  startingFollowers: 0,
  endingFollowers: 0,
  contentHours: 0,
  advertisingCost: 0,
  orders: 0,
  salesAmount: 0,
  notes: ''
};

export const DailyReports: React.FC = () => {
  const { t, currentUser } = useSettings();
  const [form, setForm] = useState<Partial<DailyReportRecord>>({ ...INITIAL_FORM_STATE });
  const [draftSaved, setDraftSaved] = useState<boolean>(false);
  const [latestReport, setLatestReport] = useState<DailyReportRecord | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [notification, setNotification] = useState<{ type: 'success' | 'error'; message: string } | null>(null);
  const [validationErrors, setValidationErrors] = useState<Record<string, string>>({});

  // --- DEPARTMENTAL KPI STANDARDS CALCULATOR STATE ---
  const [showKpiCalculator, setShowKpiCalculator] = useState<boolean>(true);
  const [warehouseType, setWarehouseType] = useState<'Online' | 'Offline'>('Online');

  // Stream Manager states
  const [streamOklad, setStreamOklad] = useState<number>(78000);
  const [streamNumStreams, setStreamNumStreams] = useState<number>(25);
  const [streamAverageViewersMet, setStreamAverageViewersMet] = useState<boolean>(true);
  const [streamNumVideos, setStreamNumVideos] = useState<number>(30);
  const [streamDiscipline, setStreamDiscipline] = useState<boolean>(true);
  const [streamConversion, setStreamConversion] = useState<boolean>(true);
  const [streamPlan, setStreamPlan] = useState<number>(5000000);
  const [streamFact, setStreamFact] = useState<number>(5000000);
  const [streamCustomBonusPct, setStreamCustomBonusPct] = useState<string>('3.0'); // defaults as calculated from user table
  const [streamGeneralPlanMet, setStreamGeneralPlanMet] = useState<boolean>(true);

  // Sales ROP states
  const [salesOklad, setSalesOklad] = useState<number>(200000);
  const [salesKpiPlan100, setSalesKpiPlan100] = useState<boolean>(true);
  const [salesKpiRetention, setSalesKpiRetention] = useState<boolean>(true);
  const [salesKpiDiscipline, setSalesKpiDiscipline] = useState<boolean>(true);
  const [salesKpiGrowth, setSalesKpiGrowth] = useState<boolean>(true);
  const [salesPlan, setSalesPlan] = useState<number>(10000000);
  const [salesFact, setSalesFact] = useState<number>(8500000);
  const [salesCustomBonusPct, setSalesCustomBonusPct] = useState<string>('2.0'); // defaults as calculated from user table
  const [salesGeneralPlanMet, setSalesGeneralPlanMet] = useState<boolean>(true);

  // Channel Manager (Marketing) states
  const [mktOklad, setMktOklad] = useState<number>(275000);
  const [mktPlan, setMktPlan] = useState<number>(3000000);
  const [mktFact, setMktFact] = useState<number>(3000000);
  const [mktCustomBonusPct, setMktCustomBonusPct] = useState<string>('2.0'); // defaults as calculated from user table
  const [mktGeneralPlanMet, setMktGeneralPlanMet] = useState<boolean>(true);

  // SMM states
  const [smmOklad, setSmmOklad] = useState<number>(150000);
  const [smmContentPlan, setSmmContentPlan] = useState<boolean>(true);
  const [smmWeeklyReport, setSmmWeeklyReport] = useState<boolean>(true);
  const [smmReachGrowth, setSmmReachGrowth] = useState<boolean>(true);
  const [smmViralVideo, setSmmViralVideo] = useState<boolean>(true);
  const [smmTimelyStories, setSmmTimelyStories] = useState<boolean>(true);
  const [smmGeneralPlanMet, setSmmGeneralPlanMet] = useState<boolean>(true);

  // Warehouse Online states
  const [whOnlineOklad, setWhOnlineOklad] = useState<number>(150000);
  const [whOnlineInventoryAcc, setWhOnlineInventoryAcc] = useState<boolean>(true);
  const [whOnlineBiweeklyCheck, setWhOnlineBiweeklyCheck] = useState<boolean>(true);
  const [whOnlinePrepItems, setWhOnlinePrepItems] = useState<boolean>(true);
  const [whOnlineZoneDiscipline, setWhOnlineZoneDiscipline] = useState<boolean>(true);
  const [whOnlineGeneralPlanMet, setWhOnlineGeneralPlanMet] = useState<boolean>(true);

  // Warehouse Offline states
  const [whOfflineOklad, setWhOfflineOklad] = useState<number>(150000);
  const [whOfflineInventoryAcc, setWhOfflineInventoryAcc] = useState<boolean>(true);
  const [whOfflineCleanliness, setWhOfflineCleanliness] = useState<boolean>(true);
  const [whOfflinePrepItems, setWhOfflinePrepItems] = useState<boolean>(true);
  const [whOfflineProductAspect, setWhOfflineProductAspect] = useState<boolean>(true);
  const [whOfflineZoneDiscipline, setWhOfflineZoneDiscipline] = useState<boolean>(true);
  const [whOfflineGeneralPlanMet, setWhOfflineGeneralPlanMet] = useState<boolean>(true);

  // Logistics states
  const [logOklad, setLogOklad] = useState<number>(100000);
  const [logHandoffSpeed, setLogHandoffSpeed] = useState<boolean>(true);
  const [logAccuracy, setLogAccuracy] = useState<boolean>(true);
  const [logRejectionReturn, setLogRejectionReturn] = useState<boolean>(true);
  const [logPkgQuality, setLogPkgQuality] = useState<boolean>(true);
  const [logGeneralPlanMet, setLogGeneralPlanMet] = useState<boolean>(true);

  const calculateKpiTotal = () => {
    const dept = currentUser.department !== 'Management' ? currentUser.department : form.department;

    if (dept === 'Livestream') {
      const kpiStreams = streamNumStreams >= 25 ? 25000 : 0;
      const kpiViewers = streamAverageViewersMet ? 50000 : 0;
      const kpiVideos = streamNumVideos >= 30 ? 30000 : 0;
      const kpiDiscipline = streamDiscipline ? 25000 : 0;
      const kpiTotal = kpiStreams + kpiViewers + kpiVideos + kpiDiscipline;

      // Bonus % calculation based on plan achievement
      const achRatio = streamPlan > 0 ? (streamFact / streamPlan) * 100 : 0;
      let suggestedBonusPct = 0;
      if (achRatio >= 125) suggestedBonusPct = 3.0;
      else if (achRatio >= 100) suggestedBonusPct = 2.5;
      else if (achRatio >= 80) suggestedBonusPct = 1.5;
      else if (achRatio > 0) suggestedBonusPct = 1.0;

      const activeBonusPct = parseFloat(streamCustomBonusPct) || suggestedBonusPct;
      const salesBonus = Math.round(streamFact * (activeBonusPct / 100));
      const flatBonus = streamGeneralPlanMet ? 50000 : 0;
      const totalBonus = salesBonus + flatBonus;
      const grandTotal = streamOklad + kpiTotal + totalBonus;

      return {
        oklad: streamOklad,
        kpiAmount: kpiTotal,
        bonusAmount: totalBonus,
        salesBonus,
        flatBonus,
        grandTotal,
        achRatio,
        suggestedBonusPct,
        activeBonusPct,
        breakdownText: `=== DEPARTMENT KPI SCORECARD ===
Department: Stream manager (${dept})
- Оклад (Base Salary): ${streamOklad.toLocaleString()} ₸
- KPI Барлығы: ${kpiTotal.toLocaleString()} ₸
  * Эфирлер саны >= 25: ${kpiStreams.toLocaleString()} ₸ (${streamNumStreams}/25)
  * Көрермен орташа саны (100/50): ${kpiViewers.toLocaleString()} ₸
  * Салынған видео саны >= 30: ${kpiVideos.toLocaleString()} ₸ (${streamNumVideos}/30)
  * Тәртіп (сақтау/кешікпеу): ${kpiDiscipline.toLocaleString()} ₸
- Бонустар Барлығы: ${totalBonus.toLocaleString()} ₸
  * Сату жоспары орындалу кемі: ${achRatio.toFixed(1)}% (Бонус: ${activeBonusPct}%) -> ${salesBonus.toLocaleString()} ₸
  * Жалпы сату планы орындалса тұрақты үстеме: ${flatBonus.toLocaleString()} ₸
- ЖӘНЕ ЖАЛПЫ ТӨЛЕМ: ${(streamOklad + kpiTotal + totalBonus).toLocaleString()} ₸`
      };
    }

    if (dept === 'Sales') {
      const kpiPlan = salesKpiPlan100 ? 100000 : 0;
      const kpiRetention = salesKpiRetention ? 25000 : 0;
      const kpiDiscipline = salesKpiDiscipline ? 25000 : 0;
      const kpiGrowth = salesKpiGrowth ? 25000 : 0;
      const kpiTotal = kpiPlan + kpiRetention + kpiDiscipline + kpiGrowth;

      const achRatio = salesPlan > 0 ? (salesFact / salesPlan) * 100 : 0;
      let suggestedBonusPct = 0;
      if (achRatio >= 125) suggestedBonusPct = 1.5;
      else if (achRatio >= 100) suggestedBonusPct = 1.0;
      else if (achRatio >= 80) suggestedBonusPct = 0.5;
      else if (achRatio > 0) suggestedBonusPct = 0.3;

      const activeBonusPct = parseFloat(salesCustomBonusPct) || suggestedBonusPct;
      const salesBonus = Math.round(salesFact * (activeBonusPct / 100));
      const flatBonus = salesGeneralPlanMet ? 50000 : 0;
      const totalBonus = salesBonus + flatBonus;
      const grandTotal = salesOklad + kpiTotal + totalBonus;

      return {
        oklad: salesOklad,
        kpiAmount: kpiTotal,
        bonusAmount: totalBonus,
        salesBonus,
        flatBonus,
        grandTotal,
        achRatio,
        suggestedBonusPct,
        activeBonusPct,
        breakdownText: `=== DEPARTMENT KPI SCORECARD ===
Department: Sales manager (${dept})
- Оклад (Base Salary): ${salesOklad.toLocaleString()} ₸
- KPI Барлығы: ${kpiTotal.toLocaleString()} ₸
  * Сату жоспарын 100% орындау: ${kpiPlan.toLocaleString()} ₸
  * Қызметкерлерді ұстап тұру: ${kpiRetention.toLocaleString()} ₸
  * Тәртіп (CRM қатесіз): ${kpiDiscipline.toLocaleString()} ₸
  * Табыстың өсуі: ${kpiGrowth.toLocaleString()} ₸
- Бонустар Барлығы: ${totalBonus.toLocaleString()} ₸
  * План орындалу %: ${achRatio.toFixed(1)}% (Бонус: ${activeBonusPct}%) -> ${salesBonus.toLocaleString()} ₸
  * Компанияның жалпы жоспары бойынша: ${flatBonus.toLocaleString()} ₸
- ЖӘНЕ ЖАЛПЫ ТӨЛЕМ: ${grandTotal.toLocaleString()} ₸`
      };
    }

    if (dept === 'Marketing') {
      const achRatio = mktPlan > 0 ? (mktFact / mktPlan) * 100 : 0;
      let suggestedBonusPct = 0;
      if (achRatio >= 125) suggestedBonusPct = 3.0;
      else if (achRatio >= 100) suggestedBonusPct = 2.0;
      else if (achRatio >= 80) suggestedBonusPct = 1.0;
      else if (achRatio > 0) suggestedBonusPct = 0.5;

      const activeBonusPct = parseFloat(mktCustomBonusPct) || suggestedBonusPct;
      const salesBonus = Math.round(mktFact * (activeBonusPct / 100));
      const flatBonus = mktGeneralPlanMet ? 50000 : 0;
      const totalBonus = salesBonus + flatBonus;
      const grandTotal = mktOklad + totalBonus;

      return {
        oklad: mktOklad,
        kpiAmount: 0,
        bonusAmount: totalBonus,
        salesBonus,
        flatBonus,
        grandTotal,
        achRatio,
        suggestedBonusPct,
        activeBonusPct,
        breakdownText: `=== DEPARTMENT KPI SCORECARD ===
Department: Channel manager / Marketing (${dept})
- Оклад (Base Salary): ${mktOklad.toLocaleString()} ₸
- Сату бонусы (План: ${mktPlan.toLocaleString()} ₸ / Факт: ${mktFact.toLocaleString()} ₸):
  * Жоспардың орындалу %: ${achRatio.toFixed(1)}% (Бонус: ${activeBonusPct}%) -> ${salesBonus.toLocaleString()} ₸
  * Компанияның жалпы жоспары орындалу бонусы: ${flatBonus.toLocaleString()} ₸
- ЖӘНЕ ЖАЛПЫ ТӨЛЕМ: ${grandTotal.toLocaleString()} ₸`
      };
    }

    if (dept === 'SMM') {
      const kpiContent = smmContentPlan ? 40000 : 0;
      const kpiReport = smmWeeklyReport ? 20000 : 0;
      const kpiGrowth = smmReachGrowth ? 80000 : 0;
      const kpiViral = smmViralVideo ? 10000 : 0;
      const kpiStories = smmTimelyStories ? 20000 : 0;
      const kpiTotal = kpiContent + kpiReport + kpiGrowth + kpiViral + kpiStories;

      const flatBonus = smmGeneralPlanMet ? 30000 : 0;
      const grandTotal = smmOklad + kpiTotal + flatBonus;

      return {
        oklad: smmOklad,
        kpiAmount: kpiTotal,
        bonusAmount: flatBonus,
        salesBonus: 0,
        flatBonus,
        grandTotal,
        achRatio: 100,
        suggestedBonusPct: 0,
        activeBonusPct: 0,
        breakdownText: `=== DEPARTMENT KPI SCORECARD ===
Department: SMM Digital Metrics (${dept})
- Оклад (Base Salary): ${smmOklad.toLocaleString()} ₸
- KPI Барлығы: ${kpiTotal.toLocaleString()} ₸
  * 30 Reels және күнделікті Stories: ${kpiContent.toLocaleString()} ₸
  * Апта сайын есеп беру: ${kpiReport.toLocaleString()} ₸
  * Охватты аптасына 10%-ға арттыру: ${kpiGrowth.toLocaleString()} ₸
  * Кемінде 1 вирусты ролик (охват >=100k): ${kpiViral.toLocaleString()} ₸
  * Сторис уақытылы салыну тәртібі: ${kpiStories.toLocaleString()} ₸
- Бонустар Барлығы: ${flatBonus.toLocaleString()} ₸
  * Жалпы сату планы орындалса: ${flatBonus.toLocaleString()} ₸
- ЖӘНЕ ЖАЛПЫ ТӨЛЕМ: ${grandTotal.toLocaleString()} ₸`
      };
    }

    if (dept === 'Warehouse') {
      if (warehouseType === 'Online') {
        const kpiInv = whOnlineInventoryAcc ? 100000 : 0;
        const kpiCheck = whOnlineBiweeklyCheck ? 20000 : 0;
        const kpiPrep = whOnlinePrepItems ? 20000 : 0;
        const kpiCam = whOnlineZoneDiscipline ? 30000 : 0;
        const kpiTotal = kpiInv + kpiCheck + kpiPrep + kpiCam;

        const flatBonus = whOnlineGeneralPlanMet ? 30000 : 0;
        const grandTotal = whOnlineOklad + kpiTotal + flatBonus;

        return {
          oklad: whOnlineOklad,
          kpiAmount: kpiTotal,
          bonusAmount: flatBonus,
          salesBonus: 0,
          flatBonus,
          grandTotal,
          achRatio: 100,
          suggestedBonusPct: 0,
          activeBonusPct: 0,
          breakdownText: `=== DEPARTMENT KPI SCORECARD ===
Department: Warehouse Online (${dept})
- Оклад (Base Salary): ${whOnlineOklad.toLocaleString()} ₸
- KPI Барлығы: ${kpiTotal.toLocaleString()} ₸
  * Тауар есебі дәлдігі (100%): ${kpiInv.toLocaleString()} ₸
  * Айына 2 рет инвентаризация: ${kpiCheck.toLocaleString()} ₸
  * Тауарды артикулмен жинап беру: ${kpiPrep.toLocaleString()} ₸
  * Камера астында тұрақты тәртіп: ${kpiCam.toLocaleString()} ₸
- Бонустар Барлығы: ${flatBonus.toLocaleString()} ₸
  * Жалпы жоспар орындалса тұрақты сыйақы: ${flatBonus.toLocaleString()} ₸
- ЖӘНЕ ЖАЛПЫ ТӨЛЕМ: ${grandTotal.toLocaleString()} ₸`
        };
      } else {
        const kpiInv = whOfflineInventoryAcc ? 100000 : 0;
        const kpiClean = whOfflineCleanliness ? 20000 : 0;
        const kpiPrep = whOfflinePrepItems ? 10000 : 0;
        const kpiAspect = whOfflineProductAspect ? 10000 : 0;
        const kpiCam = whOfflineZoneDiscipline ? 30000 : 0;
        const kpiTotal = kpiInv + kpiClean + kpiPrep + kpiAspect + kpiCam;

        const flatBonus = whOfflineGeneralPlanMet ? 30000 : 0;
        const grandTotal = whOfflineOklad + kpiTotal + flatBonus;

        return {
          oklad: whOfflineOklad,
          kpiAmount: kpiTotal,
          bonusAmount: flatBonus,
          salesBonus: 0,
          flatBonus,
          grandTotal,
          achRatio: 100,
          suggestedBonusPct: 0,
          activeBonusPct: 0,
          breakdownText: `=== DEPARTMENT KPI SCORECARD ===
Department: Warehouse Offline (${dept})
- Оклад (Base Salary): ${whOfflineOklad.toLocaleString()} ₸
- KPI Барлығы: ${kpiTotal.toLocaleString()} ₸
  * Тауар есебі дәлдігі (CRM-мен 100%): ${kpiInv.toLocaleString()} ₸
  * Қойма тәртібі мен тазалығы: ${kpiClean.toLocaleString()} ₸
  * Тауарды артикулмен жинап беру: ${kpiPrep.toLocaleString()} ₸
  * Тауарлық түрі (Товарный вид): ${kpiAspect.toLocaleString()} ₸
  * Камера астында тұрақты тәртіп: ${kpiCam.toLocaleString()} ₸
- Бонустар Барлығы: ${flatBonus.toLocaleString()} ₸
  * Жалпы жоспар орындалса тұрақты сыйақы: ${flatBonus.toLocaleString()} ₸
- ЖӘНЕ ЖАЛПЫ ТӨЛЕМ: ${grandTotal.toLocaleString()} ₸`
        };
      }
    }

    if (dept === 'Logistics') {
      const kpiHandoff = logHandoffSpeed ? 50000 : 0;
      const kpiAcc = logAccuracy ? 20000 : 0;
      const kpiRet = logRejectionReturn ? 20000 : 0;
      const kpiPkg = logPkgQuality ? 10000 : 0;
      const kpiTotal = kpiHandoff + kpiAcc + kpiRet + kpiPkg;

      const flatBonus = logGeneralPlanMet ? 30000 : 0;
      const grandTotal = logOklad + kpiTotal + flatBonus;

      return {
        oklad: logOklad,
        kpiAmount: kpiTotal,
        bonusAmount: flatBonus,
        salesBonus: 0,
        flatBonus,
        grandTotal,
        achRatio: 100,
        suggestedBonusPct: 0,
        activeBonusPct: 0,
        breakdownText: `=== DEPARTMENT KPI SCORECARD ===
Department: Logistics evaluators (${dept})
- Оклад (Base Salary): ${logOklad.toLocaleString()} ₸
- KPI Барлығы: ${kpiTotal.toLocaleString()} ₸
  * Тапсырысты курьерге беру (<=24 сағ): ${kpiHandoff.toLocaleString()} ₸
  * Жинақтау дәлдігі (қателіктер <=0.5%): ${kpiAcc.toLocaleString()} ₸
  * Бас тартқан тауарды жылдам қайтару (<5 күн): ${kpiRet.toLocaleString()} ₸
  * Фирмалық қаптама стандарты: ${kpiPkg.toLocaleString()} ₸
- Бонустар Барлығы: ${flatBonus.toLocaleString()} ₸
  * Жалпы жоспар орындалса тұрақты сыйақы: ${flatBonus.toLocaleString()} ₸
- ЖӘНЕ ЖАЛПЫ ТӨЛЕМ: ${grandTotal.toLocaleString()} ₸`
      };
    }

    return {
      oklad: 0,
      kpiAmount: 0,
      bonusAmount: 0,
      salesBonus: 0,
      flatBonus: 0,
      grandTotal: 0,
      achRatio: 0,
      suggestedBonusPct: 0,
      activeBonusPct: 0,
      breakdownText: ''
    };
  };

  const handleAttachKpiToReport = () => {
    const calc = calculateKpiTotal();
    if (calc.breakdownText) {
      const existingNotes = form.notes || '';
      const cleanExisting = existingNotes.split('=== DEPARTMENT KPI SCORECARD ===')[0].trim();
      const delimiter = cleanExisting ? '\n\n' : '';
      handleInputChange('notes', cleanExisting + delimiter + calc.breakdownText);
      setNotification({ type: 'success', message: 'Керемет! Таңдалған бөлімнің KPI көрсеткіші мен оклад есебі бұл есептің "Жазбасына" орналастырылды.' });
    }
  };

  // Auto-Save load
  useEffect(() => {
    const cached = localStorage.getItem('sharapat_draft_report');
    if (cached) {
      try {
        setForm(JSON.parse(cached));
        setDraftSaved(true);
      } catch (e) {
        // Corrupt cache reset
      }
    }
    fetchLatestReport();
  }, []);

  const fetchLatestReport = async () => {
    try {
      const res = await KPMSApiService.getReports();
      if (res.reports && res.reports.length > 0) {
        setLatestReport(res.reports[0]);
      }
    } catch (e) {
      // Non-blocking retrieval
    }
  };

  // Cache changes on input
  const handleInputChange = (field: keyof DailyReportRecord, value: any) => {
    const updatedForm = { ...form, [field]: value };
    setForm(updatedForm);
    localStorage.setItem('sharapat_draft_report', JSON.stringify(updatedForm));
    setDraftSaved(true);

    // Dynamic field validation
    validateField(field, value);
  };

  const validateField = (field: keyof DailyReportRecord, value: any) => {
    const errors = { ...validationErrors };
    
    if (field === 'endingFollowers') {
      const starting = Number(form.startingFollowers || 0);
      if (Number(value) < starting) {
        errors.endingFollowers = "Ending followers should exceed or match starting count.";
      } else {
        delete errors.endingFollowers;
      }
    }

    if (['reach', 'views', 'likes', 'comments', 'saves', 'leads', 'stories', 'posts', 'reels', 'startingFollowers', 'endingFollowers', 'contentHours', 'advertisingCost', 'orders', 'salesAmount'].includes(field as string)) {
      if (Number(value) < 0) {
        errors[field] = "Metric value cannot be negative.";
      } else {
        delete errors[field];
      }
    }

    setValidationErrors(errors);
  };

  // Prefill yesterday's metrics values excluding calendar date
  const handleDuplicateYesterday = () => {
    if (!latestReport) {
      setNotification({ type: 'error', message: 'No structural historical entries found to duplicate' });
      return;
    }

    const { id, date, ...rest } = latestReport;
    const duplicated = {
      ...form,
      ...rest,
      date: new Date().toISOString().substring(0, 10) // reset date back to today
    };

    setForm(duplicated);
    localStorage.setItem('sharapat_draft_report', JSON.stringify(duplicated));
    setNotification({ type: 'success', message: "Prefilled yesterday's metrics values successfully!" });
  };

  // Submit complete operational data payload
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Final validations
    if (Object.keys(validationErrors).length > 0) {
      setNotification({ type: 'error', message: t('validationError') });
      return;
    }

    try {
      setLoading(true);
      setNotification(null);
      // Ensure current user is mapped to submitting department
      const completeData = {
        ...form,
        department: currentUser.department !== 'Management' ? currentUser.department : form.department,
        marketer: form.marketer || currentUser.name
      };

      const res = await KPMSApiService.createDailyReport(completeData);
      if (res.success) {
        setNotification({ type: 'success', message: t('saveSuccess') });
        // Empty cached draft
        localStorage.removeItem('sharapat_draft_report');
        setForm({ ...INITIAL_FORM_STATE });
        setDraftSaved(false);
        fetchLatestReport();
      } else {
        setNotification({ type: 'error', message: res.error || 'Server rejected submission payload.' });
      }
    } catch (err: any) {
      setNotification({ type: 'error', message: err.message || 'Error occurred connecting to sheets.' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-8 max-w-4xl mx-auto">
      {/* Page headers */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-theme-white mb-1">
            {t('dailyReports')}
          </h2>
          <p className="text-sm text-theme-muted">
            Write daily operational KPI records to the Google Sheets database wrapper.
          </p>
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={handleDuplicateYesterday}
            className="flex items-center gap-2 px-4 py-2 bg-theme-hover hover:bg-theme-accent-hover text-theme-text text-xs font-semibold rounded-lg border border-theme-border transition"
          >
            <Copy className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
            {t('duplicateYesterday')}
          </button>
        </div>
      </div>

      {/* Notifications banner */}
      {notification && (
        <div className={`p-4 rounded-xl border flex items-center gap-3 text-xs ${
          notification.type === 'success' ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-600 dark:text-emerald-400' : 'bg-rose-500/10 border-rose-500/30 text-rose-300'
        }`}>
          {notification.type === 'success' ? <CheckCircle className="w-4.5 h-4.5 flex-shrink-0" /> : <AlertOctagon className="w-4.5 h-4.5 flex-shrink-0" />}
          <div>
            <p className="font-bold">{notification.type === 'success' ? 'Command Completed' : 'Alert'}</p>
            <p className="mt-0.5">{notification.message}</p>
          </div>
        </div>
      )}

      {/* Main interactive form */}
      <form onSubmit={handleSubmit} className="space-y-6">
        
        {/* Tier 1: General & Attribution */}
        <div className="bg-theme-panel border border-theme-border p-4 md:p-6 rounded-2xl space-y-4">
          <div className="flex items-center gap-2 border-b border-theme-border pb-3 mb-4">
            <Calendar className="w-4 h-4 md:w-4.5 md:h-4.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
            <span className="text-[11px] md:text-xs font-semibold uppercase tracking-wider text-theme-white">1. Attribution & Profile</span>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 md:gap-4">
            <div>
              <label className="block text-xs font-medium text-theme-muted mb-1">{t('date')}</label>
              <input
                type="date"
                required
                value={form.date}
                onChange={(e) => handleInputChange('date', e.target.value)}
                className="w-full bg-theme-hover border border-theme-border-sub rounded-lg px-3 py-2 text-sm text-theme-text focus:outline-none focus:border-emerald-500"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-theme-muted mb-1">{t('platform')}</label>
              <select
                value={form.platform}
                onChange={(e) => handleInputChange('platform', e.target.value)}
                className="w-full bg-theme-hover border border-theme-border-sub rounded-lg px-3 py-2 text-sm text-theme-text focus:outline-none focus:border-emerald-500"
              >
                <option value="Instagram">Instagram</option>
                <option value="TikTok">TikTok</option>
                <option value="YouTube">YouTube</option>
                <option value="Meta Ads">Google/Meta Ads</option>
                <option value="ERP">ERP System</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-theme-muted mb-1">{t('accountName')}</label>
              <input
                type="text"
                required
                placeholder="e.g. sharapat_brand"
                value={form.accountName}
                onChange={(e) => handleInputChange('accountName', e.target.value)}
                className="w-full bg-theme-hover border border-theme-border-sub rounded-lg px-3 py-2 text-sm text-theme-white placeholder-theme-dim focus:outline-none focus:border-emerald-500"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-theme-muted mb-1">{t('deptLabel')}</label>
              {currentUser.department !== 'Management' ? (
                <div className="w-full bg-theme-dark-only border border-theme-border-dark-only rounded-lg px-3 py-2 text-sm text-emerald-600 dark:text-emerald-400 font-medium">
                  {currentUser.department} (Affiliated)
                </div>
              ) : (
                <select
                  value={form.department}
                  onChange={(e) => handleInputChange('department', e.target.value)}
                  className="w-full bg-theme-hover border border-theme-border-sub rounded-lg px-3 py-2 text-sm text-theme-text focus:outline-none focus:border-emerald-500"
                >
                  <option value="Sales">Sales</option>
                  <option value="Livestream">Livestream</option>
                  <option value="SMM">SMM</option>
                  <option value="Marketing">Marketing</option>
                  <option value="Warehouse">Warehouse</option>
                  <option value="Logistics">Logistics</option>
                </select>
              )}
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 md:gap-4 pt-2">
            <div>
              <label className="block text-xs font-medium text-theme-muted mb-1">{t('marketer')}</label>
              <input
                type="text"
                placeholder="Operator name"
                value={form.marketer}
                onChange={(e) => handleInputChange('marketer', e.target.value)}
                className="w-full bg-theme-hover border border-theme-border-sub rounded-lg px-3 py-2 text-sm text-theme-text focus:outline-none focus:border-emerald-500"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-theme-muted mb-1">{t('smmSpecialist')}</label>
              <input
                type="text"
                placeholder="SMM lead name"
                value={form.smmSpecialist}
                onChange={(e) => handleInputChange('smmSpecialist', e.target.value)}
                className="w-full bg-theme-hover border border-theme-border-sub rounded-lg px-3 py-2 text-sm text-theme-text focus:outline-none focus:border-emerald-500"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-theme-muted mb-1">{t('videographer')}</label>
              <input
                type="text"
                placeholder="Videographer name"
                value={form.videographer}
                onChange={(e) => handleInputChange('videographer', e.target.value)}
                className="w-full bg-theme-hover border border-theme-border-sub rounded-lg px-3 py-2 text-sm text-theme-text focus:outline-none focus:border-emerald-500"
              />
            </div>
          </div>
        </div>

        {/* Tier 2: Organic Reach & Traffic */}
        <div className="bg-theme-panel border border-theme-border p-4 md:p-6 rounded-2xl space-y-4">
          <div className="flex items-center gap-2 border-b border-theme-border pb-3 mb-4">
            <Layers className="w-4 h-4 md:w-4.5 md:h-4.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
            <span className="text-[11px] md:text-xs font-semibold uppercase tracking-wider text-theme-white">2. Reach & Follower Traffic</span>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-4">
            <div>
              <label className="block text-xs font-medium text-theme-muted mb-1">{t('reach')}</label>
              <input
                type="number"
                min="0"
                value={form.reach}
                onChange={(e) => handleInputChange('reach', Number(e.target.value))}
                className="w-full bg-theme-hover border border-theme-border-sub rounded-lg px-3 py-2 text-sm text-theme-text focus:outline-none focus:border-emerald-500"
              />
              {validationErrors.reach && <span className="text-[10px] text-rose-400 mt-1 block">{validationErrors.reach}</span>}
            </div>
            <div>
              <label className="block text-xs font-medium text-theme-muted mb-1">{t('views')}</label>
              <input
                type="number"
                min="0"
                value={form.views}
                onChange={(e) => handleInputChange('views', Number(e.target.value))}
                className="w-full bg-theme-hover border border-theme-border-sub rounded-lg px-3 py-2 text-sm text-theme-text focus:outline-none focus:border-emerald-500"
              />
              {validationErrors.views && <span className="text-[10px] text-rose-400 mt-1 block">{validationErrors.views}</span>}
            </div>
            <div>
              <label className="block text-xs font-medium text-theme-muted mb-1">{t('likes')}</label>
              <input
                type="number"
                min="0"
                value={form.likes}
                onChange={(e) => handleInputChange('likes', Number(e.target.value))}
                className="w-full bg-theme-hover border border-theme-border-sub rounded-lg px-3 py-2 text-sm text-theme-text focus:outline-none focus:border-emerald-500"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-theme-muted mb-1">{t('saves')}</label>
              <input
                type="number"
                min="0"
                value={form.saves}
                onChange={(e) => handleInputChange('saves', Number(e.target.value))}
                className="w-full bg-theme-hover border border-theme-border-sub rounded-lg px-3 py-2 text-sm text-theme-text focus:outline-none focus:border-emerald-500"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 md:gap-4 pt-2">
            <div>
              <label className="block text-xs font-medium text-theme-muted mb-1">{t('startingFollowers')}</label>
              <input
                type="number"
                min="0"
                value={form.startingFollowers}
                onChange={(e) => handleInputChange('startingFollowers', Number(e.target.value))}
                className="w-full bg-theme-hover border border-theme-border-sub rounded-lg px-3 py-2 text-sm text-theme-text focus:outline-none focus:border-emerald-500"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-theme-muted mb-1">{t('endingFollowers')}</label>
              <input
                type="number"
                min="0"
                value={form.endingFollowers}
                onChange={(e) => handleInputChange('endingFollowers', Number(e.target.value))}
                className="w-full bg-theme-hover border border-theme-border-sub rounded-lg px-3 py-2 text-sm text-theme-text focus:outline-none focus:border-emerald-500"
              />
              {validationErrors.endingFollowers && <span className="text-[10px] text-rose-400 mt-1 block">{validationErrors.endingFollowers}</span>}
            </div>
          </div>
        </div>

        {/* Tier 3: Output Counts */}
        <div className="bg-theme-panel border border-theme-border p-4 md:p-6 rounded-2xl space-y-4">
          <div className="flex items-center gap-2 border-b border-theme-border pb-3 mb-4">
            <BarChart2 className="w-4 h-4 md:w-4.5 md:h-4.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
            <span className="text-[11px] md:text-xs font-semibold uppercase tracking-wider text-theme-white">3. Creative Content Output</span>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-4">
            <div>
              <label className="block text-xs font-medium text-theme-muted mb-1">{t('stories')}</label>
              <input
                type="number"
                min="0"
                value={form.stories}
                onChange={(e) => handleInputChange('stories', Number(e.target.value))}
                className="w-full bg-theme-hover border border-theme-border-sub rounded-lg px-3 py-2 text-sm text-theme-text focus:outline-none focus:border-emerald-500"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-theme-muted mb-1">{t('posts')}</label>
              <input
                type="number"
                min="0"
                value={form.posts}
                onChange={(e) => handleInputChange('posts', Number(e.target.value))}
                className="w-full bg-theme-hover border border-theme-border-sub rounded-lg px-3 py-2 text-sm text-theme-text focus:outline-none focus:border-emerald-500"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-theme-muted mb-1">{t('reels')}</label>
              <input
                type="number"
                min="0"
                value={form.reels}
                onChange={(e) => handleInputChange('reels', Number(e.target.value))}
                className="w-full bg-theme-hover border border-theme-border-sub rounded-lg px-3 py-2 text-sm text-theme-text focus:outline-none focus:border-emerald-500"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-theme-muted mb-1">Content duration (Hrs)</label>
              <input
                type="number"
                min="0"
                step="0.5"
                value={form.contentHours}
                onChange={(e) => handleInputChange('contentHours', Number(e.target.value))}
                className="w-full bg-theme-hover border border-theme-border-sub rounded-lg px-3 py-2 text-sm text-theme-text focus:outline-none focus:border-emerald-500"
              />
            </div>
          </div>
        </div>

        {/* Tier 4: Business Conversion */}
        <div className="bg-theme-panel border border-theme-border p-4 md:p-6 rounded-2xl space-y-4">
          <div className="flex items-center gap-2 border-b border-theme-border pb-3 mb-4">
            <DollarSign className="w-4 h-4 md:w-4.5 md:h-4.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
            <span className="text-[11px] md:text-xs font-semibold uppercase tracking-wider text-theme-white">4. Conversion & Ad Spend</span>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-4">
            <div>
              <label className="block text-xs font-medium text-theme-muted mb-1">{t('leads')}</label>
              <input
                type="number"
                min="0"
                value={form.leads}
                onChange={(e) => handleInputChange('leads', Number(e.target.value))}
                className="w-full bg-theme-hover border border-theme-border-sub rounded-lg px-3 py-2 text-sm text-theme-text focus:outline-none focus:border-emerald-500"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-theme-muted mb-1">{t('orders')}</label>
              <input
                type="number"
                min="0"
                value={form.orders}
                onChange={(e) => handleInputChange('orders', Number(e.target.value))}
                className="w-full bg-theme-hover border border-theme-border-sub rounded-lg px-3 py-2 text-sm text-theme-text focus:outline-none focus:border-emerald-500"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-theme-muted mb-1">{t('salesAmount')}</label>
              <input
                type="number"
                min="0"
                value={form.salesAmount}
                onChange={(e) => handleInputChange('salesAmount', Number(e.target.value))}
                className="w-full bg-theme-hover border border-theme-border-sub rounded-lg px-3 py-2 text-sm text-theme-text focus:outline-none focus:border-emerald-500"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-theme-muted mb-1">{t('advertisingCost')}</label>
              <input
                type="number"
                min="0"
                value={form.advertisingCost}
                onChange={(e) => handleInputChange('advertisingCost', Number(e.target.value))}
                className="w-full bg-theme-hover border border-theme-border-sub rounded-lg px-3 py-2 text-sm text-theme-text focus:outline-none focus:border-emerald-500"
              />
            </div>
          </div>
          <div>
            <label className="block text-xs font-medium text-theme-muted mb-1">{t('notes')}</label>
            <textarea
              rows={2}
              placeholder="Enter special insights or notes..."
              value={form.notes}
              onChange={(e) => handleInputChange('notes', e.target.value)}
              className="w-full bg-theme-hover border border-theme-border-sub rounded-lg px-3 py-2 text-sm text-theme-white placeholder-theme-dim focus:outline-none focus:border-emerald-500"
            />
          </div>
        </div>

        {/* Tier 5: Department-Specific KPI Evaluation Model & Salary Calculator */}
        {showKpiCalculator && (() => {
          const activeDept = currentUser.department !== 'Management' ? currentUser.department : form.department;
          const calc = calculateKpiTotal();
          
          return (
            <div className="bg-theme-panel border border-theme-border p-4 md:p-6 rounded-2xl space-y-6">
              <div className="flex flex-col md:flex-row justify-between items-start md:items-center border-b border-theme-border pb-3 gap-2">
                <div className="flex items-center gap-2">
                  <Calculator className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
                  <div>
                    <span className="text-xs font-semibold uppercase tracking-wider text-theme-white block">
                      5. Department-Specific KPI Evaluation Model
                    </span>
                    <span className="text-[10px] text-theme-muted font-mono">
                      Sharapat Departmental KPI Evaluator • {activeDept} branch
                    </span>
                  </div>
                </div>
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/25">
                  Bilingual: KAZ / ENG
                </span>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                
                {/* Left Column: Metric Checklists / Numbers */}
                <div className="lg:col-span-7 space-y-4">
                  {/* Warehouse Branch Picker */}
                  {activeDept === 'Warehouse' && (
                    <div className="p-3 bg-theme-hover/40 rounded-xl border border-theme-border-sub flex items-center justify-between gap-2">
                      <span className="text-xs font-medium text-theme-muted">Warehouse Sub-branch:</span>
                      <div className="flex bg-theme-panel p-1 rounded-lg border border-theme-border-sub text-xs">
                        <button
                          type="button"
                          onClick={() => setWarehouseType('Online')}
                          className={`px-3 py-1 rounded-md transition font-medium ${
                            warehouseType === 'Online' ? 'bg-emerald-600 text-white' : 'text-theme-muted hover:text-white'
                          }`}
                        >
                          Online (Онлайн)
                        </button>
                        <button
                          type="button"
                          onClick={() => setWarehouseType('Offline')}
                          className={`px-3 py-1 rounded-md transition font-medium ${
                            warehouseType === 'Offline' ? 'bg-emerald-600 text-white' : 'text-theme-muted hover:text-white'
                          }`}
                        >
                          Offline (Офлайн)
                        </button>
                      </div>
                    </div>
                  )}

                  {/* 1. STREAM MANAGER FORM */}
                  {activeDept === 'Livestream' && (
                    <div className="space-y-4 text-xs">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-theme-muted mb-1 font-medium">💵 Негізгі оклад (Base Salary, тг):</label>
                          <input
                            type="number"
                            value={streamOklad}
                            onChange={(e) => setStreamOklad(Number(e.target.value))}
                            className="w-full bg-theme-hover border border-theme-border-sub rounded-lg px-3 py-1.5 font-mono text-theme-text text-xs"
                          />
                        </div>
                        <div>
                          <label className="block text-theme-muted mb-1 font-medium">📅 Өткізілген эфирлер саны (25 эфирден асса):</label>
                          <input
                            type="number"
                            value={streamNumStreams}
                            onChange={(e) => setStreamNumStreams(Number(e.target.value))}
                            className="w-full bg-theme-hover border border-theme-border-sub rounded-lg px-3 py-1.5 font-mono text-theme-text text-xs"
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-theme-muted mb-1 font-medium">🎥 Салынған видео саны (30-дан асса):</label>
                          <input
                            type="number"
                            value={streamNumVideos}
                            onChange={(e) => setStreamNumVideos(Number(e.target.value))}
                            className="w-full bg-theme-hover border border-theme-border-sub rounded-lg px-3 py-1.5 font-mono text-theme-text text-xs"
                          />
                        </div>
                        <div>
                          <label className="block text-theme-muted mb-1 font-medium">🎯 Conversion "viewer - request" (60% жоғары):</label>
                          <div className="flex items-center h-8">
                            <input
                              type="checkbox"
                              checked={streamConversion}
                              onChange={(e) => setStreamConversion(e.target.checked)}
                              className="mr-2 rounded accent-emerald-500 scale-125"
                            />
                            <span className="text-theme-muted">Target Reached / Шарт орындалды (- ₸)</span>
                          </div>
                        </div>
                      </div>

                      <div className="space-y-2 p-3 bg-theme-hover/25 rounded-xl border border-theme-border-sub">
                        <label className="flex items-start gap-2 cursor-pointer py-1">
                          <input
                            type="checkbox"
                            checked={streamAverageViewersMet}
                            onChange={(e) => setStreamAverageViewersMet(e.target.checked)}
                            className="mt-0.5 rounded accent-emerald-500 scale-110"
                          />
                          <div>
                            <span className="font-semibold text-theme-text block">👥 Эфирді көрген орташа көрермен саны (100 / 50)</span>
                            <span className="text-[10px] text-theme-muted">If checked, awards 50,000 KZT KPI allocation</span>
                          </div>
                        </label>
                        <hr className="border-theme-border-sub my-2" />
                        <label className="flex items-start gap-2 cursor-pointer py-1">
                          <input
                            type="checkbox"
                            checked={streamDiscipline}
                            onChange={(e) => setStreamDiscipline(e.target.checked)}
                            className="mt-0.5 rounded accent-emerald-500 scale-110"
                          />
                          <div>
                            <span className="font-semibold text-theme-text block">📋 Тәртіп және ұқыптылық (Discipline)</span>
                            <span className="text-[10px] text-theme-muted">Бағаны түсірмеу / кешікпеу / тауарды тиянақты жинау (25,000 KZT)</span>
                          </div>
                        </label>
                      </div>

                      <div className="p-3 bg-emerald-500/10 dark:bg-emerald-950/20 rounded-xl border border-emerald-500/20 space-y-3">
                        <span className="font-semibold text-emerald-600 dark:text-emerald-400 block uppercase tracking-wider text-[10px]">
                          💰 Сату Жоспары Бонусы (KPI Sales Multiplier)
                        </span>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                          <div>
                            <label className="block text-theme-muted mb-1">Жоспар, тг (Sales Target):</label>
                            <input
                              type="number"
                              value={streamPlan}
                              onChange={(e) => setStreamPlan(Number(e.target.value))}
                              className="w-full bg-theme-panel border border-theme-border-sub rounded-lg px-3 py-1.5 font-mono text-theme-text"
                            />
                          </div>
                          <div>
                            <label className="block text-theme-muted mb-1">Орындалған факт, тг (Sales Fact):</label>
                            <input
                              type="number"
                              value={streamFact}
                              onChange={(e) => setStreamFact(Number(e.target.value))}
                              className="w-full bg-theme-panel border border-theme-border-sub rounded-lg px-3 py-1.5 font-mono text-theme-text"
                            />
                          </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-1">
                          <div>
                            <label className="block text-theme-muted mb-1">Бонус пайызы (%, Custom Override):</label>
                            <input
                              type="text"
                              value={streamCustomBonusPct}
                              onChange={(e) => setStreamCustomBonusPct(e.target.value)}
                              className="w-full bg-theme-panel border border-theme-border-sub rounded-lg px-3 py-1.5 font-mono text-theme-text"
                              placeholder={`Suggest: ${calc.suggestedBonusPct}%`}
                            />
                          </div>
                          <div className="flex items-center pt-5">
                            <label className="flex items-center gap-2 cursor-pointer">
                              <input
                                type="checkbox"
                                checked={streamGeneralPlanMet}
                                onChange={(e) => setStreamGeneralPlanMet(e.target.checked)}
                                className="rounded accent-emerald-500 scale-110"
                              />
                              <span className="text-theme-muted">Компанияның жалпы сату планын орындады (+50,000 тг)</span>
                            </label>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* 2. SALES MANAGER (ROP) FORM */}
                  {activeDept === 'Sales' && (
                    <div className="space-y-4 text-xs">
                      <div>
                        <label className="block text-theme-muted mb-1 font-medium">💵 Негізгі оклад (Base Salary, тг):</label>
                        <input
                          type="number"
                          value={salesOklad}
                          onChange={(e) => setSalesOklad(Number(e.target.value))}
                          className="w-full bg-theme-hover border border-theme-border-sub rounded-lg px-3 py-1.5 font-mono text-theme-text text-xs"
                        />
                      </div>

                      <div className="space-y-2 p-3 bg-theme-hover/25 rounded-xl border border-theme-border-sub">
                        <label className="flex items-start gap-2 cursor-pointer py-1">
                          <input
                            type="checkbox"
                            checked={salesKpiPlan100}
                            onChange={(e) => setSalesKpiPlan100(e.target.checked)}
                            className="mt-0.5 rounded accent-emerald-500 scale-110"
                          />
                          <div>
                            <span className="font-semibold text-theme-text block">📌 РОП Сату жоспарын 100% орындау (Target Fulfill)</span>
                            <span className="text-[10px] text-theme-muted">Awards 100,000 KZT KPI allocation</span>
                          </div>
                        </label>
                        <hr className="border-theme-border-sub my-2" />
                        <label className="flex items-start gap-2 cursor-pointer py-1">
                          <input
                            type="checkbox"
                            checked={salesKpiRetention}
                            onChange={(e) => setSalesKpiRetention(e.target.checked)}
                            className="mt-0.5 rounded accent-emerald-500 scale-110"
                          />
                          <div>
                            <span className="font-semibold text-theme-text block">📌 Қызметкерлерді ұстап тұру (МОП-тың өз еркімен кетпеуі)</span>
                            <span className="text-[10px] text-theme-muted">Staff retention KPI allocation (25,000 KZT)</span>
                          </div>
                        </label>
                        <hr className="border-theme-border-sub my-2" />
                        <label className="flex items-start gap-2 cursor-pointer py-1">
                          <input
                            type="checkbox"
                            checked={salesKpiDiscipline}
                            onChange={(e) => setSalesKpiDiscipline(e.target.checked)}
                            className="mt-0.5 rounded accent-emerald-500 scale-110"
                          />
                          <div>
                            <span className="font-semibold text-theme-text block">📌 Тәртіп - менеджерлердің CRM жұмысын бақылау</span>
                            <span className="text-[10px] text-theme-muted">CRM hygiene & reports standard verified (25,000 KZT)</span>
                          </div>
                        </label>
                        <hr className="border-theme-border-sub my-2" />
                        <label className="flex items-start gap-2 cursor-pointer py-1">
                          <input
                            type="checkbox"
                            checked={salesKpiGrowth}
                            onChange={(e) => setSalesKpiGrowth(e.target.checked)}
                            className="mt-0.5 rounded accent-emerald-500 scale-110"
                          />
                          <div>
                            <span className="font-semibold text-theme-text block">📌 Өткен кезеңмен салыстырғанда табыстың өсуі</span>
                            <span className="text-[10px] text-theme-muted">Incremental revenue growth achieved (25,000 KZT)</span>
                          </div>
                        </label>
                      </div>

                      <div className="p-3 bg-emerald-500/10 dark:bg-emerald-950/20 rounded-xl border border-emerald-500/20 space-y-3">
                        <span className="font-semibold text-emerald-600 dark:text-emerald-400 block uppercase tracking-wider text-[10px]">
                          💰 Сату Жоспары Бонусы (Sales Bonus ROP)
                        </span>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                          <div>
                            <label className="block text-theme-muted mb-1">РОП Жоспар, тг:</label>
                            <input
                              type="number"
                              value={salesPlan}
                              onChange={(e) => setSalesPlan(Number(e.target.value))}
                              className="w-full bg-theme-panel border border-theme-border-sub rounded-lg px-3 py-1.5 font-mono text-theme-text"
                            />
                          </div>
                          <div>
                            <label className="block text-theme-muted mb-1">РОП Сату факт, тг:</label>
                            <input
                              type="number"
                              value={salesFact}
                              onChange={(e) => setSalesFact(Number(e.target.value))}
                              className="w-full bg-theme-panel border border-theme-border-sub rounded-lg px-3 py-1.5 font-mono text-theme-text"
                            />
                          </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-1">
                          <div>
                            <label className="block text-theme-muted mb-1">Бонус проценті (%):</label>
                            <input
                              type="text"
                              value={salesCustomBonusPct}
                              onChange={(e) => setSalesCustomBonusPct(e.target.value)}
                              className="w-full bg-theme-panel border border-theme-border-sub rounded-lg px-3 py-1.5 font-mono text-theme-text"
                            />
                          </div>
                          <div className="flex items-center pt-5">
                            <label className="flex items-center gap-2 cursor-pointer">
                              <input
                                type="checkbox"
                                checked={salesGeneralPlanMet}
                                onChange={(e) => setSalesGeneralPlanMet(e.target.checked)}
                                className="rounded accent-emerald-500 scale-110"
                              />
                              <span className="text-theme-muted">Компанияның жалпы планын орындады (+50,000 тг)</span>
                            </label>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* 3. MARKETING / CHANNEL MANAGER FORM */}
                  {activeDept === 'Marketing' && (
                    <div className="space-y-4 text-xs">
                      <div>
                        <label className="block text-theme-muted mb-1 font-medium">💵 Негізгі оклад (Base Salary, тг):</label>
                        <input
                          type="number"
                          value={mktOklad}
                          onChange={(e) => setMktOklad(Number(e.target.value))}
                          className="w-full bg-theme-hover border border-theme-border-sub rounded-lg px-3 py-1.5 font-mono text-theme-text text-xs"
                        />
                      </div>

                      <div className="p-3 bg-emerald-500/10 dark:bg-emerald-950/20 rounded-xl border border-emerald-500/20 space-y-3">
                        <span className="font-semibold text-emerald-600 dark:text-emerald-400 block uppercase tracking-wider text-[10px]">
                          💰 Арна Менеджері Сату Бонусы (Channel Manager Sales Bonus)
                        </span>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                          <div>
                            <label className="block text-theme-muted mb-1">Арна бойынша Сату Жоспары, тг:</label>
                            <input
                              type="number"
                              value={mktPlan}
                              onChange={(e) => setMktPlan(Number(e.target.value))}
                              className="w-full bg-theme-panel border border-theme-border-sub rounded-lg px-3 py-1.5 font-mono text-theme-text"
                            />
                          </div>
                          <div>
                            <label className="block text-theme-muted mb-1">Арна бойынша Нақты Сату Факт, тг:</label>
                            <input
                              type="number"
                              value={mktFact}
                              onChange={(e) => setMktFact(Number(e.target.value))}
                              className="w-full bg-theme-panel border border-theme-border-sub rounded-lg px-3 py-1.5 font-mono text-theme-text"
                            />
                          </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-1">
                          <div>
                            <label className="block text-theme-muted mb-1">Бонус пайызы (%, Custom Override):</label>
                            <input
                              type="text"
                              value={mktCustomBonusPct}
                              onChange={(e) => setMktCustomBonusPct(e.target.value)}
                              className="w-full bg-theme-panel border border-theme-border-sub rounded-lg px-3 py-1.5 font-mono text-theme-text"
                            />
                          </div>
                          <div className="flex items-center pt-5">
                            <label className="flex items-center gap-2 cursor-pointer">
                              <input
                                type="checkbox"
                                checked={mktGeneralPlanMet}
                                onChange={(e) => setMktGeneralPlanMet(e.target.checked)}
                                className="rounded accent-emerald-500 scale-110"
                              />
                              <span className="text-theme-muted">Жалпы сату планын орындады (+50,000 тг)</span>
                            </label>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* 4. SMM FORM */}
                  {activeDept === 'SMM' && (
                    <div className="space-y-4 text-xs">
                      <div>
                        <label className="block text-theme-muted mb-1 font-medium">💵 Негізгі оклад (Base Salary, тг):</label>
                        <input
                          type="number"
                          value={smmOklad}
                          onChange={(e) => setSmmOklad(Number(e.target.value))}
                          className="w-full bg-theme-hover border border-theme-border-sub rounded-lg px-3 py-1.5 font-mono text-theme-text text-xs"
                        />
                      </div>

                      <div className="p-3 bg-theme-hover/25 rounded-xl border border-theme-border-sub space-y-3">
                        <span className="font-semibold text-theme-text block text-[10px] uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
                          SMM Көрсеткіштер Чеклисті (SMM Checklist)
                        </span>

                        <label className="flex items-start gap-2 cursor-pointer py-1">
                          <input
                            type="checkbox"
                            checked={smmContentPlan}
                            onChange={(e) => setSmmContentPlan(e.target.checked)}
                            className="mt-0.5 rounded accent-emerald-500"
                          />
                          <div>
                            <span className="font-semibold text-theme-text block">🎬 Конвент-планды орындау (30 Reels + күн сайын Stories)</span>
                            <span className="text-[10px] text-theme-muted">30 Reels and daily stories target (40,000 KZT)</span>
                          </div>
                        </label>
                        <hr className="border-theme-border-sub" />
                        <label className="flex items-start gap-2 cursor-pointer py-1">
                          <input
                            type="checkbox"
                            checked={smmWeeklyReport}
                            onChange={(e) => setSmmWeeklyReport(e.target.checked)}
                            className="mt-0.5 rounded accent-emerald-500"
                          />
                          <div>
                            <span className="font-semibold text-theme-text block">📊 Апта сайын есеп беруді уақытылы тапсыру</span>
                            <span className="text-[10px] text-theme-muted">Weekly report submitted on schedule (20,000 KZT)</span>
                          </div>
                        </label>
                        <hr className="border-theme-border-sub" />
                        <label className="flex items-start gap-2 cursor-pointer py-1">
                          <input
                            type="checkbox"
                            checked={smmReachGrowth}
                            onChange={(e) => setSmmReachGrowth(e.target.checked)}
                            className="mt-0.5 rounded accent-emerald-500"
                          />
                          <div>
                            <span className="font-semibold text-theme-text block">📈 Аккаунттың аптасына сайынғы охватын 10%-ға арттыру</span>
                            <span className="text-[10px] text-theme-muted">Award weekly reach growth (80,000 KZT)</span>
                          </div>
                        </label>
                        <hr className="border-theme-border-sub" />
                        <label className="flex items-start gap-2 cursor-pointer py-1">
                          <input
                            type="checkbox"
                            checked={smmViralVideo}
                            onChange={(e) => setSmmViralVideo(e.target.checked)}
                            className="mt-0.5 rounded accent-emerald-500"
                          />
                          <div>
                            <span className="font-semibold text-theme-text block">⚡ Кемінде 1 вирусты ролик (охваты 100,000 және одан көп)</span>
                            <span className="text-[10px] text-theme-muted">Viral reels target met (10,000 KZT)</span>
                          </div>
                        </label>
                        <hr className="border-theme-border-sub" />
                        <label className="flex items-start gap-2 cursor-pointer py-1">
                          <input
                            type="checkbox"
                            checked={smmTimelyStories}
                            onChange={(e) => setSmmTimelyStories(e.target.checked)}
                            className="mt-0.5 rounded accent-emerald-500"
                          />
                          <div>
                            <span className="font-semibold text-theme-text block">⏰ Сторис уақытылы салыну ережелерін сақтау</span>
                            <span className="text-[10px] text-theme-muted">Stories timing release standard met (20,000 KZT)</span>
                          </div>
                        </label>
                      </div>

                      <div className="flex items-center p-3 bg-emerald-500/10 dark:bg-emerald-950/20 rounded-xl border border-emerald-500/20">
                        <label className="flex items-center gap-2 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={smmGeneralPlanMet}
                            onChange={(e) => setSmmGeneralPlanMet(e.target.checked)}
                            className="rounded accent-emerald-500 scale-110"
                          />
                          <span className="text-theme-muted">Компанияның жалпы сату планын орындады (+30,000 тг)</span>
                        </label>
                      </div>
                    </div>
                  )}

                  {/* 5. WAREHOUSE ONLINE/OFFLINE FORM */}
                  {activeDept === 'Warehouse' && warehouseType === 'Online' && (
                    <div className="space-y-4 text-xs">
                      <div>
                        <label className="block text-theme-muted mb-1 font-medium">💵 Негізгі оклад (Online Warehouse Salary, тг):</label>
                        <input
                          type="number"
                          value={whOnlineOklad}
                          onChange={(e) => setWhOnlineOklad(Number(e.target.value))}
                          className="w-full bg-theme-hover border border-theme-border-sub rounded-lg px-3 py-1.5 font-mono text-theme-text text-xs"
                        />
                      </div>

                      <div className="p-3 bg-theme-hover/25 rounded-xl border border-theme-border-sub space-y-3">
                        <span className="font-semibold text-theme-text block text-[10px] uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
                          Онлайн Қойма KPI Чеклисті (Online Warehouse Checklist)
                        </span>

                        <label className="flex items-start gap-2 cursor-pointer py-1">
                          <input
                            type="checkbox"
                            checked={whOnlineInventoryAcc}
                            onChange={(e) => setWhOnlineInventoryAcc(e.target.checked)}
                            className="mt-0.5 rounded accent-emerald-500"
                          />
                          <div>
                            <span className="font-semibold text-theme-text block">📦 Тауар есебінің дәлдігі (CRM және факт 100%)</span>
                            <span className="text-[10px] text-theme-muted">Stock records 100% matched with CRM (100,000 KZT)</span>
                          </div>
                        </label>
                        <hr className="border-theme-border-sub" />
                        <label className="flex items-start gap-2 cursor-pointer py-1">
                          <input
                            type="checkbox"
                            checked={whOnlineBiweeklyCheck}
                            onChange={(e) => setWhOnlineBiweeklyCheck(e.target.checked)}
                            className="mt-0.5 rounded accent-emerald-500"
                          />
                          <div>
                            <span className="font-semibold text-theme-text block">🔄 Айына 2 рет жалпы инвентаризация өткізу</span>
                            <span className="text-[10px] text-theme-muted">Bimonthly stock count verified (20,000 KZT)</span>
                          </div>
                        </label>
                        <hr className="border-theme-border-sub" />
                        <label className="flex items-start gap-2 cursor-pointer py-1">
                          <input
                            type="checkbox"
                            checked={whOnlinePrepItems}
                            onChange={(e) => setWhOnlinePrepItems(e.target.checked)}
                            className="mt-0.5 rounded accent-emerald-500"
                          />
                          <div>
                            <span className="font-semibold text-theme-text block">🏷️ Эфирге тауарды артикул бойынша дайындау / қабылдау</span>
                            <span className="text-[10px] text-theme-muted">Stream items compilation via barcode (20,000 KZT)</span>
                          </div>
                        </label>
                        <hr className="border-theme-border-sub" />
                        <label className="flex items-start gap-2 cursor-pointer py-1">
                          <input
                            type="checkbox"
                            checked={whOnlineZoneDiscipline}
                            onChange={(e) => setWhOnlineZoneDiscipline(e.target.checked)}
                            className="mt-0.5 rounded accent-emerald-500"
                          />
                          <div>
                            <span className="font-semibold text-theme-text block">🎥 Тәртіп - бейнебақылау камера астында жұмыс істеу</span>
                            <span className="text-[10px] text-theme-muted">Adhering strictly to camera region guidelines (30,000 KZT)</span>
                          </div>
                        </label>
                      </div>

                      <div className="flex items-center p-3 bg-emerald-500/10 dark:bg-emerald-950/20 rounded-xl border border-emerald-500/20">
                        <label className="flex items-center gap-2 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={whOnlineGeneralPlanMet}
                            onChange={(e) => setWhOnlineGeneralPlanMet(e.target.checked)}
                            className="rounded accent-emerald-500 scale-110"
                          />
                          <span className="text-theme-muted">Компанияның жалпы сату планын орындады (+30,000 тг)</span>
                        </label>
                      </div>
                    </div>
                  )}

                  {activeDept === 'Warehouse' && warehouseType === 'Offline' && (
                    <div className="space-y-4 text-xs">
                      <div>
                        <label className="block text-theme-muted mb-1 font-medium">💵 Негізгі оклад (Offline Warehouse Salary, тг):</label>
                        <input
                          type="number"
                          value={whOfflineOklad}
                          onChange={(e) => setWhOfflineOklad(Number(e.target.value))}
                          className="w-full bg-theme-hover border border-theme-border-sub rounded-lg px-3 py-1.5 font-mono text-theme-text text-xs"
                        />
                      </div>

                      <div className="p-3 bg-theme-hover/25 rounded-xl border border-theme-border-sub space-y-3">
                        <span className="font-semibold text-theme-text block text-[10px] uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
                          Офлайн Қойма KPI Чеклисті (Offline Warehouse Checklist)
                        </span>

                        <label className="flex items-start gap-2 cursor-pointer py-1">
                          <input
                            type="checkbox"
                            checked={whOfflineInventoryAcc}
                            onChange={(e) => setWhOfflineInventoryAcc(e.target.checked)}
                            className="mt-0.5 rounded accent-emerald-500"
                          />
                          <div>
                            <span className="font-semibold text-theme-text block">📦 Тауар есебінің дәлдігі (100% CRM оффлайн қойма)</span>
                            <span className="text-[10px] text-theme-muted">Stock records offline 100% matched with CRM (100,000 KZT)</span>
                          </div>
                        </label>
                        <hr className="border-theme-border-sub" />
                        <label className="flex items-start gap-2 cursor-pointer py-1">
                          <input
                            type="checkbox"
                            checked={whOfflineCleanliness}
                            onChange={(e) => setWhOfflineCleanliness(e.target.checked)}
                            className="mt-0.5 rounded accent-emerald-500"
                          />
                          <div>
                            <span className="font-semibold text-theme-text block">✨ Тәртіп пен тазалық (Қойма ұқыптылығы)</span>
                            <span className="text-[10px] text-theme-muted">Warehouse order and sanitation standard (20,000 KZT)</span>
                          </div>
                        </label>
                        <hr className="border-theme-border-sub" />
                        <label className="flex items-start gap-2 cursor-pointer py-1">
                          <input
                            type="checkbox"
                            checked={whOfflinePrepItems}
                            onChange={(e) => setWhOfflinePrepItems(e.target.checked)}
                            className="mt-0.5 rounded accent-emerald-500"
                          />
                          <div>
                            <span className="font-semibold text-theme-text block">🏷️ Тауарды эфирге артикул бойынша жинау/тапсыру</span>
                            <span className="text-[10px] text-theme-muted">Stream compilation via code (10,000 KZT)</span>
                          </div>
                        </label>
                        <hr className="border-theme-border-sub" />
                        <label className="flex items-start gap-2 cursor-pointer py-1">
                          <input
                            type="checkbox"
                            checked={whOfflineProductAspect}
                            onChange={(e) => setWhOfflineProductAspect(e.target.checked)}
                            className="mt-0.5 rounded accent-emerald-500"
                          />
                          <div>
                            <span className="font-semibold text-theme-text block">👕 Товарный вид (Тауарларды үтіктеп, ұсынылуы)</span>
                            <span className="text-[10px] text-theme-muted">Garment styling / branding standards adhesion (10,000 KZT)</span>
                          </div>
                        </label>
                        <hr className="border-theme-border-sub" />
                        <label className="flex items-start gap-2 cursor-pointer py-1">
                          <input
                            type="checkbox"
                            checked={whOfflineZoneDiscipline}
                            onChange={(e) => setWhOfflineZoneDiscipline(e.target.checked)}
                            className="mt-0.5 rounded accent-emerald-500"
                          />
                          <div>
                            <span className="font-semibold text-theme-text block">🎥 Тәртіп - видеобақылау зонасымен жұмыс</span>
                            <span className="text-[10px] text-theme-muted">Warehouse security camera alignment (30,000 KZT)</span>
                          </div>
                        </label>
                      </div>

                      <div className="flex items-center p-3 bg-emerald-500/10 dark:bg-emerald-950/20 rounded-xl border border-emerald-500/20">
                        <label className="flex items-center gap-2 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={whOfflineGeneralPlanMet}
                            onChange={(e) => setWhOfflineGeneralPlanMet(e.target.checked)}
                            className="rounded accent-emerald-500 scale-110"
                          />
                          <span className="text-theme-muted">Компанияның жалпы сату планын орындады (+30,000 тг)</span>
                        </label>
                      </div>
                    </div>
                  )}

                  {/* 6. LOGISTICS FORM */}
                  {activeDept === 'Logistics' && (
                    <div className="space-y-4 text-xs">
                      <div>
                        <label className="block text-theme-muted mb-1 font-medium">💵 Негізгі оклад (Logistics Base Salary, тг):</label>
                        <input
                          type="number"
                          value={logOklad}
                          onChange={(e) => setLogOklad(Number(e.target.value))}
                          className="w-full bg-theme-hover border border-theme-border-sub rounded-lg px-3 py-1.5 font-mono text-theme-text text-xs"
                        />
                      </div>

                      <div className="p-3 bg-theme-hover/25 rounded-xl border border-theme-border-sub space-y-3">
                        <span className="font-semibold text-theme-text block text-[10px] uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
                          Логистика KPI Чеклисті (Logistics Checklist)
                        </span>

                        <label className="flex items-start gap-2 cursor-pointer py-1">
                          <input
                            type="checkbox"
                            checked={logHandoffSpeed}
                            onChange={(e) => setLogHandoffSpeed(e.target.checked)}
                            className="mt-0.5 rounded accent-emerald-500"
                          />
                          <div>
                            <span className="font-semibold text-theme-text block">🚚 Тапсырысты курьерге беру жылдамдығы (24 сағат немесе одан аз)</span>
                            <span className="text-[10px] text-theme-muted">Handoff order directly to courier within 24 hours (50,000 KZT)</span>
                          </div>
                        </label>
                        <hr className="border-theme-border-sub" />
                        <label className="flex items-start gap-2 cursor-pointer py-1">
                          <input
                            type="checkbox"
                            checked={logAccuracy}
                            onChange={(e) => setLogAccuracy(e.target.checked)}
                            className="mt-0.5 rounded accent-emerald-500"
                          />
                          <div>
                            <span className="font-semibold text-theme-text block">🎯 Жинақтау және жеткізу дәлдігі (қателіктер &lt; 0.5%)</span>
                            <span className="text-[10px] text-theme-muted">Assembly inaccuracies under 0.5% (20,000 KZT)</span>
                          </div>
                        </label>
                        <hr className="border-theme-border-sub" />
                        <label className="flex items-start gap-2 cursor-pointer py-1">
                          <input
                            type="checkbox"
                            checked={logRejectionReturn}
                            onChange={(e) => setLogRejectionReturn(e.target.checked)}
                            className="mt-0.5 rounded accent-emerald-500"
                          />
                          <div>
                            <span className="font-semibold text-theme-text block">🔄 Бас тартқан тауарды қоймаға қайтару жылдамдығы (5 күн немесе одан аз)</span>
                            <span className="text-[10px] text-theme-muted">Courier returns completed within 5 days limit (20,000 KZT)</span>
                          </div>
                        </label>
                        <hr className="border-theme-border-sub" />
                        <label className="flex items-start gap-2 cursor-pointer py-1">
                          <input
                            type="checkbox"
                            checked={logPkgQuality}
                            onChange={(e) => setLogPkgQuality(e.target.checked)}
                            className="mt-0.5 rounded accent-emerald-500"
                          />
                          <div>
                            <span className="font-semibold text-theme-text block">📦 Қаптама сапасы және брендті таңбалау стандарты</span>
                            <span className="text-[10px] text-theme-muted">Brand identity packaging quality standard met (10,000 KZT)</span>
                          </div>
                        </label>
                      </div>

                      <div className="flex items-center p-3 bg-emerald-500/10 dark:bg-emerald-950/20 rounded-xl border border-emerald-500/20">
                        <label className="flex items-center gap-2 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={logGeneralPlanMet}
                            onChange={(e) => setLogGeneralPlanMet(e.target.checked)}
                            className="rounded accent-emerald-500 scale-110"
                          />
                          <span className="text-theme-muted">Компанияның жалпы сату планын орындады (+30,000 тг)</span>
                        </label>
                      </div>
                    </div>
                  )}
                </div>

                {/* Right Column: Visual Live Compensation Recalculator Widget */}
                <div className="lg:col-span-5 bg-theme-dark-only p-5 rounded-2xl border border-theme-border-dark-only/50 flex flex-col justify-between space-y-4">
                  <div>
                    <span className="text-[10px] uppercase font-bold text-theme-muted block tracking-wider mb-2">
                       Компенсация калькуляторы (Calculated Compensation)
                    </span>

                    <div className="space-y-3 font-mono text-xs">
                      <div className="flex justify-between py-1 border-b border-theme-border-sub/45">
                        <span className="text-theme-muted">💵 Оклад (Base):</span>
                        <span className="font-bold text-theme-white">+{calc.oklad.toLocaleString()} ₸</span>
                      </div>
                      <div className="flex justify-between py-1 border-b border-theme-border-sub/45">
                        <span className="text-theme-muted">🏆 KPI орындалуы:</span>
                        <span className="font-bold text-teal-400">+{calc.kpiAmount.toLocaleString()} ₸</span>
                      </div>
                      {calc.salesBonus !== undefined && calc.salesBonus > 0 && (
                        <div className="flex justify-between py-1 border-b border-theme-border-sub/45">
                          <span className="text-theme-muted">📈 Сату бонусы ({calc.activeBonusPct}%):</span>
                          <span className="font-bold text-emerald-600 dark:text-emerald-400">+{calc.salesBonus.toLocaleString()} ₸</span>
                        </div>
                      )}
                      {calc.flatBonus !== undefined && calc.flatBonus > 0 && (
                        <div className="flex justify-between py-1 border-b border-theme-border-sub/45">
                          <span className="text-theme-muted">🌟 Жалпы жоспар үстемесі:</span>
                          <span className="font-bold text-amber-400">+{calc.flatBonus.toLocaleString()} ₸</span>
                        </div>
                      )}
                      
                      <div className="pt-2">
                        <span className="text-[10px] uppercase text-theme-dim block">Қорытынды Төлем (Estimated Total Salary)</span>
                        <div className="text-xl md:text-2xl font-black text-emerald-600 dark:text-emerald-400 tracking-tight mt-1 font-sans">
                          {calc.grandTotal.toLocaleString()} ₸
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="pt-4 space-y-2">
                    <button
                      type="button"
                      onClick={handleAttachKpiToReport}
                      className="w-full flex items-center justify-center gap-2 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 active:scale-95 text-white rounded-xl text-xs font-semibold shadow-md transition"
                    >
                      <ClipboardCheck className="w-4 h-4 text-white" />
                      Add to Notes (Есептеуді қосу)
                    </button>
                    <p className="text-[10px] text-theme-muted text-center leading-relaxed font-mono">
                      Stores detailed KPI metrics inside standard daily reports, syncing to Google Sheets database automatically.
                    </p>
                  </div>
                </div>

              </div>
            </div>
          );
        })()}

        {/* Submission buttons */}
        <div className="flex flex-col sm:flex-row justify-between items-stretch sm:items-center gap-3 bg-theme-sub p-3 md:p-4 rounded-2xl border border-theme-border">
          <div className="flex items-center gap-2">
            <span className={`w-2 h-2 rounded-full shrink-0 ${draftSaved ? 'bg-amber-400 animate-pulse' : 'bg-gray-500'}`}></span>
            <span className="text-[11px] text-theme-muted">
              {draftSaved ? t('autoSaved') : 'No unsaved modifications'}
            </span>
          </div>
          <button
            type="submit"
            disabled={loading}
            className="flex items-center justify-center gap-2 px-5 md:px-6 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-semibold shadow-lg shadow-emerald-600/15 transition disabled:opacity-50"
          >
            <Save className="w-4 h-4 text-white shrink-0" />
            {loading ? t('submitting') : t('submitReport')}
          </button>
        </div>

      </form>
    </div>
  );
};
