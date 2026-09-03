"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Bell,
  Plus,
  Search,
  Eye,
  BarChart3,
  MoreVertical,
  X,
  RefreshCw,
  RotateCcw,
  Copy,
  Trash2,
  Send,
  CalendarDays,
  Users,
  Building2,
  Megaphone,
  UserRound,
  MousePointerClick,
  CheckCircle2,
  AlertCircle,
  Clock3,
  BellRing,
  ChevronLeft,
  ChevronRight,
  Edit3,
  Filter,
} from "lucide-react";
import AdminShell from "../../../components/AdminShell";
import {
  getAdminNotifications,
  createAdminNotification,
  updateAdminNotificationStatus,
  duplicateAdminNotification,
  deleteAdminNotification,
} from "../../../services/adminNotificationService";
import "./notifications.css";

const PAGE_SIZE = 8;

const tabs = [
  ["all", "All"],
  ["Sent", "Sent"],
  ["Scheduled", "Scheduled"],
  ["Draft", "Draft"],
  ["Failed", "Failed"],
];

const number = (n) => Number(n || 0).toLocaleString("en-IN");
const pct = (n) => `${Number(n || 0).toFixed(1)}%`;

function formatDate(value) {
  if (!value) return "—";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return String(value);
  return d.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}
function formatTime(value) {
  if (!value) return "";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return "";
  return d.toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" });
}
function dateTime(value) {
  if (!value) return "—";
  return `${formatDate(value)}${formatTime(value) ? `, ${formatTime(value)}` : ""}`;
}
function iconForType(type) {
  if (type === "Promotion") return <Megaphone size={20} />;
  if (type === "Account") return <Building2 size={20} />;
  if (type === "Reminder") return <BellRing size={20} />;
  if (type === "Alert") return <CalendarDays size={20} />;
  return <Bell size={20} />;
}
function typeClass(type) {
  return String(type || "")
    .toLowerCase()
    .replace(/\s+/g, "-");
}
function statusClass(status) {
  return String(status || "")
    .toLowerCase()
    .replace(/\s+/g, "-");
}

