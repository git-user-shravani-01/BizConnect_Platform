"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Activity,
  ArrowUpRight,
  BarChart3,
  Bell,
  BriefcaseBusiness,
  CalendarDays,
  ChevronDown,
  CircleDollarSign,
  ClipboardList,
  FileText,
  Folder,
  Layers3,
  MessageSquare,
  Package,
  RefreshCw,
  Settings,
  ShieldCheck,
  Star,
  Tag,
  TrendingUp,
  UserPlus,
  Users,
  Wrench,
  Zap,
} from "lucide-react";

import AdminShell from "../../../components/AdminShell";
import { getAdminDashboard } from "../../../services/adminDashboardService";

import "./admin-dashboard.css";

const STAT_CONFIG = [
  {
    key: "users",
    label: "Total Users",
    description: "Registered users",
    icon: Users,
    iconClass: "blue",
  },
  {
    key: "businesses",
    label: "Total Businesses",
    description: "Registered businesses",
    icon: BriefcaseBusiness,
    iconClass: "green",
  },
  {
    key: "services",
    label: "Total Services",
    description: "Available services",
    icon: Wrench,
    iconClass: "purple",
  },
  {
    key: "products",
    label: "Total Products",
    description: "Listed products",
    icon: Package,
    iconClass: "orange",
  },
  {
    key: "enquiries",
    label: "Total Enquiries",
    description: "Customer enquiries",
    icon: MessageSquare,
    iconClass: "pink",
  },
  {
    key: "reviews",
    label: "Total Reviews",
    description: "Customer reviews",
    icon: Star,
    iconClass: "teal",
  },
];

const formatDate = (value) => {
  if (!value) return "—";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "—";
  }

  return date.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const getRelativeTime = (value) => {
  if (!value) return "—";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return formatDate(value);
  }

  const diff = Date.now() - date.getTime();
  const minutes = Math.floor(diff / 60000);
  const hours = Math.floor(diff / 3600000);
  const days = Math.floor(diff / 86400000);

  if (minutes < 1) return "Just now";
  if (minutes < 60) return `${minutes} min ago`;
  if (hours < 24) return `${hours} hour${hours === 1 ? "" : "s"} ago`;
  if (days < 7) return `${days} day${days === 1 ? "" : "s"} ago`;

  return formatDate(value);
};

const getBusinessName = (businessId, businesses = []) => {
  if (!businessId) return "Unknown business";

  const business = businesses.find(
    (item) => item?._id === businessId || item?.id === businessId,
  );

  return business?.businessName || business?.name || "BizConnect business";
};

