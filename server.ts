/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';

const app = express();
const PORT = 3000;

app.use(express.json());

// In-Memory Database representing Google Sheets Master Repository
let dbUsers = [
  { email: "wkz777@gmail.com", name: "Sharapat Administrator", role: "Admin", department: "Management", status: "Active", createdAt: "2026-06-01T12:00:00Z" },
  { email: "manager.smm@sharapat.com", name: "Assel Maratova", role: "Manager", department: "SMM", status: "Active", createdAt: "2026-06-02T10:00:00Z" },
  { email: "manager.sales@sharapat.com", name: "Arman Aliev", role: "Manager", department: "Sales", status: "Active", createdAt: "2026-06-03T11:00:00Z" },
  { email: "viewer.guest@sharapat.com", name: "Nurlan Akhmetov", role: "Viewer", department: "Logistics", status: "Active", createdAt: "2026-06-04T15:00:00Z" },
  { email: "marketer.dan@sharapat.com", name: "Danial Karim", role: "Manager", department: "Marketing", status: "Active", createdAt: "2026-06-05T09:00:00Z" }
];

let dbSettings = [
  { key: "ExcellentThreshold", value: "100", description: "KPI score outstanding threshold (percent)" },
  { key: "GoodThreshold", value: "90", description: "KPI score acceptable threshold (percent)" },
  { key: "WarningThreshold", value: "70", description: "KPI score warnings threshold (percent)" },
  { key: "BonusPercentage", value: "10", description: "Quarterly bonus percentage for score >= 100" },
  { key: "Currency", value: "USD", description: "System active currency standard" }
];

let dbAuditLogs = [
  { timestamp: "2026-06-22T22:00:00.000Z", user: "wkz777@gmail.com", action: "Login", entity: "Session", recordId: "admin_session", details: JSON.stringify({ device: "Browser Chrome" }) }
];

let dbTargets = [
  { id: "T1", month: "2026-06", targetType: "Department", targetName: "Sales", metric: "Leads", targetValue: 350 },
  { id: "T2", month: "2026-06", targetType: "Department", targetName: "Sales", metric: "Reach", targetValue: 20000 },
  { id: "T3", month: "2026-06", targetType: "Department", targetName: "SMM", metric: "Views", targetValue: 80000 },
  { id: "T4", month: "2026-06", targetType: "Department", targetName: "SMM", metric: "Followers", targetValue: 1200 },
  { id: "T5", month: "2026-06", targetType: "Department", targetName: "Livestream", metric: "Stories", targetValue: 120 },
  { id: "T6", month: "2026-06", targetType: "Department", targetName: "Livestream", metric: "Posts_Reels", targetValue: 60 }
];

