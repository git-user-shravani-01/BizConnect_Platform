"use client";

import { useEffect, useMemo, useState } from "react";
import DashboardLayout from "@/components/BusinessDashboard/Layout/DashboardLayout";
import { getReports, generateReport } from "@/services/reportService";
import "./Reports.css";

const FALLBACK = {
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
  recentReports: [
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
  ],
};

const money = (n) => Number(n || 0).toLocaleString("en-IN");
const iconMap = {
  overview: "▣",
  audience: "♧",
  traffic: "▥",
  engagement: "⌁",
  leads: "▣",
  services: "⌘",
  products: "▥",
  competitor: "♧",
};

function SparkLine({ values, className = "" }) {
  const points = useMemo(() => {
    const arr = Array.isArray(values) && values.length ? values : [0];
    const min = Math.min(...arr);
    const max = Math.max(...arr);
    return arr
      .map((v, i) => {
        const x = arr.length === 1 ? 50 : (i / (arr.length - 1)) * 100;
        const y = max === min ? 50 : 92 - ((v - min) / (max - min)) * 76;
        return `${x},${y}`;
      })
      .join(" ");
  }, [values]);

  return (
    <svg
      className={`report-spark ${className}`}
      viewBox="0 0 100 100"
      preserveAspectRatio="none"
    >
      <polyline points={points} fill="none" vectorEffect="non-scaling-stroke" />
    </svg>
  );
}

function TrendChart({ trend }) {
  const width = 720;
  const height = 270;
  const padX = 36;
  const padY = 25;
  const all = [
    ...(trend?.profileViews || []),
    ...(trend?.searches || []),
    ...(trend?.clicks || []),
    ...(trend?.enquiries || []),
  ];
  const max = Math.max(1000, ...all, 1);
  const makePoints = (values) =>
    (values || [])
      .map((value, index, arr) => {
        const x =
          padX + (index * (width - padX * 2)) / Math.max(arr.length - 1, 1);
        const y =
          height - padY - (Number(value || 0) / max) * (height - padY * 2);
        return `${x},${y}`;
      })
      .join(" ");

  const lines = [
    ["profileViews", "green"],
    ["searches", "blue"],
    ["clicks", "purple"],
    ["enquiries", "orange"],
  ];

  return (
    <div className="trend-chart">
      <div className="chart-y">
        <span>1,000</span>
        <span>800</span>
        <span>600</span>
        <span>400</span>
        <span>200</span>
        <span>0</span>
      </div>
      <svg viewBox={`0 0 ${width} ${height}`} className="trend-svg">
        {[0, 1, 2, 3, 4, 5].map((n) => {
          const y = padY + n * ((height - padY * 2) / 5);
          return (
            <line
              key={n}
              x1={padX}
              x2={width - padX}
              y1={y}
              y2={y}
              className="grid-line"
            />
          );
        })}
        {lines.map(([key, color]) => (
          <polyline
            key={key}
            points={makePoints(trend?.[key])}
            className={`trend-line ${color}`}
          />
        ))}
      </svg>
      <div className="chart-x">
        {(trend?.labels || []).map((label) => (
          <span key={label}>{label}</span>
        ))}
      </div>
    </div>
  );
}