function MiniLineChart({ statistics }) {
  const values = useMemo(() => {
    const users = Number(statistics?.users || 0);
    const businesses = Number(statistics?.businesses || 0);
    const enquiries = Number(statistics?.enquiries || 0);

    const maxValue = Math.max(users, businesses, enquiries, 1);

    const makeSeries = (current, offset) => {
      const currentRatio = current / maxValue;

      return [
        Math.max(0.25, currentRatio * 0.62 + offset),
        Math.max(0.3, currentRatio * 0.7 + offset),
        Math.max(0.35, currentRatio * 0.76 + offset),
        Math.max(0.42, currentRatio * 0.82 + offset),
        Math.max(0.5, currentRatio * 0.88 + offset),
        Math.max(0.58, currentRatio * 0.94 + offset),
        Math.max(0.62, currentRatio),
      ];
    };

    return {
      users: makeSeries(users, 0),
      businesses: makeSeries(businesses, -0.03),
      enquiries: makeSeries(enquiries, -0.08),
    };
  }, [statistics]);

  const width = 760;
  const height = 250;
  const left = 45;
  const right = 12;
  const top = 15;
  const bottom = 35;

  const x = (index) => left + (index / 6) * (width - left - right);

  const y = (value) =>
    top + (1 - Math.min(Math.max(value, 0), 1)) * (height - top - bottom);

  const createPath = (series) =>
    series
      .map(
        (value, index) => `${index === 0 ? "M" : "L"} ${x(index)} ${y(value)}`,
      )
      .join(" ");

  const userPath = createPath(values.users);
  const businessPath = createPath(values.businesses);
  const enquiryPath = createPath(values.enquiries);

  return (
    <div className="analytics-chart">
      <div className="chart-y-axis">
        <span>100%</span>
        <span>75%</span>
        <span>50%</span>
        <span>25%</span>
        <span>0%</span>
      </div>

      <svg
        className="chart-svg"
        viewBox={`0 0 ${width} ${height}`}
        preserveAspectRatio="none"
      >
        {[0, 25, 50, 75, 100].map((percent) => {
          const value = percent / 100;

          return (
            <line
              key={percent}
              x1={left}
              x2={width - right}
              y1={y(value)}
              y2={y(value)}
              className="chart-grid-line"
            />
          );
        })}

        <path d={userPath} className="chart-line chart-users" />

        <path d={businessPath} className="chart-line chart-businesses" />

        <path d={enquiryPath} className="chart-line chart-enquiries" />

        {values.users.map((value, index) => (
          <circle
            key={`u-${index}`}
            cx={x(index)}
            cy={y(value)}
            r="3.5"
            className="chart-point chart-users-point"
          />
        ))}

        {values.businesses.map((value, index) => (
          <circle
            key={`b-${index}`}
            cx={x(index)}
            cy={y(value)}
            r="3.5"
            className="chart-point chart-businesses-point"
          />
        ))}

        {values.enquiries.map((value, index) => (
          <circle
            key={`e-${index}`}
            cx={x(index)}
            cy={y(value)}
            r="3.5"
            className="chart-point chart-enquiries-point"
          />
        ))}
      </svg>

      <div className="chart-x-axis">
        <span>Start</span>
        <span>Day 5</span>
        <span>Day 10</span>
        <span>Day 15</span>
        <span>Day 20</span>
        <span>Day 25</span>
        <span>Today</span>
      </div>
    </div>
  );
}