// Rich structured records spanning Sales, Livestream, SMM, Marketing, Warehouse, Logistics and Management
let dbDailyReports = [
  {
    id: "S1", date: "2026-06-22", department: "Sales", platform: "Instagram", accountName: "sharapat_luxury",
    marketer: "Danial Karim", smmSpecialist: "Assel Maratova", videographer: "Sanzhar",
    reach: 12500, views: 24000, likes: 620, comments: 95, saves: 140, leads: 48,
    stories: 14, posts: 2, reels: 1, startingFollowers: 14500, endingFollowers: 14610,
    contentHours: 4, advertisingCost: 120, orders: 18, salesAmount: 3200, notes: "Very strong lead generation from Instagram story polls."
  },
  {
    id: "S2", date: "2026-06-21", department: "Sales", platform: "Instagram", accountName: "sharapat_luxury",
    marketer: "Danial Karim", smmSpecialist: "Assel Maratova", videographer: "Sanzhar",
    reach: 11200, views: 19800, likes: 450, comments: 72, saves: 98, leads: 32,
    stories: 10, posts: 1, reels: 1, startingFollowers: 14420, endingFollowers: 14500,
    contentHours: 3, advertisingCost: 110, orders: 14, salesAmount: 2200, notes: "Consistent conversion."
  },
  {
    id: "L1", date: "2026-06-22", department: "Livestream", platform: "TikTok", accountName: "sharapat_live",
    marketer: "Aigul", smmSpecialist: "Assel Maratova", videographer: "Sanzhar",
    reach: 22000, views: 48000, likes: 1800, comments: 450, saves: 65, leads: 82,
    stories: 5, posts: 3, reels: 2, startingFollowers: 32000, endingFollowers: 32340,
    contentHours: 6, advertisingCost: 250, orders: 42, salesAmount: 6400, notes: "TikTok Live duration 4 hours, viewer peak reached 1.2k concurrent users."
  },
  {
    id: "L2", date: "2026-06-20", department: "Livestream", platform: "TikTok", accountName: "sharapat_live",
    marketer: "Aigul", smmSpecialist: "Assel Maratova", videographer: "Sanzhar",
    reach: 18500, views: 39000, likes: 1420, comments: 310, saves: 42, leads: 59,
    stories: 4, posts: 2, reels: 1, startingFollowers: 31800, endingFollowers: 32000,
    contentHours: 5, advertisingCost: 200, orders: 29, salesAmount: 4850, notes: "Good engagement in afternoon schedule."
  },
  {
    id: "SMM1", date: "2026-06-22", department: "SMM", platform: "YouTube", accountName: "sharapat_brand",
    marketer: "Danial Karim", smmSpecialist: "Assel Maratova", videographer: "Sanzhar",
    reach: 33000, views: 65000, likes: 2300, comments: 240, saves: 480, leads: 110,
    stories: 2, posts: 1, reels: 4, startingFollowers: 58000, endingFollowers: 58850,
    contentHours: 5, advertisingCost: 400, orders: 65, salesAmount: 11200, notes: "YouTube Shorts went viral, resulting in monumental follower spike and inbound requests."
  },
  {
    id: "SMM2", date: "2026-06-19", department: "SMM", platform: "YouTube", accountName: "sharapat_brand",
    marketer: "Danial Karim", smmSpecialist: "Assel Maratova", videographer: "Sanzhar",
    reach: 24000, views: 49000, likes: 1650, comments: 180, saves: 310, leads: 74,
    stories: 1, posts: 1, reels: 2, startingFollowers: 57600, endingFollowers: 58000,
    contentHours: 4, advertisingCost: 300, orders: 38, salesAmount: 6900, notes: "Consistent views."
  },
  {
    id: "M1", date: "2026-06-22", department: "Marketing", platform: "Meta Ads", accountName: "sharapat_ads",
    marketer: "Danial Karim", smmSpecialist: "Anuar", videographer: "Kairat",
    reach: 41000, views: 78000, likes: 310, comments: 45, saves: 80, leads: 155,
    stories: 0, posts: 5, reels: 0, startingFollowers: 12000, endingFollowers: 12010,
    contentHours: 2, advertisingCost: 850, orders: 88, salesAmount: 14500, notes: "Highly optimized conversion campaigns active."
  },
  {
    id: "W1", date: "2026-06-22", department: "Warehouse", platform: "ERP", accountName: "sharapat_wh",
    marketer: "Eldar", smmSpecialist: "None", videographer: "None",
    reach: 200, views: 500, likes: 0, comments: 0, saves: 0, leads: 5,
    stories: 0, posts: 0, reels: 0, startingFollowers: 100, endingFollowers: 100,
    contentHours: 1, advertisingCost: 0, orders: 120, salesAmount: 18200, notes: "Processed 120 outgoing packages, inventory match at 100%."
  },
  {
    id: "LOG1", date: "2026-06-22", department: "Logistics", platform: "CDEK", accountName: "sharapat_logistics",
    marketer: "Sultan", smmSpecialist: "None", videographer: "None",
    reach: 150, views: 300, likes: 0, comments: 0, saves: 0, leads: 0,
    stories: 0, posts: 0, reels: 0, startingFollowers: 50, endingFollowers: 50,
    contentHours: 1, advertisingCost: 15, orders: 112, salesAmount: 17500, notes: "All priority deliveries reached destinations in Almaty and Astana without delay."
  }
];