export default function ReportsPage() {
  const [data, setData] = useState(FALLBACK);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [dateRange, setDateRange] = useState("24 May 2025 – 22 Jun 2025");
  const [compare, setCompare] = useState("24 Apr 2025 – 23 May 2025");
  const [reportType, setReportType] = useState("All Reports");
  const [trendType, setTrendType] = useState("Daily");
  const [busy, setBusy] = useState("");

  const load = async () => {
    try {
      setLoading(true);
      setError("");
      const result = await getReports();
      if (result?.success && result?.data) {
        setData((current) => ({ ...current, ...result.data }));
      }
    } catch (err) {
      console.error("Reports API Error:", err);
      setError(err.message || "Unable to load reports");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const downloadCSV = (reportName = "All Reports") => {
    const rows = [
      ["Report Name", "This Period", "Previous Period", "Change"],
      ...data.summary.map(([name, current, previous, change]) => [
        name,
        current,
        previous,
        `${change}%`,
      ]),
    ];
    const csv = rows
      .map((row) =>
        row.map((v) => `"${String(v ?? "").replace(/"/g, '""')}"`).join(","),
      )
      .join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${reportName.replace(/[^a-z0-9]+/gi, "-").toLowerCase()}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleGenerate = async (category) => {
    try {
      setBusy(category);
      const result = await generateReport({
        reportType: category,
        dateRange,
        compareRange: compare,
        format: "PDF",
      });
      if (result?.success) {
        alert(`${category} generated successfully.`);
        await load();
      } else {
        throw new Error(result?.message || "Unable to generate report");
      }
    } catch (err) {
      console.error("Generate Report Error:", err);
      alert(err.message || "Unable to generate report");
    } finally {
      setBusy("");
    }
  };

  const metrics = [
    ["Total Views", data.metrics.totalViews, data.changes.totalViews, "eye"],
    [
      "Total Searches",
      data.metrics.totalSearches,
      data.changes.totalSearches,
      "search",
    ],
    [
      "Total Actions",
      data.metrics.totalActions,
      data.changes.totalActions,
      "cursor",
    ],
    [
      "Total Enquiries",
      data.metrics.totalEnquiries,
      data.changes.totalEnquiries,
      "chat",
    ],
    [
      "Estimated Leads",
      data.metrics.estimatedLeads,
      data.changes.estimatedLeads,
      "rupee",
    ],
    [
      "Profile Score",
      `${data.metrics.profileScore}/100`,
      data.changes.profileScore,
      "score",
    ],
  ];

  return (
    <DashboardLayout>
      <div className="reports-page">
        <header className="reports-header">
          <div>
            <h1>Reports</h1>
            <p>
              Detailed reports and insights to track your business performance.
            </p>
          </div>
          <button
            className="outline-btn"
            onClick={() => downloadCSV("all-reports")}
          >
            ⇩ &nbsp; Export All Reports
          </button>
        </header>

        <section className="report-filters">
          <select
            value={dateRange}
            onChange={(e) => setDateRange(e.target.value)}
          >
            <option>24 May 2025 – 22 Jun 2025</option>
            <option>01 Jun 2025 – 30 Jun 2025</option>
            <option>Last 30 Days</option>
          </select>
          <select value={compare} onChange={(e) => setCompare(e.target.value)}>
            <option>24 Apr 2025 – 23 May 2025</option>
            <option>Previous 30 Days</option>
          </select>
          <select
            value={reportType}
            onChange={(e) => setReportType(e.target.value)}
          >
            <option>All Reports</option>
            {data.categories.map(([name]) => (
              <option key={name}>{name}</option>
            ))}
          </select>
        </section>

        {error && (
          <div className="report-error">
            {error} — showing available report data.
          </div>
        )}

        <section className="metric-grid">
          {metrics.map(([label, value, change, icon]) => (
            <article className="metric-card" key={label}>
              <div className={`metric-icon ${icon}`}>
                {icon === "rupee"
                  ? "₹"
                  : icon === "score"
                    ? "♧"
                    : icon === "search"
                      ? "⌕"
                      : icon === "cursor"
                        ? "➤"
                        : icon === "chat"
                          ? "▱"
                          : "◉"}
              </div>
              <div>
                <h3>{label}</h3>
                <strong>
                  {typeof value === "number" ? money(value) : value}
                </strong>
                <div className="metric-change">↑ {change}%</div>
                <small>vs previous 30 days</small>
              </div>
            </article>
          ))}
        </section>

        <section className="reports-main-grid">
          <article className="panel trend-panel">
            <div className="panel-head">
              <div>
                <h2>Performance Trend</h2>
                <div className="legend">
                  <span>
                    <i className="dot green" />
                    Profile Views
                  </span>
                  <span>
                    <i className="dot blue" />
                    Search Appearances
                  </span>
                  <span>
                    <i className="dot purple" />
                    Website Clicks
                  </span>
                  <span>
                    <i className="dot orange" />
                    Enquiries
                  </span>
                </div>
              </div>
              <select
                value={trendType}
                onChange={(e) => setTrendType(e.target.value)}
              >
                <option>Daily</option>
                <option>Weekly</option>
                <option>Monthly</option>
              </select>
            </div>
            <TrendChart trend={data.trend} />
          </article>

          <article className="panel summary-panel">
            <h2>Summary Overview</h2>
            <div className="summary-head">
              <span></span>
              <span>This Period</span>
              <span>Previous Period</span>
              <span></span>
            </div>
            {data.summary.map(([name, current, previous, change]) => (
              <div className="summary-row" key={name}>
                <span className="summary-name">{name}</span>
                <b>{money(current)}</b>
                <span>{money(previous)}</span>
                <em>↑ {change}%</em>
              </div>
            ))}
          </article>

          <aside className="panel category-panel">
            <h2>Report Categories</h2>
            {data.categories.map(([name, desc, id, tone]) => (
              <button
                key={id}
                className={`category-item ${tone}`}
                onClick={() => handleGenerate(name)}
                disabled={busy === name}
              >
                <span className="category-icon">{iconMap[id] || "▣"}</span>
                <span>
                  <b>{busy === name ? "Generating..." : name}</b>
                  <small>{desc}</small>
                </span>
              </button>
            ))}
            <button
              className="view-all"
              onClick={() => downloadCSV("report-categories")}
            >
              View All Reports
            </button>
          </aside>
        </section>

        <section className="panel recent-panel">
          <div className="panel-title-row">
            <h2>Recent Reports</h2>
          </div>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>REPORT NAME</th>
                  <th>TYPE</th>
                  <th>DATE RANGE</th>
                  <th>GENERATED ON</th>
                  <th>FORMAT</th>
                  <th>ACTIONS</th>
                </tr>
              </thead>
              <tbody>
                {(data.recentReports || []).map((r) => (
                  <tr key={r[0]}>
                    <td>
                      <b>{r[0]}</b>
                    </td>
                    <td>{r[1]}</td>
                    <td>{r[2]}</td>
                    <td>{r[3]}</td>
                    <td>
                      <span className={`format ${String(r[4]).toLowerCase()}`}>
                        {r[4]}
                      </span>
                    </td>
                    <td className="actions">
                      <button
                        title="Download"
                        onClick={() => downloadCSV(r[0])}
                      >
                        ⇩
                      </button>
                      <button
                        title="Email"
                        onClick={() =>
                          alert(`Email action selected for ${r[0]}`)
                        }
                      >
                        ✉
                      </button>
                      <button title="More" onClick={() => handleGenerate(r[0])}>
                        ⋮
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <button
            className="view-reports"
            onClick={() => downloadCSV("all-reports")}
          >
            View All Reports →
          </button>
        </section>

        <div className="reports-side-bottom">
          <section className="panel quick-panel">
            <h2>Quick Actions</h2>
            <button
              onClick={() =>
                alert("Scheduled email reports can be configured here.")
              }
            >
              ▣{" "}
              <span>
                <b>Schedule Email Reports</b>
                <small>Get reports in your email</small>
              </span>
              ›
            </button>
            <button onClick={() => alert("Custom report builder opened.")}>
              ☷{" "}
              <span>
                <b>Custom Report Builder</b>
                <small>Create your own report</small>
              </span>
              ›
            </button>
            <button onClick={() => downloadCSV("print-pdf-report")}>
              ▣{" "}
              <span>
                <b>Print / PDF Report</b>
                <small>Download printable report</small>
              </span>
              ›
            </button>
          </section>
        </div>

        {loading && <div className="reports-loading">Loading reports…</div>}
      </div>
    </DashboardLayout>
  );
}
