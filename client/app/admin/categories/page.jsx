"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  AlertCircle,
  ChevronDown,
  ChevronRight,
  Edit3,
  Eye,
  FolderTree,
  Image as ImageIcon,
  MoreVertical,
  Plus,
  RefreshCw,
  Search,
  Trash2,
  X,
} from "lucide-react";

import AdminShell from "../../../components/AdminShell";
import {
  createAdminCategory,
  createAdminSubcategory,
  deleteAdminCategory,
  deleteAdminSubcategory,
  getAdminCategories,
  getAdminCategoryById,
  toggleAdminCategoryStatus,
  toggleAdminSubcategoryStatus,
  updateAdminCategory,
  updateAdminSubcategory,
} from "../../../services/adminCategoriesService";

import "./categories.css";

const EMPTY_FORM = {
  name: "",
  description: "",
  image: "",
  status: true,
  sortOrder: "",
  parentCategory: "",
};

const idOf = (x) => String(x?._id || x?.id || "");
const nameOf = (x) => x?.name || x?.title || x?.categoryName || "Unnamed";

const parentIdOf = (x) =>
  x?.parentCategory?._id ||
  x?.parentCategory?.id ||
  (typeof x?.parentCategory === "string" ? x.parentCategory : "") ||
  x?.parent ||
  x?.parentId ||
  "";

const isSub = (x) =>
  Boolean(
    x?.isSubcategory ||
    x?.isSubCategory ||
    x?.parentCategory ||
    x?.parent ||
    x?.parentId ||
    String(x?.type || "").toLowerCase() === "subcategory",
  );

const statusText = (x) => (x?.status === false ? "Inactive" : "Active");

const formatNumber = (v) => Number(v || 0).toLocaleString("en-IN");

const formatDate = (v) =>
  v
    ? new Date(v).toLocaleString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      })
    : "—";

