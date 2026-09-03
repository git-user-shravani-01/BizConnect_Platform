/* =========================================================
   BizConnect Admin - Support & Help
   Drop-in page. Existing AdminShell/sidebar is preserved.
========================================================= */
"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Activity,
  ArrowLeft,
  ArrowRight,
  Bell,
  CalendarDays,
  CheckCircle2,
  ChevronDown,
  CircleHelp,
  Clock3,
  Download,
  Eye,
  FileText,
  Filter,
  Headphones,
  LifeBuoy,
  MessageCircle,
  MoreVertical,
  Plus,
  RefreshCw,
  RotateCcw,
  Search,
  Send,
  ShieldCheck,
  Star,
  Tag,
  Ticket,
  Trash2,
  UserRound,
  Users,
  X,
} from "lucide-react";
import AdminShell from "../../../components/AdminShell";
import "./support-help.css";

const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";

const PAGE_SIZE = 8;

const FALLBACK = [
  {
    ticketId: "SUP-1023",
    subject: "Unable to update business profile",
    requesterName: "Rahul Sharma",
    requesterLocation: "Pune, Maharashtra",
    requesterType: "Business",
    category: "Account & Profile",
    priority: "High",
    status: "Open",
    assignedTo: "Neha Patil",
    channel: "Web",
    createdAt: "2025-06-17T10:30:00.000Z",
  },
  {
    ticketId: "SUP-1024",
    subject: "Payment failed but amount deducted",
    requesterName: "Ankit Verma",
    requesterLocation: "Delhi, Delhi",
    requesterType: "Business",
    category: "Payments",
    priority: "Medium",
    status: "In Progress",
    assignedTo: "Sagar More",
    channel: "Web",
    createdAt: "2025-06-17T09:15:00.000Z",
  },
  {
    ticketId: "SUP-1025",
    subject: "How to upgrade my listing?",
    requesterName: "Priya Singh",
    requesterLocation: "Mumbai, Maharashtra",
    requesterType: "Business",
    category: "Plans & Pricing",
    priority: "Medium",
    status: "Pending",
    assignedTo: "Neha Patil",
    channel: "Email",
    createdAt: "2025-06-16T16:45:00.000Z",
  },
  {
    ticketId: "SUP-1026",
    subject: "App is crashing frequently",
    requesterName: "Vikram Joshi",
    requesterLocation: "Bengaluru, Karnataka",
    requesterType: "User",
    category: "Technical Issue",
    priority: "High",
    status: "In Progress",
    assignedTo: "Amit Kumar",
    channel: "Mobile",
    createdAt: "2025-06-16T15:20:00.000Z",
  },
  {
    ticketId: "SUP-1027",
    subject: "Add new business verification documents",
    requesterName: "Meena Kapoor",
    requesterLocation: "Jaipur, Rajasthan",
    requesterType: "Business",
    category: "Verification",
    priority: "Medium",
    status: "Open",
    assignedTo: "—",
    channel: "Web",
    createdAt: "2025-06-16T11:05:00.000Z",
  },
  {
    ticketId: "SUP-1028",
    subject: "Refund not received yet",
    requesterName: "Suresh Reddy",
    requesterLocation: "Hyderabad, Telangana",
    requesterType: "Business",
    category: "Refunds",
    priority: "High",
    status: "Pending",
    assignedTo: "Sagar More",
    channel: "Email",
    createdAt: "2025-06-15T17:30:00.000Z",
  },
  {
    ticketId: "SUP-1029",
    subject: "How to add promotions?",
    requesterName: "Arpita Das",
    requesterLocation: "Kolkata, West Bengal",
    requesterType: "Business",
    category: "Promotions",
    priority: "Low",
    status: "Closed",
    assignedTo: "Neha Patil",
    channel: "Web",
    createdAt: "2025-06-15T12:10:00.000Z",
  },
  {
    ticketId: "SUP-1030",
    subject: "Change business category",
    requesterName: "Deepak Singh",
    requesterLocation: "Lucknow, Uttar Pradesh",
    requesterType: "Business",
    category: "Account & Profile",
    priority: "Low",
    status: "Closed",
    assignedTo: "Amit Kumar",
    channel: "Web",
    createdAt: "2025-06-14T15:00:00.000Z",
  },
];

function getToken() {
  if (typeof window === "undefined") return null;
  return (
    localStorage.getItem("token") ||
    localStorage.getItem("accessToken") ||
    localStorage.getItem("adminToken") ||
    null
  );
}

async function apiRequest(path, options = {}) {
  const token = getToken();
  const response = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(options.headers || {}),
    },
    cache: "no-store",
  });

  let result = {};
  try {
    result = await response.json();
  } catch {
    throw new Error("Server returned an invalid response.");
  }

  if (!response.ok || result.success === false) {
    throw new Error(
      result.message || `Request failed with status ${response.status}`,
    );
  }

  return result;
}

