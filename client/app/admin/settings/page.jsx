"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Menu,
  Search,
  Bell,
  MessageSquare,
  ChevronDown,
  ChevronRight,
  Settings,
  Globe,
  Mail,
  Smartphone,
  Share2,
  Users,
  ShieldCheck,
  SlidersHorizontal,
  Code2,
  FileText,
  CheckCircle2,
  Download,
  DatabaseBackup,
  Activity,
  Link2,
  Headphones,
  Save,
  Upload,
  X,
  RefreshCw,
  Lock,
  Wrench,
  KeyRound,
  ToggleLeft,
  Clock3,
  CalendarDays,
  Server,
  CreditCard,
  HardDrive,
  Eye,
  EyeOff,
} from "lucide-react";

const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";

const NAV = [
  {
    section: "GENERAL",
    items: [
      [
        "General Settings",
        "general",
        Settings,
        "Basic site information and preferences",
      ],
      [
        "Website Settings",
        "website",
        Globe,
        "Manage theme, SEO and appearance",
      ],
      ["Email Settings", "email", Mail, "Configure email templates and SMTP"],
      [
        "SMS Settings",
        "sms",
        Smartphone,
        "Configure SMS gateway and templates",
      ],
      ["Social Login", "social", Share2, "Manage social media login options"],
    ],
  },
  {
    section: "ADMINISTRATION",
    items: [
      ["Admin & Roles", "roles", Users, "Manage admins, roles and permissions"],
      [
        "Security Settings",
        "security",
        ShieldCheck,
        "Password policy, 2FA and security",
      ],
      [
        "System Configurations",
        "system",
        SlidersHorizontal,
        "System behavior and global options",
      ],
      ["API Settings", "api", Code2, "Manage API keys and integrations"],
      ["Audit Logs", "audit", FileText, "View system activity and changes"],
    ],
  },
];

const DEFAULTS = {
  general: {
    platformName: "BizConnect India",
    platformEmail: "hello@bizconnectindia.com",
    tagline: "Discover • Connect • Grow",
    supportPhone: "+91 20 1234 5678",
    supportEmail: "support@bizconnectindia.com",
    timeZone: "(GMT+05:30) Asia/Kolkata",
    dateFormat: "DD MMM YYYY (17 Jun 2025)",
    timeFormat: "24 Hours",
    contactPhone: "+91 98765 43210",
    address:
      "BizConnect India Pvt. Ltd., 123, Business Park, Hinjewadi, Pune, Maharashtra - 411057, India",
    logo: "",
    favicon: "",
    description:
      "BizConnect India is a unified platform to discover, connect and grow with the best businesses, services and products across India.",
  },
  website: {
    siteUrl: "http://localhost:3000",
    seoTitle: "BizConnect India",
    seoDescription: "Discover, connect and grow with businesses across India.",
    maintenanceMode: false,
    publicRegistration: true,
    showReviews: true,
    showOffers: true,
  },
  email: {
    smtpHost: "",
    smtpPort: "587",
    smtpUser: "",
    smtpPassword: "",
    fromName: "BizConnect India",
    fromEmail: "noreply@bizconnectindia.com",
    enabled: true,
  },
  sms: { provider: "", senderId: "BIZCON", apiKey: "", enabled: false },
  social: { google: false, facebook: false, apple: false, linkedin: false },
  roles: {
    allowAdminCreation: false,
    defaultRole: "Admin",
    sessionHours: "24",
    requireApproval: true,
  },
  security: {
    twoFactorRequired: false,
    minPasswordLength: 8,
    maxLoginAttempts: 5,
    lockoutMinutes: 15,
    forceHttps: false,
  },
  system: {
    cacheEnabled: true,
    autoBackup: true,
    backupFrequency: "Daily",
    logsRetentionDays: 90,
    maintenanceMessage:
      "We are performing scheduled maintenance. Please check back shortly.",
  },
  api: {
    rateLimitPerMinute: 120,
    apiVersion: "v1",
    webhookUrl: "",
    allowCors: true,
  },
};

function token() {
  if (typeof window === "undefined") return "";
  return (
    localStorage.getItem("token") || localStorage.getItem("accessToken") || ""
  );
}

async function request(path, options = {}) {
  const headers = {
    "Content-Type": "application/json",
    ...(options.headers || {}),
  };
  const t = token();
  if (t) headers.Authorization = `Bearer ${t}`;
  const response = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
    cache: "no-store",
  });
  let body = null;
  try {
    body = await response.json();
  } catch {
    body = {};
  }
  if (response.status === 401)
    throw new Error(body?.message || "Authentication required");
  if (!response.ok || body?.success === false)
    throw new Error(body?.message || `Request failed (${response.status})`);
  return body;
}

function fmtMoney(n) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(Number(n || 0));
}
function imgToData(file) {
  return new Promise((resolve, reject) => {
    if (!file) return resolve("");
    if (file.size > 1024 * 1024)
      return reject(new Error("Image must be 1 MB or smaller"));
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ""));
    reader.onerror = () => reject(new Error("Unable to read image"));
    reader.readAsDataURL(file);
  });
}

