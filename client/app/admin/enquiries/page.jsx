"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  CalendarDays,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Clock3,
  Download,
  Eye,
  Filter,
  Mail,
  MessageSquareReply,
  MoreVertical,
  Phone,
  RefreshCw,
  RotateCcw,
  Search,
  Settings2,
  ShieldAlert,
  Trash2,
  User,
  X,
  XCircle,
} from "lucide-react";

import AdminShell from "../../../components/AdminShell";
import {
  deleteAdminEnquiry,
  getAdminEnquiryById,
  getAdminEnquiries,
  updateAdminEnquiry,
} from "../../../services/adminEnquiryService";
import "./admin-enquiries.css";

const EMPTY_STATS = {
  total: 0,
  new: 0,
  pending: 0,
  responded: 0,
  closed: 0,
  spam: 0,
};
const EMPTY_FILTERS = {
  businesses: [],
  services: [],
  types: ["Service", "General"],
};
const PAGE_LIMIT = 10;

const normalizeStatus = (value) => {
  if (value === "Contacted") return "Responded";
  if (value === "Completed" || value === "Cancelled") return "Closed";
  return value || "New";
};

const getId = (item) => item?._id || item?.id || "";
const initials = (name) =>
  String(name || "Customer")
    .split(/\s+/)
    .slice(0, 2)
    .map((x) => x[0])
    .join("")
    .toUpperCase();

