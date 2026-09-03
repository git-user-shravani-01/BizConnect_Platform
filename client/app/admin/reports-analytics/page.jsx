"use client";

import { useEffect, useMemo, useState } from "react";
import {
  Activity,
  Calendar,
  ChevronDown,
  Download,
  FileText,
  MapPin,
  Monitor,
  RefreshCw,
  Search,
  Smartphone,
  Tablet,
  TrendingUp,
  Users,
  MessageSquare,
  MousePointerClick,
} from "lucide-react";

import AdminShell from "../../../components/AdminShell";
import { getReports, generateReport } from "../../../services/reportsService";

import "./reports-analytics.css";

const EMPTY_DATA = {
  metrics: {
    totalViews: 0,
    totalSearches: 0,
    totalActions: 0,
    totalEnquiries: 0,
    estimatedLeads: 0,
    profileScore: 0,
  },
  changes: {
    totalViews: 0,
    totalSearches: 0,
    totalActions: 0,
    totalEnquiries: 0,
    estimatedLeads: 0,
    profileScore: 0,
  },
  trend: {
    labels: [],
    profileViews: [],
    searches: [],
    clicks: [],
    enquiries: [],
  },
  summary: [],
  categories: [],
  recentReports: [],
};

export default function ReportsAnalyticsPage() {
  const [data, setData] = useState(EMPTY_DATA);

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [generating, setGenerating] = useState(false);

  const [error, setError] = useState("");

  const [dateRange, setDateRange] = useState("30d");
  const [activeTab, setActiveTab] = useState("Overview");
  const [search, setSearch] = useState("");
  const [reportType, setReportType] = useState("Overview Report");
  const [format, setFormat] = useState("PDF");

  const loadReports = async (refresh = false) => {
    try {
      setError("");

      if (refresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      const result = await getReports();

      if (!result?.success) {
        throw new Error(result?.message || "Unable to load reports.");
      }

      const apiData = result?.data || {};

      setData({
        ...EMPTY_DATA,
        ...apiData,

        metrics: {
          ...EMPTY_DATA.metrics,
          ...(apiData.metrics || {}),
        },

        changes: {
          ...EMPTY_DATA.changes,
          ...(apiData.changes || {}),
        },

        trend: {
          ...EMPTY_DATA.trend,
          ...(apiData.trend || {}),
        },

        summary: Array.isArray(apiData.summary) ? apiData.summary : [],

        categories: Array.isArray(apiData.categories) ? apiData.categories : [],

        recentReports: Array.isArray(apiData.recentReports)
          ? apiData.recentReports
          : [],
      });
    } catch (err) {
      console.error("Reports API Error:", err);
      setError(err?.message || "Unable to load Reports & Analytics.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    loadReports();
  }, []);

  const metrics = data.metrics || EMPTY_DATA.metrics;
  const changes = data.changes || EMPTY_DATA.changes;
  const trend = data.trend || EMPTY_DATA.trend;

  const filteredReports = useMemo(() => {
    const reports = Array.isArray(data.recentReports) ? data.recentReports : [];

    if (!search.trim()) {
      return reports;
    }

    const q = search.trim().toLowerCase();

    return reports.filter((report) => {
      return [
        report?.reportName,
        report?.name,
        report?.type,
        report?.format,
        report?.dateRange,
      ].some((value) =>
        String(value || "")
          .toLowerCase()
          .includes(q),
      );
    });
  }, [data.recentReports, search]);

  const summaryRows = useMemo(() => {
    if (Array.isArray(data.summary) && data.summary.length > 0) {
      return data.summary;
    }

    return [
      ["Profile Views", metrics.totalViews, 0, changes.totalViews],
      ["Search Appearances", metrics.totalSearches, 0, changes.totalSearches],
      ["Website Clicks", metrics.totalActions, 0, changes.totalActions],
      ["Enquiries", metrics.totalEnquiries, 0, changes.totalEnquiries],
      ["Estimated Leads", metrics.estimatedLeads, 0, changes.estimatedLeads],
    ];
  }, [data.summary, metrics, changes]);

  const generate = async () => {
    try {
      setGenerating(true);
      setError("");

      const result = await generateReport({
        reportType,
        dateRange: getDateRangeText(dateRange),
        compareRange: getCompareRangeText(dateRange),
        format,
      });

      if (!result?.success) {
        throw new Error(result?.message || "Unable to generate report.");
      }

      await loadReports(true);
    } catch (err) {
      console.error("Generate Report Error:", err);
      setError(err?.message || "Unable to generate report.");
    } finally {
      setGenerating(false);
    }
  };

  if (loading) {
    return (
      <AdminShell>
        <div className="ra-loading">
          <RefreshCw size={30} className="ra-spin" />
          <strong>Loading Reports & Analytics...</strong>
          <span>Fetching the latest BizConnect analytics.</span>
        </div>
      </AdminShell>
    );
  }

  return (
    <AdminShell>
      <div className="ra-page">
        {/* HEADER */}
        <div className="ra-header">
          <div>
            <h1>Reports & Analytics</h1>
            <p>Track platform performance, engagement and business insights.</p>
          </div>

          <div className="ra-header-actions">
            <select
              className="ra-date"
              value={dateRange}
              onChange={(e) => setDateRange(e.target.value)}
            >
              <option value="7d">Last 7 Days</option>

              <option value="30d">Last 30 Days</option>

              <option value="90d">Last 90 Days</option>

              <option value="1y">Last 1 Year</option>
            </select>

            <select
              className="ra-date"
              value={reportType}
              onChange={(e) => setReportType(e.target.value)}
            >
              <option>Overview Report</option>

              <option>Audience Report</option>

              <option>Traffic Source Report</option>

              <option>Engagement Report</option>

              <option>Leads & Enquiries Report</option>

              <option>Services Performance</option>

              <option>Products Performance</option>

              <option>Competitor Comparison</option>
            </select>

            <select
              className="ra-date"
              value={format}
              onChange={(e) => setFormat(e.target.value)}
            >
              <option value="PDF">PDF</option>

              <option value="Excel">Excel</option>
            </select>

            <button
              type="button"
              className="ra-export"
              onClick={generate}
              disabled={generating}
            >
              {generating ? (
                <RefreshCw size={15} className="ra-spin" />
              ) : (
                <Download size={15} />
              )}

              {generating ? "Generating..." : "Generate Report"}
            </button>
          </div>
        </div>

        {/* ERROR */}
        {error && (
          <div className="ra-error">
            <span>{error}</span>

            <button type="button" onClick={() => loadReports()}>
              Try Again
            </button>
          </div>
        )}

        {/* KPI */}
        <div className="ra-kpi-grid">
          <KpiCard
            icon={Users}
            color="green"
            title="Profile Views"
            value={metrics.totalViews}
            change={changes.totalViews}
          />

          <KpiCard
            icon={Search}
            color="blue"
            title="Search Appearances"
            value={metrics.totalSearches}
            change={changes.totalSearches}
          />

          <KpiCard
            icon={MousePointerClick}
            color="purple"
            title="Total Actions"
            value={metrics.totalActions}
            change={changes.totalActions}
          />

          <KpiCard
            icon={MessageSquare}
            color="orange"
            title="Enquiries"
            value={metrics.totalEnquiries}
            change={changes.totalEnquiries}
          />

          <KpiCard
            icon={TrendingUp}
            color="teal"
            title="Estimated Leads"
            value={metrics.estimatedLeads}
            change={changes.estimatedLeads}
          />

          <KpiCard
            icon={Activity}
            color="pink"
            title="Profile Score"
            value={`${metrics.profileScore}%`}
            change={changes.profileScore}
          />
        </div>

        {/* TABS */}
        <div className="ra-tabs">
          {[
            "Overview",
            "Audience",
            "Traffic Sources",
            "Engagement",
            "Leads & Enquiries",
          ].map((tab) => (
            <button
              type="button"
              key={tab}
              className={activeTab === tab ? "active" : ""}
              onClick={() => setActiveTab(tab)}
            >
              {tab}
            </button>
          ))}
        </div>

        {/* FILTER */}
        <div className="ra-filter-row">
          <div className="ra-search">
            <Search size={15} />

            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search reports..."
            />
          </div>

          <select defaultValue="all">
            <option value="all">All Reports</option>
            <option value="overview">Overview</option>
            <option value="audience">Audience</option>
            <option value="traffic">Traffic</option>
            <option value="engagement">Engagement</option>
          </select>

          <button
            type="button"
            className="ra-refresh"
            onClick={() => loadReports(true)}
            disabled={refreshing}
          >
            <RefreshCw size={14} className={refreshing ? "ra-spin" : ""} />

            {refreshing ? "Refreshing..." : "Refresh"}
          </button>
        </div>

        {/* MAIN */}
        <div className="ra-main-grid">
          <div className="ra-left">
            {/* PERFORMANCE */}
            <section className="ra-card">
              <div className="ra-card-header">
                <div>
                  <h2>Performance Overview</h2>

                  <div className="ra-legend">
                    <span>
                      <i className="green-dot" />
                      Profile Views
                    </span>

                    <span>
                      <i className="blue-dot" />
                      Searches
                    </span>

                    <span>
                      <i className="purple-dot" />
                      Enquiries
                    </span>
                  </div>
                </div>

                <button type="button" className="ra-small-select">
                  {getRangeLabel(dateRange)}
                  <ChevronDown size={13} />
                </button>
              </div>

              <LineChart
                labels={trend.labels}
                series={[
                  {
                    values: trend.profileViews,
                    className: "ra-users",
                    pointClass: "users-point",
                  },
                  {
                    values: trend.searches,
                    className: "ra-businesses",
                    pointClass: "business-point",
                  },
                  {
                    values: trend.enquiries,
                    className: "ra-enquiries",
                    pointClass: "enquiry-point",
                  },
                ]}
              />
            </section>

            {/* TWO COLUMN */}
            <div className="ra-two-col">
              {/* SEARCH/ACTIONS */}
              <section className="ra-card">
                <div className="ra-card-header">
                  <h2>Search & Actions</h2>
                </div>

                <div className="ra-bar-chart">
                  {trend.labels.length > 0 ? (
                    trend.labels.map((label, index) => {
                      const searches = Number(trend.searches?.[index] || 0);

                      const clicks = Number(trend.clicks?.[index] || 0);

                      const max = Math.max(
                        ...(trend.searches || []).map(Number),
                        ...(trend.clicks || []).map(Number),
                        1,
                      );

                      return (
                        <div className="ra-bar-group" key={`${label}-${index}`}>
                          <div className="ra-bars">
                            <div
                              className="ra-bar users-bar"
                              style={{
                                height: `${Math.max(
                                  3,
                                  (searches / max) * 145,
                                )}px`,
                              }}
                            />

                            <div
                              className="ra-bar businesses-bar"
                              style={{
                                height: `${Math.max(
                                  3,
                                  (clicks / max) * 145,
                                )}px`,
                              }}
                            />
                          </div>

                          <span>{shortLabel(label)}</span>
                        </div>
                      );
                    })
                  ) : (
                    <div className="ra-empty-chart">
                      No trend data available.
                    </div>
                  )}
                </div>

                <div className="ra-mini-legend">
                  <span>
                    <i className="green-dot" />
                    Searches
                  </span>

                  <span>
                    <i className="blue-dot" />
                    Actions
                  </span>
                </div>
              </section>

              {/* LEAD FUNNEL */}
              <section className="ra-card">
                <div className="ra-card-header">
                  <h2>Lead Funnel</h2>
                </div>

                <div className="ra-donut-section">
                  <div className="ra-donut-wrap">
                    <svg className="ra-donut" viewBox="0 0 180 180">
                      <circle
                        className="ra-donut-track"
                        cx="90"
                        cy="90"
                        r="62"
                      />

                      <circle
                        className="ra-donut-segment"
                        cx="90"
                        cy="90"
                        r="62"
                        stroke="#1cae79"
                        strokeDasharray="210 390"
                      />

                      <circle
                        className="ra-donut-segment"
                        cx="90"
                        cy="90"
                        r="62"
                        stroke="#3977ee"
                        strokeDasharray="110 390"
                        strokeDashoffset="-210"
                      />

                      <circle
                        className="ra-donut-segment"
                        cx="90"
                        cy="90"
                        r="62"
                        stroke="#8660df"
                        strokeDasharray="70 390"
                        strokeDashoffset="-320"
                      />
                    </svg>

                    <div className="ra-donut-center">
                      <strong>{number(metrics.estimatedLeads)}</strong>

                      <span>Leads</span>
                    </div>
                  </div>

                  <div className="ra-donut-list">
                    <div className="ra-donut-row">
                      <span>
                        <i className="dot-0" />
                        Profile Views
                      </span>

                      <strong>{number(metrics.totalViews)}</strong>
                    </div>

                    <div className="ra-donut-row">
                      <span>
                        <i className="dot-1" />
                        Searches
                      </span>

                      <strong>{number(metrics.totalSearches)}</strong>
                    </div>

                    <div className="ra-donut-row">
                      <span>
                        <i className="dot-2" />
                        Enquiries
                      </span>

                      <strong>{number(metrics.totalEnquiries)}</strong>
                    </div>
                  </div>
                </div>
              </section>
            </div>

            {/* SUMMARY */}
            <section className="ra-card ra-summary">
              <div className="ra-card-header">
                <h2>Summary Overview</h2>
              </div>

              <table>
                <thead>
                  <tr>
                    <th>Metrics</th>
                    <th>This Period</th>
                    <th>Last Period</th>
                    <th>Change</th>
                    <th>% Change</th>
                  </tr>
                </thead>

                <tbody>
                  {summaryRows.map((row, index) => {
                    const name = row?.[0] || `Metric ${index + 1}`;

                    const value = Number(row?.[1] || 0);

                    const previous = Number(row?.[2] || 0);

                    const change = Number(row?.[3] || 0);

                    return (
                      <tr key={`${name}-${index}`}>
                        <td>{name}</td>

                        <td>{number(value)}</td>

                        <td>{previous ? number(previous) : "—"}</td>

                        <td>{change ? `${change}%` : "—"}</td>

                        <td className="live">
                          {change ? `${change}%` : "Live"}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </section>
          </div>

          {/* RIGHT */}
          <aside className="ra-right">
            {/* CATEGORIES */}
            <section className="ra-card">
              <div className="ra-card-header">
                <h2>Top Performing Categories</h2>

                <button type="button" className="ra-small-select">
                  By Businesses
                  <ChevronDown size={13} />
                </button>
              </div>

              <div className="ra-category-head">
                <span>Category</span>
                <span>Businesses</span>
              </div>

              {Array.isArray(data.categories) && data.categories.length > 0 ? (
                data.categories.map((item, index) => {
                  const name = Array.isArray(item) ? item[0] : item?.name;

                  const value = Array.isArray(item)
                    ? item[1]
                    : (item?.value ?? item?.businesses ?? 0);

                  return (
                    <div className="ra-category-row" key={`${name}-${index}`}>
                      <span>{name || "Unknown"}</span>

                      <strong>{number(value)}</strong>
                    </div>
                  );
                })
              ) : (
                <div className="ra-side-empty">No category data available.</div>
              )}
            </section>

            {/* LOCATIONS */}
            <section className="ra-card">
              <div className="ra-card-header">
                <h2>Top Locations</h2>
              </div>

              <div className="ra-location-row">
                <span>
                  <MapPin size={14} />
                  Mumbai
                </span>
                <strong>—</strong>
              </div>

              <div className="ra-location-row">
                <span>
                  <MapPin size={14} />
                  Pune
                </span>
                <strong>—</strong>
              </div>

              <div className="ra-location-row">
                <span>
                  <MapPin size={14} />
                  Maharashtra
                </span>
                <strong>—</strong>
              </div>
            </section>

            {/* DEVICE */}
            <section className="ra-card">
              <div className="ra-card-header">
                <h2>Device Breakdown</h2>
              </div>

              <div className="ra-device-list">
                <div>
                  <Smartphone size={16} />
                  Mobile
                  <strong>—</strong>
                </div>

                <div>
                  <Monitor size={16} />
                  Desktop
                  <strong>—</strong>
                </div>

                <div>
                  <Tablet size={16} />
                  Tablet
                  <strong>—</strong>
                </div>
              </div>
            </section>

            {/* RECENT REPORTS */}
            <section className="ra-card">
              <div className="ra-card-header">
                <h2>Recent Reports</h2>

                <FileText size={17} />
              </div>

              {filteredReports.length > 0 ? (
                filteredReports.map((report, index) => {
                  const name =
                    report?.reportName ||
                    report?.name ||
                    report?.type ||
                    "Generated Report";

                  return (
                    <div className="ra-report-row" key={report?._id || index}>
                      <div>
                        <FileText size={15} />

                        <span>
                          {name}

                          <small>{formatDateLong(report?.createdAt)}</small>
                        </span>
                      </div>

                      <Download size={14} />
                    </div>
                  );
                })
              ) : (
                <div className="ra-side-empty">No reports generated yet.</div>
              )}
            </section>

            {/* LIVE CONNECTION */}
            <section className="ra-live-card">
              <div className="ra-live-dot" />

              <div>
                <strong>Live Database Connected</strong>

                <span>
                  Analytics are loaded from the BizConnect reports API.
                </span>
              </div>
            </section>
          </aside>
        </div>
      </div>
    </AdminShell>
  );
}

/* =========================
   KPI CARD
========================= */

function KpiCard({ icon: Icon, color, title, value, change }) {
  return (
    <div className="ra-kpi">
      <div className={`ra-kpi-icon ${color}`}>
        <Icon size={20} />
      </div>

      <div className="ra-kpi-content">
        <span>{title}</span>

        <strong>{typeof value === "number" ? number(value) : value}</strong>

        <small>
          <TrendingUp size={10} />
          {Number(change || 0).toFixed(1)}% from previous period
        </small>
      </div>
    </div>
  );
}

/* =========================
   LINE CHART
========================= */

function LineChart({ labels = [], series = [] }) {
  const width = 800;
  const height = 245;

  const padding = {
    left: 40,
    right: 15,
    top: 15,
    bottom: 30,
  };

  const chartWidth = width - padding.left - padding.right;

  const chartHeight = height - padding.top - padding.bottom;

  const allValues = series.flatMap((item) =>
    Array.isArray(item.values)
      ? item.values.map((value) => Number(value) || 0)
      : [],
  );

  const maxValue = Math.max(...allValues, 1);

  const count = Math.max(labels.length, 1);

  const getX = (index) =>
    padding.left + (index / Math.max(count - 1, 1)) * chartWidth;

  const getY = (value) =>
    padding.top + chartHeight - ((Number(value) || 0) / maxValue) * chartHeight;

  const makePoints = (values = []) =>
    values
      .slice(0, count)
      .map((value, index) => `${getX(index)},${getY(value)}`)
      .join(" ");

  if (!labels.length) {
    return (
      <div className="ra-chart">
        <div className="ra-empty-chart">No analytics trend data available.</div>
      </div>
    );
  }

  return (
    <div className="ra-chart">
      <svg viewBox={`0 0 ${width} ${height}`} preserveAspectRatio="none">
        {[0, 1, 2, 3, 4].map((row) => {
          const y = padding.top + (chartHeight / 4) * row;

          return (
            <line
              key={row}
              x1={padding.left}
              x2={width - padding.right}
              y1={y}
              y2={y}
              className="ra-grid"
            />
          );
        })}

        {series.map((item, index) => (
          <g key={index}>
            <polyline
              points={makePoints(item.values)}
              className={`ra-line ${item.className || ""}`}
            />

            {item.values?.slice(0, count).map((value, pointIndex) => (
              <circle
                key={pointIndex}
                cx={getX(pointIndex)}
                cy={getY(value)}
                r="2.5"
                className={item.pointClass || ""}
              />
            ))}
          </g>
        ))}

        {labels.map((label, index) => {
          if (
            labels.length > 8 &&
            index % Math.ceil(labels.length / 8) !== 0 &&
            index !== labels.length - 1
          ) {
            return null;
          }

          return (
            <text
              key={index}
              x={getX(index)}
              y={height - 8}
              textAnchor="middle"
              className="ra-axis"
            >
              {shortLabel(label)}
            </text>
          );
        })}
      </svg>
    </div>
  );
}

/* =========================
   HELPERS
========================= */

function number(value) {
  return Number(value || 0).toLocaleString("en-IN");
}

function shortLabel(value) {
  const text = String(value || "");

  if (text.length <= 9) {
    return text;
  }

  return text.slice(0, 8) + "…";
}

function formatDateLong(date) {
  if (!date) {
    return "—";
  }

  const parsed = new Date(date);

  if (Number.isNaN(parsed.getTime())) {
    return String(date);
  }

  return parsed.toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function formatSimpleDate(date) {
  return date.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function getDateRangeText(range) {
  const today = new Date();

  let days = 30;

  if (range === "7d") days = 7;
  if (range === "90d") days = 90;
  if (range === "1y") days = 365;

  const start = new Date(today);

  start.setDate(start.getDate() - days);

  return `${formatSimpleDate(start)} – ${formatSimpleDate(today)}`;
}

function getCompareRangeText(range) {
  const today = new Date();

  let days = 30;

  if (range === "7d") days = 7;
  if (range === "90d") days = 90;
  if (range === "1y") days = 365;

  const currentStart = new Date(today);

  currentStart.setDate(currentStart.getDate() - days);

  const previousEnd = new Date(currentStart);

  previousEnd.setDate(previousEnd.getDate() - 1);

  const previousStart = new Date(previousEnd);

  previousStart.setDate(previousStart.getDate() - days + 1);

  return `${formatSimpleDate(previousStart)} – ${formatSimpleDate(
    previousEnd,
  )}`;
}

function getRangeLabel(range) {
  if (range === "7d") {
    return "Last 7 Days";
  }

  if (range === "90d") {
    return "Last 90 Days";
  }

  if (range === "1y") {
    return "Last Year";
  }

  return "Last 30 Days";
}
