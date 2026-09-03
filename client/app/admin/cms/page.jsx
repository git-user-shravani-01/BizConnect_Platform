"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Copy,
  Edit3,
  Eye,
  FileText,
  Filter,
  MoreVertical,
  Plus,
  RefreshCw,
  Search,
  Trash2,
  UserRound,
  X,
} from "lucide-react";

import AdminShell from "../../../components/AdminShell";
import {
  createCMSPage,
  deleteCMSPage,
  duplicateCMSPage,
  getCMSPageById,
  getCMSPages,
  toggleCMSPageStatus,
  updateCMSPage,
} from "../../../services/adminCMSService";

import "./cms.css";

const EMPTY_FORM = {
  title: "",
  slug: "",
  category: "Company",
  status: "Draft",
  description: "",
  content: "",
};

function fmtDate(value) {
  if (!value) return "—";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return String(value);
  return d.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function fmtTime(value) {
  if (!value) return "";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return "";
  return d.toLocaleTimeString("en-IN", {
    hour: "2-digit",
    minute: "2-digit",
  });
}

function statusClass(status) {
  return String(status || "").toLowerCase();
}

export default function CMSManagementPage() {
  const [data, setData] = useState(null);
  const [selected, setSelected] = useState(null);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [category, setCategory] = useState("");
  const [createdBy, setCreatedBy] = useState("");
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    try {
      setLoading(true);
      setError("");
      const result = await getCMSPages({
        page,
        limit: 10,
        search,
        status,
        category,
        createdBy,
      });
      setData(result.data);
      if (!selected && result.data.pages?.[0])
        setSelected(result.data.pages[0]);
    } catch (e) {
      setError(e.message || "Unable to load CMS data");
    } finally {
      setLoading(false);
    }
  }, [page, search, status, category, createdBy, selected]);

  useEffect(() => {
    const timer = setTimeout(load, 180);
    return () => clearTimeout(timer);
  }, [load]);

  const pages = data?.pages || [];
  const stats = data?.stats || {};
  const filters = data?.filters || {};
  const pagination = data?.pagination || { page: 1, totalPages: 1, total: 0 };

  const showingFrom = pagination.total ? (pagination.page - 1) * 10 + 1 : 0;
  const showingTo = Math.min(pagination.page * 10, pagination.total || 0);

  const selectedFresh = useMemo(
    () =>
      pages.find((p) => String(p._id) === String(selected?._id)) || selected,
    [pages, selected],
  );

  async function openDetails(item) {
    try {
      setSelected(item);
      const result = await getCMSPageById(item._id);
      setSelected(result.data);
    } catch (e) {
      setError(e.message);
    }
  }

  function openCreate() {
    setEditing(null);
    setForm(EMPTY_FORM);
    setFormOpen(true);
  }

  function openEdit(item) {
    setEditing(item);
    setForm({
      title: item.title || "",
      slug: item.slug || "",
      category: item.category || "Company",
      status: item.status || "Draft",
      description: item.description || "",
      content: item.content || "",
    });
    setFormOpen(true);
  }

  async function saveForm(e) {
    e.preventDefault();
    try {
      setSaving(true);
      if (editing) {
        const result = await updateCMSPage(editing._id, form);
        setSelected(result.data);
      } else {
        const result = await createCMSPage(form);
        setSelected(result.data);
      }
      setFormOpen(false);
      await load();
    } catch (e) {
      setError(e.message);
    } finally {
      setSaving(false);
    }
  }

  async function toggle(item) {
    try {
      const result = await toggleCMSPageStatus(item._id);
      setSelected(result.data);
      await load();
    } catch (e) {
      setError(e.message);
    }
  }

  async function duplicate(item) {
    try {
      const result = await duplicateCMSPage(item._id);
      setSelected(result.data);
      setPage(1);
      await load();
    } catch (e) {
      setError(e.message);
    }
  }

  async function remove(item) {
    if (!window.confirm(`Delete "${item.title}"?`)) return;
    try {
      await deleteCMSPage(item._id);
      if (String(selected?._id) === String(item._id)) setSelected(null);
      await load();
    } catch (e) {
      setError(e.message);
    }
  }

  return (
    <AdminShell>
      <div className="cms-page">
        <div className="cms-heading-row">
          <div>
            <h1>CMS Management</h1>
            <p>Manage all static pages and content of your website.</p>
          </div>
          <button className="cms-primary-btn" onClick={openCreate}>
            <Plus size={18} /> Add New Page
          </button>
        </div>

        {error && (
          <div className="cms-error">
            <span>{error}</span>
            <button onClick={() => setError("")}>
              <X size={16} />
            </button>
          </div>
        )}

        <section className="cms-stat-grid">
          <StatCard
            icon={<FileText />}
            label="Total Pages"
            value={stats.totalPages ?? 0}
            sub={
              <>
                <b>Active: {stats.activePages ?? 0}</b>
                <span>•</span>
                <b>Draft: {stats.draftPages ?? 0}</b>
              </>
            }
            tone="green"
          />
          <StatCard
            icon={<FileText />}
            label="Published Pages"
            value={stats.publishedPages ?? 0}
            sub="Visible on website"
            tone="blue"
          />
          <StatCard
            icon={<Eye />}
            label="Hidden Pages"
            value={stats.hiddenPages ?? 0}
            sub="Not visible on website"
            tone="orange"
          />
          <StatCard
            icon={<CalendarDays />}
            label="Last Updated"
            value={fmtDate(stats.lastUpdated)}
            sub={stats.lastUpdatedPage || "Privacy Policy"}
            tone="purple"
          />
          <StatCard
            icon={<UserRound />}
            label="Updated By"
            value={stats.lastUpdatedBy || "Admin"}
            sub="Super Administrator"
            tone="cyan"
          />
        </section>

        <div className="cms-main-grid">
          <section className="cms-content-card">
            <div className="cms-filter-bar">
              <div className="cms-search">
                <Search size={17} />
                <input
                  value={search}
                  onChange={(e) => {
                    setSearch(e.target.value);
                    setPage(1);
                  }}
                  placeholder="Search by page title or slug..."
                />
              </div>
              <select
                value={status}
                onChange={(e) => {
                  setStatus(e.target.value);
                  setPage(1);
                }}
              >
                <option value="">All Status</option>
                {(filters.statuses || [])
                  .filter((x) => x !== "All Status")
                  .map((x) => (
                    <option key={x}>{x}</option>
                  ))}
              </select>
              <select
                value={category}
                onChange={(e) => {
                  setCategory(e.target.value);
                  setPage(1);
                }}
              >
                <option value="">All Categories</option>
                {(filters.categories || [])
                  .filter((x) => x !== "All Categories")
                  .map((x) => (
                    <option key={x}>{x}</option>
                  ))}
              </select>
              <select
                value={createdBy}
                onChange={(e) => {
                  setCreatedBy(e.target.value);
                  setPage(1);
                }}
              >
                <option value="">All Users</option>
                {(filters.users || [])
                  .filter((x) => x !== "All Users")
                  .map((x) => (
                    <option key={x}>{x}</option>
                  ))}
              </select>
              <button className="cms-filter-btn" onClick={load}>
                <Filter size={15} /> Filter
              </button>
              <button
                className="cms-reset-btn"
                onClick={() => {
                  setSearch("");
                  setStatus("");
                  setCategory("");
                  setCreatedBy("");
                  setPage(1);
                }}
              >
                <RefreshCw size={15} /> Reset
              </button>
            </div>

            <div className="cms-table-wrap">
              <table className="cms-table">
                <thead>
                  <tr>
                    <th className="check-col">
                      <input type="checkbox" />
                    </th>
                    <th>Page Title</th>
                    <th>Slug</th>
                    <th>Category</th>
                    <th>Status</th>
                    <th>Last Updated</th>
                    <th>Updated By</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {loading ? (
                    <tr>
                      <td colSpan="8" className="cms-empty">
                        Loading pages…
                      </td>
                    </tr>
                  ) : pages.length === 0 ? (
                    <tr>
                      <td colSpan="8" className="cms-empty">
                        No pages found
                      </td>
                    </tr>
                  ) : (
                    pages.map((item) => (
                      <tr
                        key={item._id}
                        className={
                          String(selectedFresh?._id) === String(item._id)
                            ? "selected-row"
                            : ""
                        }
                        onClick={() => openDetails(item)}
                      >
                        <td
                          className="check-col"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <input type="checkbox" />
                        </td>
                        <td>
                          <div className="cms-title-cell">
                            <span className="cms-drag">⠿</span>
                            <span className="cms-file-icon">
                              <FileText size={15} />
                            </span>
                            <strong>{item.title}</strong>
                          </div>
                        </td>
                        <td className="cms-slug">
                          /{String(item.slug).replace(/^\//, "")}
                        </td>
                        <td>
                          <span
                            className={`cms-pill category-${String(
                              item.category,
                            )
                              .toLowerCase()
                              .replace(/[^a-z]/g, "")}`}
                          >
                            {item.category}
                          </span>
                        </td>
                        <td>
                          <span
                            className={`cms-pill status-${statusClass(item.status)}`}
                          >
                            {item.status}
                          </span>
                        </td>
                        <td>
                          <div className="cms-date">
                            {fmtDate(item.updatedAt)}
                            <small>{fmtTime(item.updatedAt)}</small>
                          </div>
                        </td>
                        <td>{item.updatedBy || "Admin"}</td>
                        <td onClick={(e) => e.stopPropagation()}>
                          <div className="cms-actions">
                            <button
                              title="View"
                              onClick={() => openDetails(item)}
                            >
                              <Eye size={15} />
                            </button>
                            <button title="Edit" onClick={() => openEdit(item)}>
                              <Edit3 size={15} />
                            </button>
                            <button
                              title="More"
                              onClick={() => duplicate(item)}
                            >
                              <MoreVertical size={15} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>

            <div className="cms-pagination">
              <span>
                Showing {showingFrom} to {showingTo} of {pagination.total || 0}{" "}
                pages
              </span>
              <div className="cms-pages">
                <button
                  disabled={page <= 1}
                  onClick={() => setPage((p) => p - 1)}
                >
                  <ChevronLeft size={16} />
                </button>
                {Array.from(
                  { length: pagination.totalPages || 1 },
                  (_, i) => i + 1,
                )
                  .slice(0, 5)
                  .map((n) => (
                    <button
                      key={n}
                      className={n === page ? "active" : ""}
                      onClick={() => setPage(n)}
                    >
                      {n}
                    </button>
                  ))}
                <button
                  disabled={page >= (pagination.totalPages || 1)}
                  onClick={() => setPage((p) => p + 1)}
                >
                  <ChevronRight size={16} />
                </button>
              </div>
              <label>
                Rows per page{" "}
                <select defaultValue="10">
                  <option>10</option>
                  <option>20</option>
                  <option>50</option>
                </select>
              </label>
            </div>
          </section>

          <aside className="cms-details-card">
            <div className="cms-details-head">
              <h3>Page Details</h3>
              {selectedFresh && (
                <button onClick={() => setSelected(null)}>
                  <X size={18} />
                </button>
              )}
            </div>
            {!selectedFresh ? (
              <div className="cms-details-empty">
                <FileText size={40} />
                <strong>Page Details</strong>
                <span>
                  Select a page to view its details and quick actions.
                </span>
              </div>
            ) : (
              <>
                <div className="cms-detail-tabs">
                  <button className="active">View</button>
                  <button onClick={() => openEdit(selectedFresh)}>Edit</button>
                </div>
                <div className="cms-detail-title">
                  <span className="cms-large-file">
                    <FileText size={22} />
                  </span>
                  <div>
                    <strong>{selectedFresh.title}</strong>
                    <span
                      className={`cms-pill status-${statusClass(selectedFresh.status)}`}
                    >
                      {selectedFresh.status}
                    </span>
                  </div>
                </div>
                <div className="cms-detail-list">
                  <Detail
                    label="Slug"
                    value={`/${String(selectedFresh.slug).replace(/^\//, "")}`}
                  />
                  <Detail label="Category" value={selectedFresh.category} />
                  <Detail label="Status" value={selectedFresh.status} />
                  <Detail
                    label="Visibility"
                    value={
                      selectedFresh.visibility ||
                      (selectedFresh.status === "Hidden"
                        ? "Hidden from website"
                        : "Visible on website")
                    }
                  />
                  <Detail
                    label="Last Updated"
                    value={`${fmtDate(selectedFresh.updatedAt)}, ${fmtTime(selectedFresh.updatedAt)}`}
                  />
                  <Detail
                    label="Updated By"
                    value={selectedFresh.updatedBy || "Admin"}
                  />
                  <Detail
                    label="Created On"
                    value={`${fmtDate(selectedFresh.createdAt)}, ${fmtTime(selectedFresh.createdAt)}`}
                  />
                  <Detail
                    label="Created By"
                    value={selectedFresh.createdBy || "Admin"}
                  />
                </div>
                <div className="cms-description">
                  <h4>Page Description</h4>
                  <p>
                    {selectedFresh.description ||
                      "No page description available."}
                  </p>
                </div>
                <div className="cms-quick">
                  <h4>Quick Actions</h4>
                  <div className="cms-quick-grid">
                    <button onClick={() => openEdit(selectedFresh)}>
                      <Edit3 size={14} /> Edit Page
                    </button>
                    <button onClick={() => toggle(selectedFresh)}>
                      <Eye size={14} />{" "}
                      {selectedFresh.status === "Published"
                        ? "Hide Page"
                        : "Publish Page"}
                    </button>
                    <button onClick={() => duplicate(selectedFresh)}>
                      <Copy size={14} /> Duplicate
                    </button>
                    <button
                      className="danger"
                      onClick={() => remove(selectedFresh)}
                    >
                      <Trash2 size={14} /> Delete Page
                    </button>
                  </div>
                </div>
                <div className="cms-preview">
                  <h4>Page Preview</h4>
                  <button
                    onClick={() =>
                      window.open(
                        `/${String(selectedFresh.slug).replace(/^\//, "")}`,
                        "_blank",
                      )
                    }
                  >
                    View on Website <Eye size={14} />
                  </button>
                </div>
              </>
            )}
          </aside>
        </div>
      </div>

      {formOpen && (
        <div
          className="cms-modal-backdrop"
          onMouseDown={() => setFormOpen(false)}
        >
          <form
            className="cms-modal"
            onSubmit={saveForm}
            onMouseDown={(e) => e.stopPropagation()}
          >
            <div className="cms-modal-head">
              <h2>{editing ? "Edit Page" : "Add New Page"}</h2>
              <button type="button" onClick={() => setFormOpen(false)}>
                <X />
              </button>
            </div>
            <div className="cms-form-grid">
              <label>
                Page Title
                <input
                  required
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                />
              </label>
              <label>
                Slug
                <input
                  value={form.slug}
                  onChange={(e) => setForm({ ...form, slug: e.target.value })}
                  placeholder="about-us"
                />
              </label>
              <label>
                Category
                <select
                  value={form.category}
                  onChange={(e) =>
                    setForm({ ...form, category: e.target.value })
                  }
                >
                  <option>Company</option>
                  <option>Legal</option>
                  <option>Help</option>
                  <option>SEO</option>
                  <option>Marketing</option>
                </select>
              </label>
              <label>
                Status
                <select
                  value={form.status}
                  onChange={(e) => setForm({ ...form, status: e.target.value })}
                >
                  <option>Published</option>
                  <option>Draft</option>
                  <option>Hidden</option>
                </select>
              </label>
              <label className="full">
                Description
                <textarea
                  rows="3"
                  value={form.description}
                  onChange={(e) =>
                    setForm({ ...form, description: e.target.value })
                  }
                />
              </label>
              <label className="full">
                Content
                <textarea
                  rows="7"
                  value={form.content}
                  onChange={(e) =>
                    setForm({ ...form, content: e.target.value })
                  }
                />
              </label>
            </div>
            <div className="cms-modal-actions">
              <button type="button" onClick={() => setFormOpen(false)}>
                Cancel
              </button>
              <button className="cms-primary-btn" disabled={saving}>
                {saving ? "Saving…" : editing ? "Save Changes" : "Create Page"}
              </button>
            </div>
          </form>
        </div>
      )}
    </AdminShell>
  );
}

function StatCard({ icon, label, value, sub, tone }) {
  return (
    <div className={`cms-stat-card tone-${tone}`}>
      <span className="cms-stat-icon">{icon}</span>
      <div>
        <small>{label}</small>
        <strong>{value}</strong>
        <div className="cms-stat-sub">{sub}</div>
      </div>
    </div>
  );
}

function Detail({ label, value }) {
  return (
    <div className="cms-detail-row">
      <span>{label}</span>
      <strong>{value}</strong>
    </div>
  );
}