export default function AdminNotificationsPage() {
  const [rows, setRows] = useState([]);
  const [stats, setStats] = useState({});
  const [counts, setCounts] = useState({});
  const [search, setSearch] = useState("");
  const [audience, setAudience] = useState("all");
  const [type, setType] = useState("all");
  const [status, setStatus] = useState("all");
  const [tab, setTab] = useState("all");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [selected, setSelected] = useState(null);
  const [menu, setMenu] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showCreate, setShowCreate] = useState(false);
  const [form, setForm] = useState({
    title: "",
    message: "",
    audience: "Users",
    audienceFilter: "All Users",
    type: "Promotion",
    status: "Draft",
    sentTo: 0,
  });

  const load = useCallback(async () => {
    try {
      setLoading(true);
      setError("");
      const result = await getAdminNotifications({
        page,
        limit: PAGE_SIZE,
        search,
        audience,
        type,
        status: tab === "all" ? status : tab,
      });
      setRows(result.data || []);
      setStats(result.stats || {});
      setCounts(result.counts || {});
      setTotalPages(result.pagination?.totalPages || 1);
      if (!selected && result.data?.length) setSelected(result.data[0]);
    } catch (e) {
      console.error("Admin notifications load error:", e);
      setError(e.message || "Unable to load notifications");
    } finally {
      setLoading(false);
    }
  }, [page, search, audience, type, status, tab]);

  useEffect(() => {
    const t = setTimeout(load, 180);
    return () => clearTimeout(t);
  }, [load]);

  const statCards = useMemo(
    () => [
      {
        label: "Total Sent",
        value: number(stats.totalSent),
        change: "18.6%",
        cls: "green",
        icon: <Send />,
      },
      {
        label: "Delivered",
        value: number(stats.delivered),
        change: "17.3%",
        cls: "blue",
        icon: <CheckCircle2 />,
      },
      {
        label: "Opened",
        value: number(stats.opened),
        change: "12.1%",
        cls: "orange",
        icon: <Eye />,
      },
      {
        label: "Clicked",
        value: number(stats.clicked),
        change: "9.8%",
        cls: "purple",
        icon: <MousePointerClick />,
      },
      {
        label: "Failed",
        value: number(stats.failed),
        change: "4.2%",
        cls: "red",
        icon: <AlertCircle />,
      },
      {
        label: "Subscribers",
        value: number(stats.subscribers),
        change: "14.6%",
        cls: "teal",
        icon: <Users />,
      },
    ],
    [stats],
  );

  async function action(fn) {
    try {
      await fn();
      setMenu(null);
      await load();
    } catch (e) {
      setError(e.message || "Action failed");
    }
  }

  async function submitCreate(e) {
    e.preventDefault();
    try {
      await createAdminNotification({
        ...form,
        sentTo: Number(form.sentTo || 0),
      });
      setShowCreate(false);
      setForm({
        title: "",
        message: "",
        audience: "Users",
        audienceFilter: "All Users",
        type: "Promotion",
        status: "Draft",
        sentTo: 0,
      });
      setPage(1);
      await load();
    } catch (e) {
      setError(e.message || "Unable to create notification");
    }
  }

  return (
    <AdminShell>
      <div className="notifications-page" onClick={() => menu && setMenu(null)}>
        <div className="page-heading">
          <div>
            <h1>Push Notifications</h1>
            <p>
              Send and manage push notifications to users and business owners.
            </p>
          </div>
          <div className="breadcrumb">
            Dashboard <span>›</span> <b>Push Notifications</b>
          </div>
          <button className="primary-btn" onClick={() => setShowCreate(true)}>
            <Plus size={18} /> Send New Notification
          </button>
        </div>

        <section className="stat-grid">
          {statCards.map((s) => (
            <div className={`stat-card ${s.cls}`} key={s.label}>
              <div className="stat-icon">{s.icon}</div>
              <div>
                <span>{s.label}</span>
                <strong>{s.value}</strong>
                <small>
                  <b>↑ {s.change}</b> <em>vs last 30 days</em>
                </small>
              </div>
            </div>
          ))}
        </section>

        {error && (
          <div className="error-banner">
            {error}
            <button onClick={() => setError("")}>
              <X size={15} />
            </button>
          </div>
        )}

        <section className="content-grid">
          <div className="main-panel">
            <div className="tabs">
              {tabs.map(([key, label]) => (
                <button
                  key={key}
                  className={tab === key ? "active" : ""}
                  onClick={() => {
                    setTab(key);
                    setPage(1);
                  }}
                >
                  {label}{" "}
                  {key === "all"
                    ? `(${counts.all ?? 0})`
                    : `(${counts[key.toLowerCase()] ?? 0})`}
                </button>
              ))}
              <button className="template-tab">
                Templates ({counts.templates ?? 24})
              </button>
            </div>

            <div className="filters">
              <div className="search-box">
                <Search size={17} />
                <input
                  value={search}
                  onChange={(e) => {
                    setSearch(e.target.value);
                    setPage(1);
                  }}
                  placeholder="Search by title or campaign name..."
                />
                <Search size={16} />
              </div>
              <label>
                Audience
                <select
                  value={audience}
                  onChange={(e) => {
                    setAudience(e.target.value);
                    setPage(1);
                  }}
                >
                  <option value="all">All Audiences</option>
                  <option>Users</option>
                  <option>Businesses</option>
                  <option>Users & Businesses</option>
                </select>
              </label>
              <label>
                Type
                <select
                  value={type}
                  onChange={(e) => {
                    setType(e.target.value);
                    setPage(1);
                  }}
                >
                  <option value="all">All Types</option>
                  <option>Promotion</option>
                  <option>Account</option>
                  <option>Update</option>
                  <option>Reminder</option>
                  <option>Alert</option>
                </select>
              </label>
              <label>
                Status
                <select
                  value={status}
                  onChange={(e) => {
                    setStatus(e.target.value);
                    setPage(1);
                  }}
                >
                  <option value="all">All Status</option>
                  <option>Sent</option>
                  <option>Scheduled</option>
                  <option>Draft</option>
                  <option>Failed</option>
                </select>
              </label>
              <label className="date-field">
                Date Range
                <input value="18 May – 17 Jun 2025" readOnly />
              </label>
              <button className="outline-btn">
                <Filter size={15} /> Filter
              </button>
              <button
                className="outline-btn"
                onClick={() => {
                  setSearch("");
                  setAudience("all");
                  setType("all");
                  setStatus("all");
                  setTab("all");
                  setPage(1);
                }}
              >
                <RotateCcw size={15} /> Reset
              </button>
            </div>

            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Title / Message</th>
                    <th>Audience</th>
                    <th>Type</th>
                    <th>Status</th>
                    <th>Sent / Schedule Time</th>
                    <th>Sent To</th>
                    <th>Delivery</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {loading ? (
                    <tr>
                      <td colSpan="8" className="empty">
                        Loading notifications…
                      </td>
                    </tr>
                  ) : rows.length === 0 ? (
                    <tr>
                      <td colSpan="8" className="empty">
                        No notifications found.
                      </td>
                    </tr>
                  ) : (
                    rows.map((n) => (
                      <tr
                        key={n._id}
                        className={
                          selected?._id === n._id ? "selected-row" : ""
                        }
                        onClick={() => setSelected(n)}
                      >
                        <td className="title-cell">
                          <div className={`type-icon ${typeClass(n.type)}`}>
                            {iconForType(n.type)}
                          </div>
                          <div>
                            <b>{n.title}</b>
                            <span>{n.message}</span>
                          </div>
                        </td>
                        <td>
                          <span
                            className={`audience-pill ${n.audience.toLowerCase().replace(/[^a-z]+/g, "-")}`}
                          >
                            {n.audience}
                          </span>
                          <small>{n.audienceFilter}</small>
                        </td>
                        <td>
                          <span className={`type-pill ${typeClass(n.type)}`}>
                            {n.type}
                          </span>
                        </td>
                        <td>
                          <span
                            className={`status-pill ${statusClass(n.status)}`}
                          >
                            {n.status}
                          </span>
                        </td>
                        <td className="date-cell">
                          {dateTime(n.sentAt || n.scheduledAt)}
                        </td>
                        <td className="number-cell">
                          {n.sentTo ? number(n.sentTo) : "—"}
                        </td>
                        <td className="delivery-cell">
                          {n.sentTo ? (
                            <>
                              <b>{pct(n.deliveryRate)}</b>
                              <small>{number(n.delivered)} Delivered</small>
                            </>
                          ) : (
                            "—"
                          )}
                        </td>
                        <td
                          className="actions"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <button title="View" onClick={() => setSelected(n)}>
                            <Eye size={16} />
                          </button>
                          <button title="Analytics">
                            <BarChart3 size={16} />
                          </button>
                          {n.status === "Draft" || n.status === "Scheduled" ? (
                            <button title="Edit">
                              <Edit3 size={16} />
                            </button>
                          ) : null}
                          <div className="menu-wrap">
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                setMenu(menu === n._id ? null : n._id);
                              }}
                            >
                              <MoreVertical size={16} />
                            </button>
                            {menu === n._id && (
                              <div
                                className="row-menu"
                                onClick={(e) => e.stopPropagation()}
                              >
                                <button
                                  onClick={() =>
                                    action(() =>
                                      duplicateAdminNotification(n._id),
                                    )
                                  }
                                >
                                  <Copy size={14} /> Duplicate
                                </button>
                                {n.status !== "Sent" && (
                                  <button
                                    onClick={() =>
                                      action(() =>
                                        updateAdminNotificationStatus(
                                          n._id,
                                          "Sent",
                                        ),
                                      )
                                    }
                                  >
                                    <Send size={14} /> Resend / Send
                                  </button>
                                )}
                                <button
                                  className="danger"
                                  onClick={() =>
                                    action(() => deleteAdminNotification(n._id))
                                  }
                                >
                                  <Trash2 size={14} /> Delete
                                </button>
                              </div>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>

            <div className="pagination">
              <span>
                Showing {rows.length ? (page - 1) * PAGE_SIZE + 1 : 0} to{" "}
                {Math.min(
                  page * PAGE_SIZE,
                  (page - 1) * PAGE_SIZE + rows.length,
                )}{" "}
                of {counts.all ?? 0} notifications
              </span>
              <div>
                <button disabled={page <= 1} onClick={() => setPage(page - 1)}>
                  <ChevronLeft size={16} />
                </button>
                {[...Array(Math.min(totalPages, 4))].map((_, i) => (
                  <button
                    key={i}
                    className={page === i + 1 ? "current" : ""}
                    onClick={() => setPage(i + 1)}
                  >
                    {i + 1}
                  </button>
                ))}
                {totalPages > 4 && (
                  <>
                    <span>…</span>
                    <button onClick={() => setPage(totalPages)}>
                      {totalPages}
                    </button>
                  </>
                )}
                <button
                  disabled={page >= totalPages}
                  onClick={() => setPage(page + 1)}
                >
                  <ChevronRight size={16} />
                </button>
              </div>
              <label>
                Rows per page{" "}
                <select>
                  <option>10</option>
                </select>
              </label>
            </div>
          </div>

          <aside className="details-panel">
            <div className="details-head">
              <h2>Notification Details</h2>
              <button onClick={() => setSelected(null)}>
                <X size={17} />
              </button>
            </div>
            {selected ? (
              <>
                <div className="detail-status-line">
                  <span
                    className={`status-pill ${statusClass(selected.status)}`}
                  >
                    {selected.status}
                  </span>
                  <span>ID: {selected.notificationId}</span>
                </div>
                <h3>{selected.title}</h3>
                <p className="sent-line">
                  {selected.status === "Scheduled"
                    ? "Scheduled for"
                    : selected.status === "Draft"
                      ? "Not sent yet"
                      : "Sent on"}{" "}
                  {dateTime(selected.sentAt || selected.scheduledAt)}
                </p>
                <hr />
                <h4>Message</h4>
                <div className="message-box">{selected.message}</div>
                <h4>Audience</h4>
                <div className="audience-detail">
                  <div className="mini-icon">
                    <Users size={17} />
                  </div>
                  <div>
                    <b>{selected.audience}</b>
                    <span>{selected.audienceFilter}</span>
                  </div>
                  <div className="recipient-count">
                    <span>Total Recipients</span>
                    <b>{number(selected.sentTo)}</b>
                  </div>
                </div>
                <h4>Delivery Summary</h4>
                <div className="delivery-list">
                  <div>
                    <span>Sent</span>
                    <b>{number(selected.sentTo)}</b>
                  </div>
                  <div>
                    <span>Delivered</span>
                    <b className="green-text">
                      {number(selected.delivered)}{" "}
                      {selected.sentTo ? `(${pct(selected.deliveryRate)})` : ""}
                    </b>
                  </div>
                  <div>
                    <span>Opened</span>
                    <b>
                      {number(selected.opened)}{" "}
                      {selected.sentTo ? `(${pct(selected.openRate)})` : ""}
                    </b>
                  </div>
                  <div>
                    <span>Clicked</span>
                    <b>
                      {number(selected.clicked)}{" "}
                      {selected.sentTo ? `(${pct(selected.clickRate)})` : ""}
                    </b>
                  </div>
                  <div>
                    <span>Failed</span>
                    <b className="red-text">
                      {number(selected.failed)}{" "}
                      {selected.sentTo ? `(${pct(selected.failureRate)})` : ""}
                    </b>
                  </div>
                </div>
                <h4>Additional Info</h4>
                <div className="info-list">
                  <div>
                    <span>Type</span>
                    <b>{selected.type}</b>
                  </div>
                  <div>
                    <span>Created By</span>
                    <b>{selected.createdBy || "Admin"}</b>
                  </div>
                  <div>
                    <span>Created On</span>
                    <b>{dateTime(selected.createdOn || selected.createdAt)}</b>
                  </div>
                </div>
                <h4>Quick Actions</h4>
                <div className="quick-actions">
                  <button onClick={() => {}}>
                    <BarChart3 size={15} /> View Analytics
                  </button>
                  <button
                    onClick={() =>
                      action(() => duplicateAdminNotification(selected._id))
                    }
                  >
                    <Copy size={15} /> Duplicate
                  </button>
                  <button
                    onClick={() =>
                      action(() =>
                        updateAdminNotificationStatus(selected._id, "Sent"),
                      )
                    }
                  >
                    <Send size={15} /> Resend
                  </button>
                  <button
                    className="danger"
                    onClick={() =>
                      action(() => deleteAdminNotification(selected._id))
                    }
                  >
                    <Trash2 size={15} /> Delete
                  </button>
                </div>
              </>
            ) : (
              <div className="empty-detail">
                Select a notification to view details.
              </div>
            )}
          </aside>
        </section>

        {showCreate && (
          <div
            className="modal-backdrop"
            onMouseDown={() => setShowCreate(false)}
          >
            <form
              className="create-modal"
              onSubmit={submitCreate}
              onMouseDown={(e) => e.stopPropagation()}
            >
              <div className="modal-head">
                <h2>Send New Notification</h2>
                <button type="button" onClick={() => setShowCreate(false)}>
                  <X />
                </button>
              </div>
              <label>
                Title
                <input
                  required
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  placeholder="Notification title"
                />
              </label>
              <label>
                Message
                <textarea
                  required
                  rows="4"
                  value={form.message}
                  onChange={(e) =>
                    setForm({ ...form, message: e.target.value })
                  }
                  placeholder="Write notification message..."
                />
              </label>
              <div className="form-row">
                <label>
                  Audience
                  <select
                    value={form.audience}
                    onChange={(e) =>
                      setForm({ ...form, audience: e.target.value })
                    }
                  >
                    <option>Users</option>
                    <option>Businesses</option>
                    <option>Users & Businesses</option>
                  </select>
                </label>
                <label>
                  Type
                  <select
                    value={form.type}
                    onChange={(e) => setForm({ ...form, type: e.target.value })}
                  >
                    <option>Promotion</option>
                    <option>Account</option>
                    <option>Update</option>
                    <option>Reminder</option>
                    <option>Alert</option>
                  </select>
                </label>
              </div>
              <div className="form-row">
                <label>
                  Status
                  <select
                    value={form.status}
                    onChange={(e) =>
                      setForm({ ...form, status: e.target.value })
                    }
                  >
                    <option>Draft</option>
                    <option>Scheduled</option>
                    <option>Sent</option>
                  </select>
                </label>
                <label>
                  Recipients
                  <input
                    type="number"
                    min="0"
                    value={form.sentTo}
                    onChange={(e) =>
                      setForm({ ...form, sentTo: e.target.value })
                    }
                  />
                </label>
              </div>
              <div className="modal-actions">
                <button
                  type="button"
                  className="outline-btn"
                  onClick={() => setShowCreate(false)}
                >
                  Cancel
                </button>
                <button className="primary-btn" type="submit">
                  <Send size={16} /> Create Notification
                </button>
              </div>
            </form>
          </div>
        )}
      </div>
    </AdminShell>
  );
}