export default function AdminCategoriesPage() {
  const [items, setItems] = useState([]);
  const [stats, setStats] = useState({
    totalCategories: 0,
    activeCategories: 0,
    inactiveCategories: 0,
    totalSubcategories: 0,
    activeSubcategories: 0,
    inactiveSubcategories: 0,
    totalItemsAssigned: 0,
    businessesAssigned: 0,
    servicesAssigned: 0,
    productsAssigned: 0,
  });

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [search, setSearch] = useState("");
  const [type, setType] = useState("all");
  const [status, setStatus] = useState("all");
  const [tab, setTab] = useState("all");

  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const [pagination, setPagination] = useState({
    total: 0,
    page: 1,
    limit: 10,
    totalPages: 1,
  });

  const [expanded, setExpanded] = useState({});
  const [selected, setSelected] = useState(null);

  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);

  const load = useCallback(
    async (refresh = false) => {
      try {
        if (refresh) setRefreshing(true);
        else setLoading(true);

        setError("");

        // IMPORTANT: the backend expects "All" for the type filter.
        // Sending "all" makes the backend filter out every row.
        const apiType = type === "all" ? "All" : type;
        const apiStatus = status === "all" ? "All" : status;

        const result = await getAdminCategories({
          search,
          type: apiType,
          status: apiStatus,
          page,
          limit,
        });

        if (!result?.success) {
          throw new Error(result?.message || "Unable to load categories.");
        }

        const rows = Array.isArray(result.data) ? result.data : [];

        setItems(rows);
        setStats((prev) => ({
          ...prev,
          ...(result.stats || {}),
          // Backend returns these three keys without the "Assigned" suffix.
          businessesAssigned:
            result.stats?.businesses ?? result.stats?.businessesAssigned ?? 0,
          servicesAssigned:
            result.stats?.services ?? result.stats?.servicesAssigned ?? 0,
          productsAssigned:
            result.stats?.products ?? result.stats?.productsAssigned ?? 0,
        }));
        setPagination(
          result.pagination || {
            total: 0,
            page,
            limit,
            totalPages: 1,
          },
        );
      } catch (e) {
        console.error("Admin categories load error:", e);
        setError(e?.message || "Unable to load categories.");
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [search, type, status, page, limit],
  );

  useEffect(() => {
    const timer = setTimeout(() => load(), 200);
    return () => clearTimeout(timer);
  }, [load]);

  useEffect(() => {
    if (!success) return;
    const timer = setTimeout(() => setSuccess(""), 2500);
    return () => clearTimeout(timer);
  }, [success]);

  const categories = useMemo(
    () => items.filter((item) => !isSub(item)),
    [items],
  );

  const childrenMap = useMemo(() => {
    const map = new Map();

    items.filter(isSub).forEach((child) => {
      const parentId = String(parentIdOf(child));
      if (!parentId) return;

      if (!map.has(parentId)) map.set(parentId, []);
      map.get(parentId).push(child);
    });

    return map;
  }, [items]);

  const categoryNameMap = useMemo(() => {
    const map = new Map();

    items.forEach((item) => {
      const id = idOf(item);
      if (id) map.set(id, nameOf(item));
    });

    return map;
  }, [items]);

  const tabs = [
    ["all", "All", stats.totalCategories || 0],
    ["business", "Businesses", stats.businessesAssigned || 0],
    ["service", "Services", stats.servicesAssigned || 0],
    ["product", "Products", stats.productsAssigned || 0],
  ];

  const totalPages = Math.max(1, Number(pagination?.totalPages || 1));

  const openCreateCategory = () => {
    setEditing(null);
    setForm(EMPTY_FORM);
    setShowForm(true);
  };

  const openCreateSubcategory = (parent) => {
    setEditing(null);
    setForm({
      ...EMPTY_FORM,
      parentCategory: idOf(parent),
    });
    setShowForm(true);
  };

  const openEdit = async (item) => {
    try {
      setError("");

      const result = await getAdminCategoryById(idOf(item));
      const x = result?.data || item;

      setEditing(x);
      setForm({
        name: nameOf(x),
        description: x?.description || "",
        image: x?.image || x?.icon || x?.thumbnail || "",
        status: x?.status !== false,
        sortOrder: x?.sortOrder ?? x?.order ?? "",
        parentCategory: parentIdOf(x),
      });
      setShowForm(true);
    } catch (e) {
      setError(e?.message || "Unable to load category.");
    }
  };

  const save = async (event) => {
    event.preventDefault();

    if (!form.name.trim()) {
      setError("Category/Subcategory name is required.");
      return;
    }

    const numericSort = form.sortOrder === "" ? 0 : Number(form.sortOrder);

    if (!Number.isFinite(numericSort) || numericSort < 0) {
      setError("Sort Order must be a valid number greater than or equal to 0.");
      return;
    }

    try {
      setSaving(true);
      setError("");
      setSuccess("");

      const payload = {
        name: form.name.trim(),
        description: form.description.trim(),
        image: form.image.trim(),
        status: Boolean(form.status),
        sortOrder: numericSort,
        parentCategory: form.parentCategory || null,
      };

      const editingIsSub = editing
        ? isSub(editing)
        : Boolean(form.parentCategory);

      if (editing) {
        if (editingIsSub) {
          await updateAdminSubcategory(idOf(editing), payload);
          setSuccess("Subcategory updated successfully.");
        } else {
          await updateAdminCategory(idOf(editing), payload);
          setSuccess("Category updated successfully.");
        }
      } else if (payload.parentCategory) {
        await createAdminSubcategory(payload);
        setSuccess("Subcategory created successfully.");
      } else {
        await createAdminCategory(payload);
        setSuccess("Category created successfully.");
      }

      setShowForm(false);
      setEditing(null);
      setForm(EMPTY_FORM);
      await load(true);
    } catch (e) {
      setError(e?.message || "Failed to save category.");
    } finally {
      setSaving(false);
    }
  };

  const toggle = async (item) => {
    try {
      setError("");
      setSuccess("");

      const sub = isSub(item);

      if (sub) {
        await toggleAdminSubcategoryStatus(idOf(item));
      } else {
        await toggleAdminCategoryStatus(idOf(item));
      }

      setSuccess(
        `${sub ? "Subcategory" : "Category"} ${
          item.status === false ? "activated" : "deactivated"
        } successfully.`,
      );

      await load(true);
    } catch (e) {
      setError(e?.message || "Failed to update status.");
    }
  };

  const remove = async (item) => {
    const label = nameOf(item);

    if (!window.confirm(`Delete "${label}"? This cannot be undone.`)) {
      return;
    }

    try {
      setError("");
      setSuccess("");

      if (isSub(item)) {
        await deleteAdminSubcategory(idOf(item));
      } else {
        await deleteAdminCategory(idOf(item));
      }

      setSuccess(
        `${isSub(item) ? "Subcategory" : "Category"} deleted successfully.`,
      );

      if (selected && idOf(selected) === idOf(item)) {
        setSelected(null);
      }

      await load(true);
    } catch (e) {
      setError(e?.message || "Failed to delete.");
    }
  };

  const toggleExpanded = (id) => {
    setExpanded((prev) => ({
      ...prev,
      [id]: !(prev[id] !== false),
    }));
  };

  const showCategory = async (item) => {
    try {
      const result = await getAdminCategoryById(idOf(item));
      setSelected(result?.data || item);
    } catch {
      setSelected(item);
    }
  };

  const reset = () => {
    setSearch("");
    setType("all");
    setStatus("all");
    setTab("all");
    setPage(1);
  };

  const parentName = (item) => {
    const parentId = parentIdOf(item);
    if (!parentId) return "—";

    const mappedName = categoryNameMap.get(String(parentId));
    if (mappedName) return mappedName;

    const rawParentName =
      typeof item?.parentCategory === "object"
        ? item.parentCategory?.name ||
          item.parentCategory?.title ||
          item.parentCategory?.categoryName
        : "";

    if (rawParentName && String(rawParentName) !== String(parentId)) {
      return rawParentName;
    }

    return String(parentId);
  };

  return (
    <AdminShell>
      <div className="categories-page">
        <header className="cat-header">
          <div>
            <h1>Categories &amp; Subcategories</h1>
            <p>
              Manage all categories and subcategories for Businesses, Services
              and Products.
            </p>
          </div>

          <button
            type="button"
            className="primary-btn"
            onClick={openCreateCategory}
          >
            <Plus size={17} />
            Add Category
          </button>
        </header>

        {error && (
          <div className="cat-alert error">
            <AlertCircle size={17} />
            <span>{error}</span>
            <button type="button" onClick={() => setError("")}>
              <X size={15} />
            </button>
          </div>
        )}

        {success && <div className="cat-alert success">{success}</div>}

        <section className="cat-stats">
          <div className="stat-card">
            <div className="stat-icon green">
              <FolderTree size={22} />
            </div>
            <div>
              <span>Total Categories</span>
              <strong>{formatNumber(stats.totalCategories)}</strong>
              <small>
                Active: {formatNumber(stats.activeCategories)}
                <em>•</em>
                Inactive: {formatNumber(stats.inactiveCategories)}
              </small>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon blue">
              <FolderTree size={22} />
            </div>
            <div>
              <span>Total Subcategories</span>
              <strong>{formatNumber(stats.totalSubcategories)}</strong>
              <small>
                Active: {formatNumber(stats.activeSubcategories)}
                <em>•</em>
                Inactive: {formatNumber(stats.inactiveSubcategories)}
              </small>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon purple">
              <FolderTree size={22} />
            </div>
            <div>
              <span>Total Items Assigned</span>
              <strong>{formatNumber(stats.totalItemsAssigned)}</strong>
              <small>
                Businesses: {formatNumber(stats.businessesAssigned)}
                <em>•</em>
                Services: {formatNumber(stats.servicesAssigned)}
                <em>•</em>
                Products: {formatNumber(stats.productsAssigned)}
              </small>
            </div>
          </div>
        </section>

        <section className="cat-workspace">
          <div className="cat-main">
            <div className="cat-tabs">
              {tabs.map(([value, label, count]) => (
                <button
                  type="button"
                  key={value}
                  className={tab === value ? "active" : ""}
                  onClick={() => {
                    setTab(value);
                    setPage(1);
                  }}
                >
                  {label} <b>({formatNumber(count)})</b>
                </button>
              ))}
            </div>

            <div className="cat-filters">
              <div className="search-box">
                <Search size={17} />
                <input
                  value={search}
                  onChange={(e) => {
                    setSearch(e.target.value);
                    setPage(1);
                  }}
                  placeholder="Search category or subcategory..."
                />
              </div>

              <label>
                <span>Type</span>
                <select
                  value={type}
                  onChange={(e) => {
                    setType(e.target.value);
                    setPage(1);
                  }}
                >
                  <option value="all">All Types</option>
                  <option value="category">Categories</option>
                  <option value="subcategory">Subcategories</option>
                </select>
              </label>

              <label>
                <span>Status</span>
                <select
                  value={status}
                  onChange={(e) => {
                    setStatus(e.target.value);
                    setPage(1);
                  }}
                >
                  <option value="all">All Status</option>
                  <option value="active">Active</option>
                  <option value="inactive">Inactive</option>
                </select>
              </label>

              <button type="button" className="reset-btn" onClick={reset}>
                <RefreshCw size={15} />
                Reset
              </button>

              <button
                type="button"
                className={`refresh-icon-btn ${
                  refreshing ? "is-refreshing" : ""
                }`}
                onClick={() => load(true)}
                title="Refresh"
                aria-label="Refresh categories"
              >
                <RefreshCw size={16} />
              </button>
            </div>

            {loading ? (
              <div className="cat-loading">
                <RefreshCw className="spin" size={30} />
                <p>Loading categories...</p>
              </div>
            ) : categories.length === 0 ? (
              <div className="cat-empty">
                <FolderTree size={38} />
                <h3>No categories found</h3>
                <p>Try changing the search or filters.</p>
              </div>
            ) : (
              <div className="cat-table-wrap">
                <table className="cat-table">
                  <thead>
                    <tr>
                      <th>Category / Subcategory</th>
                      <th>Type</th>
                      <th>Parent Category</th>
                      <th>Items Assigned</th>
                      <th>Status</th>
                      <th>Sort Order</th>
                      <th>Actions</th>
                    </tr>
                  </thead>

                  <tbody>
                    {categories.map((category) => {
                      const cid = idOf(category);
                      const children = childrenMap.get(cid) || [];
                      const open = expanded[cid] !== false;

                      return (
                        <React.Fragment key={cid}>
                          <tr className="category-row">
                            <td>
                              <div className="name-cell">
                                {children.length > 0 ? (
                                  <button
                                    type="button"
                                    className="expand-btn"
                                    onClick={() => toggleExpanded(cid)}
                                    aria-label={
                                      open
                                        ? "Collapse category"
                                        : "Expand category"
                                    }
                                  >
                                    {open ? (
                                      <ChevronDown size={16} />
                                    ) : (
                                      <ChevronRight size={16} />
                                    )}
                                  </button>
                                ) : (
                                  <span className="expand-placeholder" />
                                )}

                                <span className="category-avatar">
                                  <FolderTree size={16} />
                                </span>

                                <button
                                  type="button"
                                  className="name-link"
                                  onClick={() => showCategory(category)}
                                >
                                  {nameOf(category)}
                                </button>
                              </div>
                            </td>

                            <td>
                              <span className="type-pill category-pill">
                                Category
                              </span>
                            </td>

                            <td>—</td>

                            <td>
                              <strong>
                                {formatNumber(
                                  category.itemsAssigned ??
                                    category.assignedItems ??
                                    0,
                                )}
                              </strong>
                            </td>

                            <td>
                              <span
                                className={`status-pill ${
                                  category.status === false
                                    ? "inactive"
                                    : "active"
                                }`}
                              >
                                <i />
                                {statusText(category)}
                              </span>
                            </td>

                            <td>
                              {category.sortOrder ?? category.order ?? "—"}
                            </td>

                            <td>
                              <div className="action-row">
                                <button
                                  type="button"
                                  title="View"
                                  onClick={() => showCategory(category)}
                                >
                                  <Eye size={15} />
                                </button>

                                <button
                                  type="button"
                                  title="Edit"
                                  onClick={() => openEdit(category)}
                                >
                                  <Edit3 size={15} />
                                </button>

                                <button
                                  type="button"
                                  title="Add Subcategory"
                                  onClick={() =>
                                    openCreateSubcategory(category)
                                  }
                                >
                                  <Plus size={15} />
                                </button>

                                <button
                                  type="button"
                                  title={
                                    category.status === false
                                      ? "Activate"
                                      : "Deactivate"
                                  }
                                  onClick={() => toggle(category)}
                                >
                                  <MoreVertical size={15} />
                                </button>
                              </div>
                            </td>
                          </tr>

                          {open &&
                            children.map((child) => (
                              <tr key={idOf(child)} className="subcategory-row">
                                <td>
                                  <div className="name-cell child">
                                    <span className="tree-line" />
                                    <span className="category-avatar small">
                                      <FolderTree size={14} />
                                    </span>

                                    <button
                                      type="button"
                                      className="name-link"
                                      onClick={() => showCategory(child)}
                                    >
                                      {nameOf(child)}
                                    </button>
                                  </div>
                                </td>

                                <td>
                                  <span className="type-pill sub-pill">
                                    Subcategory
                                  </span>
                                </td>

                                <td>{parentName(child)}</td>

                                <td>
                                  <strong>
                                    {formatNumber(
                                      child.itemsAssigned ??
                                        child.assignedItems ??
                                        0,
                                    )}
                                  </strong>
                                </td>

                                <td>
                                  <span
                                    className={`status-pill ${
                                      child.status === false
                                        ? "inactive"
                                        : "active"
                                    }`}
                                  >
                                    <i />
                                    {statusText(child)}
                                  </span>
                                </td>

                                <td>{child.sortOrder ?? child.order ?? "—"}</td>

                                <td>
                                  <div className="action-row">
                                    <button
                                      type="button"
                                      title="View"
                                      onClick={() => showCategory(child)}
                                    >
                                      <Eye size={15} />
                                    </button>

                                    <button
                                      type="button"
                                      title="Edit"
                                      onClick={() => openEdit(child)}
                                    >
                                      <Edit3 size={15} />
                                    </button>

                                    <button
                                      type="button"
                                      title={
                                        child.status === false
                                          ? "Activate"
                                          : "Deactivate"
                                      }
                                      onClick={() => toggle(child)}
                                    >
                                      <MoreVertical size={15} />
                                    </button>
                                  </div>
                                </td>
                              </tr>
                            ))}
                        </React.Fragment>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}

            <div className="cat-pagination">
              <span>
                Page {pagination.page || page} of {totalPages}
              </span>

              <div className="pagination-controls">
                <button
                  type="button"
                  disabled={page <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                >
                  ‹
                </button>

                {Array.from(
                  { length: Math.min(totalPages, 5) },
                  (_, i) => i + 1,
                ).map((p) => (
                  <button
                    type="button"
                    key={p}
                    className={page === p ? "current" : ""}
                    onClick={() => setPage(p)}
                  >
                    {p}
                  </button>
                ))}

                <button
                  type="button"
                  disabled={page >= totalPages}
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                >
                  ›
                </button>

                <select
                  value={limit}
                  onChange={(e) => {
                    setLimit(Number(e.target.value));
                    setPage(1);
                  }}
                  aria-label="Rows per page"
                >
                  <option value={10}>10 / page</option>
                  <option value={20}>20 / page</option>
                  <option value={50}>50 / page</option>
                </select>
              </div>
            </div>
          </div>

          <aside className="cat-details">
            {selected ? (
              <>
                <div className="details-head">
                  <h3>Category Details</h3>
                  <button
                    type="button"
                    onClick={() => setSelected(null)}
                    aria-label="Close details"
                  >
                    <X size={17} />
                  </button>
                </div>

                <div className="details-hero">
                  <div className="large-category-icon">
                    {selected.image ? (
                      <img src={selected.image} alt="" />
                    ) : (
                      <FolderTree size={25} />
                    )}
                  </div>

                  <div className="details-title">
                    <span
                      className={`type-pill ${
                        isSub(selected) ? "sub-pill" : "category-pill"
                      }`}
                    >
                      {isSub(selected) ? "Subcategory" : "Category"}
                    </span>

                    <h2>{nameOf(selected)}</h2>
                  </div>

                  <span
                    className={`status-badge ${
                      selected.status === false ? "inactive" : "active"
                    }`}
                  >
                    {statusText(selected)}
                  </span>
                </div>

                <div className="details-grid">
                  <span>Type</span>
                  <strong>
                    {isSub(selected) ? "Service Category" : "Category"}
                  </strong>

                  <span>Parent Category</span>
                  <strong>{parentName(selected)}</strong>

                  <span>Total Subcategories</span>
                  <strong>
                    {selected.subcategoryCount ??
                      selected.totalSubcategories ??
                      childrenMap.get(idOf(selected))?.length ??
                      0}
                  </strong>

                  <span>Items Assigned</span>
                  <strong>
                    {formatNumber(
                      selected.itemsAssigned ?? selected.assignedItems ?? 0,
                    )}
                  </strong>

                  <span>Sort Order</span>
                  <strong>{selected.sortOrder ?? selected.order ?? "—"}</strong>

                  <span>Created On</span>
                  <strong>{formatDate(selected.createdAt)}</strong>
                </div>

                {selected.description && (
                  <div className="detail-description">
                    <b>Description</b>
                    <p>{selected.description}</p>
                  </div>
                )}

                <div className="quick-actions">
                  <h4>Quick Actions</h4>

                  {!isSub(selected) && (
                    <button
                      type="button"
                      onClick={() => openCreateSubcategory(selected)}
                    >
                      <Plus size={15} />
                      Add Subcategory
                    </button>
                  )}

                  <button type="button" onClick={() => openEdit(selected)}>
                    <Edit3 size={15} />
                    Edit {isSub(selected) ? "Subcategory" : "Category"}
                  </button>

                  <button type="button" onClick={() => toggle(selected)}>
                    <RefreshCw size={15} />
                    {selected.status === false ? "Activate" : "Deactivate"}
                  </button>

                  <button
                    type="button"
                    className="danger"
                    onClick={() => remove(selected)}
                  >
                    <Trash2 size={15} />
                    Delete
                  </button>
                </div>

                <div className="image-box">
                  <h4>Category Image</h4>

                  {selected.image ? (
                    <img src={selected.image} alt="" />
                  ) : (
                    <div className="no-image">
                      <ImageIcon size={28} />
                      <span>No image</span>
                    </div>
                  )}

                  <button type="button" onClick={() => openEdit(selected)}>
                    <Edit3 size={14} />
                    Edit Image
                  </button>
                </div>
              </>
            ) : (
              <div className="details-empty">
                <FolderTree size={42} />
                <h3>Category Details</h3>
                <p>
                  Select a category or subcategory to view its details and quick
                  actions.
                </p>
              </div>
            )}
          </aside>
        </section>

        {showForm && (
          <div
            className="modal-backdrop"
            onMouseDown={() => {
              if (!saving) setShowForm(false);
            }}
          >
            <form
              className="cat-modal"
              onSubmit={save}
              onMouseDown={(e) => e.stopPropagation()}
            >
              <div className="modal-head">
                <div>
                  <h2>
                    {editing
                      ? `Edit ${isSub(editing) ? "Subcategory" : "Category"}`
                      : form.parentCategory
                        ? "Add Subcategory"
                        : "Add Category"}
                  </h2>
                  <p>Save changes directly to the BizConnect database.</p>
                </div>

                <button
                  type="button"
                  onClick={() => !saving && setShowForm(false)}
                  aria-label="Close"
                >
                  <X size={19} />
                </button>
              </div>

              <label>
                Name
                <input
                  value={form.name}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      name: e.target.value,
                    })
                  }
                  placeholder="e.g. Automotive"
                  required
                />
              </label>

              <label>
                Parent Category
                <select
                  value={form.parentCategory}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      parentCategory: e.target.value,
                    })
                  }
                  disabled={Boolean(editing && isSub(editing))}
                >
                  <option value="">None — top-level category</option>

                  {categories.map((c) => (
                    <option key={idOf(c)} value={idOf(c)}>
                      {nameOf(c)}
                    </option>
                  ))}
                </select>
              </label>

              <div className="two-col">
                <label>
                  Sort Order
                  <input
                    type="number"
                    min="0"
                    step="1"
                    value={form.sortOrder}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        sortOrder: e.target.value,
                      })
                    }
                  />
                </label>

                <label>
                  Status
                  <select
                    value={String(form.status)}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        status: e.target.value === "true",
                      })
                    }
                  >
                    <option value="true">Active</option>
                    <option value="false">Inactive</option>
                  </select>
                </label>
              </div>

              <label>
                Image URL
                <input
                  value={form.image}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      image: e.target.value,
                    })
                  }
                  placeholder="https://..."
                />
              </label>

              <label>
                Description
                <textarea
                  rows={4}
                  value={form.description}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      description: e.target.value,
                    })
                  }
                  placeholder="Category description..."
                />
              </label>

              <div className="modal-actions">
                <button
                  type="button"
                  className="secondary-btn"
                  onClick={() => !saving && setShowForm(false)}
                >
                  Cancel
                </button>

                <button type="submit" className="primary-btn" disabled={saving}>
                  {saving ? "Saving..." : "Save Changes"}
                </button>
              </div>
            </form>
          </div>
        )}
      </div>
    </AdminShell>
  );
}