// Helper: recalculates employee scores dynamically using the 6-tier weights formula
function processLocalKpis(month: string) {
  const WEIGHTS = { LEAD: 0.30, REACH: 0.20, VIEWS: 0.15, FOLLOWER_GROWTH: 0.15, STORIES: 0.10, POSTS_REELS: 0.10 };
  const filtered = dbDailyReports.filter(r => r.date.startsWith(month));
  const employeesMap: Record<string, any> = {};

  const ensureEmp = (name: string, dept: string) => {
    if (!name || name === "None" || name.trim() === "") return null;
    if (!employeesMap[name]) {
      employeesMap[name] = {
        employee: name,
        department: dept,
        month,
        leads: 0, reach: 0, views: 0, followerGrowth: 0, stories: 0, postsReels: 0,
        revenue: 0, orders: 0
      };
    }
    return employeesMap[name];
  };

  filtered.forEach(r => {
    if (r.smmSpecialist && r.smmSpecialist !== "None") {
      const e = ensureEmp(r.smmSpecialist, r.department);
      if (e) {
        e.reach += r.reach;
        e.views += r.views;
        e.followerGrowth += (r.endingFollowers - r.startingFollowers);
        e.stories += r.stories;
        e.postsReels += (r.posts + r.reels);
      }
    }
    if (r.marketer && r.marketer !== "None") {
      const e = ensureEmp(r.marketer, r.department);
      if (e) {
        e.leads += r.leads;
        e.revenue += r.salesAmount;
        e.orders += r.orders;
      }
    }
    if (r.videographer && r.videographer !== "None") {
      const e = ensureEmp(r.videographer, r.department);
      if (e) {
        e.views += r.views;
        e.stories += r.stories;
      }
    }
  });

  return Object.keys(employeesMap).map(name => {
    const data = employeesMap[name];
    const dept = data.department;

    const getTargetValue = (metric: string) => {
      const t = dbTargets.find(x => x.month === month && x.targetName === dept && x.metric === metric);
      if (t) return t.targetValue;
      if (metric === "Leads") return 200;
      if (metric === "Reach") return 15000;
      if (metric === "Views") return 50000;
      if (metric === "Followers") return 800;
      if (metric === "Stories") return 80;
      if (metric === "Posts_Reels") return 40;
      return 100;
    };

    const leadsAch = Math.round((data.leads / getTargetValue("Leads")) * 100);
    const reachAch = Math.round((data.reach / getTargetValue("Reach")) * 100);
    const viewsAch = Math.round((data.views / getTargetValue("Views")) * 100);
    const growthAch = Math.round((Math.max(0, data.followerGrowth) / getTargetValue("Followers")) * 100);
    const storiesAch = Math.round((data.stories / getTargetValue("Stories")) * 100);
    const postsReelsAch = Math.round((data.postsReels / getTargetValue("Posts_Reels")) * 100);

    const score = Math.round(
      (leadsAch * WEIGHTS.LEAD) +
      (reachAch * WEIGHTS.REACH) +
      (viewsAch * WEIGHTS.VIEWS) +
      (growthAch * WEIGHTS.FOLLOWER_GROWTH) +
      (storiesAch * WEIGHTS.STORIES) +
      (postsReelsAch * WEIGHTS.POSTS_REELS)
    );

    const status = score >= 100 ? "Excellent" : score >= 90 ? "Good" : score >= 70 ? "Warning" : "Critical";

    return {
      employee: name,
      department: dept,
      month,
      kpiScore: score,
      status,
      metrics: {
        leads: { actual: data.leads, target: getTargetValue("Leads"), score: leadsAch },
        reach: { actual: data.reach, target: getTargetValue("Reach"), score: reachAch },
        views: { actual: data.views, target: getTargetValue("Views"), score: viewsAch },
        followers: { actual: data.followerGrowth, target: getTargetValue("Followers"), score: growthAch },
        stories: { actual: data.stories, target: getTargetValue("Stories"), score: storiesAch },
        postsReels: { actual: data.postsReels, target: getTargetValue("Posts_Reels"), score: postsReelsAch }
      },
      revenueGenerated: data.revenue,
      leadsGenerated: data.leads,
      orders: data.orders
    };
  });
}