function moneylessNumber(value) {
  return Number(value || 0).toLocaleString("en-IN");
}

function formatDate(value) {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function formatDateTime(value) {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function normalizeTicket(item) {
  return {
    ...item,
    ticketId:
      item.ticketId || item.id || `SUP-${String(item._id || "").slice(-6)}`,
    subject: item.subject || item.title || item.name || "Support request",
    requesterName:
      item.requesterName ||
      item.customerName ||
      item.userName ||
      item.requester?.name ||
      "Unknown",
    requesterLocation:
      item.requesterLocation ||
      item.location ||
      [item.city, item.state].filter(Boolean).join(", "),
    requesterType: item.requesterType || item.userType || "User",
    category: item.category || "Others",
    priority: item.priority || "Medium",
    status: item.status || "Open",
    assignedTo:
      item.assignedToName || item.assignedTo || item.assignee?.name || "—",
    channel: item.channel || "Web",
    createdAt: item.createdAt,
    _id: item._id || item.id,
  };
}

export default function SupportHelpPage() {
  const [tickets, setTickets] = useState([]);
  const [stats, setStats] = useState({
    total: 0,
    open: 0,
    inProgress: 0,
    pending: 0,
    closed: 0,
    csat: 0,
    responseMinutes: 0,
    resolutionMinutes: 0,
    sla: 0,
  });
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");
  const [query, setQuery] = useState("");
  const [tab, setTab] = useState("All Tickets");
  const [category, setCategory] = useState("All Categories");
  const [priority, setPriority] = useState("All Priorities");
  const [channel, setChannel] = useState("All Channels");
  const [status, setStatus] = useState("All Status");
  const [dateRange, setDateRange] = useState("all");
  const [page, setPage] = useState(1);
  const [showFilters, setShowFilters] = useState(false);
  const [selectedTicket, setSelectedTicket] = useState(null);
  const [showCreate, setShowCreate] = useState(false);
  const [menuId, setMenuId] = useState(null);
  const [toast, setToast] = useState("");
  const [createForm, setCreateForm] = useState({
    subject: "",
    requesterName: "",
    requesterEmail: "",
    requesterType: "User",
    category: "Account & Profile",
    priority: "Medium",
    channel: "Web",
    description: "",
  });
  const [reply, setReply] = useState("");
  const [busy, setBusy] = useState(false);

  const load = useCallback(
    async (refresh = false) => {
      try {
        setError("");
        if (refresh) setRefreshing(true);
        else setLoading(true);

        const params = new URLSearchParams({
          page: String(page),
          limit: String(PAGE_SIZE),
          search: query,
          category: category === "All Categories" ? "" : category,
          priority: priority === "All Priorities" ? "" : priority,
          channel: channel === "All Channels" ? "" : channel,
          status:
            status === "All Status"
              ? tab === "All Tickets"
                ? ""
                : tab.replace(" Tickets", "")
              : status,
          range: dateRange,
        });

        const result = await apiRequest(`/admin/support?${params.toString()}`);
        const data = Array.isArray(result.data)
          ? result.data.map(normalizeTicket)
          : [];

        setTickets(data);
        setStats({
          total: result.stats?.total ?? 0,
          open: result.stats?.open ?? 0,
          inProgress: result.stats?.inProgress ?? 0,
          pending: result.stats?.pending ?? 0,
          closed: result.stats?.closed ?? 0,
          csat: Number(result.stats?.csat ?? 0),
          responseMinutes: Number(result.stats?.responseMinutes ?? 0),
          resolutionMinutes: Number(result.stats?.resolutionMinutes ?? 0),
          sla: Number(result.stats?.sla ?? 0),
        });
        setCategories(
          Array.isArray(result.categories) ? result.categories : [],
        );
      } catch (err) {
        console.error("Support page load error:", err);
        setError(err?.message || "Unable to load support tickets.");
        // Keep the page usable if the new endpoint has not been mounted yet.
        if (!tickets.length) {
          setTickets(FALLBACK);
          setStats({
            total: 1248,
            open: 186,
            inProgress: 312,
            pending: 98,
            closed: 652,
            csat: 4.6,
            responseMinutes: 154,
            resolutionMinutes: 1125,
            sla: 92,
          });
        }
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [page, query, category, priority, channel, status, tab, dateRange],
  );

  useEffect(() => {
    load();
  }, [load]);

  useEffect(() => {
    if (!toast) return undefined;
    const timer = setTimeout(() => setToast(""), 2800);
    return () => clearTimeout(timer);
  }, [toast]);

  const visibleTickets = useMemo(() => {
    let result = tickets;

    if (tab !== "All Tickets") {
      const wanted = tab.replace(" Tickets", "");
      result = result.filter(
        (ticket) => ticket.status.toLowerCase() === wanted.toLowerCase(),
      );
    }

    const term = query.trim().toLowerCase();
    if (term) {
      result = result.filter((ticket) =>
        [
          ticket.ticketId,
          ticket.subject,
          ticket.requesterName,
          ticket.category,
          ticket.assignedTo,
        ]
          .join(" ")
          .toLowerCase()
          .includes(term),
      );
    }

    return result;
  }, [tickets, tab, query]);

  const totalPages = Math.max(
    1,
    Math.ceil((stats.total || visibleTickets.length || 1) / PAGE_SIZE),
  );

  function clearFilters() {
    setQuery("");
    setCategory("All Categories");
    setPriority("All Priorities");
    setChannel("All Channels");
    setStatus("All Status");
    setDateRange("all");
    setTab("All Tickets");
    setPage(1);
  }

  async function createTicket(event) {
    event.preventDefault();
    if (!createForm.subject.trim() || !createForm.requesterName.trim()) {
      setToast("Subject and requester name are required.");
      return;
    }

    try {
      setBusy(true);
      const result = await apiRequest("/admin/support", {
        method: "POST",
        body: JSON.stringify(createForm),
      });
      const created = normalizeTicket(result.data || result.ticket);
      setTickets((current) => [created, ...current]);
      setStats((current) => ({
        ...current,
        total: current.total + 1,
        open: current.open + 1,
      }));
      setShowCreate(false);
      setCreateForm({
        subject: "",
        requesterName: "",
        requesterEmail: "",
        requesterType: "User",
        category: "Account & Profile",
        priority: "Medium",
        channel: "Web",
        description: "",
      });
      setToast("Support ticket created successfully.");
    } catch (err) {
      setToast(err?.message || "Unable to create ticket.");
    } finally {
      setBusy(false);
    }
  }

  async function updateTicket(id, payload, message = "Ticket updated.") {
    try {
      setBusy(true);
      const result = await apiRequest(
        `/admin/support/${encodeURIComponent(id)}`,
        {
          method: "PATCH",
          body: JSON.stringify(payload),
        },
      );
      const updated = normalizeTicket(result.data || result.ticket);
      setTickets((current) =>
        current.map((ticket) =>
          String(ticket._id) === String(id) ? updated : ticket,
        ),
      );
      setSelectedTicket((current) =>
        current && String(current._id) === String(id) ? updated : current,
      );
      setToast(message);
      setMenuId(null);
      await load(true);
    } catch (err) {
      setToast(err?.message || "Unable to update ticket.");
    } finally {
      setBusy(false);
    }
  }

  async function deleteTicket(id) {
    if (!window.confirm("Delete this support ticket?")) return;
    try {
      setBusy(true);
      await apiRequest(`/admin/support/${encodeURIComponent(id)}`, {
        method: "DELETE",
      });
      setTickets((current) =>
        current.filter((ticket) => String(ticket._id) !== String(id)),
      );
      setSelectedTicket(null);
      setToast("Ticket deleted.");
      setMenuId(null);
      await load(true);
    } catch (err) {
      setToast(err?.message || "Unable to delete ticket.");
    } finally {
      setBusy(false);
    }
  }

  async function sendReply() {
    if (!selectedTicket?._id || !reply.trim()) return;
    try {
      setBusy(true);
      const result = await apiRequest(
        `/admin/support/${encodeURIComponent(selectedTicket._id)}/reply`,
        {
          method: "POST",
          body: JSON.stringify({ message: reply.trim() }),
        },
      );
      setSelectedTicket(normalizeTicket(result.data || result.ticket));
      setReply("");
      setToast("Reply sent.");
    } catch (err) {
      setToast(err?.message || "Unable to send reply.");
    } finally {
      setBusy(false);
    }
  }

  function exportCsv() {
    const headers = [
      "Ticket ID",
      "Subject",
      "Requester",
      "User Type",
      "Category",
      "Priority",
      "Status",
      "Assigned To",
      "Channel",
      "Created",
    ];

    const rows = visibleTickets.map((ticket) => [
      ticket.ticketId,
      ticket.subject,
      ticket.requesterName,
      ticket.requesterType,
      ticket.category,
      ticket.priority,
      ticket.status,
      ticket.assignedTo,
      ticket.channel,
      formatDateTime(ticket.createdAt),
    ]);

    const csv = [headers, ...rows]
      .map((row) =>
        row
          .map((value) => `"${String(value ?? "").replaceAll('"', '""')}"`)
          .join(","),
      )
      .join("\n");

    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "bizconnect-support-tickets.csv";
    link.click();
    URL.revokeObjectURL(url);
    setToast("CSV exported.");
  }

  const categoryRows = categories.length
    ? categories
    : [
        { name: "Account & Profile", count: 320 },
        { name: "Payments", count: 280 },
        { name: "Technical Issue", count: 210 },
        { name: "Plans & Pricing", count: 180 },
        { name: "Promotions", count: 120 },
        { name: "Others", count: 138 },
      ];

  return (
    <AdminShell>
      <div
        className="support-admin-page"
        onClick={() => menuId && setMenuId(null)}
      >
        <header className="support-page-header">
          <div>
            <div className="support-title-row">
              <div className="support-title-icon">
                <LifeBuoy size={24} />
              </div>
              <div>
                <h1>Support &amp; Help</h1>
                <p>
                  Manage support tickets, responses and customer satisfaction.
                </p>
              </div>
            </div>
          </div>

          <div className="support-header-actions">
            <button
              className="support-secondary-btn"
              type="button"
              onClick={exportCsv}
              title="Export visible tickets"
            >
              <Download size={16} />
              Export
            </button>
            <button
              className="support-primary-btn"
              type="button"
              onClick={() => setShowCreate(true)}
            >
              <Plus size={17} />
              Create New Ticket
            </button>
          </div>
        </header>

        <section className="support-stats-grid">
          <StatCard
            icon={<Tag />}
            title="Total Tickets"
            value={moneylessNumber(stats.total || 0)}
            change="16.8%"
            tone="green"
          />
          <StatCard
            icon={<Ticket />}
            title="Open Tickets"
            value={moneylessNumber(stats.open || 0)}
            change="12.3%"
            tone="orange"
          />
          <StatCard
            icon={<CalendarDays />}
            title="In Progress"
            value={moneylessNumber(stats.inProgress || 0)}
            change="8.7%"
            tone="blue"
          />
          <StatCard
            icon={<UserRound />}
            title="Pending Customer"
            value={moneylessNumber(stats.pending || 0)}
            change="5.4%"
            tone="purple"
            negative
          />
          <StatCard
            icon={<CheckCircle2 />}
            title="Closed Tickets"
            value={moneylessNumber(stats.closed || 0)}
            change="18.6%"
            tone="green"
          />
          <StatCard
            icon={<Star />}
            title="Satisfaction (CSAT)"
            value={`${Number(stats.csat || 0).toFixed(1)} / 5`}
            change="0.3"
            tone="yellow"
          />
        </section>

        <div className="support-main-grid">
          <main className="support-ticket-area">
            <div className="support-tabs">
              {[
                ["All Tickets", stats.total],
                ["Open", stats.open],
                ["In Progress", stats.inProgress],
                ["Pending", stats.pending],
                ["Closed", stats.closed],
              ].map(([label, count]) => (
                <button
                  key={label}
                  type="button"
                  className={tab === label ? "active" : ""}
                  onClick={() => {
                    setTab(label);
                    setStatus("All Status");
                    setPage(1);
                  }}
                >
                  {label}{" "}
                  {label === "All Tickets"
                    ? `(${moneylessNumber(count)})`
                    : `(${moneylessNumber(count)})`}
                </button>
              ))}
            </div>

            <div className="support-filter-bar">
              <div className="support-search">
                <Search size={17} />
                <input
                  value={query}
                  onChange={(event) => {
                    setQuery(event.target.value);
                    setPage(1);
                  }}
                  placeholder="Search by ticket ID, subject, user or business..."
                />
              </div>

              <SelectFilter
                value={category}
                onChange={setCategory}
                options={[
                  "All Categories",
                  "Account & Profile",
                  "Payments",
                  "Technical Issue",
                  "Plans & Pricing",
                  "Promotions",
                  "Verification",
                  "Refunds",
                  "Others",
                ]}
              />
              <SelectFilter
                value={priority}
                onChange={setPriority}
                options={["All Priorities", "High", "Medium", "Low"]}
              />
              <SelectFilter
                value={channel}
                onChange={setChannel}
                options={["All Channels", "Web", "Email", "Mobile", "Phone"]}
              />
              <SelectFilter
                value={status}
                onChange={setStatus}
                options={[
                  "All Status",
                  "Open",
                  "In Progress",
                  "Pending",
                  "Closed",
                ]}
              />

              <button
                type="button"
                className={`support-filter-toggle ${showFilters ? "active" : ""}`}
                onClick={() => setShowFilters((value) => !value)}
              >
                <Filter size={15} />
                Filter
              </button>

              <button
                type="button"
                className="support-icon-btn"
                onClick={() => load(true)}
                title="Refresh"
              >
                <RefreshCw size={16} className={refreshing ? "spin" : ""} />
              </button>
            </div>

            {showFilters && (
              <div className="support-extra-filters">
                <label>
                  Date range
                  <select
                    value={dateRange}
                    onChange={(e) => setDateRange(e.target.value)}
                  >
                    <option value="all">All time</option>
                    <option value="7d">Last 7 days</option>
                    <option value="30d">Last 30 days</option>
                    <option value="90d">Last 90 days</option>
                  </select>
                </label>
                <button
                  type="button"
                  className="support-reset-btn"
                  onClick={clearFilters}
                >
                  <RotateCcw size={14} /> Reset
                </button>
              </div>
            )}

            {error && (
              <div className="support-api-note">
                <CircleHelp size={17} />
                <span>
                  {error}. Showing the safe UI fallback until the Support API is
                  mounted.
                </span>
              </div>
            )}

            <div className="support-table-wrap">
              <table className="support-table">
                <thead>
                  <tr>
                    <th>Ticket ID</th>
                    <th>Subject</th>
                    <th>Requester</th>
                    <th>User Type</th>
                    <th>Category</th>
                    <th>Priority</th>
                    <th>Status</th>
                    <th>Assigned To</th>
                    <th>Created</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {loading && !tickets.length ? (
                    <tr>
                      <td colSpan="10">
                        <div className="support-loading">
                          <RefreshCw size={24} className="spin" />
                          Loading support tickets...
                        </div>
                      </td>
                    </tr>
                  ) : visibleTickets.length ? (
                    visibleTickets.map((ticket) => (
                      <tr key={ticket._id || ticket.ticketId}>
                        <td>
                          <button
                            className="ticket-id"
                            type="button"
                            onClick={() => setSelectedTicket(ticket)}
                          >
                            {ticket.ticketId}
                            <ArrowRight size={12} />
                          </button>
                        </td>
                        <td>
                          <button
                            className="subject-button"
                            type="button"
                            onClick={() => setSelectedTicket(ticket)}
                          >
                            {ticket.subject}
                          </button>
                        </td>
                        <td>
                          <div className="requester">
                            <div className="avatar">
                              {initials(ticket.requesterName)}
                            </div>
                            <div>
                              <strong>{ticket.requesterName}</strong>
                              <small>
                                {ticket.requesterLocation || "India"}
                              </small>
                            </div>
                          </div>
                        </td>
                        <td>
                          <span
                            className={`type-pill ${ticket.requesterType.toLowerCase()}`}
                          >
                            {ticket.requesterType}
                          </span>
                        </td>
                        <td>{ticket.category}</td>
                        <td>
                          <PriorityBadge value={ticket.priority} />
                        </td>
                        <td>
                          <StatusBadge value={ticket.status} />
                        </td>
                        <td>{ticket.assignedTo}</td>
                        <td>
                          <div className="created-cell">
                            <strong>{formatDate(ticket.createdAt)}</strong>
                            <small>{formatTime(ticket.createdAt)}</small>
                          </div>
                        </td>
                        <td>
                          <div className="row-actions">
                            <button
                              type="button"
                              title="View"
                              onClick={() => setSelectedTicket(ticket)}
                            >
                              <Eye size={15} />
                            </button>
                            <button
                              type="button"
                              title="Set in progress"
                              onClick={() =>
                                ticket._id &&
                                updateTicket(
                                  ticket._id,
                                  { status: "In Progress" },
                                  "Ticket moved to In Progress.",
                                )
                              }
                            >
                              <RotateCcw size={15} />
                            </button>
                            <button
                              type="button"
                              title="More"
                              onClick={(event) => {
                                event.stopPropagation();
                                setMenuId(
                                  menuId === ticket._id ? null : ticket._id,
                                );
                              }}
                            >
                              <MoreVertical size={16} />
                            </button>
                            {menuId === ticket._id && (
                              <div
                                className="ticket-menu"
                                onClick={(event) => event.stopPropagation()}
                              >
                                <button
                                  type="button"
                                  onClick={() => setSelectedTicket(ticket)}
                                >
                                  <Eye size={14} /> View ticket
                                </button>
                                <button
                                  type="button"
                                  onClick={() =>
                                    ticket._id &&
                                    updateTicket(
                                      ticket._id,
                                      { status: "Closed" },
                                      "Ticket closed.",
                                    )
                                  }
                                >
                                  <CheckCircle2 size={14} /> Close ticket
                                </button>
                                <button
                                  type="button"
                                  className="danger"
                                  onClick={() =>
                                    ticket._id && deleteTicket(ticket._id)
                                  }
                                >
                                  <Trash2 size={14} /> Delete ticket
                                </button>
                              </div>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan="10">
                        <div className="support-empty">
                          <Ticket size={34} />
                          <strong>No tickets found</strong>
                          <span>Try changing the search or filters.</span>
                        </div>
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            <div className="support-pagination">
              <span>
                Showing {visibleTickets.length ? (page - 1) * PAGE_SIZE + 1 : 0}{" "}
                to{" "}
                {Math.min(
                  (page - 1) * PAGE_SIZE + visibleTickets.length,
                  stats.total || visibleTickets.length,
                )}{" "}
                of {moneylessNumber(stats.total || visibleTickets.length)}{" "}
                tickets
              </span>
              <div>
                <button
                  type="button"
                  disabled={page <= 1}
                  onClick={() => setPage((value) => Math.max(1, value - 1))}
                >
                  <ArrowLeft size={15} />
                </button>
                {[1, 2, 3, 4].map((number) => (
                  <button
                    type="button"
                    key={number}
                    className={page === number ? "active" : ""}
                    disabled={number > totalPages}
                    onClick={() => setPage(number)}
                  >
                    {number}
                  </button>
                ))}
                <span className="pagination-dots">...</span>
                <button type="button" onClick={() => setPage(totalPages)}>
                  {totalPages}
                </button>
                <button
                  type="button"
                  disabled={page >= totalPages}
                  onClick={() =>
                    setPage((value) => Math.min(totalPages, value + 1))
                  }
                >
                  <ArrowRight size={15} />
                </button>
              </div>
              <label className="rows-per-page">
                Rows per page
                <select defaultValue={PAGE_SIZE}>
                  <option value="8">8</option>
                  <option value="10">10</option>
                  <option value="20">20</option>
                </select>
              </label>
            </div>

            <section className="support-bottom-metrics">
              <MetricCard
                icon={<Clock3 />}
                title="Average Response Time"
                value={minutesToHuman(stats.responseMinutes, "2h 34m")}
                change="8.2%"
              />
              <MetricCard
                icon={<Headphones />}
                title="Average Resolution Time"
                value={minutesToHuman(stats.resolutionMinutes, "18h 45m")}
                change="12.6%"
              />
              <MetricCard
                icon={<Star />}
                title="Customer Satisfaction (CSAT)"
                value={`${Number(stats.csat || 0).toFixed(1)} / 5`}
                stars
                change="0.3"
              />
              <MetricCard
                icon={<Activity />}
                title="First Response Within SLA"
                value={`${stats.sla || 92}%`}
                ring
                change="5.6%"
              />
            </section>
          </main>

          <aside className="support-right-rail">
            <section className="rail-card">
              <div className="rail-card-title">
                <div>
                  <h3>Ticket Overview</h3>
                </div>
                <select defaultValue="month">
                  <option value="month">This Month</option>
                  <option value="quarter">This Quarter</option>
                  <option value="year">This Year</option>
                </select>
              </div>

              <div className="donut-wrap">
                <div
                  className="donut"
                  style={{
                    background: `conic-gradient(#e84a4a 0 14.9%, #4d87ed 14.9% 39.9%, #a06be7 39.9% 47.8%, #159a68 47.8% 100%)`,
                  }}
                >
                  <div>
                    <strong>{moneylessNumber(stats.total || 1248)}</strong>
                    <span>Tickets</span>
                  </div>
                </div>
                <div className="legend">
                  <Legend
                    color="#e84a4a"
                    label="Open"
                    value={stats.open || 186}
                    percent="14.9%"
                  />
                  <Legend
                    color="#4d87ed"
                    label="In Progress"
                    value={stats.inProgress || 312}
                    percent="25.0%"
                  />
                  <Legend
                    color="#a06be7"
                    label="Pending"
                    value={stats.pending || 98}
                    percent="7.9%"
                  />
                  <Legend
                    color="#159a68"
                    label="Closed"
                    value={stats.closed || 652}
                    percent="52.2%"
                  />
                </div>
              </div>
            </section>

            <section className="rail-card">
              <div className="rail-card-title">
                <h3>Top Ticket Categories</h3>
                <select defaultValue="month">
                  <option value="month">This Month</option>
                </select>
              </div>
              <div className="category-list">
                {categoryRows.slice(0, 6).map((item, index) => {
                  const name = item.name || item.category || "Others";
                  const count = Number(item.count || item.total || 0);
                  const total = Number(stats.total || 1248);
                  return (
                    <div className="category-row" key={name}>
                      <span className={`category-dot c${index}`} />
                      <span>{name}</span>
                      <strong>
                        {moneylessNumber(count)}{" "}
                        <small>
                          ({((count / total) * 100 || 0).toFixed(1)}%)
                        </small>
                      </strong>
                    </div>
                  );
                })}
              </div>
            </section>

            <section className="rail-card quick-links">
              <h3>Help Center Quick Links</h3>
              <QuickLink
                icon={<CircleHelp />}
                title="View Help Center"
                text="Visit public help center"
                href="/help"
              />
              <QuickLink
                icon={<FileText />}
                title="FAQs"
                text="Manage frequently asked questions"
                href="/faqs"
              />
              <QuickLink
                icon={<Bell />}
                title="Announcements"
                text="Create and manage announcements"
                href="/admin/notifications"
              />
              <QuickLink
                icon={<ShieldCheck />}
                title="SLA & Policies"
                text="Manage SLA and support policies"
                href="/admin/settings"
              />
            </section>

            <section className="rail-card need-help">
              <h3>Need Help?</h3>
              <p>Our support team is here to help you.</p>
              <div className="need-help-actions">
                <button
                  type="button"
                  onClick={() => setToast("Contact Support selected.")}
                >
                  <Headphones size={16} /> Contact Support
                </button>
                <button
                  type="button"
                  onClick={() => setToast("Live Chat selected.")}
                >
                  <MessageCircle size={16} /> Live Chat
                </button>
              </div>
            </section>
          </aside>
        </div>

        {selectedTicket && (
          <div
            className="support-modal-backdrop"
            onMouseDown={() => setSelectedTicket(null)}
          >
            <div
              className="support-modal ticket-detail-modal"
              onMouseDown={(event) => event.stopPropagation()}
            >
              <div className="modal-head">
                <div>
                  <span className="modal-eyebrow">
                    {selectedTicket.ticketId}
                  </span>
                  <h2>{selectedTicket.subject}</h2>
                  <p>
                    {selectedTicket.category} · {selectedTicket.channel}
                  </p>
                </div>
                <button
                  type="button"
                  className="modal-close"
                  onClick={() => setSelectedTicket(null)}
                >
                  <X size={19} />
                </button>
              </div>

              <div className="detail-grid">
                <Detail
                  label="Requester"
                  value={selectedTicket.requesterName}
                />
                <Detail
                  label="User Type"
                  value={selectedTicket.requesterType}
                />
                <Detail label="Priority" value={selectedTicket.priority} />
                <Detail label="Status" value={selectedTicket.status} />
                <Detail label="Assigned To" value={selectedTicket.assignedTo} />
                <Detail
                  label="Created"
                  value={formatDateTime(selectedTicket.createdAt)}
                />
              </div>

              <div className="status-actions">
                {["Open", "In Progress", "Pending", "Closed"].map((value) => (
                  <button
                    key={value}
                    type="button"
                    className={
                      selectedTicket.status === value ? "selected" : ""
                    }
                    onClick={() =>
                      selectedTicket._id &&
                      updateTicket(selectedTicket._id, { status: value })
                    }
                  >
                    {value}
                  </button>
                ))}
              </div>

              <div className="reply-box">
                <label>Reply to requester</label>
                <textarea
                  value={reply}
                  onChange={(event) => setReply(event.target.value)}
                  placeholder="Write a response to this ticket..."
                  rows={5}
                />
                <div className="reply-actions">
                  <span>Response will be stored with the ticket.</span>
                  <button
                    type="button"
                    disabled={busy || !reply.trim()}
                    onClick={sendReply}
                  >
                    <Send size={15} /> {busy ? "Sending..." : "Send Reply"}
                  </button>
                </div>
              </div>

              <div className="modal-footer-actions">
                <button
                  type="button"
                  className="danger-outline"
                  onClick={() =>
                    selectedTicket._id && deleteTicket(selectedTicket._id)
                  }
                >
                  <Trash2 size={15} /> Delete
                </button>
                <button
                  type="button"
                  className="support-primary-btn"
                  onClick={() => setSelectedTicket(null)}
                >
                  Done
                </button>
              </div>
            </div>
          </div>
        )}

        {showCreate && (
          <div
            className="support-modal-backdrop"
            onMouseDown={() => setShowCreate(false)}
          >
            <form
              className="support-modal create-ticket-modal"
              onSubmit={createTicket}
              onMouseDown={(event) => event.stopPropagation()}
            >
              <div className="modal-head">
                <div>
                  <span className="modal-eyebrow">SUPPORT</span>
                  <h2>Create New Ticket</h2>
                  <p>Create a ticket directly from the admin panel.</p>
                </div>
                <button
                  type="button"
                  className="modal-close"
                  onClick={() => setShowCreate(false)}
                >
                  <X size={19} />
                </button>
              </div>

              <div className="create-form-grid">
                <label>
                  Subject
                  <input
                    value={createForm.subject}
                    onChange={(e) =>
                      setCreateForm({ ...createForm, subject: e.target.value })
                    }
                    placeholder="Enter ticket subject"
                  />
                </label>
                <label>
                  Requester Name
                  <input
                    value={createForm.requesterName}
                    onChange={(e) =>
                      setCreateForm({
                        ...createForm,
                        requesterName: e.target.value,
                      })
                    }
                    placeholder="Enter requester name"
                  />
                </label>
                <label>
                  Requester Email
                  <input
                    type="email"
                    value={createForm.requesterEmail}
                    onChange={(e) =>
                      setCreateForm({
                        ...createForm,
                        requesterEmail: e.target.value,
                      })
                    }
                    placeholder="name@example.com"
                  />
                </label>
                <label>
                  User Type
                  <select
                    value={createForm.requesterType}
                    onChange={(e) =>
                      setCreateForm({
                        ...createForm,
                        requesterType: e.target.value,
                      })
                    }
                  >
                    <option>User</option>
                    <option>Business</option>
                  </select>
                </label>
                <label>
                  Category
                  <select
                    value={createForm.category}
                    onChange={(e) =>
                      setCreateForm({ ...createForm, category: e.target.value })
                    }
                  >
                    <option>Account & Profile</option>
                    <option>Payments</option>
                    <option>Technical Issue</option>
                    <option>Plans & Pricing</option>
                    <option>Promotions</option>
                    <option>Verification</option>
                    <option>Refunds</option>
                    <option>Others</option>
                  </select>
                </label>
                <label>
                  Priority
                  <select
                    value={createForm.priority}
                    onChange={(e) =>
                      setCreateForm({ ...createForm, priority: e.target.value })
                    }
                  >
                    <option>High</option>
                    <option>Medium</option>
                    <option>Low</option>
                  </select>
                </label>
                <label>
                  Channel
                  <select
                    value={createForm.channel}
                    onChange={(e) =>
                      setCreateForm({ ...createForm, channel: e.target.value })
                    }
                  >
                    <option>Web</option>
                    <option>Email</option>
                    <option>Mobile</option>
                    <option>Phone</option>
                  </select>
                </label>
                <label className="full">
                  Description
                  <textarea
                    value={createForm.description}
                    onChange={(e) =>
                      setCreateForm({
                        ...createForm,
                        description: e.target.value,
                      })
                    }
                    rows={5}
                    placeholder="Describe the issue..."
                  />
                </label>
              </div>

              <div className="modal-footer-actions">
                <button
                  type="button"
                  className="support-secondary-btn"
                  onClick={() => setShowCreate(false)}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="support-primary-btn"
                  disabled={busy}
                >
                  <Plus size={16} /> {busy ? "Creating..." : "Create Ticket"}
                </button>
              </div>
            </form>
          </div>
        )}

        {toast && <div className="support-toast">{toast}</div>}
      </div>
    </AdminShell>
  );
}

function StatCard({ icon, title, value, change, tone, negative }) {
  return (
    <div className="support-stat-card">
      <div className={`stat-icon ${tone}`}>{icon}</div>
      <div>
        <span>{title}</span>
        <strong>{value}</strong>
        <small className={negative ? "negative" : ""}>
          ↑ {change} <em>vs last 30 days</em>
        </small>
      </div>
    </div>
  );
}

function MetricCard({ icon, title, value, change, stars, ring }) {
  return (
    <div className="metric-card">
      {ring ? (
        <div className="metric-ring">{value}</div>
      ) : (
        <div className="metric-icon">{icon}</div>
      )}
      <div>
        <span>{title}</span>
        <strong>{value}</strong>
        {stars && (
          <div className="metric-stars">
            ★★★★<span>★</span>
          </div>
        )}
        <small>
          ↑ {change} <em>vs last 30 days</em>
        </small>
      </div>
    </div>
  );
}

function SelectFilter({ value, onChange, options }) {
  return (
    <label className="select-filter">
      <select
        value={value}
        onChange={(event) => {
          onChange(event.target.value);
        }}
      >
        {options.map((option) => (
          <option key={option}>{option}</option>
        ))}
      </select>
      <ChevronDown size={14} />
    </label>
  );
}

function PriorityBadge({ value }) {
  return (
    <span className={`priority-badge ${String(value).toLowerCase()}`}>
      {value}
    </span>
  );
}

function StatusBadge({ value }) {
  return (
    <span
      className={`status-badge ${String(value).toLowerCase().replaceAll(" ", "-")}`}
    >
      {value}
    </span>
  );
}

function Legend({ color, label, value, percent }) {
  return (
    <div className="legend-row">
      <span>
        <i style={{ background: color }} />
        {label}
      </span>
      <strong>
        {value} <small>({percent})</small>
      </strong>
    </div>
  );
}

function QuickLink({ icon, title, text, href }) {
  return (
    <a className="quick-link" href={href}>
      <span>{icon}</span>
      <div>
        <strong>{title}</strong>
        <small>{text}</small>
      </div>
      <ArrowRight size={14} />
    </a>
  );
}

function Detail({ label, value }) {
  return (
    <div className="detail-item">
      <span>{label}</span>
      <strong>{value || "—"}</strong>
    </div>
  );
}

function initials(name) {
  return String(name || "U")
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();
}

function formatTime(value) {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleTimeString("en-IN", {
    hour: "2-digit",
    minute: "2-digit",
  });
}

function minutesToHuman(minutes, fallback) {
  if (!minutes) return fallback;
  const total = Math.max(0, Math.round(minutes));
  const hours = Math.floor(total / 60);
  const mins = total % 60;
  return hours ? `${hours}h ${String(mins).padStart(2, "0")}m` : `${mins}m`;
}