const formatDate = (value) => {
  if (!value) return "-";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return "-";
  return d.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const formatDateTime = (value) => {
  if (!value) return "-";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return "-";
  return d.toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

const statusClass = (value) =>
  `status-badge ${normalizeStatus(value).toLowerCase()}`;

function StatCard({ icon, tone, label, value, note }) {
  return (
    <div className="eq-stat-card">
      <div className={`eq-stat-icon ${tone}`}>{icon}</div>
      <div className="eq-stat-copy">
        <span>{label}</span>
        <strong>{Number(value || 0).toLocaleString("en-IN")}</strong>
        <small>{note}</small>
      </div>
    </div>
  );
}

export default function AdminEnquiriesPage() {
  const [items, setItems] = useState([]);
  const [stats, setStats] = useState(EMPTY_STATS);
  const [filters, setFilters] = useState(EMPTY_FILTERS);
  const [pagination, setPagination] = useState({
    total: 0,
    page: 1,
    limit: PAGE_LIMIT,
    totalPages: 1,
  });

  const [search, setSearch] = useState("");
  const [business, setBusiness] = useState("all");
  const [type, setType] = useState("all");
  const [status, setStatus] = useState("all");
  const [service, setService] = useState("all");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [activeTab, setActiveTab] = useState("all");

  const [selected, setSelected] = useState([]);
  const [visibleColumns, setVisibleColumns] = useState({
    customer: true,
    business: true,
    type: true,
    subject: true,
    status: true,
    date: true,
    actions: true,
  });
  const [showColumns, setShowColumns] = useState(false);
  const [showMoreFilters, setShowMoreFilters] = useState(false);

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [drawer, setDrawer] = useState(null);
  const [editing, setEditing] = useState(null);
  const [saving, setSaving] = useState(false);
  const [bulkStatus, setBulkStatus] = useState("Pending");

  const loadEnquiries = useCallback(
    async (isRefresh = false) => {
      try {
        if (isRefresh) setRefreshing(true);
        else setLoading(true);
        setError("");
        const result = await getAdminEnquiries({
          search,
          business,
          type,
          status,
          service,
          startDate,
          endDate,
          page: pagination.page,
          limit: pagination.limit,
        });
        setItems(Array.isArray(result?.data) ? result.data : []);
        setStats({ ...EMPTY_STATS, ...(result?.stats || {}) });
        setFilters({ ...EMPTY_FILTERS, ...(result?.filters || {}) });
        setPagination((old) => ({ ...old, ...(result?.pagination || {}) }));
        setSelected([]);
      } catch (err) {
        console.error("Admin enquiries load error:", err);
        setError(err?.message || "Unable to load enquiries.");
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [
      search,
      business,
      type,
      status,
      service,
      startDate,
      endDate,
      pagination.page,
      pagination.limit,
    ],
  );

  useEffect(() => {
    const timer = setTimeout(() => loadEnquiries(), 250);
    return () => clearTimeout(timer);
  }, [loadEnquiries]);

  const tabs = useMemo(
    () => [
      ["all", "All Enquiries", stats.total],
      ["new", "New", stats.new],
      ["pending", "In Progress", stats.pending],
      ["responded", "Replied", stats.responded],
      ["closed", "Closed", stats.closed],
      ["spam", "Spam", stats.spam],
    ],
    [stats],
  );

  const visibleRange = useMemo(() => {
    if (!pagination.total) return "0";
    const start = (pagination.page - 1) * pagination.limit + 1;
    const end = Math.min(pagination.page * pagination.limit, pagination.total);
    return `${start} to ${end} of ${pagination.total.toLocaleString("en-IN")}`;
  }, [pagination]);

  const pageNumbers = useMemo(() => {
    const total = pagination.totalPages || 1;
    const current = pagination.page;
    const set = new Set([1, total, current, current - 1, current + 1]);
    return [...set].filter((n) => n >= 1 && n <= total).sort((a, b) => a - b);
  }, [pagination.page, pagination.totalPages]);

  const changeFilter = (setter) => (e) => {
    setter(e.target.value);
    setPagination((old) => ({ ...old, page: 1 }));
  };

  const selectTab = (tab) => {
    setActiveTab(tab);
    setStatus(tab);
    setPagination((old) => ({ ...old, page: 1 }));
  };

  const resetFilters = () => {
    setSearch("");
    setBusiness("all");
    setType("all");
    setStatus("all");
    setService("all");
    setStartDate("");
    setEndDate("");
    setActiveTab("all");
    setPagination((old) => ({ ...old, page: 1 }));
  };

  const openDrawer = async (item) => {
    try {
      setError("");
      const result = await getAdminEnquiryById(getId(item));
      setDrawer(result?.data || item);
    } catch (err) {
      setError(err?.message || "Unable to open enquiry.");
    }
  };

  const openEdit = (item) => {
    setEditing({
      id: getId(item),
      status: item.status || "New",
      message: item.message || "",
    });
  };

  const saveEdit = async () => {
    if (!editing?.id) return;
    try {
      setSaving(true);
      setError("");
      setSuccess("");
      const result = await updateAdminEnquiry(editing.id, {
        status: editing.status,
        message: editing.message,
      });
      setEditing(null);
      if (drawer && getId(drawer) === editing.id)
        setDrawer(result?.data || drawer);
      setSuccess("Enquiry updated successfully.");
      await loadEnquiries(true);
    } catch (err) {
      setError(err?.message || "Unable to update enquiry.");
    } finally {
      setSaving(false);
    }
  };

  const markSpam = async (item) => {
    try {
      setError("");
      setSuccess("");
      const result = await updateAdminEnquiry(getId(item), { status: "Spam" });
      if (drawer && getId(drawer) === getId(item))
        setDrawer(result?.data || drawer);
      setSuccess("Enquiry marked as spam.");
      await loadEnquiries(true);
    } catch (err) {
      setError(err?.message || "Unable to mark as spam.");
    }
  };

  const deleteItem = async (item) => {
    if (
      !window.confirm(
        `Delete enquiry from ${item.customerName || "this customer"}?`,
      )
    )
      return;
    try {
      setError("");
      setSuccess("");
      await deleteAdminEnquiry(getId(item));
      setSuccess("Enquiry deleted successfully.");
      if (drawer && getId(drawer) === getId(item)) setDrawer(null);
      if (items.length === 1 && pagination.page > 1)
        setPagination((old) => ({ ...old, page: old.page - 1 }));
      else await loadEnquiries(true);
    } catch (err) {
      setError(err?.message || "Unable to delete enquiry.");
    }
  };

  const toggleSelected = (id) =>
    setSelected((old) =>
      old.includes(id) ? old.filter((x) => x !== id) : [...old, id],
    );
  const allPageSelected =
    items.length > 0 && items.every((item) => selected.includes(getId(item)));

  const toggleAll = () => {
    if (allPageSelected)
      setSelected((old) =>
        old.filter((id) => !items.some((item) => getId(item) === id)),
      );
    else setSelected((old) => [...new Set([...old, ...items.map(getId)])]);
  };

  const bulkUpdate = async () => {
    if (!selected.length) return;
    try {
      setSaving(true);
      setError("");
      setSuccess("");
      await Promise.all(
        selected.map((id) => updateAdminEnquiry(id, { status: bulkStatus })),
      );
      setSuccess(`${selected.length} enquiries updated.`);
      setSelected([]);
      await loadEnquiries(true);
    } catch (err) {
      setError(err?.message || "Bulk update failed.");
    } finally {
      setSaving(false);
    }
  };

  const exportCsv = () => {
    const headers = [
      "Enquiry ID",
      "Customer",
      "Email",
      "Phone",
      "Business",
      "Type",
      "Service",
      "Status",
      "Date",
      "Message",
    ];
    const rows = items.map((item) => [
      getId(item),
      item.customerName,
      item.email,
      item.phone,
      item.business?.businessName || "",
      item.type || (item.service ? "Service" : "General"),
      item.service?.serviceName || "General Enquiry",
      normalizeStatus(item.status),
      formatDateTime(item.createdAt),
      item.message || "",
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
    const a = document.createElement("a");
    a.href = url;
    a.download = "bizconnect-enquiries.csv";
    a.click();
    URL.revokeObjectURL(url);
  };

  const visible = (key) => visibleColumns[key];

  return (
    <AdminShell>
      <div className="admin-enquiries-page">
        <div className="eq-topbar">
          <div>
            <div className="eq-breadcrumb">
              <span>Dashboard</span>
              <ChevronRight size={13} />
              <strong>Enquiries</strong>
            </div>
            <h1>Enquiries</h1>
            <p>Manage and monitor all enquiries received on the platform.</p>
          </div>
          <button className="eq-export" type="button" onClick={exportCsv}>
            <Download size={16} /> Export Enquiries
          </button>
        </div>

        {error && (
          <div className="eq-notice error">
            <AlertCircle size={17} />
            <span>{error}</span>
            <button type="button" onClick={() => setError("")}>
              <X size={15} />
            </button>
          </div>
        )}
        {success && (
          <div className="eq-notice success">
            <CheckCircle2 size={17} />
            <span>{success}</span>
            <button type="button" onClick={() => setSuccess("")}>
              <X size={15} />
            </button>
          </div>
        )}

        <div className="eq-stats-grid">
          <StatCard
            icon={<MessageSquareReply size={23} />}
            tone="green"
            label="Total Enquiries"
            value={stats.total}
            note="All enquiries"
          />
          <StatCard
            icon={<Phone size={23} />}
            tone="blue"
            label="New Enquiries"
            value={stats.new}
            note="Awaiting action"
          />
          <StatCard
            icon={<Clock3 size={23} />}
            tone="orange"
            label="In Progress"
            value={stats.pending}
            note="Pending response"
          />
          <StatCard
            icon={<RotateCcw size={23} />}
            tone="green"
            label="Replied"
            value={stats.responded}
            note="Customer contacted"
          />
          <StatCard
            icon={<CheckCircle2 size={23} />}
            tone="purple"
            label="Closed"
            value={stats.closed}
            note="Completed enquiries"
          />
          <StatCard
            icon={<ShieldAlert size={23} />}
            tone="red"
            label="Spam"
            value={stats.spam}
            note="Marked as spam"
          />
        </div>

        <div className="eq-filter-card">
          <div className="eq-filter-row">
            <label className="eq-search">
              <Search size={17} />
              <input
                value={search}
                onChange={changeFilter(setSearch)}
                placeholder="Search by name, email, phone, business..."
              />
            </label>
            <select value={business} onChange={changeFilter(setBusiness)}>
              <option value="all">All Businesses</option>
              {filters.businesses.map((x) => (
                <option key={x._id} value={x._id}>
                  {x.businessName}
                </option>
              ))}
            </select>
            <select value={type} onChange={changeFilter(setType)}>
              <option value="all">All Types</option>
              {filters.types.map((x) => (
                <option key={x} value={String(x).toLowerCase()}>
                  {x}
                </option>
              ))}
            </select>
            <select
              value={status}
              onChange={(e) => {
                setStatus(e.target.value);
                setActiveTab(e.target.value);
                setPagination((old) => ({ ...old, page: 1 }));
              }}
            >
              <option value="all">All Status</option>
              <option value="new">New</option>
              <option value="pending">In Progress</option>
              <option value="responded">Replied</option>
              <option value="closed">Closed</option>
              <option value="spam">Spam</option>
            </select>
            <div className="eq-date-range">
              <CalendarDays size={16} />
              <input
                aria-label="Start date"
                type="date"
                value={startDate}
                onChange={changeFilter(setStartDate)}
              />
              <span>–</span>
              <input
                aria-label="End date"
                type="date"
                value={endDate}
                onChange={changeFilter(setEndDate)}
              />
            </div>
            <button
              className={`eq-filter-btn ${showMoreFilters ? "active" : ""}`}
              type="button"
              onClick={() => setShowMoreFilters((v) => !v)}
            >
              <Filter size={16} /> More Filters
            </button>
            <button className="eq-reset" type="button" onClick={resetFilters}>
              <RotateCcw size={16} /> Reset
            </button>
          </div>
          {showMoreFilters && (
            <div className="eq-more-row">
              <select value={service} onChange={changeFilter(setService)}>
                <option value="all">All Services</option>
                {filters.services.map((x) => (
                  <option key={x._id} value={x._id}>
                    {x.serviceName}
                  </option>
                ))}
              </select>
              <div className="eq-filter-help">
                Type is derived from the current Enquiry schema: enquiries with
                a service are Service; others are General.
              </div>
            </div>
          )}
        </div>

        <div className="eq-table-card">
          <div className="eq-tabs-bar">
            <div className="eq-tabs">
              {tabs.map(([key, label, count]) => (
                <button
                  key={key}
                  type="button"
                  className={activeTab === key ? "active" : ""}
                  onClick={() => selectTab(key)}
                >
                  {label}{" "}
                  <span>({Number(count || 0).toLocaleString("en-IN")})</span>
                </button>
              ))}
            </div>
            <div className="eq-table-tools">
              {selected.length > 0 && (
                <>
                  <select
                    value={bulkStatus}
                    onChange={(e) => setBulkStatus(e.target.value)}
                  >
                    <option>Pending</option>
                    <option>Responded</option>
                    <option>Closed</option>
                    <option>Spam</option>
                  </select>
                  <button
                    type="button"
                    className="eq-bulk"
                    onClick={bulkUpdate}
                    disabled={saving}
                  >
                    Apply
                  </button>
                </>
              )}
              <button
                type="button"
                className="eq-tool"
                onClick={() => setShowColumns((v) => !v)}
              >
                <Settings2 size={15} /> Columns <ChevronDown size={14} />
              </button>
              {showColumns && (
                <div className="eq-columns-popover">
                  {Object.keys(visibleColumns)
                    .filter((x) => x !== "actions")
                    .map((key) => (
                      <label key={key}>
                        <input
                          type="checkbox"
                          checked={visibleColumns[key]}
                          onChange={() =>
                            setVisibleColumns((old) => ({
                              ...old,
                              [key]: !old[key],
                            }))
                          }
                        />{" "}
                        {key[0].toUpperCase() + key.slice(1)}
                      </label>
                    ))}
                </div>
              )}
            </div>
          </div>

          {loading ? (
            <div className="eq-state">
              <RefreshCw className="spin" size={30} />
              <strong>Loading enquiries...</strong>
            </div>
          ) : items.length === 0 ? (
            <div className="eq-state">
              <MessageSquareReply size={38} />
              <strong>No enquiries found</strong>
              <span>Try changing your filters.</span>
            </div>
          ) : (
            <>
              <div className="eq-table-wrap">
                <table className="eq-table">
                  <thead>
                    <tr>
                      <th className="check-col">
                        <input
                          type="checkbox"
                          checked={allPageSelected}
                          onChange={toggleAll}
                        />
                      </th>
                      {visible("customer") && <th>Enquiry ID / From</th>}
                      {visible("business") && <th>Business</th>}
                      {visible("type") && <th>Type</th>}
                      {visible("subject") && <th>Subject / Service</th>}
                      {visible("status") && <th>Status</th>}
                      {visible("date") && <th>Date</th>}
                      {visible("actions") && <th>Actions</th>}
                    </tr>
                  </thead>
                  <tbody>
                    {items.map((item) => {
                      const id = getId(item);
                      const normalized = normalizeStatus(item.status);
                      const typeText =
                        item.type || (item.service ? "Service" : "General");
                      return (
                        <tr key={id}>
                          <td className="check-col">
                            <input
                              type="checkbox"
                              checked={selected.includes(id)}
                              onChange={() => toggleSelected(id)}
                            />
                          </td>
                          {visible("customer") && (
                            <td>
                              <div className="eq-person">
                                <div className="eq-avatar">
                                  {initials(item.customerName)}
                                </div>
                                <div>
                                  <strong>{item.customerName || "-"}</strong>
                                  <span>{item.email || "-"}</span>
                                  <small>{item.phone || "-"}</small>
                                </div>
                              </div>
                              <div className="eq-id">
                                {id
                                  ? `ENQ-${String(id).slice(-6).toUpperCase()}`
                                  : "-"}
                              </div>
                            </td>
                          )}
                          {visible("business") && (
                            <td>
                              <strong>
                                {item.business?.businessName || "-"}
                              </strong>
                              <small>
                                {item.business?.city || item.city || "-"}
                                {item.business?.state
                                  ? `, ${item.business.state}`
                                  : ""}
                              </small>
                            </td>
                          )}
                          {visible("type") && (
                            <td>
                              <span
                                className={`type-pill ${typeText.toLowerCase()}`}
                              >
                                {typeText}
                              </span>
                            </td>
                          )}
                          {visible("subject") && (
                            <td>
                              <strong>
                                {item.service?.serviceName || "General Enquiry"}
                              </strong>
                              <small className="subject-message">
                                {item.message || "No message provided"}
                              </small>
                            </td>
                          )}
                          {visible("status") && (
                            <td>
                              <span className={statusClass(item.status)}>
                                <span />
                                {normalized === "Pending"
                                  ? "In Progress"
                                  : normalized}
                              </span>
                            </td>
                          )}
                          {visible("date") && (
                            <td>
                              <strong>{formatDate(item.createdAt)}</strong>
                              <small>
                                {formatDateTime(item.createdAt).split(
                                  ", ",
                                )[1] || ""}
                              </small>
                            </td>
                          )}
                          {visible("actions") && (
                            <td>
                              <div className="eq-actions">
                                <button
                                  type="button"
                                  title="View"
                                  onClick={() => openDrawer(item)}
                                >
                                  <Eye size={15} />
                                </button>
                                <button
                                  type="button"
                                  title="Reply"
                                  onClick={() =>
                                    item.email &&
                                    (window.location.href = `mailto:${item.email}`)
                                  }
                                >
                                  <MessageSquareReply size={15} />
                                </button>
                                <button
                                  type="button"
                                  title="More"
                                  onClick={() => openEdit(item)}
                                >
                                  <MoreVertical size={15} />
                                </button>
                              </div>
                            </td>
                          )}
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
              <div className="eq-pagination">
                <span>Showing {visibleRange} enquiries</span>
                <div className="eq-page-buttons">
                  <button
                    type="button"
                    disabled={pagination.page <= 1}
                    onClick={() =>
                      setPagination((old) => ({ ...old, page: old.page - 1 }))
                    }
                  >
                    <ChevronLeft size={16} />
                  </button>
                  {pageNumbers.map((n, index) => (
                    <span key={n}>
                      {index > 0 && n !== pageNumbers[index - 1] + 1 ? (
                        <b>...</b>
                      ) : null}
                      <button
                        type="button"
                        className={pagination.page === n ? "current" : ""}
                        onClick={() =>
                          setPagination((old) => ({ ...old, page: n }))
                        }
                      >
                        {n}
                      </button>
                    </span>
                  ))}
                  <button
                    type="button"
                    disabled={pagination.page >= pagination.totalPages}
                    onClick={() =>
                      setPagination((old) => ({ ...old, page: old.page + 1 }))
                    }
                  >
                    <ChevronRight size={16} />
                  </button>
                </div>
                <label>
                  Rows per page{" "}
                  <select
                    value={pagination.limit}
                    onChange={(e) =>
                      setPagination((old) => ({
                        ...old,
                        limit: Number(e.target.value),
                        page: 1,
                      }))
                    }
                  >
                    <option value={10}>10</option>
                    <option value={20}>20</option>
                    <option value={50}>50</option>
                  </select>
                </label>
              </div>
            </>
          )}
        </div>

        {drawer && (
          <aside
            className="eq-drawer-backdrop"
            onMouseDown={() => setDrawer(null)}
          >
            <div className="eq-drawer" onMouseDown={(e) => e.stopPropagation()}>
              <div className="eq-drawer-head">
                <div>
                  <span>Enquiry Details</span>
                  <h2>{drawer.customerName || "Customer Enquiry"}</h2>
                </div>
                <button type="button" onClick={() => setDrawer(null)}>
                  <X size={18} />
                </button>
              </div>
              <div className="eq-drawer-body">
                <div className="eq-drawer-profile">
                  <div className="eq-big-avatar">
                    {initials(drawer.customerName)}
                  </div>
                  <div>
                    <strong>{drawer.customerName || "-"}</strong>
                    <span>{drawer.email || "-"}</span>
                    <span>{drawer.phone || "-"}</span>
                  </div>
                  <span className={statusClass(drawer.status)}>
                    <span />
                    {normalizeStatus(drawer.status) === "Pending"
                      ? "In Progress"
                      : normalizeStatus(drawer.status)}
                  </span>
                </div>
                <div className="eq-detail-list">
                  <div>
                    <span>Business</span>
                    <strong>{drawer.business?.businessName || "-"}</strong>
                  </div>
                  <div>
                    <span>Type</span>
                    <strong>
                      {drawer.type || (drawer.service ? "Service" : "General")}
                    </strong>
                  </div>
                  <div>
                    <span>Subject / Service</span>
                    <strong>
                      {drawer.service?.serviceName || "General Enquiry"}
                    </strong>
                  </div>
                  <div>
                    <span>Enquiry Date</span>
                    <strong>{formatDateTime(drawer.createdAt)}</strong>
                  </div>
                  <div>
                    <span>City</span>
                    <strong>
                      {drawer.city || drawer.business?.city || "-"}
                    </strong>
                  </div>
                  <div className="full">
                    <span>Message</span>
                    <p>{drawer.message || "No message provided."}</p>
                  </div>
                </div>
                <div className="eq-quick">
                  <h3>Quick Actions</h3>
                  <div>
                    <button
                      type="button"
                      onClick={() =>
                        drawer.email &&
                        (window.location.href = `mailto:${drawer.email}`)
                      }
                    >
                      <Mail size={15} /> Reply Now <ArrowRight size={15} />
                    </button>
                    <button type="button" onClick={() => openEdit(drawer)}>
                      <Clock3 size={15} /> Mark In Progress
                    </button>
                    <button
                      type="button"
                      className="danger"
                      onClick={() => markSpam(drawer)}
                    >
                      <ShieldAlert size={15} /> Mark as Spam
                    </button>
                    <button
                      type="button"
                      className="danger"
                      onClick={() => deleteItem(drawer)}
                    >
                      <Trash2 size={15} /> Delete
                    </button>
                  </div>
                </div>
                <div className="eq-contact">
                  <h3>Contact</h3>
                  <a href={drawer.email ? `mailto:${drawer.email}` : "#"}>
                    <Mail size={15} /> {drawer.email || "No email"}
                  </a>
                  <a href={drawer.phone ? `tel:${drawer.phone}` : "#"}>
                    <Phone size={15} /> {drawer.phone || "No phone"}
                  </a>
                </div>
              </div>
            </div>
          </aside>
        )}

        {editing && (
          <div
            className="eq-modal-backdrop"
            onMouseDown={() => !saving && setEditing(null)}
          >
            <div
              className="eq-edit-modal"
              onMouseDown={(e) => e.stopPropagation()}
            >
              <div className="eq-modal-head">
                <div>
                  <span>Manage Enquiry</span>
                  <h2>Update Enquiry</h2>
                </div>
                <button
                  type="button"
                  onClick={() => !saving && setEditing(null)}
                >
                  <X size={18} />
                </button>
              </div>
              <label>
                Status
                <select
                  value={editing.status}
                  onChange={(e) =>
                    setEditing((old) => ({ ...old, status: e.target.value }))
                  }
                  disabled={saving}
                >
                  {["New", "Pending", "Responded", "Closed", "Spam"].map(
                    (x) => (
                      <option key={x}>{x}</option>
                    ),
                  )}
                </select>
              </label>
              <label>
                Message
                <textarea
                  rows={6}
                  value={editing.message}
                  onChange={(e) =>
                    setEditing((old) => ({ ...old, message: e.target.value }))
                  }
                  disabled={saving}
                />
              </label>
              <div className="eq-modal-actions">
                <button
                  type="button"
                  onClick={() => setEditing(null)}
                  disabled={saving}
                >
                  Cancel
                </button>
                <button
                  type="button"
                  className="primary"
                  onClick={saveEdit}
                  disabled={saving}
                >
                  {saving ? "Saving..." : "Save Changes"}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </AdminShell>
  );
}