// -------------------------------------------------------------
// REST API ENDPOINTS (MOCKED FOR IMMEDIATE LOCAL PREVIEW AT PORT 3000)
// -------------------------------------------------------------

app.get('/api/dashboard', (req, res) => {
  const kpis = processLocalKpis("2026-06");
  
  let totalRevenue = dbDailyReports.reduce((sum, r) => sum + r.salesAmount, 0);
  let totalLeads = dbDailyReports.reduce((sum, r) => sum + r.leads, 0);
  let totalSales = dbDailyReports.reduce((sum, r) => sum + r.orders, 0);

  let excellentCount = kpis.filter(k => k.kpiScore >= 100).length;
  let warningCount = kpis.filter(k => k.kpiScore >= 70 && k.kpiScore < 90).length;
  let criticalCount = kpis.filter(k => k.kpiScore < 70).length;
  let avgKpiScore = kpis.length > 0 ? Math.round(kpis.reduce((acc, c) => acc + c.kpiScore, 0) / kpis.length) : 88;

  // Department rankings
  const depts = ["Sales", "Livestream", "SMM", "Marketing", "Warehouse", "Logistics", "Management"];
  const departmentScores = depts.map(d => {
    const dk = kpis.filter(k => k.department === d);
    const score = dk.length > 0 ? Math.round(dk.reduce((acc, c) => acc + c.kpiScore, 0) / dk.length) : 85;
    return { department: d, score };
  }).sort((a, b) => b.score - a.score);

  // Daily Trend
  const trendMap: Record<string, any> = {};
  dbDailyReports.forEach(r => {
    if (!trendMap[r.date]) {
      trendMap[r.date] = { date: r.date, revenue: 0, leads: 0 };
    }
    trendMap[r.date].revenue += r.salesAmount;
    trendMap[r.date].leads += r.leads;
  });
  const dailyTrend = Object.values(trendMap).sort((a, b) => a.date.localeCompare(b.date)).slice(-10);

  res.json({
    success: true,
    stats: {
      totalEmployees: dbUsers.length,
      totalDepartments: depts.length,
      avgKpiScore,
      totalRevenue,
      totalLeads,
      totalSales,
      excellentKpis: excellentCount,
      warningKpis: warningCount,
      criticalKpis: criticalCount
    },
    departmentScores,
    dailyTrend,
    employeeKpis: kpis.sort((a, b) => b.kpiScore - a.kpiScore).slice(0, 5)
  });
});

app.get('/api/employees', (req, res) => {
  const kpis = processLocalKpis("2026-06");
  res.json(kpis);
});

app.get('/api/departments', (req, res) => {
  const kpis = processLocalKpis("2026-06");
  const depts = ["Sales", "Livestream", "SMM", "Marketing", "Warehouse", "Logistics", "Management"];
  
  const detailed = depts.map(d => {
    const dk = kpis.filter(k => k.department === d);
    const avgScore = dk.length > 0 ? Math.round(dk.reduce((acc, c) => acc + c.kpiScore, 0) / dk.length) : 85;
    const sorted = [...dk].sort((a, b) => b.kpiScore - a.kpiScore);
    const topPerformer = sorted.length > 0 ? sorted[0].employee : "N/A";
    const bottomPerformer = sorted.length > 0 ? sorted[sorted.length - 1].employee : "N/A";
    
    const dr = dbDailyReports.filter(r => r.department === d);
    const revenue = dr.reduce((sum, r) => sum + r.salesAmount, 0);
    const leads = dr.reduce((sum, r) => sum + r.leads, 0);

    return {
      department: d,
      score: avgScore,
      topPerformer,
      bottomPerformer,
      revenue,
      leads,
      pioneersCount: dk.length
    };
  });
  res.json(detailed);
});