export default function AdminSettingsPage() {
  const router = useRouter();
  const [active, setActive] = useState("general");
  const [tab, setTab] = useState("basic");
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [search, setSearch] = useState("");

  const load = async () => {
    setLoading(true);
    setError("");
    try {
      const res = await request("/admin/settings");
      setData({
        ...res.data,
        settings: { ...DEFAULTS, ...(res.data?.settings || {}) },
      });
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const update = (section, key, value) =>
    setData((p) => ({
      ...p,
      settings: {
        ...p.settings,
        [section]: { ...p.settings[section], [key]: value },
      },
    }));
  const save = async () => {
    setSaving(true);
    setError("");
    try {
      const res = await request("/admin/settings", {
        method: "PATCH",
        body: JSON.stringify(data.settings),
      });
      setData((p) => ({
        ...p,
        settings: { ...p.settings, ...(res.data || {}) },
      }));
      setNotice("Changes saved successfully");
      setTimeout(() => setNotice(""), 2400);
    } catch (e) {
      setError(e.message);
    } finally {
      setSaving(false);
    }
  };

  const current = data?.settings?.[active] || {};
  const filteredNav = useMemo(
    () =>
      NAV.map((group) => ({
        ...group,
        items: group.items.filter((x) =>
          x[0].toLowerCase().includes(search.toLowerCase()),
        ),
      })).filter((g) => g.items.length),
    [search],
  );

  if (loading)
    return (
      <div className="settings-app">
        <style>{CSS}</style>
        <div className="center-state">
          <RefreshCw className="spin" size={28} />
          <b>Loading settings...</b>
        </div>
      </div>
    );
  if (!data)
    return (
      <div className="settings-app">
        <style>{CSS}</style>
        <div className="center-state">
          <ShieldCheck size={34} />
          <b>Unable to load settings</b>
          <p>{error || "Please log in again as an administrator."}</p>
          <button onClick={load}>Retry</button>
        </div>
      </div>
    );

  const selectSection = (key) => {
    setActive(key);
    setTab(key === "general" ? "basic" : "main");
  };
  const system = data.systemStatus || {};

  return (
    <div className="settings-app">
      <style>{CSS}</style>
      <header className="topbar">
        <button className="menu-btn" aria-label="Menu">
          <Menu size={22} />
        </button>
        <div className="global-search">
          <Search size={17} />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by business, user, transaction, plan..."
          />
          <Search size={18} />
        </div>
        <div className="top-actions">
          <button
            onClick={() => router.push("/admin/notifications")}
            className="icon-btn"
          >
            <Bell size={21} />
            <b>12</b>
          </button>
          <button className="icon-btn">
            <MessageSquare size={21} />
            <b>7</b>
          </button>
          <div className="account">
            <span className="avatar">A</span>
            <span>
              <strong>{data.admin?.name || "Admin"}</strong>
              <small>{data.admin?.role || "Super Admin"}</small>
            </span>
            <ChevronDown size={15} />
          </div>
        </div>
      </header>

      <aside className="sidebar">
        <button
          className="brand"
          onClick={() => router.push("/admin/dashboard")}
        >
          <span className="pin">●</span>
          <span>
            <strong>BizConnect</strong>
            <small>INDIA</small>
          </span>
        </button>
        <nav className="main-nav">
          {[
            ["Dashboard", "/admin/dashboard", Activity],
            ["Users Management", "/admin/users", Users],
            ["Businesses", "/admin/businesses", Globe],
            ["Services", "/admin/services", SlidersHorizontal],
            ["Products", "/admin/products", FileText],
            ["Enquiries", "/admin/enquiries", MessageSquare],
            ["Reviews", "/admin/reviews", CheckCircle2],
            ["Categories", "/admin/categories", SlidersHorizontal],
            ["Reports & Analytics", "/admin/reports-analytics", Activity],
            ["CMS Management", "/admin/cms-management", FileText],
            ["Promotions & Offers", "/admin/promotions-offers", Share2],
            ["Push Notifications", "/admin/notifications", Bell],
            [
              "Payments & Subscriptions",
              "/admin/payments-subscriptions",
              CreditCard,
            ],
          ].map(([label, href, Icon]) => (
            <button
              key={label}
              onClick={() => router.push(href)}
              className="nav-item"
            >
              <Icon size={17} />
              <span>{label}</span>
            </button>
          ))}
          <button className="nav-item active">
            <Settings size={18} />
            <span>Settings</span>
            <ChevronDown size={14} className="ml" />
          </button>
          <div className="subnav">
            {NAV.flatMap((g) => g.items).map(([label, key]) => (
              <button
                key={key}
                className={active === key ? "subactive" : ""}
                onClick={() => selectSection(key)}
              >
                {label}
              </button>
            ))}
          </div>
          <button
            className="nav-item"
            onClick={() => router.push("/admin/support-help")}
          >
            <Headphones size={17} />
            <span>Support & Help</span>
          </button>
          <button className="nav-item" onClick={() => selectSection("audit")}>
            <FileText size={17} />
            <span>Audit Logs</span>
          </button>
        </nav>
        <button className="website" onClick={() => router.push("/")}>
          View Website <Link2 size={16} />
        </button>
      </aside>

      <main className="content">
        {error && (
          <div className="alert error">
            <X size={17} />
            <span>{error}</span>
            <button onClick={() => setError("")}>
              <X size={15} />
            </button>
          </div>
        )}
        {notice && (
          <div className="alert success">
            <CheckCircle2 size={17} />
            {notice}
          </div>
        )}
        <div className="heading">
          <div>
            <h1>Settings</h1>
            <p>Manage and configure all system settings and preferences.</p>
          </div>
          <button className="save-top" onClick={save} disabled={saving}>
            <Save size={16} />
            {saving ? "Saving..." : "Save Changes"}
          </button>
        </div>

        <div className="layout">
          <section className="settings-menu">
            {filteredNav.map((group) => (
              <div key={group.section}>
                <h4>{group.section}</h4>
                {group.items.map(([label, key, Icon, desc]) => (
                  <button
                    key={key}
                    onClick={() => selectSection(key)}
                    className={`menu-card ${active === key ? "selected" : ""}`}
                  >
                    <span className="menu-icon">
                      <Icon size={19} />
                    </span>
                    <span>
                      <strong>{label}</strong>
                      <small>{desc}</small>
                    </span>
                    <ChevronRight size={16} />
                  </button>
                ))}
              </div>
            ))}
          </section>

          <section className="editor">
            {active === "general" && (
              <GeneralEditor
                data={current}
                update={update}
                tab={tab}
                setTab={setTab}
              />
            )}
            {active === "website" && (
              <GenericEditor
                title="Website Settings"
                subtitle="Manage theme, SEO, registration and public website behavior."
                data={current}
                section="website"
                update={update}
                fields={[
                  ["siteUrl", "Website URL", "text"],
                  ["seoTitle", "SEO Title", "text"],
                  ["seoDescription", "SEO Description", "textarea"],
                  ["maintenanceMode", "Maintenance Mode", "toggle"],
                  ["publicRegistration", "Public Registration", "toggle"],
                  ["showReviews", "Show Reviews", "toggle"],
                  ["showOffers", "Show Offers", "toggle"],
                ]}
              />
            )}
            {active === "email" && (
              <GenericEditor
                title="Email Settings"
                subtitle="Configure SMTP and outgoing email behavior."
                data={current}
                section="email"
                update={update}
                password={showPassword}
                setPassword={setShowPassword}
                fields={[
                  ["smtpHost", "SMTP Host", "text"],
                  ["smtpPort", "SMTP Port", "text"],
                  ["smtpUser", "SMTP Username", "text"],
                  ["smtpPassword", "SMTP Password", "password"],
                  ["fromName", "From Name", "text"],
                  ["fromEmail", "From Email", "text"],
                  ["enabled", "Email Service", "toggle"],
                ]}
              />
            )}
            {active === "sms" && (
              <GenericEditor
                title="SMS Settings"
                subtitle="Configure your SMS provider and sender settings."
                data={current}
                section="sms"
                update={update}
                password={showPassword}
                setPassword={setShowPassword}
                fields={[
                  ["provider", "Provider", "text"],
                  ["senderId", "Sender ID", "text"],
                  ["apiKey", "API Key", "password"],
                  ["enabled", "SMS Service", "toggle"],
                ]}
              />
            )}
            {active === "social" && (
              <GenericEditor
                title="Social Login"
                subtitle="Manage available social authentication providers."
                data={current}
                section="social"
                update={update}
                fields={[
                  ["google", "Google Login", "toggle"],
                  ["facebook", "Facebook Login", "toggle"],
                  ["apple", "Apple Login", "toggle"],
                  ["linkedin", "LinkedIn Login", "toggle"],
                ]}
              />
            )}
            {active === "roles" && (
              <GenericEditor
                title="Admin & Roles"
                subtitle="Manage administrator creation, defaults and sessions."
                data={current}
                section="roles"
                update={update}
                fields={[
                  ["allowAdminCreation", "Allow Admin Creation", "toggle"],
                  ["defaultRole", "Default Role", "text"],
                  ["sessionHours", "Session Duration (hours)", "number"],
                  ["requireApproval", "Require Approval", "toggle"],
                ]}
              />
            )}
            {active === "security" && (
              <GenericEditor
                title="Security Settings"
                subtitle="Configure password, login and security policies."
                data={current}
                section="security"
                update={update}
                fields={[
                  [
                    "twoFactorRequired",
                    "Require Two-Factor Authentication",
                    "toggle",
                  ],
                  ["minPasswordLength", "Minimum Password Length", "number"],
                  ["maxLoginAttempts", "Maximum Login Attempts", "number"],
                  ["lockoutMinutes", "Lockout Duration (minutes)", "number"],
                  ["forceHttps", "Force HTTPS", "toggle"],
                ]}
              />
            )}
            {active === "system" && (
              <GenericEditor
                title="System Configurations"
                subtitle="Control caching, backups, logs and maintenance behavior."
                data={current}
                section="system"
                update={update}
                fields={[
                  ["cacheEnabled", "Cache Enabled", "toggle"],
                  ["autoBackup", "Automatic Database Backup", "toggle"],
                  ["backupFrequency", "Backup Frequency", "text"],
                  ["logsRetentionDays", "Log Retention (days)", "number"],
                  ["maintenanceMessage", "Maintenance Message", "textarea"],
                ]}
              />
            )}
            {active === "api" && (
              <GenericEditor
                title="API Settings"
                subtitle="Manage API behavior, rate limits and integration endpoints."
                data={current}
                section="api"
                update={update}
                fields={[
                  ["rateLimitPerMinute", "Rate Limit / Minute", "number"],
                  ["apiVersion", "API Version", "text"],
                  ["webhookUrl", "Webhook URL", "text"],
                  ["allowCors", "Allow CORS", "toggle"],
                ]}
              />
            )}
            {active === "audit" && <AuditEditor logs={data.auditLogs || []} />}
          </section>

          <aside className="right-rail">
            <div className="panel">
              <div className="panel-title">
                <h3>System Status</h3>
                <button onClick={load}>View Logs</button>
              </div>
              {[
                ["Website", system.website, Globe],
                ["Database", system.database, DatabaseBackup],
                ["Server", system.server, Server],
                ["Email Service", system.email, Mail],
                ["SMS Service", system.sms, Smartphone],
                ["Payment Gateway", system.payment, CreditCard],
              ].map(([name, value, Icon]) => (
                <div className="status-row" key={name}>
                  <span className="ok">
                    <CheckCircle2 size={16} />
                  </span>
                  <Icon size={15} />
                  <strong>{name}</strong>
                  <span>{value || "Unknown"}</span>
                </div>
              ))}
            </div>
            <div className="panel">
              <h3>Quick Links</h3>
              {[
                ["Clear Cache", "Clear website cache", RefreshCw],
                [
                  "Backup Database",
                  system.lastBackup
                    ? `Last backup: ${new Date(system.lastBackup).toLocaleString("en-IN")}`
                    : "Create database backup",
                  DatabaseBackup,
                ],
                ["System Health", "Check system performance", Activity],
                [
                  "Manage Integrations",
                  "View and manage all integrations",
                  Link2,
                ],
              ].map(([a, b, I]) => (
                <button
                  className="quick"
                  key={a}
                  onClick={() => {
                    if (a === "Clear Cache")
                      setNotice("Cache clear request sent");
                  }}
                >
                  <span>
                    <I size={17} />
                  </span>
                  <span>
                    <strong>{a}</strong>
                    <small>{b}</small>
                  </span>
                </button>
              ))}
            </div>
            <div className="panel">
              <div className="panel-title">
                <h3>Platform Statistics</h3>
                <span className="month">This Month⌄</span>
              </div>
              {[
                ["Total Users", data.stats?.users],
                ["Total Businesses", data.stats?.businesses],
                ["Total Enquiries", data.stats?.enquiries],
                ["Total Revenue", fmtMoney(data.stats?.revenue)],
                ["Server Uptime", data.stats?.uptime || "99.9%"],
              ].map(([a, b]) => (
                <div className="stat-row" key={a}>
                  <span>{a}</span>
                  <strong>{b ?? "—"}</strong>
                </div>
              ))}
            </div>
            <div className="panel help">
              <h3>Need Help?</h3>
              <p>
                If you face any issues, our support team is always ready to
                help.
              </p>
              <button>
                <Headphones size={17} /> Contact Support
              </button>
            </div>
          </aside>
        </div>
      </main>
    </div>
  );
}

function GeneralEditor({ data, update, tab, setTab }) {
  const [logoBusy, setLogoBusy] = useState(false);
  const upload = async (key, file) => {
    try {
      setLogoBusy(true);
      update("general", key, await imgToData(file));
    } catch (e) {
      alert(e.message);
    } finally {
      setLogoBusy(false);
    }
  };
  return (
    <div className="editor-card">
      <div className="editor-head">
        <div>
          <h2>General Settings</h2>
          <p>Manage basic information about your platform.</p>
        </div>
      </div>
      <div className="tabs">
        <button
          className={tab === "basic" ? "tab-active" : ""}
          onClick={() => setTab("basic")}
        >
          Basic Information
        </button>
        <button
          className={tab === "local" ? "tab-active" : ""}
          onClick={() => setTab("local")}
        >
          Localization
        </button>
        <button
          className={tab === "features" ? "tab-active" : ""}
          onClick={() => setTab("features")}
        >
          Features
        </button>
        <button
          className={tab === "maintenance" ? "tab-active" : ""}
          onClick={() => setTab("maintenance")}
        >
          Maintenance
        </button>
      </div>
      {tab === "basic" && (
        <>
          <div className="form-grid">
            <Field
              label="Platform Name"
              required
              value={data.platformName}
              onChange={(v) => update("general", "platformName", v)}
            />
            <Field
              label="Platform Email"
              required
              value={data.platformEmail}
              onChange={(v) => update("general", "platformEmail", v)}
            />
            <Field
              label="Tagline"
              value={data.tagline}
              onChange={(v) => update("general", "tagline", v)}
            />
            <Field
              label="Support Phone"
              value={data.supportPhone}
              onChange={(v) => update("general", "supportPhone", v)}
            />
            <Field
              label="Support Email"
              required
              value={data.supportEmail}
              onChange={(v) => update("general", "supportEmail", v)}
            />
            <Field
              label="Time Zone"
              select
              value={data.timeZone}
              options={[
                "(GMT+05:30) Asia/Kolkata",
                "(GMT+00:00) UTC",
                "(GMT+01:00) Europe/London",
              ]}
              onChange={(v) => update("general", "timeZone", v)}
            />
            <Field
              label="Contact Phone"
              required
              value={data.contactPhone}
              onChange={(v) => update("general", "contactPhone", v)}
            />
            <Field
              label="Date Format"
              select
              value={data.dateFormat}
              options={[
                "DD MMM YYYY (17 Jun 2025)",
                "DD/MM/YYYY",
                "MM/DD/YYYY",
                "YYYY-MM-DD",
              ]}
              onChange={(v) => update("general", "dateFormat", v)}
            />
            <div className="field full">
              <label>
                Address <em>*</em>
              </label>
              <textarea
                value={data.address || ""}
                onChange={(e) => update("general", "address", e.target.value)}
              />
            </div>
          </div>
          <div className="upload-grid">
            <UploadBox
              title="Platform Logo"
              value={data.logo}
              busy={logoBusy}
              onFile={(f) => upload("logo", f)}
            />
            <UploadBox
              title="Favicon"
              value={data.favicon}
              busy={logoBusy}
              onFile={(f) => upload("favicon", f)}
            />
          </div>
          <div className="field full">
            <label>Platform Description</label>
            <textarea
              className="description"
              value={data.description || ""}
              onChange={(e) => update("general", "description", e.target.value)}
            />
          </div>
        </>
      )}
      {tab === "local" && (
        <div className="form-grid">
          <Field
            label="Default Language"
            value="English (India)"
            onChange={() => {}}
          />
          <Field
            label="Currency"
            value="INR (₹) - Indian Rupee"
            onChange={() => {}}
          />
          <Field
            label="Distance Unit"
            value="Kilometers (km)"
            onChange={() => {}}
          />
          <Field
            label="Time Format"
            select
            value={data.timeFormat || "24 Hours"}
            options={["24 Hours", "12 Hours (AM/PM)"]}
            onChange={(v) => update("general", "timeFormat", v)}
          />
        </div>
      )}
      {tab === "features" && (
        <div className="feature-list">
          <Toggle
            label="Public website search"
            checked={true}
            onChange={() => {}}
          />
          <Toggle
            label="Business listings"
            checked={true}
            onChange={() => {}}
          />
          <Toggle
            label="Enquiries and messaging"
            checked={true}
            onChange={() => {}}
          />
          <Toggle
            label="Reviews and ratings"
            checked={true}
            onChange={() => {}}
          />
        </div>
      )}
      {tab === "maintenance" && (
        <div className="maintenance">
          <div className="maintenance-icon">
            <Wrench size={25} />
          </div>
          <h3>Maintenance controls</h3>
          <p>
            Use Website Settings to control public maintenance mode. Database
            status and service health are shown in the right panel.
          </p>
        </div>
      )}
      <button
        className="save-bottom"
        onClick={() => document.querySelector(".save-top")?.click()}
      >
        <Save size={16} />
        Save Changes
      </button>
    </div>
  );
}

function GenericEditor({
  title,
  subtitle,
  data,
  section,
  update,
  fields,
  password,
  setPassword,
}) {
  return (
    <div className="editor-card">
      <div className="editor-head">
        <div>
          <h2>{title}</h2>
          <p>{subtitle}</p>
        </div>
      </div>
      <div className="generic-grid">
        {fields.map(([key, label, type]) =>
          type === "toggle" ? (
            <Toggle
              key={key}
              label={label}
              checked={Boolean(data[key])}
              onChange={(v) => update(section, key, v)}
            />
          ) : (
            <Field
              key={key}
              label={label}
              type={type}
              value={data[key] ?? ""}
              password={password}
              setPassword={setPassword}
              onChange={(v) =>
                update(section, key, type === "number" ? Number(v) : v)
              }
            />
          ),
        )}
      </div>
      <button
        className="save-bottom"
        onClick={() => document.querySelector(".save-top")?.click()}
      >
        <Save size={16} />
        Save Changes
      </button>
    </div>
  );
}
function AuditEditor({ logs }) {
  return (
    <div className="editor-card">
      <div className="editor-head">
        <div>
          <h2>Audit Logs</h2>
          <p>View recent administrative activity and configuration changes.</p>
        </div>
      </div>
      <div className="audit-list">
        {logs.length ? (
          logs.map((x, i) => (
            <div className="audit-row" key={i}>
              <span className="audit-dot">
                <Activity size={14} />
              </span>
              <div>
                <strong>{x.action || "System activity"}</strong>
                <p>{x.description || "Administrative change"}</p>
              </div>
              <time>
                {x.createdAt
                  ? new Date(x.createdAt).toLocaleString("en-IN")
                  : "—"}
              </time>
            </div>
          ))
        ) : (
          <div className="empty">
            <FileText size={30} />
            <b>No audit events yet</b>
            <span>Administrative changes will appear here.</span>
          </div>
        )}
      </div>
    </div>
  );
}
function Field({
  label,
  value,
  onChange,
  type = "text",
  required = false,
  select = false,
  options = [],
  password = false,
  setPassword,
}) {
  return (
    <div className="field">
      <label>
        {label} {required && <em>*</em>}
      </label>
      {select ? (
        <select value={value ?? ""} onChange={(e) => onChange(e.target.value)}>
          {options.map((o) => (
            <option key={o}>{o}</option>
          ))}
        </select>
      ) : type === "textarea" ? (
        <textarea
          value={value ?? ""}
          onChange={(e) => onChange(e.target.value)}
        />
      ) : (
        <div className="input-wrap">
          <input
            type={type === "password" && !password ? "password" : "text"}
            value={value ?? ""}
            onChange={(e) => onChange(e.target.value)}
          />
          {type === "password" && setPassword && (
            <button type="button" onClick={() => setPassword((v) => !v)}>
              {password ? <EyeOff size={16} /> : <Eye size={16} />}
            </button>
          )}
        </div>
      )}
    </div>
  );
}
function Toggle({ label, checked, onChange }) {
  return (
    <div className="toggle-row">
      <div>
        <strong>{label}</strong>
        <small>{checked ? "Enabled" : "Disabled"}</small>
      </div>
      <button
        className={`switch ${checked ? "on" : ""}`}
        onClick={() => onChange(!checked)}
        aria-label={label}
      >
        <span />
      </button>
    </div>
  );
}
function UploadBox({ title, value, onFile, busy }) {
  return (
    <div className="upload-box">
      <label>{title}</label>
      <div className="upload-inner">
        {value ? (
          <img src={value} alt={title} />
        ) : (
          <div className="upload-placeholder">
            <Upload size={23} />
            <b>Upload {title}</b>
            <small>PNG, JPG or SVG (Max. 1MB)</small>
          </div>
        )}
        <input
          type="file"
          accept="image/png,image/jpeg,image/svg+xml,image/x-icon"
          onChange={(e) => onFile(e.target.files?.[0])}
        />
        {busy && (
          <span className="upload-busy">
            <RefreshCw className="spin" size={17} />
          </span>
        )}
      </div>
    </div>
  );
}

const CSS = `
*{box-sizing:border-box}.settings-app{min-height:100vh;background:#fff;color:#07133a;font-family:Inter,ui-sans-serif,system-ui,-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif;font-size:13px}.topbar{height:60px;border-bottom:1px solid #e9edf2;display:flex;align-items:center;padding:0 18px 0 216px;gap:25px;position:sticky;top:0;background:#fff;z-index:10}.menu-btn{border:0;background:none;color:#0b1a48;display:flex;align-items:center}.global-search{height:36px;width:430px;border:1px solid #dfe5ec;border-radius:7px;display:flex;align-items:center;gap:10px;padding:0 12px;color:#0b1a48}.global-search input{border:0;outline:0;width:100%;font-size:12px;color:#0b1a48}.top-actions{margin-left:auto;display:flex;align-items:center;gap:18px}.icon-btn{position:relative;border:0;background:none;color:#081744}.icon-btn b{position:absolute;right:-5px;top:-8px;background:#e00000;color:#fff;border-radius:10px;font-size:8px;min-width:15px;height:15px;display:grid;place-items:center}.account{display:flex;align-items:center;gap:9px;padding-left:12px;border-left:1px solid #e9edf2}.account span:nth-child(2){display:flex;flex-direction:column;line-height:1.2}.account small{font-size:9px;color:#6b7690;margin-top:3px}.avatar{width:32px;height:32px;border-radius:50%;background:#ead9cb;display:grid;place-items:center;font-weight:700}.sidebar{position:fixed;left:0;top:0;bottom:0;width:196px;background:linear-gradient(180deg,#061d31,#001728);color:#fff;z-index:20;padding:15px 9px;display:flex;flex-direction:column}.brand{display:flex;align-items:center;gap:8px;background:none;border:0;color:#fff;padding:0 8px;margin-bottom:22px;text-align:left}.brand strong{font-size:20px;display:block;letter-spacing:-.6px}.brand small{display:block;color:#1bb879;font-size:9px;letter-spacing:3px;font-weight:700;margin-top:1px}.pin{width:28px;height:28px;border:6px solid #08a96d;border-radius:50%;color:transparent;position:relative}.pin:after{content:"";position:absolute;width:8px;height:8px;background:#08a96d;left:4px;top:4px;border-radius:50%}.main-nav{overflow:auto;scrollbar-width:none}.main-nav::-webkit-scrollbar{display:none}.nav-item{width:100%;height:34px;border:0;background:none;color:#eaf2f8;display:flex;align-items:center;gap:10px;border-radius:5px;padding:0 9px;margin:2px 0;text-align:left;font-size:12px}.nav-item:hover{background:#0c3448}.nav-item.active{background:#09a66a;color:#fff}.nav-item .ml{margin-left:auto}.subnav{border-left:1px solid #079965;margin:0 0 7px 18px;padding-left:8px}.subnav button{width:100%;border:0;background:none;color:#e5eef5;text-align:left;padding:6px 8px;font-size:11px;border-radius:3px}.subnav button:hover,.subnav .subactive{color:#08b875;background:rgba(255,255,255,.04)}.website{margin-top:auto;border:1px solid #476174;border-radius:5px;background:none;color:#fff;padding:10px 11px;display:flex;justify-content:space-between;align-items:center;font-size:11px}.content{margin-left:196px;padding:18px 18px 35px}.heading{display:flex;justify-content:space-between;align-items:center;margin-bottom:19px}.heading h1{font-size:22px;margin:0 0 4px;letter-spacing:-.4px}.heading p{margin:0;color:#52607b;font-size:12px}.save-top,.save-bottom{border:0;background:#069d63;color:#fff;border-radius:5px;font-weight:700;font-size:11px;height:32px;padding:0 17px;display:inline-flex;gap:7px;align-items:center}.save-top:disabled{opacity:.65}.layout{display:grid;grid-template-columns:275px minmax(520px,1fr) 295px;gap:11px;align-items:start}.settings-menu,.editor-card,.panel{border:1px solid #e3e8ee;border-radius:6px;background:#fff}.settings-menu{padding:10px 0}.settings-menu h4{font-size:10px;color:#59657e;margin:7px 13px 8px}.menu-card{width:100%;display:grid;grid-template-columns:29px 1fr 14px;align-items:center;gap:8px;text-align:left;background:#fff;border:0;border-top:1px solid #edf0f4;padding:11px 12px;color:#0b1740}.menu-card.selected{background:#edf8f3}.menu-icon{width:29px;height:29px;border-radius:7px;background:#eef9f4;display:grid;place-items:center;color:#069d63}.menu-card:nth-child(2n) .menu-icon{background:#eef5ff;color:#2573db}.menu-card strong{font-size:11px;display:block}.menu-card small{font-size:9px;color:#64718a;display:block;margin-top:2px}.menu-card>svg{color:#8791a4}.editor{min-width:0}.editor-card{padding:17px 17px 15px}.editor-head h2{font-size:16px;margin:0 0 5px}.editor-head p{font-size:11px;color:#52607b;margin:0}.tabs{display:flex;gap:25px;border-bottom:1px solid #e7ebf0;margin:17px 0 21px}.tabs button{border:0;background:none;padding:0 0 11px;font-size:10px;color:#273354}.tabs .tab-active{color:#009b62;border-bottom:2px solid #009b62;font-weight:700}.form-grid,.generic-grid{display:grid;grid-template-columns:1fr 1fr;gap:16px 21px}.field{min-width:0}.field.full{grid-column:1/-1}.field label{font-size:10px;font-weight:700;display:block;margin-bottom:6px;color:#162144}.field em{color:#ed2b3b;font-style:normal}.field input,.field select,.field textarea{width:100%;height:32px;border:1px solid #dce3eb;border-radius:5px;padding:0 10px;outline:none;color:#142047;background:#fff;font-size:10px}.field textarea{height:66px;padding:9px;resize:vertical}.field input:focus,.field select:focus,.field textarea:focus{border-color:#76cda9;box-shadow:0 0 0 2px rgba(0,157,99,.08)}.input-wrap{position:relative}.input-wrap button{position:absolute;right:4px;top:4px;border:0;background:none;color:#68748c}.upload-grid{display:grid;grid-template-columns:1fr 1fr;gap:25px;margin:24px 0}.upload-box>label{font-size:10px;font-weight:700;display:block;margin-bottom:7px}.upload-inner{height:86px;border:1px dashed #cdd6e1;border-radius:6px;position:relative;display:grid;place-items:center;overflow:hidden}.upload-inner img{max-width:100%;max-height:80px;object-fit:contain}.upload-inner input{position:absolute;inset:0;opacity:0;cursor:pointer}.upload-placeholder{text-align:center;color:#0b1740}.upload-placeholder svg{color:#5d6a83;margin-bottom:3px}.upload-placeholder b{display:block;font-size:9px}.upload-placeholder small{font-size:8px;color:#718097}.upload-busy{position:absolute;right:8px;top:8px;background:#fff;padding:3px;border-radius:50%}.description{min-height:83px}.save-bottom{margin-top:20px;margin-left:auto;display:flex}.feature-list{display:flex;flex-direction:column;gap:0}.toggle-row{min-height:54px;border:1px solid #e5eaf0;border-radius:5px;padding:11px 13px;display:flex;align-items:center;justify-content:space-between;margin-bottom:9px}.toggle-row strong{display:block;font-size:11px}.toggle-row small{display:block;color:#77829a;font-size:9px;margin-top:3px}.switch{width:37px;height:20px;border:0;border-radius:20px;background:#cfd6df;padding:2px}.switch span{display:block;width:16px;height:16px;border-radius:50%;background:#fff;transition:.15s}.switch.on{background:#05a66b}.switch.on span{transform:translateX(17px)}.maintenance{text-align:center;padding:50px 15px}.maintenance-icon{width:52px;height:52px;border-radius:50%;background:#edf8f3;color:#059e65;display:grid;place-items:center;margin:auto}.maintenance h3{font-size:14px;margin:12px 0 5px}.maintenance p{font-size:10px;color:#6b7790;max-width:450px;margin:auto;line-height:1.6}.right-rail{display:flex;flex-direction:column;gap:12px}.panel{padding:13px 14px}.panel h3{font-size:12px;margin:0 0 13px}.panel-title{display:flex;align-items:center;justify-content:space-between}.panel-title button{border:1px solid #dfe5ec;background:#fff;border-radius:4px;padding:5px 9px;font-size:9px;color:#11204a}.status-row{display:grid;grid-template-columns:18px 17px 1fr auto;gap:7px;align-items:center;height:29px;font-size:10px}.status-row strong{font-weight:600}.status-row>svg{color:#51617a}.status-row>span:last-child{color:#059b60;font-size:10px}.ok{color:#069f63!important}.quick{width:100%;display:flex;align-items:center;gap:9px;background:none;border:0;text-align:left;padding:8px 0}.quick>span:first-child{width:28px;height:28px;background:#eef5ff;color:#2375df;border-radius:6px;display:grid;place-items:center}.quick strong{display:block;font-size:10px}.quick small{display:block;color:#748097;font-size:8px;margin-top:3px}.month{font-size:9px;color:#16234b}.stat-row{display:flex;justify-content:space-between;align-items:center;height:28px;font-size:10px}.stat-row span{color:#253254}.stat-row strong{font-size:10px}.help p{font-size:10px;color:#68748b;line-height:1.6}.help button{border:1px solid #6bc69f;background:#fff;color:#069c62;border-radius:5px;height:30px;padding:0 12px;display:flex;gap:6px;align-items:center;font-size:10px}.audit-list{border-top:1px solid #e8ecf1}.audit-row{display:grid;grid-template-columns:30px 1fr auto;gap:10px;align-items:center;padding:12px 0;border-bottom:1px solid #edf0f4}.audit-dot{width:27px;height:27px;border-radius:50%;background:#edf8f3;color:#069c62;display:grid;place-items:center}.audit-row strong{font-size:10px}.audit-row p{margin:3px 0 0;color:#718098;font-size:9px}.audit-row time{font-size:8px;color:#8791a2}.empty{text-align:center;padding:60px 10px;color:#6d7890;display:flex;flex-direction:column;align-items:center;gap:8px}.empty b{font-size:11px}.empty span{font-size:9px}.alert{position:fixed;top:72px;right:18px;z-index:40;display:flex;align-items:center;gap:8px;padding:9px 12px;border-radius:5px;box-shadow:0 7px 22px rgba(20,35,55,.12);font-size:10px}.alert.error{background:#fff0f1;color:#c51f35;border:1px solid #f5c9cf}.alert.success{background:#effaf5;color:#087d51;border:1px solid #bce5d2}.alert button{border:0;background:none;color:inherit}.center-state{min-height:100vh;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:9px;color:#142047}.center-state p{color:#68748c;font-size:11px}.center-state button{border:0;background:#079d63;color:#fff;border-radius:5px;padding:8px 15px}.spin{animation:spin 1s linear infinite}@keyframes spin{to{transform:rotate(360deg)}}
@media(max-width:1200px){.layout{grid-template-columns:245px minmax(480px,1fr)}.right-rail{grid-column:1/-1;display:grid;grid-template-columns:repeat(3,1fr)}.content{padding-right:10px}.global-search{width:350px}}
@media(max-width:850px){.sidebar{width:70px}.sidebar .brand strong,.sidebar .brand small,.nav-item span,.website,.subnav{display:none}.topbar{padding-left:88px}.content{margin-left:70px}.layout{grid-template-columns:1fr}.settings-menu{display:none}.right-rail{grid-template-columns:1fr}.form-grid,.generic-grid{grid-template-columns:1fr}.global-search{width:260px}.account span:nth-child(2){display:none}}
`;
