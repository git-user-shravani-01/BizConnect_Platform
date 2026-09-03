"use client";

import { useEffect, useMemo, useState } from "react";
import DashboardLayout from "@/components/BusinessDashboard/Layout/DashboardLayout";
const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";

async function getInsights() {
  const token =
    typeof window !== "undefined"
      ? localStorage.getItem("businessToken")
      : null;

  const response = await fetch(`${API_BASE_URL}/insights`, {
    method: "GET",
    headers: {
      Accept: "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    cache: "no-store",
  });

  let result = null;

  try {
    result = await response.json();
  } catch {
    throw new Error(`Insights API returned invalid JSON (${response.status})`);
  }

  if (!response.ok || result?.success === false) {
    throw new Error(
      result?.message || `Unable to load insights (${response.status})`,
    );
  }

  return result;
}
import "./Insights.css";

const fallback = {
  profileViews: 3456,
  searchAppearances: 7892,
  websiteClicks: 1245,
  callsReceived: 378,
  whatsappClicks: 542,
  profileChange: 32.4,
  searchChange: 28.7,
  websiteChange: 18.3,
  callsChange: 16.1,
  whatsappChange: 22.8,
  dailyViews: [
    320, 390, 440, 360, 315, 380, 410, 330, 360, 410, 460, 520, 680, 735, 670,
    610, 510, 420, 330, 280, 320, 350, 380, 410, 445, 460, 430, 390, 340, 320,
  ],
  trafficSources: [
    ["Search Results", 54.3],
    ["Direct", 21.6],
    ["Category Pages", 12.7],
    ["Other Listings", 7.8],
    ["Social Media", 3.6],
  ],
  devices: [
    ["Mobile", 65.3],
    ["Desktop", 28.7],
    ["Tablet", 6.0],
  ],
  locations: [
    ["Pune, Maharashtra", 32.6],
    ["Mumbai, Maharashtra", 18.7],
    ["Nashik, Maharashtra", 9.3],
    ["Nagpur, Maharashtra", 6.8],
    ["Aurangabad, Maharashtra", 5.1],
  ],
  actions: [
    ["Website Clicks", 1245, 18.3],
    ["Calls Received", 378, 16.1],
    ["WhatsApp Clicks", 542, 22.8],
    ["Direction Requests", 189, 14.2],
    ["Enquiry Submissions", 231, 19.7],
  ],
  services: [
    ["Car Detailing", 1245],
    ["Ceramic Coating", 986],
    ["Paint Protection Film (PPF)", 745],
    ["Car Wash", 542],
    ["Interior Cleaning", 378],
  ],
};

function LineChart({ values }) {
  const width = 560,
    height = 235,
    pad = 28;
  const safeValues =
    Array.isArray(values) && values.length > 0 ? values : [0];
  const min = Math.min(...safeValues),
    max = Math.max(...safeValues);
  const points = safeValues.map((v, i) => {
    const x =
      safeValues.length === 1
        ? width / 2
        : pad + (i * (width - pad * 2)) / (safeValues.length - 1);
    const y =
      height - pad - ((v - min) / Math.max(max - min, 1)) * (height - pad * 2);
    return [x, y];
  });
  const line = points.map((p) => p.join(",")).join(" ");
  const area = `${pad},${height - pad} ${line} ${width - pad},${height - pad}`;
  return (
    <svg
      className="ins-chart"
      viewBox={`0 0 ${width} ${height}`}
      role="img"
      aria-label="Profile views over time"
    >
      {[0, 1, 2, 3, 4].map((n) => {
        const y = pad + n * ((height - pad * 2) / 4);
        return (
          <line
            key={n}
            x1={pad}
            x2={width - pad}
            y1={y}
            y2={y}
            className="chart-grid"
          />
        );
      })}
      <polygon points={area} className="chart-area" />
      <polyline points={line} fill="none" className="chart-line" />
      {points.map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r="2.8" className="chart-dot" />
      ))}
    </svg>
  );
}

function Donut({ items, center }) {
  let cursor = 0;
  const radius = 66,
    circumference = 2 * Math.PI * radius;
  return (
    <div className="donut-wrap">
      <svg viewBox="0 0 180 180" className="donut">
        <circle cx="90" cy="90" r={radius} className="donut-bg" />
        {items.map(([label, value], i) => {
          const dash = (value / 100) * circumference;
          const el = (
            <circle
              key={label}
              cx="90"
              cy="90"
              r={radius}
              className={`donut-seg seg-${i}`}
              strokeDasharray={`${dash} ${circumference - dash}`}
              strokeDashoffset={-cursor}
            />
          );
          cursor += dash;
          return el;
        })}
      </svg>
      <div className="donut-center">
        <strong>{center}</strong>
        <span>Total</span>
      </div>
    </div>
  );
}