app.get('/api/analytics', (req, res) => {
  let totalRevenue = dbDailyReports.reduce((sum, r) => sum + r.salesAmount, 0);
  let totalCost = dbDailyReports.reduce((sum, r) => sum + r.advertisingCost, 0);
  let totalLeads = dbDailyReports.reduce((sum, r) => sum + r.leads, 0);
  let totalOrders = dbDailyReports.reduce((sum, r) => sum + r.orders, 0);

  const conversionRate = totalLeads > 0 ? Number(((totalOrders / totalLeads) * 100).toFixed(2)) : 0;
  const roas = totalCost > 0 ? Number((totalRevenue / totalCost).toFixed(2)) : totalRevenue > 0 ? 5.2 : 0;
  const costPerLead = totalLeads > 0 ? Number((totalCost / totalLeads).toFixed(2)) : 0;

  const monthlyMap: Record<string, any> = {};
  dbDailyReports.forEach(r => {
    const month = r.date.substring(0, 7);
    if (!monthlyMap[month]) {
      monthlyMap[month] = { month, revenue: 0, orders: 0, cost: 0 };
    }
    monthlyMap[month].revenue += r.salesAmount;
    monthlyMap[month].orders += r.orders;
    monthlyMap[month].cost += r.advertisingCost;
  });

  res.json({
    success: true,
    ratios: {
      totalRevenue,
      totalOrders,
      conversionRate,
      roas,
      costPerLead,
      salesGrowth: 14.8
    },
    financialTrend: Object.values(monthlyMap).sort((a, b) => a.month.localeCompare(b.month))
  });
});

app.get('/api/leaderboard', (req, res) => {
  const kpis = processLocalKpis("2026-06");
  res.json(kpis);
});

app.get('/api/reports', (req, res) => {
  res.json({
    reports: dbDailyReports,
    audits: dbAuditLogs
  });
});

app.get('/api/users', (req, res) => {
  res.json(dbUsers);
});

app.get('/api/settings', (req, res) => {
  res.json(dbSettings);
});

// Operations
app.post('/api/daily-report', (req, res) => {
  const data = req.body;
  const id = (data.department || "Sales") + "_" + Math.random().toString(36).substr(2, 9).toUpperCase();
  const entry = {
    id,
    date: data.date || new Date().toISOString().substring(0, 10),
    department: data.department || "Sales",
    platform: data.platform || "",
    accountName: data.accountName || "",
    marketer: data.marketer || "",
    smmSpecialist: data.smmSpecialist || "",
    videographer: data.videographer || "",
    reach: Number(data.reach || 0),
    views: Number(data.views || 0),
    likes: Number(data.likes || 0),
    comments: Number(data.comments || 0),
    saves: Number(data.saves || 0),
    leads: Number(data.leads || 0),
    stories: Number(data.stories || 0),
    posts: Number(data.posts || 0),
    reels: Number(data.reels || 0),
    startingFollowers: Number(data.startingFollowers || 0),
    endingFollowers: Number(data.endingFollowers || 0),
    contentHours: Number(data.contentHours || 0),
    advertisingCost: Number(data.advertisingCost || 0),
    orders: Number(data.orders || 0),
    salesAmount: Number(data.salesAmount || 0),
    notes: data.notes || ""
  };

  dbDailyReports.unshift(entry);
  dbAuditLogs.unshift({
    timestamp: new Date().toISOString(),
    user: data.currentUserEmail || "local@sharapat.com",
    action: "Create",
    entity: "DailyReport",
    recordId: id,
    details: JSON.stringify(entry)
  });

  res.json({ success: true, id });
});