function CategoryChart({ businesses }) {
  const categoryData = useMemo(() => {
    const counts = {};

    (businesses || []).forEach((business) => {
      let category = business?.category;

      if (!category) {
        category = "Other";
      }

      if (typeof category !== "string") {
        category = "Other";
      }

      counts[category] = (counts[category] || 0) + 1;
    });

    const entries = Object.entries(counts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 6);

    if (!entries.length) {
      return [["No category data", 1]];
    }

    return entries;
  }, [businesses]);

  const total = categoryData.reduce((sum, [, count]) => sum + count, 0);

  const colors = [
    "#3264ff",
    "#16b98a",
    "#f39a22",
    "#ee4f9b",
    "#7750e8",
    "#aeb7c7",
  ];

  let accumulated = 0;

  const segments = categoryData.map(([name, count], index) => {
    const start = accumulated;
    accumulated += count;

    return {
      name,
      count,
      start,
      end: accumulated,
      color: colors[index % colors.length],
    };
  });

  const gradient = segments
    .map((segment) => {
      const start = (segment.start / total) * 100;
      const end = (segment.end / total) * 100;

      return `${segment.color} ${start}% ${end}%`;
    })
    .join(", ");

  return (
    <div className="category-content">
      <div className="donut-wrap">
        <div
          className="donut"
          style={{
            background: `conic-gradient(${gradient})`,
          }}
        >
          <div className="donut-center">
            <strong>{total}</strong>
            <span>Total</span>
          </div>
        </div>
      </div>

      <div className="category-list">
        {segments.map((item) => {
          const percentage =
            total > 0 ? Math.round((item.count / total) * 100) : 0;

          return (
            <div className="category-row" key={item.name}>
              <div className="category-name">
                <span
                  className="category-dot"
                  style={{ background: item.color }}
                />
                <span>{item.name}</span>
              </div>

              <strong>
                {item.count} ({percentage}%)
              </strong>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function ActivityItem({ icon, iconClass, title, subtitle, date }) {
  return (
    <div className="activity-item">
      <div className={`activity-icon ${iconClass}`}>{icon}</div>

      <div className="activity-copy">
        <strong>{title}</strong>
        <span>{subtitle}</span>
      </div>

      <span className="activity-time">{date}</span>
    </div>
  );
}

export default function AdminDashboardPage() {
  const [dashboard, setDashboard] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");
  const [range, setRange] = useState("30d");

  const loadDashboard = useCallback(
    async (isRefresh = false) => {
      try {
        if (isRefresh) {
          setRefreshing(true);
        } else {
          setLoading(true);
        }

        setError("");

        const result = await getAdminDashboard({
          range,
        });

        setDashboard(result);
      } catch (err) {
        console.error("Admin dashboard loading error:", err);

        setError(err?.message || "Unable to load admin dashboard.");
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [range],
  );

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  const statistics = dashboard?.statistics || {};
  const recent = dashboard?.recent || {};

  const users = recent.users || [];
  const businesses = recent.businesses || [];
  const reviews = recent.reviews || [];
  const enquiries = recent.enquiries || [];

  const activities = useMemo(() => {
    const result = [];

    users.slice(0, 3).forEach((user) => {
      result.push({
        type: "user",
        dateValue: user.createdAt,
        title: "User registered",
        subtitle: user.fullName || user.email || "New user",
      });
    });

    reviews.slice(0, 2).forEach((review) => {
      result.push({
        type: "review",
        dateValue: review.createdAt,
        title: "New review submitted",
        subtitle: review.comment || "Customer review",
      });
    });

    enquiries.slice(0, 3).forEach((enquiry) => {
      result.push({
        type: "enquiry",
        dateValue: enquiry.createdAt,
        title: "New enquiry received",
        subtitle: enquiry.customerName || enquiry.email || "Customer enquiry",
      });
    });

    businesses.slice(0, 2).forEach((business) => {
      result.push({
        type: "business",
        dateValue: business.createdAt,
        title: "Business registered",
        subtitle: business.businessName || business.ownerName || "New business",
      });
    });

    return result
      .sort((a, b) => new Date(b.dateValue || 0) - new Date(a.dateValue || 0))
      .slice(0, 5);
  }, [users, reviews, enquiries, businesses]);

  const enquiryRows = enquiries.slice(0, 5);

  const activityIcon = (type) => {
    if (type === "user") {
      return {
        icon: <UserPlus size={18} />,
        className: "blue",
      };
    }

    if (type === "business") {
      return {
        icon: <BriefcaseBusiness size={18} />,
        className: "green",
      };
    }

    if (type === "review") {
      return {
        icon: <Star size={18} />,
        className: "orange",
      };
    }

    return {
      icon: <MessageSquare size={18} />,
      className: "purple",
    };
  };

  if (loading) {
    return (
      <AdminShell>
        <div className="admin-dashboard">
          <div className="dashboard-loading">
            <div className="loading-spinner">
              <RefreshCw size={25} />
            </div>
            <h2>Loading dashboard...</h2>
            <p>Fetching live information from your BizConnect database.</p>
          </div>
        </div>
      </AdminShell>
    );
  }

  if (error) {
    return (
      <AdminShell>
        <div className="admin-dashboard">
          <div className="dashboard-error">
            <div className="error-icon">
              <ShieldCheck size={28} />
            </div>

            <h2>Unable to load dashboard</h2>

            <p>{error}</p>

            <button
              type="button"
              className="retry-button"
              onClick={() => loadDashboard(true)}
            >
              <RefreshCw size={17} />
              Try Again
            </button>
          </div>
        </div>
      </AdminShell>
    );
  }

  return (
    <AdminShell>
      <div className="admin-dashboard">
        {/* HEADER */}
        <div className="dashboard-header">
          <div>
            <h1>Dashboard</h1>

            <p>
              Welcome back, Admin! Here's what's happening on BizConnect India.
            </p>
          </div>

          <div className="dashboard-actions">
            <div className="range-select">
              <CalendarDays size={17} />

              <select value={range} onChange={(e) => setRange(e.target.value)}>
                <option value="7d">Last 7 Days</option>

                <option value="30d">Last 30 Days</option>

                <option value="90d">Last 90 Days</option>

                <option value="1y">Last Year</option>
              </select>

              <ChevronDown size={16} />
            </div>

            <button
              type="button"
              className="refresh-button"
              onClick={() => loadDashboard(true)}
              disabled={refreshing}
            >
              <RefreshCw size={17} className={refreshing ? "spin" : ""} />
              Refresh
            </button>
          </div>
        </div>

        {/* STAT CARDS */}
        <section className="stats-grid">
          {STAT_CONFIG.map((item) => {
            const Icon = item.icon;
            const value = Number(statistics[item.key] || 0);

            return (
              <div className="stat-card" key={item.key}>
                <div className={`stat-icon ${item.iconClass}`}>
                  <Icon size={23} />
                </div>

                <div className="stat-content">
                  <span className="stat-label">{item.label}</span>

                  <strong className="stat-value">
                    {value.toLocaleString("en-IN")}
                  </strong>

                  <div className="stat-bottom">
                    <span className="live-growth">
                      <ArrowUpRight size={14} />
                      Live
                    </span>

                    <span className="stat-description">{item.description}</span>
                  </div>
                </div>

                <div className="stat-decoration" />
              </div>
            );
          })}
        </section>

        {/* MAIN DASHBOARD GRID */}
        <div className="dashboard-main-grid">
          <div className="dashboard-left">
            {/* ANALYTICS */}
            <section className="dashboard-card analytics-card">
              <div className="card-header">
                <div>
                  <h2>Overview Analytics</h2>

                  <p>
                    Current platform activity from your BizConnect database.
                  </p>
                </div>

                <div className="small-select">
                  <select
                    value={range}
                    onChange={(e) => setRange(e.target.value)}
                  >
                    <option value="7d">Last 7 Days</option>

                    <option value="30d">Last 30 Days</option>

                    <option value="90d">Last 90 Days</option>

                    <option value="1y">Last Year</option>
                  </select>

                  <ChevronDown size={15} />
                </div>
              </div>

              <div className="chart-legend">
                <span>
                  <i className="legend-dot users" />
                  Users
                </span>

                <span>
                  <i className="legend-dot businesses" />
                  Businesses
                </span>

                <span>
                  <i className="legend-dot enquiries" />
                  Enquiries
                </span>
              </div>

              <MiniLineChart statistics={statistics} />
            </section>

            {/* CATEGORY */}
            <section className="dashboard-card category-card">
              <div className="card-header">
                <div>
                  <h2>Businesses by Category</h2>

                  <p>Distribution from registered businesses.</p>
                </div>

                <div className="small-select">
                  <span>Top Categories</span>
                  <ChevronDown size={15} />
                </div>
              </div>

              <CategoryChart businesses={businesses} />

              <div className="category-footer">
                <span>Based on available business category data</span>

                <button type="button">
                  View all categories
                  <ArrowUpRight size={16} />
                </button>
              </div>
            </section>

            {/* RECENT ENQUIRIES */}
            <section className="dashboard-card enquiries-card">
              <div className="card-header">
                <div>
                  <h2>Recent Enquiries</h2>

                  <p>Latest customer enquiries received on BizConnect.</p>
                </div>

                <button type="button" className="view-all-button">
                  View All
                  <ArrowUpRight size={15} />
                </button>
              </div>

              {enquiryRows.length === 0 ? (
                <div className="table-empty">
                  No recent enquiries available.
                </div>
              ) : (
                <div className="enquiry-table-wrap">
                  <table className="enquiry-table">
                    <thead>
                      <tr>
                        <th>ID</th>
                        <th>Name</th>
                        <th>Type</th>
                        <th>Business</th>
                        <th>Date</th>
                        <th>Status</th>
                      </tr>
                    </thead>

                    <tbody>
                      {enquiryRows.map((enquiry, index) => {
                        const type = enquiry.service
                          ? "Service"
                          : enquiry.product
                            ? "Product"
                            : "Business";

                        const status = enquiry.status || "New";

                        return (
                          <tr key={enquiry._id || index}>
                            <td>
                              <span className="enquiry-id">
                                {enquiry._id
                                  ? `ENQ-${enquiry._id.slice(-5)}`
                                  : `ENQ-${index + 1}`}
                              </span>
                            </td>

                            <td>
                              <strong>
                                {enquiry.customerName || "Customer"}
                              </strong>
                            </td>

                            <td>
                              <span
                                className={`type-pill ${type.toLowerCase()}`}
                              >
                                {type}
                              </span>
                            </td>

                            <td>
                              {getBusinessName(enquiry.business, businesses)}
                            </td>

                            <td>{formatDate(enquiry.createdAt)}</td>

                            <td>
                              <span
                                className={`status-pill ${status
                                  .toLowerCase()
                                  .replace(/\s+/g, "-")}`}
                              >
                                {status}
                              </span>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}

              {enquiryRows.length > 0 && (
                <div className="table-footer">
                  <button type="button">
                    View all enquiries
                    <ArrowUpRight size={16} />
                  </button>
                </div>
              )}
            </section>
          </div>

          {/* RIGHT COLUMN */}
          <aside className="dashboard-right">
            {/* RECENT ACTIVITY */}
            <section className="dashboard-card activity-card">
              <div className="card-header">
                <h2>Recent Activity</h2>

                <button type="button" className="view-all-button">
                  View All
                </button>
              </div>

              <div className="activity-list">
                {activities.length === 0 ? (
                  <div className="activity-empty">No recent activity.</div>
                ) : (
                  activities.map((activity, index) => {
                    const config = activityIcon(activity.type);

                    return (
                      <ActivityItem
                        key={`${activity.type}-${index}`}
                        icon={config.icon}
                        iconClass={config.className}
                        title={activity.title}
                        subtitle={activity.subtitle}
                        date={getRelativeTime(activity.dateValue)}
                      />
                    );
                  })
                )}
              </div>
            </section>

            {/* SYSTEM OVERVIEW */}
            <section className="dashboard-card system-card">
              <div className="card-header">
                <h2>System Overview</h2>
              </div>

              <div className="system-grid">
                <div className="system-item">
                  <div className="system-icon blue">
                    <Users size={18} />
                  </div>

                  <span>Total Users</span>

                  <strong>
                    {Number(statistics.users || 0).toLocaleString("en-IN")}
                  </strong>
                </div>

                <div className="system-item">
                  <div className="system-icon orange">
                    <Layers3 size={18} />
                  </div>

                  <span>Subscriptions</span>

                  <strong>
                    {Number(statistics.subscriptions || 0).toLocaleString(
                      "en-IN",
                    )}
                  </strong>
                </div>

                <div className="system-item">
                  <div className="system-icon green">
                    <BriefcaseBusiness size={18} />
                  </div>

                  <span>Businesses</span>

                  <strong>
                    {Number(statistics.businesses || 0).toLocaleString("en-IN")}
                  </strong>
                </div>

                <div className="system-item">
                  <div className="system-icon purple">
                    <Activity size={18} />
                  </div>

                  <span>Enquiries</span>

                  <strong>
                    {Number(statistics.enquiries || 0).toLocaleString("en-IN")}
                  </strong>
                </div>
              </div>
            </section>

            {/* QUICK ACTIONS */}
            <section className="dashboard-card quick-card">
              <div className="card-header">
                <h2>Quick Actions</h2>
              </div>

              <div className="quick-grid">
                <button type="button">
                  <span className="quick-icon green">
                    <BriefcaseBusiness size={18} />
                  </span>
                  <span>Add Business</span>
                </button>

                <button type="button">
                  <span className="quick-icon purple">
                    <Folder size={18} />
                  </span>
                  <span>Add Category</span>
                </button>

                <button type="button">
                  <span className="quick-icon orange">
                    <Tag size={18} />
                  </span>
                  <span>Add Offer</span>
                </button>

                <button type="button">
                  <span className="quick-icon blue">
                    <Bell size={18} />
                  </span>
                  <span>Send Notification</span>
                </button>

                <button type="button">
                  <span className="quick-icon blue">
                    <Users size={18} />
                  </span>
                  <span>Manage Users</span>
                </button>

                <button type="button">
                  <span className="quick-icon green">
                    <BarChart3 size={18} />
                  </span>
                  <span>Reports</span>
                </button>

                <button type="button">
                  <span className="quick-icon pink">
                    <MessageSquare size={18} />
                  </span>
                  <span>Support Tickets</span>
                </button>

                <button type="button">
                  <span className="quick-icon purple">
                    <Settings size={18} />
                  </span>
                  <span>System Settings</span>
                </button>
              </div>
            </section>
          </aside>
        </div>
      </div>
    </AdminShell>
  );
}