export default function InsightsPage() {
  const [data, setData] = useState(fallback);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [range, setRange] = useState("24 May 2025 – 22 Jun 2025");
  const [compare, setCompare] = useState("24 Apr 2025 – 23 May 2025");

  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        setLoading(true);
        const result = await getInsights();
        if (alive && result?.success && result?.data) {
          setData({
            ...fallback,
            ...result.data,
            dailyViews: Array.isArray(result.data.dailyViews)
              ? result.data.dailyViews
              : fallback.dailyViews,
            trafficSources: Array.isArray(result.data.trafficSources)
              ? result.data.trafficSources
              : fallback.trafficSources,
            devices: Array.isArray(result.data.devices)
              ? result.data.devices
              : fallback.devices,
            locations: Array.isArray(result.data.locations)
              ? result.data.locations
              : fallback.locations,
            actions: Array.isArray(result.data.actions)
              ? result.data.actions
              : fallback.actions,
            services: Array.isArray(result.data.services)
              ? result.data.services
              : fallback.services,
          });
        }
      } catch (e) {
        if (alive) setError(e.message || "Unable to load insights");
      } finally {
        if (alive) setLoading(false);
      }
    })();
    return () => {
      alive = false;
    };
  }, []);

  const totalTraffic = useMemo(
    () =>
      data.trafficSources.reduce(
        (total, item) => total + Number(item?.[1] || 0),
        0,
      ),
    [data],
  );
  const exportReport = () => {
    const rows = [
      ["Metric", "Value", "Change"],
      ["Profile Views", data.profileViews, `${data.profileChange}%`],
      ["Search Appearances", data.searchAppearances, `${data.searchChange}%`],
      ["Website Clicks", data.websiteClicks, `${data.websiteChange}%`],
      ["Calls Received", data.callsReceived, `${data.callsChange}%`],
      ["WhatsApp Clicks", data.whatsappClicks, `${data.whatsappChange}%`],
    ];
    const csv = rows
      .map((row) =>
        row
          .map((value) => `"${String(value ?? "").replace(/"/g, '""')}"`)
          .join(","),
      )
      .join("\n");

    const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "bizconnect-insights.csv";
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <DashboardLayout>
      <div className="insights-page">
        <div className="insights-header">
          <div>
            <h1>Insights</h1>
            <p>Track performance, audience engagement and business growth.</p>
          </div>
          <button className="outline-btn" onClick={exportReport}>
            ⇩ &nbsp; Export Report
          </button>
        </div>

        <div className="date-row">
          <select value={range} onChange={(e) => setRange(e.target.value)}>
            <option>24 May 2025 – 22 Jun 2025</option>
            <option>01 Jun 2025 – 30 Jun 2025</option>
            <option>Last 30 Days</option>
          </select>
          <select value={compare} onChange={(e) => setCompare(e.target.value)}>
            <option>24 Apr 2025 – 23 May 2025</option>
            <option>Previous 30 Days</option>
          </select>
        </div>

        {error && (
          <div className="ins-alert">
            {error} — showing available analytics.
          </div>
        )}
        {loading && <div className="ins-loading">Loading insights…</div>}

        <div className="metric-grid">
          {[
            ["◉", "Profile Views", data.profileViews, data.profileChange],
            [
              "♧",
              "Search Appearances",
              data.searchAppearances,
              data.searchChange,
            ],
            ["➤", "Website Clicks", data.websiteClicks, data.websiteChange],
            ["☎", "Calls Received", data.callsReceived, data.callsChange],
            ["◌", "WhatsApp Clicks", data.whatsappClicks, data.whatsappChange],
          ].map(([icon, title, value, change], i) => (
            <div className={`metric-card m${i}`} key={title}>
              <div className="metric-icon">{icon}</div>
              <div>
                <span>{title}</span>
                <strong>{Number(value).toLocaleString()}</strong>
                <em>↑ {change}%</em>
                <small>vs last 30 days</small>
              </div>
              <div className="mini-line">
                {[2, 4, 3, 6, 4, 8, 5, 9].map((x, j) => (
                  <i key={j} style={{ height: `${x * 3}px` }} />
                ))}
              </div>
            </div>
          ))}
        </div>

        <div className="ins-grid top">
          <section className="panel profile-panel">
            <div className="panel-head">
              <div>
                <h2>
                  Profile Views Over Time <small>ⓘ</small>
                </h2>
                <div className="big-number">
                  {Number(data.profileViews || 0).toLocaleString()}{" "}
                  <em>↑ {data.profileChange}%</em>
                </div>
              </div>
              <select>
                <option>Daily</option>
                <option>Weekly</option>
              </select>
            </div>
            <LineChart values={data.dailyViews} />
            <div className="xlabels">
              <span>24 May</span>
              <span>29 May</span>
              <span>3 Jun</span>
              <span>8 Jun</span>
              <span>13 Jun</span>
              <span>18 Jun</span>
              <span>22 Jun</span>
            </div>
          </section>

          <section className="panel">
            <div className="panel-head">
              <h2>
                Top Traffic Sources <small>ⓘ</small>
              </h2>
            </div>
            <div className="donut-row">
              <Donut
                items={data.trafficSources}
                center={Number(data.searchAppearances || 0).toLocaleString()}
              />
              <div className="legend">
                {data.trafficSources.map(([name, val], i) => (
                  <div key={name}>
                    <i className={`dot seg-${i}`} />
                    <span>{name}</span>
                    <b>{val}%</b>
                  </div>
                ))}
              </div>
            </div>
            <a>View full report →</a>
          </section>

          <section className="panel">
            <div className="panel-head">
              <h2>
                Customer Actions <small>ⓘ</small>
              </h2>
            </div>
            <div className="action-list">
              {data.actions.map(([name, value, change]) => (
                <div key={name}>
                  <span>{name}</span>
                  <b>{Number(value || 0).toLocaleString()}</b>
                  <em>↑ {change}%</em>
                </div>
              ))}
            </div>
            <a>View full report →</a>
          </section>
        </div>

        <div className="ins-grid bottom">
          <section className="panel">
            <div className="panel-head">
              <h2>
                Views by Device <small>ⓘ</small>
              </h2>
            </div>
            <div className="donut-row">
              <Donut
                items={data.devices}
                center={Number(data.profileViews || 0).toLocaleString()}
              />
              <div className="legend">
                {data.devices.map(([name, val], i) => (
                  <div key={name}>
                    <i className={`dot seg-${i}`} />
                    <span>{name}</span>
                    <b>{val}%</b>
                  </div>
                ))}
              </div>
            </div>
            <a>View full report →</a>
          </section>

          <section className="panel">
            <div className="panel-head">
              <h2>
                Views by Location <small>ⓘ</small>
              </h2>
              <a>View All</a>
            </div>
            <div className="location-list">
              {data.locations.map(([name, val]) => (
                <div key={name}>
                  <span>⌖</span>
                  <b>{name}</b>
                  <div>
                    <i style={{ width: `${val * 2.8}%` }} />
                  </div>
                  <strong>{val}%</strong>
                </div>
              ))}
            </div>
            <a>View full report →</a>
          </section>

          <section className="panel heat-panel">
            <div className="panel-head">
              <h2>
                Popular Times <small>ⓘ</small>
              </h2>
              <select>
                <option>By Day</option>
                <option>By Hour</option>
              </select>
            </div>
            <div className="heatmap">
              {Array.from({ length: 49 }, (_, i) => (
                <i key={i} className={`h${(i * 7 + (i % 5)) % 5}`} />
              ))}
            </div>
            <div className="heat-labels">
              <span>12 AM</span>
              <span>6 AM</span>
              <span>12 PM</span>
              <span>6 PM</span>
              <span>12 AM</span>
            </div>
            <a>View full report →</a>
          </section>

          <section className="panel">
            <div className="panel-head">
              <h2>
                Top Viewed Services <small>ⓘ</small>
              </h2>
              <a>View All</a>
            </div>
            <div className="service-list">
              {data.services.map(([name, value]) => (
                <div key={name}>
                  <span>◉</span>
                  <b>{name}</b>
                  <strong>{Number(value || 0).toLocaleString()}</strong>
                </div>
              ))}
            </div>
            <a>View full report →</a>
          </section>
        </div>

        <div className="ins-success">
          <div className="success-icon">↗</div>
          <div>
            <h3>Great job!</h3>
            <p>
              Your profile views are {data.profileChange}% higher than the
              previous 30 days.
              <br />
              Keep your business information updated to get even better results.
            </p>
          </div>
          <button className="outline-btn">↗ Improve My Profile</button>
        </div>
      </div>
    </DashboardLayout>
  );
}