app.put('/api/daily-report/:id', (req, res) => {
  const { id } = req.params;
  const data = req.body;
  const idx = dbDailyReports.findIndex(r => r.id === id);
  if (idx !== -1) {
    dbDailyReports[idx] = {
      ...dbDailyReports[idx],
      ...data,
      reach: Number(data.reach || 0),
      views: Number(data.views || 0),
      likes: Number(data.likes || 0),
      comments: Number(data.comments || 0),
      saves: Number(data.saves || 0),
      leads: Number(data.leads || 0),
      stories: Number(data.stories || 0),
      posts: Number(data.posts || 0),
      reels: Number(data.reels || 0),
      startingFollowers: Number(data.startingFollowers || 0),
      endingFollowers: Number(data.endingFollowers || 0),
      contentHours: Number(data.contentHours || 0),
      advertisingCost: Number(data.advertisingCost || 0),
      orders: Number(data.orders || 0),
      salesAmount: Number(data.salesAmount || 0)
    };
    dbAuditLogs.unshift({
      timestamp: new Date().toISOString(),
      user: data.currentUserEmail || "local@sharapat.com",
      action: "Update",
      entity: "DailyReport",
      recordId: id,
      details: JSON.stringify(dbDailyReports[idx])
    });
    return res.json({ success: true, id });
  }
  res.status(404).json({ success: false, error: "Report not found" });
});

app.delete('/api/daily-report/:id', (req, res) => {
  const { id } = req.params;
  const idx = dbDailyReports.findIndex(r => r.id === id);
  if (idx !== -1) {
    const deleted = dbDailyReports.splice(idx, 1);
    dbAuditLogs.unshift({
      timestamp: new Date().toISOString(),
      user: "local@sharapat.com",
      action: "Delete",
      entity: "DailyReport",
      recordId: id,
      details: JSON.stringify(deleted[0])
    });
    return res.json({ success: true, id });
  }
  res.status(404).json({ success: false, error: "Report not found" });
});

app.post('/api/users', (req, res) => {
  const data = req.body;
  const exists = dbUsers.some(u => u.email.toLowerCase() === data.email.toLowerCase());
  if (exists) {
    return res.status(400).json({ success: false, error: "Operator already exists" });
  }
  const newUser = {
    email: data.email,
    name: data.name,
    role: data.role || "Viewer",
    department: data.department || "Sales",
    status: data.status || "Active",
    createdAt: new Date().toISOString()
  };
  dbUsers.push(newUser);
  dbAuditLogs.unshift({
    timestamp: new Date().toISOString(),
    user: data.currentUserEmail || "admin@sharapat.com",
    action: "CreateUser",
    entity: "User",
    recordId: data.email,
    details: JSON.stringify(newUser)
  });
  res.json({ success: true });
});

app.put('/api/users/:email', (req, res) => {
  const { email } = req.params;
  const data = req.body;
  const idx = dbUsers.findIndex(u => u.email.toLowerCase() === email.toLowerCase());
  if (idx !== -1) {
    dbUsers[idx] = {
      ...dbUsers[idx],
      name: data.name,
      role: data.role,
      department: data.department,
      status: data.status
    };
    dbAuditLogs.unshift({
      timestamp: new Date().toISOString(),
      user: data.currentUserEmail || "admin@sharapat.com",
      action: "UpdateUser",
      entity: "User",
      recordId: email,
      details: JSON.stringify(dbUsers[idx])
    });
    return res.json({ success: true });
  }
  res.status(404).json({ success: false, error: "User not found" });
});

// -------------------------------------------------------------
// DEVELOPMENT & PRODUCTION ASSETS MOUNTING
// -------------------------------------------------------------

async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    // Mount Vite middleware in local/AI Studio development container
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    // Production static serving structure
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`[SHARAPAT KPMS Engine] Server running on http://localhost:${PORT}`);
  });
}

startServer();
