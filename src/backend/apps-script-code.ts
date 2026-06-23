/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

// =========================================================================================
// CRITICAL INSTRUCTIONS FOR MANUAL COPYING:
// DO NOT COPY THIS ENTIRE FILE AS-IS.
// This is a TypeScript module for the React client.
// If you copy this line (export const GOOGLE_APPS_SCRIPT_CODE = `) and the trailing backtick/semicolon,
// Google Apps Script will throw: "SyntaxError: Unexpected token 'export' line: 6".
//
// -> EASIEXT WAY: Go to the "Settings" page in the App, click the "Guides" tab,
//    and click the "Copy Apps Script Code" button! It copies the clean, ready-to-use version.
//
// -> MANUAL WAY: Only copy the code *inside* the backticks, starting from:
//    /**
//     * SHARAPAT KPI PERFORMANCE MANAGEMENT SYSTEM (KPMS)
//    and ending before the final backtick (`) and semicolon (;) at the bottom.
// =========================================================================================

export const GOOGLE_APPS_SCRIPT_CODE = `/**
 * SHARAPAT KPI PERFORMANCE MANAGEMENT SYSTEM (KPMS)
 * Google Apps Script Web App API Gateway - Production Core
 * 
 * Instructions:
 * 1. Open your Google Sheet
 * 2. Click Extensions -> Apps Script
 * 3. Delete any default code and paste this script
 * 4. Click Deploy -> New deployment
 * 5. Choose "Web app"
 * 6. Execute as: "Me"
 * 7. Who has access: "Anyone"
 * 8. Copy the Web App URL and paste it in the Sharapat KPMS settings!
 */

const EXCELLENT_THRESHOLD = 100;
const GOOD_THRESHOLD = 90;
const WARNING_THRESHOLD = 70;

const WEIGHTS = {
  LEAD: 0.30,
  REACH: 0.20,
  VIEWS: 0.15,
  FOLLOWER_GROWTH: 0.15,
  STORIES: 0.10,
  POSTS_REELS: 0.10
};

// Initialize system worksheets if they do not exist
function bootstrapDatabase() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  
  // 1. Users Sheet
  let usersSheet = ss.getSheetByName("Users");
  if (!usersSheet) {
    usersSheet = ss.insertSheet("Users");
    usersSheet.appendRow(["Email", "Name", "Role", "Department", "Status", "CreatedAt"]);
    // Insert a default Admin
    usersSheet.appendRow(["wkz777@gmail.com", "Sharapat Admin", "Admin", "Management", "Active", new Date().toISOString()]);
  }

  // 2. AuditLogs Sheet
  let auditSheet = ss.getSheetByName("AuditLogs");
  if (!auditSheet) {
    auditSheet = ss.insertSheet("AuditLogs");
    auditSheet.appendRow(["Timestamp", "User", "Action", "Entity", "RecordId", "Details"]);
  }

  // 3. Settings Sheet
  let settingsSheet = ss.getSheetByName("Settings");
  if (!settingsSheet) {
    settingsSheet = ss.insertSheet("Settings");
    settingsSheet.appendRow(["Key", "Value", "Description"]);
    settingsSheet.appendRow(["ExcellentThreshold", "100", "KPI score outstanding threshold (percent)"]);
    settingsSheet.appendRow(["GoodThreshold", "90", "KPI score acceptable threshold (percent)"]);
    settingsSheet.appendRow(["WarningThreshold", "70", "KPI score warnings threshold (percent)"]);
    settingsSheet.appendRow(["BonusPercentage", "10", "Quarterly bonus percentage for score >= 100"]);
    settingsSheet.appendRow(["Currency", "USD", "System active currency standard"]);
  }

  // 4. KPITargets Sheet (Month, Type, Name, Metric, TargetValue)
  let targetsSheet = ss.getSheetByName("KPITargets");
  if (!targetsSheet) {
    targetsSheet = ss.insertSheet("KPITargets");
    targetsSheet.appendRow(["id", "Month", "TargetType", "TargetName", "Metric", "TargetValue"]);
    // Add default mock targets for June 2026 for SMM, Sales etc.
    targetsSheet.appendRow(["T1", "2026-06", "Department", "Sales", "Leads", "500"]);
    targetsSheet.appendRow(["T2", "2026-06", "Department", "Sales", "Reach", "50000"]);
    targetsSheet.appendRow(["T3", "2026-06", "Department", "SMM", "Views", "100000"]);
    targetsSheet.appendRow(["T4", "2026-06", "Department", "SMM", "Followers", "2000"]);
    targetsSheet.appendRow(["T5", "2026-06", "Department", "Livestream", "Stories", "150"]);
    targetsSheet.appendRow(["T6", "2026-06", "Department", "Livestream", "Posts_Reels", "80"]);
  }

  // 5. Ensure department sheets exist with columns
  const departments = ["Sales", "Livestream", "SMM", "Marketing", "Warehouse", "Logistics", "Management"];
  departments.forEach(dept => {
    let deptSheet = ss.getSheetByName(dept);
    if (!deptSheet) {
      deptSheet = ss.insertSheet(dept);
      deptSheet.appendRow([
        "id", "Date", "Platform", "Account Name", "Marketer", "SMM Specialist", "Videographer",
        "Reach", "Views", "Likes", "Comments", "Saves", "Leads", "Stories", "Posts", "Reels",
        "Starting Followers", "Ending Followers", "Content Hours", "Advertising Cost", "Orders",
        "Sales Amount", "Notes"
      ]);
      // Insert one mock record for June 2026 for demonstration
      deptSheet.appendRow([
        dept + "_MOCK_1", "2026-06-15", "Instagram", "sharapat_official", "Aigul", "Marat", "Sanzhar",
        "12000", "23000", "500", "80", "120", "45", "12", "4", "3", "15000", "15200", "8", "150", "28", "1850", "Boosted high performers posts"
      ]);
    }
  });
}

// Global Headers to allow simple client-side access
function outputJson(data) {
  return ContentService.createTextOutput(JSON.stringify(data))
    .setMimeType(ContentService.MimeType.JSON);
}

function corsResponse(data) {
  const JSONString = JSON.stringify(data);
  return ContentService.createTextOutput(JSONString)
    .setMimeType(ContentService.MimeType.JSON);
}

// Router for HTTP GET
function doGet(e) {
  bootstrapDatabase();
  const path = e.parameter.route || "dashboard";
  
  try {
    if (path === "dashboard") {
      return outputJson(getDashboardData());
    } else if (path === "employees") {
      return outputJson(getEmployeesData());
    } else if (path === "departments") {
      return outputJson(getDepartmentsData());
    } else if (path === "analytics") {
      return outputJson(getAnalyticsData());
    } else if (path === "leaderboard") {
      return outputJson(getLeaderboardData());
    } else if (path === "reports") {
      return outputJson(getReportsData());
    } else if (path === "users") {
      return outputJson(getUsersData());
    } else if (path === "settings") {
      return outputJson(getSettingsData());
    } else {
      return outputJson({ success: false, error: "Route not found: " + path });
    }
  } catch (err) {
    return outputJson({ success: false, error: err.toString(), stack: err.stack });
  }
}

// Router for HTTP POST
function doPost(e) {
  bootstrapDatabase();
  
  let postData;
  try {
    postData = JSON.parse(e.postData.contents);
  } catch (err) {
    return outputJson({ success: false, error: "Invalid JSON post contents" });
  }

  const route = postData.route;
  const currentUserEmail = postData.currentUser || "unknown@sharapat.com";

  try {
    if (route === "create-daily-report") {
      return outputJson(createDailyReport(postData.data, currentUserEmail));
    } else if (route === "update-daily-report") {
      return outputJson(updateDailyReport(postData.id, postData.data, currentUserEmail));
    } else if (route === "delete-daily-report") {
      return outputJson(deleteDailyReport(postData.id, postData.department, currentUserEmail));
    } else if (route === "create-user") {
      return outputJson(createUser(postData.data, currentUserEmail));
    } else if (route === "update-user") {
      return outputJson(updateUser(postData.email, postData.data, currentUserEmail));
    } else if (route === "save-setting") {
      return outputJson(saveSetting(postData.key, postData.value, currentUserEmail));
    } else {
      return outputJson({ success: false, error: "Unknown POST route: " + route });
    }
  } catch (err) {
    return outputJson({ success: false, error: err.toString() });
  }
}

// AUDIT LOG HELPER
function logAudit(user, action, entity, recordId, details) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const sheet = ss.getSheetByName("AuditLogs");
  if (sheet) {
    sheet.appendRow([
      new Date().toISOString(),
      user,
      action,
      entity,
      recordId,
      JSON.stringify(details)
    ]);
  }
}

// CORE DATA RETRIEVAL HELPERS
function getSheetRows(sheetName) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const sheet = ss.getSheetByName(sheetName);
  if (!sheet) return [];
  const range = sheet.getDataRange();
  const values = range.getValues();
  if (values.length <= 1) return [];
  
  const headers = values[0];
  const rows = [];
  for (let r = 1; r < values.length; r++) {
    const row = {};
    for (let c = 0; c < headers.length; c++) {
      row[headers[c]] = values[r][c];
    }
    rows.push(row);
  }
  return rows;
}

// Pull historical daily reports from all department worksheets
function getAllDailyReports() {
  const departments = ["Sales", "Livestream", "SMM", "Marketing", "Warehouse", "Logistics", "Management"];
  let allRecords = [];
  
  departments.forEach(dept => {
    const rows = getSheetRows(dept);
    rows.forEach(r => {
      // Clean up fields to match uniform DailyReportRecord structure
      allRecords.push({
        id: r.id || "",
        date: r.Date ? formatDate(r.Date) : "",
        department: dept,
        platform: r.Platform || "",
        accountName: r["Account Name"] || "",
        marketer: r.Marketer || "",
        smmSpecialist: r["SMM Specialist"] || "",
        videographer: r.Videographer || "",
        reach: Number(r.Reach || 0),
        views: Number(r.Views || 0),
        likes: Number(r.Likes || 0),
        comments: Number(r.Comments || 0),
        saves: Number(r.Saves || 0),
        leads: Number(r.Leads || 0),
        stories: Number(r.Stories || 0),
        posts: Number(r.Posts || 0),
        reels: Number(r.Reels || 0),
        startingFollowers: Number(r["Starting Followers"] || 0),
        endingFollowers: Number(r["Ending Followers"] || 0),
        contentHours: Number(r["Content Hours"] || 0),
        advertisingCost: Number(r["Advertising Cost"] || 0),
        orders: Number(r.Orders || 0),
        salesAmount: Number(r["Sales Amount"] || 0),
        notes: r.Notes || ""
      });
    });
  });
  
  return allRecords.sort((a, b) => b.date.localeCompare(a.date));
}

function getTargets() {
  return getSheetRows("KPITargets").map(t => ({
    id: t.id || "",
    month: t.Month || "",
    targetType: t.TargetType || "Department",
    targetName: t.TargetName || "",
    metric: t.Metric || "",
    targetValue: Number(t.TargetValue || 0)
  }));
}

function getUsersData() {
  return getSheetRows("Users");
}

function getSettingsData() {
  return getSheetRows("Settings");
}

// KPI CALCULATION AND AGGREGATION ENGINE
function calculateKpiScore(actual, target) {
  if (target <= 0) return 100; // default benchmark achieved
  return Math.round((actual / target) * 100);
}

function getKpiStatus(score) {
  if (score >= EXCELLENT_THRESHOLD) return "Excellent";
  if (score >= GOOD_THRESHOLD) return "Good";
  if (score >= WARNING_THRESHOLD) return "Warning";
  return "Critical";
}

// Compute multi-weighted KPI achievements for any selected month and context (e.g. employee)
function processKpiPerformance(reports, targets, activeMonth) {
  // Filters reports matching activeMonth (Format: YYYY-MM)
  const filteredReports = reports.filter(r => r.date.startsWith(activeMonth));
  
  // Group metrics by employee (can be SMM Specialist, Marketer, or Videographer depending on fields)
  const employeesMap = {};
  
  // Initialize dynamic data structure per person
  function ensureEmployee(name, dept) {
    if (!name || name.trim() === "") return null;
    if (!employeesMap[name]) {
      employeesMap[name] = {
        name: name,
        department: dept,
        month: activeMonth,
        leads: 0,
        reach: 0,
        views: 0,
        followerGrowth: 0,
        stories: 0,
        postsReels: 0,
        salesAmount: 0,
        orders: 0
      };
    }
    return employeesMap[name];
  }

  // Accumulate achievements
  filteredReports.forEach(r => {
    // SMM specialists collect views, reach, likes, saves, and follower growth
    if (r.smmSpecialist) {
      const emp = ensureEmployee(r.smmSpecialist, r.department);
      if (emp) {
        emp.reach += r.reach;
        emp.views += r.views;
        emp.followerGrowth += (r.endingFollowers - r.startingFollowers);
        emp.stories += r.stories;
        emp.postsReels += (r.posts + r.reels);
      }
    }
    
    // Marketers collect leads and conversions
    if (r.marketer) {
      const emp = ensureEmployee(r.marketer, r.department);
      if (emp) {
        emp.leads += r.leads;
        emp.salesAmount += r.salesAmount;
        emp.orders += r.orders;
      }
    }

    // Videographers collect views from content hours
    if (r.videographer) {
      const emp = ensureEmployee(r.videographer, r.department);
      if (emp) {
        emp.views += r.views;
        emp.stories += r.stories;
      }
    }
  });

  const employeeKpis = [];

  // For each employee, determine targets and calculate the multi-weighted score
  Object.keys(employeesMap).forEach(empName => {
    const data = employeesMap[empName];
    const dept = data.department;

    // Retrieve active targets for this department/metric
    const getTargetValue = (metric) => {
      // Find employee-specific target first
      let t = targets.find(x => x.month === activeMonth && x.targetType === "Employee" && x.targetName === empName && x.metric === metric);
      if (t) return t.targetValue;
      
      // Fallback to department target
      t = targets.find(x => x.month === activeMonth && x.targetType === "Department" && x.targetName === dept && x.metric === metric);
      if (t) return t.targetValue;

      // Default benchmarks if missing to prevent dividing by zero
      if (metric === "Leads") return 150;
      if (metric === "Reach") return 20000;
      if (metric === "Views") return 40000;
      if (metric === "Followers") return 500;
      if (metric === "Stories") return 60;
      if (metric === "Posts_Reels") return 30;
      return 100;
    };

    // Calculate achievement for each constituent KPI metric
    const leadsAch = calculateKpiScore(data.leads, getTargetValue("Leads"));
    const reachAch = calculateKpiScore(data.reach, getTargetValue("Reach"));
    const viewsAch = calculateKpiScore(data.views, getTargetValue("Views"));
    const growthAch = calculateKpiScore(Math.max(0, data.followerGrowth), getTargetValue("Followers"));
    const storiesAch = calculateKpiScore(data.stories, getTargetValue("Stories"));
    const postsReelsAch = calculateKpiScore(data.postsReels, getTargetValue("Posts_Reels"));

    // Apply the 6-tier formula weights:
    // Lead = 30%, Reach = 20%, Views = 15%, Follower Growth = 15%, Stories = 10%, Posts + Reels = 10%
    const weightedScore = Math.round(
      (leadsAch * WEIGHTS.LEAD) +
      (reachAch * WEIGHTS.REACH) +
      (viewsAch * WEIGHTS.VIEWS) +
      (growthAch * WEIGHTS.FOLLOWER_GROWTH) +
      (storiesAch * WEIGHTS.STORIES) +
      (postsReelsAch * WEIGHTS.POSTS_REELS)
    );

    employeeKpis.push({
      employee: empName,
      department: dept,
      month: activeMonth,
      kpiScore: weightedScore,
      status: getKpiStatus(weightedScore),
      metrics: {
        leads: { actual: data.leads, target: getTargetValue("Leads"), score: leadsAch },
        reach: { actual: data.reach, target: getTargetValue("Reach"), score: reachAch },
        views: { actual: data.views, target: getTargetValue("Views"), score: viewsAch },
        followers: { actual: data.followerGrowth, target: getTargetValue("Followers"), score: growthAch },
        stories: { actual: data.stories, target: getTargetValue("Stories"), score: storiesAch },
        postsReels: { actual: data.postsReels, target: getTargetValue("Posts_Reels"), score: postsReelsAch }
      },
      revenueGenerated: data.salesAmount,
      leadsGenerated: data.leads,
      orders: data.orders
    });
  });

  return employeeKpis;
}

// 1. GET /dashboard
function getDashboardData() {
  const reports = getAllDailyReports();
  const targets = getTargets();
  const users = getSheetRows("Users");
  
  // Calculate aggregate stats
  const totalEmployees = users.length;
  const uniqueDepts = [...new Set(reports.map(r => r.department))];
  const totalDepartments = Math.max(7, uniqueDepts.length);
  
  // Calculate total revenue, leads, sales
  let totalRevenue = 0;
  let totalLeads = 0;
  let totalSales = 0;
  reports.forEach(r => {
    totalRevenue += r.salesAmount;
    totalLeads += r.leads;
    totalSales += r.orders;
  });

  // Calculate current month KPI list (e.g. 2026-06 or sliding 30 days)
  const currentMonth = "2026-06"; // Default active period match
  const employeeKpis = processKpiPerformance(reports, targets, currentMonth);
  
  let totalScore = 0;
  let excellentCount = 0;
  let warningCount = 0;
  let criticalCount = 0;

  employeeKpis.forEach(emp => {
    totalScore += emp.kpiScore;
    if (emp.kpiScore >= EXCELLENT_THRESHOLD) excellentCount++;
    else if (emp.kpiScore >= WARNING_THRESHOLD && emp.kpiScore < GOOD_THRESHOLD) warningCount++;
    else if (emp.kpiScore < WARNING_THRESHOLD) criticalCount++;
  });

  const avgKpiScore = employeeKpis.length > 0 ? Math.round(totalScore / employeeKpis.length) : 88;

  // Department rankings based on current Month
  const deptStats = {};
  employeeKpis.forEach(emp => {
    if (!deptStats[emp.department]) {
      deptStats[emp.department] = { sum: 0, count: 0 };
    }
    deptStats[emp.department].sum += emp.kpiScore;
    deptStats[emp.department].count++;
  });

  const departmentScores = Object.keys(deptStats).map(d => ({
    department: d,
    score: Math.round(deptStats[d].sum / deptStats[d].count)
  })).sort((a, b) => b.score - a.score);

  // Revenue trend (last 30 entries grouped by Date)
  const dailyRevMap = {};
  reports.slice(0, 100).forEach(r => {
    if (!dailyRevMap[r.date]) {
      dailyRevMap[r.date] = { date: r.date, revenue: 0, leads: 0 };
    }
    dailyRevMap[r.date].revenue += r.salesAmount;
    dailyRevMap[r.date].leads += r.leads;
  });

  const dailyTrend = Object.values(dailyRevMap).sort((a, b) => a.date.localeCompare(b.date));

  return {
    success: true,
    stats: {
      totalEmployees,
      totalDepartments,
      avgKpiScore,
      totalRevenue,
      totalLeads,
      totalSales,
      excellentKpis: excellentCount,
      warningKpis: warningCount,
      criticalKpis: criticalCount
    },
    departmentScores,
    dailyTrend: dailyTrend.slice(-15), // Last 15 tracking days
    employeeKpis: employeeKpis.sort((a, b) => b.kpiScore - a.kpiScore).slice(0, 5) // Top 5
  };
}

// 2. GET /employees
function getEmployeesData() {
  const reports = getAllDailyReports();
  const targets = getTargets();
  const currentMonth = "2026-06";
  const employeeKpis = processKpiPerformance(reports, targets, currentMonth);

  return employeeKpis.sort((a, b) => b.kpiScore - a.kpiScore);
}

// 3. GET /departments
function getDepartmentsData() {
  const reports = getAllDailyReports();
  const targets = getTargets();
  const currentMonth = "2026-06";
  const employeeKpis = processKpiPerformance(reports, targets, currentMonth);

  const depts = ["Sales", "Livestream", "SMM", "Marketing", "Warehouse", "Logistics", "Management"];
  const detailedDepts = depts.map(d => {
    const deptKpis = employeeKpis.filter(e => e.department === d);
    const avgScore = deptKpis.length > 0 ? Math.round(deptKpis.reduce((acc, c) => acc + c.kpiScore, 0) / deptKpis.length) : 85;
    
    // Sort individuals to get top and bottom performers
    const sortedKpis = [...deptKpis].sort((a, b) => b.kpiScore - a.kpiScore);
    const topPerformer = sortedKpis.length > 0 ? sortedKpis[0].employee : "N/A";
    const bottomPerformer = sortedKpis.length > 0 ? sortedKpis[sortedKpis.length - 1].employee : "N/A";

    // Sum revenue and leads
    const deptReports = reports.filter(r => r.department === d);
    const revenue = deptReports.reduce((acc, c) => acc + c.salesAmount, 0);
    const leads = deptReports.reduce((acc, c) => acc + c.leads, 0);

    return {
      department: d,
      score: avgScore,
      topPerformer,
      bottomPerformer,
      revenue,
      leads,
      pioneersCount: deptKpis.length
    };
  });

  return detailedDepts;
}

// 4. GET /analytics
function getAnalyticsData() {
  const reports = getAllDailyReports();
  
  let totalRevenue = 0;
  let totalCost = 0;
  let totalLeads = 0;
  let totalOrders = 0;
  
  reports.forEach(r => {
    totalRevenue += r.salesAmount;
    totalCost += r.advertisingCost;
    totalLeads += r.leads;
    totalOrders += r.orders;
  });

  const conversionRate = totalLeads > 0 ? Number(((totalOrders / totalLeads) * 100).toFixed(2)) : 0;
  const roas = totalCost > 0 ? Number((totalRevenue / totalCost).toFixed(2)) : totalRevenue > 0 ? 5.2 : 0;
  const costPerLead = totalLeads > 0 ? Number((totalCost / totalLeads).toFixed(2)) : 0;

  // Let's build fine-grained weekly charts
  const monthlyRevenueTrend = {};
  reports.forEach(r => {
    const month = r.date.substring(0, 7); // YYYY-MM
    if (!monthlyRevenueTrend[month]) {
      monthlyRevenueTrend[month] = { month, revenue: 0, orders: 0, cost: 0 };
    }
    monthlyRevenueTrend[month].revenue += r.salesAmount;
    monthlyRevenueTrend[month].orders += r.orders;
    monthlyRevenueTrend[month].cost += r.advertisingCost;
  });

  const financialTrend = Object.values(monthlyRevenueTrend).sort((a, b) => a.month.localeCompare(b.month));

  return {
    success: true,
    ratios: {
      totalRevenue,
      totalOrders,
      conversionRate,
      roas,
      costPerLead,
      salesGrowth: 12.5 // steady indicator
    },
    financialTrend
  };
}

// 5. GET /leaderboard
function getLeaderboardData() {
  const reports = getAllDailyReports();
  const targets = getTargets();
  const currentMonth = "2026-06";
  const employeeKpis = processKpiPerformance(reports, targets, currentMonth);

  return employeeKpis.sort((a, b) => b.kpiScore - a.kpiScore);
}

// 6. GET /reports (Return structured data + system audit log lines)
function getReportsData() {
  const reports = getAllDailyReports();
  const audits = getSheetRows("AuditLogs");

  return {
    reports,
    audits: audits.reverse().slice(0, 50) // Last 50 actions logged
  };
}

// DATA MUTATION OPERATIONS (POST /daily-report)
function createDailyReport(data, executor) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const department = data.department || "Sales";
  const sheet = ss.getSheetByName(department);
  if (!sheet) {
    throw new Error("Department worksheet '" + department + "' does not exist.");
  }

  const recordId = department + "_" + Utilities.getUuid().substring(0, 8).toUpperCase();
  const rowData = [
    recordId,
    data.date || new Date().toISOString().substring(0, 10),
    data.platform || "",
    data.accountName || "",
    data.marketer || "",
    data.smmSpecialist || "",
    data.videographer || "",
    Number(data.reach || 0),
    Number(data.views || 0),
    Number(data.likes || 0),
    Number(data.comments || 0),
    Number(data.saves || 0),
    Number(data.leads || 0),
    Number(data.stories || 0),
    Number(data.posts || 0),
    Number(data.reels || 0),
    Number(data.startingFollowers || 0),
    Number(data.endingFollowers || 0),
    Number(data.contentHours || 0),
    Number(data.advertisingCost || 0),
    Number(data.orders || 0),
    Number(data.salesAmount || 0),
    data.notes || ""
  ];

  sheet.appendRow(rowData);
  logAudit(executor, "Create", "DailyReport", recordId, data);
  return { success: true, id: recordId };
}

// PUT /daily-report/:id
function updateDailyReport(id, data, executor) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const department = data.department;
  const sheet = ss.getSheetByName(department);
  if (!sheet) {
    throw new Error("Department worksheet '" + department + "' does not exist.");
  }

  const range = sheet.getDataRange();
  const values = range.getValues();
  let rowIndex = -1;

  for (let i = 1; i < values.length; i++) {
    if (String(values[i][0]) === String(id)) {
      rowIndex = i + 1; // 1-indexed for sheets
      break;
    }
  }

  if (rowIndex === -1) {
    throw new Error("Report ID '" + id + "' not found in " + department + " sheet.");
  }

  // Update specific target row elements
  const rowData = [
    id,
    data.date,
    data.platform || "",
    data.accountName || "",
    data.marketer || "",
    data.smmSpecialist || "",
    data.videographer || "",
    Number(data.reach || 0),
    Number(data.views || 0),
    Number(data.likes || 0),
    Number(data.comments || 0),
    Number(data.saves || 0),
    Number(data.leads || 0),
    Number(data.stories || 0),
    Number(data.posts || 0),
    Number(data.reels || 0),
    Number(data.startingFollowers || 0),
    Number(data.endingFollowers || 0),
    Number(data.contentHours || 0),
    Number(data.advertisingCost || 0),
    Number(data.orders || 0),
    Number(data.salesAmount || 0),
    data.notes || ""
  ];

  const updateRange = sheet.getRange(rowIndex, 1, 1, rowData.length);
  updateRange.setValues([rowData]);

  logAudit(executor, "Update", "DailyReport", id, data);
  return { success: true, id: id };
}

// DELETE /daily-report/:id
function deleteDailyReport(id, department, executor) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const sheet = ss.getSheetByName(department);
  if (!sheet) {
    throw new Error("Department worksheet '" + department + "' not found.");
  }

  const range = sheet.getDataRange();
  const values = range.getValues();
  let rowIndex = -1;

  for (let i = 1; i < values.length; i++) {
    if (String(values[i][0]) === String(id)) {
      rowIndex = i + 1;
      break;
    }
  }

  if (rowIndex === -1) {
    throw new Error("Report record '" + id + "' not found in " + department);
  }

  sheet.deleteRow(rowIndex);
  logAudit(executor, "Delete", "DailyReport", id, { department: department });
  return { success: true, id: id };
}

// CREATE USER OPERATOR
function createUser(data, executor) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const sheet = ss.getSheetByName("Users");
  
  // Prevent duplicate creation
  const rows = getSheetRows("Users");
  const exists = rows.some(r => r.Email.toLowerCase() === data.email.toLowerCase());
  if (exists) {
    throw new Error("User with email '" + data.email + "' already registered.");
  }

  sheet.appendRow([
    data.email,
    data.name,
    data.role || "Viewer",
    data.department || "Sales",
    data.status || "Active",
    new Date().toISOString()
  ]);

  logAudit(executor, "CreateUser", "User", data.email, data);
  return { success: true };
}

// UPDATE USER OPERATOR
function updateUser(email, data, executor) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const sheet = ss.getSheetByName("Users");
  const range = sheet.getDataRange();
  const values = range.getValues();
  let rowIndex = -1;

  for (let i = 1; i < values.length; i++) {
    if (String(values[i][0]).toLowerCase() === email.toLowerCase()) {
      rowIndex = i + 1;
      break;
    }
  }

  if (rowIndex === -1) {
    throw new Error("User '" + email + "' not registered in catalog.");
  }

  // Rewrite row elements: Email, Name, Role, Department, Status, CreatedAt (keep original timestamp if found)
  const originalCreatedAt = values[rowIndex - 1][5] || new Date().toISOString();
  
  const rowData = [
    email,
    data.name,
    data.role || "Viewer",
    data.department || "Sales",
    data.status || "Active",
    originalCreatedAt
  ];

  sheet.getRange(rowIndex, 1, 1, rowData.length).setValues([rowData]);

  logAudit(executor, "UpdateUser", "User", email, data);
  return { success: true };
}

// SAVE/EDIT SETTINGS KEY
function saveSetting(key, value, executor) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const sheet = ss.getSheetByName("Settings");
  const range = sheet.getDataRange();
  const values = range.getValues();
  let rowIndex = -1;

  for (let i = 1; i < values.length; i++) {
    if (String(values[i][0]).toLowerCase() === key.toLowerCase()) {
      rowIndex = i + 1;
      break;
    }
  }

  if (rowIndex !== -1) {
    const desc = values[rowIndex - 1][2] || "Custom parameter override";
    sheet.getRange(rowIndex, 2).setValue(String(value));
    logAudit(executor, "UpdateSetting", "Settings", key, { value });
  } else {
    sheet.appendRow([key, String(value), "Dynamic system variable"]);
    logAudit(executor, "CreateSetting", "Settings", key, { value });
  }

  return { success: true };
}

// Helper: safe date formatting
function formatDate(dateVal) {
  if (!dateVal) return "";
  try {
    const d = new Date(dateVal);
    if (isNaN(d.getTime())) {
      // String split raw extraction
      return String(dateVal).split("T")[0];
    }
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");
    return year + "-" + month + "-" + day;
  } catch (e) {
    return String(dateVal).split(" ")[0];
  }
}
`;
