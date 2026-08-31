const Report = require("../models/Report");

const fallbackData = {
  metrics: {
    totalViews: 3456,
    totalSearches: 7892,
    totalActions: 2585,
    totalEnquiries: 231,
    estimatedLeads: 156,
    profileScore: 85,
  },
  changes: {
    totalViews: 32.4,
    totalSearches: 28.7,
    totalActions: 21.3,
    totalEnquiries: 19.7,
    estimatedLeads: 18.4,
    profileScore: 8,
  },
  trend: {
    labels: [
      "24 May",
      "26 May",
      "28 May",
      "30 May",
      "1 Jun",
      "3 Jun",
      "5 Jun",
      "7 Jun",
      "9 Jun",
      "11 Jun",
      "13 Jun",
      "15 Jun",
      "17 Jun",
      "19 Jun",
      "21 Jun",
      "22 Jun",
    ],
    profileViews: [
      330, 460, 500, 420, 390, 650, 920, 780, 650, 520, 630, 550, 700, 800, 790,
      690,
    ],
    searches: [
      230, 320, 350, 300, 310, 470, 680, 600, 500, 380, 520, 420, 560, 600, 590,
      500,
    ],
    clicks: [
      120, 170, 190, 160, 180, 260, 380, 320, 230, 200, 250, 220, 310, 350, 340,
      260,
    ],
    enquiries: [
      55, 80, 70, 60, 75, 120, 180, 110, 90, 95, 105, 120, 145, 160, 165, 110,
    ],
  },
  summary: [
    ["Profile Views", 3456, 2611, 32.4],
    ["Search Appearances", 7892, 6131, 28.7],
    ["Website Clicks", 1245, 1053, 18.3],
    ["Calls Received", 378, 326, 16.1],
    ["WhatsApp Clicks", 542, 442, 22.8],
    ["Direction Requests", 189, 165, 14.5],
    ["Enquiries", 231, 193, 19.7],
  ],
  categories: [
    ["Overview Report", "Complete performance summary", "overview", "green"],
    ["Audience Report", "Know your audience better", "audience", "blue"],
    [
      "Traffic Source Report",
      "Where your traffic comes from",
      "traffic",
      "blue",
    ],
    [
      "Engagement Report",
      "User actions and interactions",
      "engagement",
      "orange",
    ],
    ["Leads & Enquiries Report", "Track leads and enquiries", "leads", "green"],
    ["Services Performance", "Performance by services", "services", "purple"],
    ["Products Performance", "Performance by products", "products", "orange"],
    [
      "Competitor Comparison",
      "Compare with competitors",
      "competitor",
      "green",
    ],
  ],
};

exports.getReports = async (req, res) => {
  try {
    const businessId = req.user?.id || null;
    const query = businessId ? { business: businessId } : {};
    const reports = await Report.find(query)
      .sort({ createdAt: -1 })
      .limit(10)
      .lean();

    const recentReports = reports.length
      ? reports.map((r) => [
          r.reportName,
          r.type,
          r.dateRange,
          new Date(r.createdAt).toLocaleString("en-IN", {
            day: "2-digit",
            month: "short",
            year: "numeric",
            hour: "2-digit",
            minute: "2-digit",
          }),
          r.format,
        ])
      : [
          [
            "Overview Report",
            "Overview",
            "24 May 2025 – 22 Jun 2025",
            "22 Jun 2025, 09:30 AM",
            "PDF",
          ],
          [
            "Audience Report",
            "Audience",
            "24 May 2025 – 22 Jun 2025",
            "22 Jun 2025, 09:25 AM",
            "Excel",
          ],
          [
            "Traffic Source Report",
            "Traffic",
            "24 May 2025 – 22 Jun 2025",
            "22 Jun 2025, 09:20 AM",
            "PDF",
          ],
          [
            "Engagement Report",
            "Engagement",
            "24 May 2025 – 22 Jun 2025",
            "22 Jun 2025, 09:15 AM",
            "PDF",
          ],
          [
            "Leads & Enquiries Report",
            "Leads",
            "24 May 2025 – 22 Jun 2025",
            "22 Jun 2025, 09:10 AM",
            "Excel",
          ],
        ];

    res.status(200).json({
      success: true,
      data: { ...fallbackData, recentReports },
    });
  } catch (error) {
    console.error("Get Reports Error:", error);
    res.status(500).json({
      success: false,
      message: "Unable to fetch reports",
      error: error.message,
    });
  }
};

exports.generateReport = async (req, res) => {
  try {
    const {
      reportType = "Overview Report",
      dateRange = "24 May 2025 – 22 Jun 2025",
      compareRange = "24 Apr 2025 – 23 May 2025",
      format = "PDF",
    } = req.body || {};

    const cleanFormat =
      String(format).toLowerCase() === "excel" ? "Excel" : "PDF";
    const report = await Report.create({
      business: req.user?.id || null,
      reportName: reportType,
      type: reportType.replace(/ Report$/i, ""),
      dateRange,
      compareRange,
      format: cleanFormat,
    });

    res.status(201).json({
      success: true,
      message: "Report generated successfully",
      data: report,
    });
  } catch (error) {
    console.error("Generate Report Error:", error);
    res.status(500).json({
      success: false,
      message: "Unable to generate report",
      error: error.message,
    });
  }
};
