"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Search,
  Plus,
  Eye,
  Pencil,
  Trash2,
  RefreshCw,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  SlidersHorizontal,
  RotateCcw,
  Download,
  Columns3,
  X,
  CheckCircle2,
  Clock3,
  XCircle,
  EyeOff,
  BriefcaseBusiness,
  IndianRupee,
} from "lucide-react";

import AdminShell from "../../../components/AdminShell";
import {
  getAdminServices,
  getAdminServiceById,
  createAdminService,
  updateAdminService,
  toggleAdminServiceStatus,
  deleteAdminService,
} from "../../../services/adminServicesService";

import "./services.css";

const EMPTY_FORM = {
  serviceName: "",
  category: "",
  business: "",
  description: "",
  image: "",
  price: "",
  priceUnit: "Starting",
  status: true,
  approvalStatus: "Pending",
  featured: false,
};

const getId = (item) => item?._id || item?.id || "";

const categoryName = (item) =>
  typeof item?.category === "object"
    ? item.category?.name ||
      item.category?.title ||
      item.category?.categoryName ||
      "Uncategorized"
    : item?.category || "Uncategorized";

const businessName = (item) =>
  typeof item?.business === "object"
    ? item.business?.businessName || "-"
    : item?.business || "-";

const serviceStatus = (item) =>
  item?.status === false ? "Inactive" : "Active";

const approvalStatus = (item) => item?.approvalStatus || "Pending";

const formatPrice = (value) => `₹${Number(value || 0).toLocaleString("en-IN")}`;

const formatDate = (value) => {
  if (!value) return "-";
  return new Date(value).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

export default function ServicesPage() {
  const [services, setServices] = useState([]);
  const [stats, setStats] = useState({
    totalServices: 0,
    activeServices: 0,
    pendingApproval: 0,
    rejectedServices: 0,
    inactiveServices: 0,
  });
  const [categories, setCategories] = useState([]);
  const [businesses, setBusinesses] = useState([]);

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [saving, setSaving] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("all");
  const [business, setBusiness] = useState("all");
  const [status, setStatus] = useState("all");
  const [approval, setApproval] = useState("all");

  const [activeTab, setActiveTab] = useState("all");
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const [totalPages, setTotalPages] = useState(1);

  const [viewService, setViewService] = useState(null);
  const [editService, setEditService] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [showForm, setShowForm] = useState(false);

  const loadServices = useCallback(
    async (showRefresh = false) => {
      try {
        setError("");
        if (showRefresh) setRefreshing(true);
        else setLoading(true);

        const result = await getAdminServices({
          search,
          category,
          business,
          status,
          approval,
          page,
          limit,
        });

        setServices(Array.isArray(result?.data) ? result.data : []);
        setStats(
          result?.stats || {
            totalServices: 0,
            activeServices: 0,
            pendingApproval: 0,
            rejectedServices: 0,
            inactiveServices: 0,
          },
        );
        setCategories(
          Array.isArray(result?.filters?.categories)
            ? result.filters.categories
            : [],
        );
        setBusinesses(
          Array.isArray(result?.filters?.businesses)
            ? result.filters.businesses
            : [],
        );
        setTotalPages(Math.max(result?.pagination?.totalPages || 1, 1));
      } catch (err) {
        console.error("Admin services load error:", err);
        setError(err?.message || "Failed to load services.");
        setServices([]);
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [search, category, business, status, approval, page, limit],
  );

  useEffect(() => {
    loadServices();
  }, [loadServices]);

  const tabData = useMemo(
    () => [
      ["all", "All Services", stats.totalServices],
      ["active", "Active", stats.activeServices],
      ["pending", "Pending", stats.pendingApproval],
      ["rejected", "Rejected", stats.rejectedServices],
      ["inactive", "Inactive / Hidden", stats.inactiveServices],
    ],
    [stats],
  );

  const chooseTab = (tab) => {
    setActiveTab(tab);
    setPage(1);

    if (tab === "all") {
      setStatus("all");
      setApproval("all");
    } else if (tab === "active") {
      setStatus("active");
      setApproval("all");
    } else if (tab === "pending") {
      setStatus("all");
      setApproval("pending");
    } else if (tab === "rejected") {
      setStatus("all");
      setApproval("rejected");
    } else if (tab === "inactive") {
      setStatus("inactive");
      setApproval("all");
    }
  };

  const resetFilters = () => {
    setSearch("");
    setCategory("all");
    setBusiness("all");
    setStatus("all");
    setApproval("all");
    setActiveTab("all");
    setPage(1);
  };

  const openCreate = () => {
    setEditService(null);
    setForm({
      ...EMPTY_FORM,
      category: categories[0]?._id || "",
      business: businesses[0]?._id || "",
    });
    setShowForm(true);
  };

  const openEdit = async (service) => {
    try {
      setError("");
      const result = await getAdminServiceById(getId(service));
      const item = result?.data || service;

      setEditService(item);
      setForm({
        serviceName: item.serviceName || "",
        category: item.category?._id || item.category || "",
        business: item.business?._id || item.business || "",
        description: item.description || "",
        image: item.image || item.images?.[0] || "",
        price: item.price ?? "",
        priceUnit: item.priceUnit || "Starting",
        status: item.status !== false,
        approvalStatus: item.approvalStatus || "Pending",
        featured: item.featured === true,
      });
      setShowForm(true);
    } catch (err) {
      setError(err?.message || "Failed to load service.");
    }
  };

  const saveService = async (event) => {
    event.preventDefault();

    if (!form.category || !form.business) {
      setError("Please select both a category and a business.");
      return;
    }

    try {
      setSaving(true);
      setError("");
      setSuccess("");

      const payload = {
        ...form,
        price: Number(form.price || 0),
      };

      if (editService) {
        await updateAdminService(getId(editService), payload);
        setSuccess("Service updated successfully.");
      } else {
        await createAdminService(payload);
        setSuccess("Service created successfully.");
      }

      setShowForm(false);
      setEditService(null);
      setForm(EMPTY_FORM);
      await loadServices(true);
    } catch (err) {
      console.error("Admin service save error:", err);
      setError(err?.message || "Failed to save service.");
    } finally {
      setSaving(false);
    }
  };

  const removeService = async (service) => {
    const id = getId(service);
    if (!id) return;

    const ok = window.confirm(
      `Delete "${service.serviceName || "this service"}"? This cannot be undone.`,
    );

    if (!ok) return;

    try {
      setError("");
      setSuccess("");
      await deleteAdminService(id);
      setSuccess("Service deleted successfully.");
      await loadServices(true);
    } catch (err) {
      setError(err?.message || "Failed to delete service.");
    }
  };

  const toggleStatus = async (service) => {
    try {
      setError("");
      setSuccess("");
      await toggleAdminServiceStatus(getId(service));
      setSuccess(
        service.status === false
          ? "Service activated successfully."
          : "Service hidden successfully.",
      );
      await loadServices(true);
    } catch (err) {
      setError(err?.message || "Failed to update service status.");
    }
  };

  const exportServices = () => {
    const headers = [
      "Service",
      "Service ID",
      "Business",
      "Category",
      "Price",
      "Status",
      "Approval",
      "Added On",
    ];

    const rows = services.map((item) => [
      item.serviceName || "",
      item.serviceCode || "",
      businessName(item),
      categoryName(item),
      item.price || 0,
      serviceStatus(item),
      approvalStatus(item),
      formatDate(item.createdAt),
    ]);

    const csv = [headers, ...rows]
      .map((row) =>
        row
          .map((value) => `"${String(value).replaceAll('"', '""')}"`)
          .join(","),
      )
      .join("\n");

    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = "bizconnect-services.csv";
    anchor.click();
    URL.revokeObjectURL(url);
  };

  return (
    <AdminShell>
      <div className="services-page">
        <div className="services-header">
          <div>
            <div className="breadcrumbs">
              <span>Dashboard</span>
              <span>›</span>
              <strong>Services</strong>
            </div>
            <h1>Services</h1>
            <p>Manage all services listed by businesses on the platform.</p>
          </div>

          <button className="add-service-btn" onClick={openCreate}>
            <Plus size={18} />
            Add Service
          </button>
        </div>

        {error && (
          <div className="notice error-notice">
            <XCircle size={18} />
            <span>{error}</span>
            <button onClick={() => setError("")}>
              <X size={16} />
            </button>
          </div>
        )}

        {success && (
          <div className="notice success-notice">
            <CheckCircle2 size={18} />
            <span>{success}</span>
            <button onClick={() => setSuccess("")}>
              <X size={16} />
            </button>
          </div>
        )}

        <div className="stats-grid">
          <div className="stat-card">
            <div className="stat-icon green">
              <BriefcaseBusiness size={23} />
            </div>
            <div>
              <span>Total Services</span>
              <strong>{stats.totalServices.toLocaleString("en-IN")}</strong>
              <small>All services on platform</small>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon green">
              <CheckCircle2 size={23} />
            </div>
            <div>
              <span>Active Services</span>
              <strong>{stats.activeServices.toLocaleString("en-IN")}</strong>
              <small>Currently visible</small>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon orange">
              <Clock3 size={23} />
            </div>
            <div>
              <span>Pending Approval</span>
              <strong>{stats.pendingApproval.toLocaleString("en-IN")}</strong>
              <small>Awaiting review</small>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon red">
              <XCircle size={23} />
            </div>
            <div>
              <span>Rejected Services</span>
              <strong>{stats.rejectedServices.toLocaleString("en-IN")}</strong>
              <small>Needs attention</small>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon purple">
              <EyeOff size={23} />
            </div>
            <div>
              <span>Inactive / Hidden</span>
              <strong>{stats.inactiveServices.toLocaleString("en-IN")}</strong>
              <small>Not currently visible</small>
            </div>
          </div>
        </div>

        <div className="filters-card">
          <div className="search-box">
            <Search size={18} />
            <input
              value={search}
              onChange={(event) => {
                setSearch(event.target.value);
                setPage(1);
              }}
              placeholder="Search by service name, business or keyword..."
            />
          </div>

          <select
            value={category}
            onChange={(event) => {
              setCategory(event.target.value);
              setPage(1);
              setActiveTab("all");
            }}
          >
            <option value="all">All Categories</option>
            {categories.map((item) => (
              <option key={item._id} value={item._id}>
                {item.name || item.title || item.categoryName || item.slug}
              </option>
            ))}
          </select>

          <select
            value={business}
            onChange={(event) => {
              setBusiness(event.target.value);
              setPage(1);
              setActiveTab("all");
            }}
          >
            <option value="all">All Businesses</option>
            {businesses.map((item) => (
              <option key={item._id} value={item._id}>
                {item.businessName}
              </option>
            ))}
          </select>

          <select
            value={status}
            onChange={(event) => {
              setStatus(event.target.value);
              setPage(1);
              setActiveTab("all");
            }}
          >
            <option value="all">All Status</option>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
          </select>

          <select
            value={approval}
            onChange={(event) => {
              setApproval(event.target.value);
              setPage(1);
              setActiveTab("all");
            }}
          >
            <option value="all">All Approval</option>
            <option value="approved">Approved</option>
            <option value="pending">Pending</option>
            <option value="rejected">Rejected</option>
          </select>

          <button className="filter-btn" onClick={() => loadServices(true)}>
            <SlidersHorizontal size={17} />
            Apply
          </button>

          <button className="reset-btn" onClick={resetFilters}>
            <RotateCcw size={16} />
            Reset
          </button>
        </div>

        <div className="table-card">
          <div className="tabs-row">
            <div className="service-tabs">
              {tabData.map(([value, label, count]) => (
                <button
                  key={value}
                  className={activeTab === value ? "tab active" : "tab"}
                  onClick={() => chooseTab(value)}
                >
                  {label}
                  <span>{count.toLocaleString("en-IN")}</span>
                </button>
              ))}
            </div>

            <div className="table-actions">
              <button onClick={exportServices}>
                <Download size={16} />
                Export
              </button>
              <button onClick={() => loadServices(true)}>
                <RefreshCw size={16} className={refreshing ? "spin" : ""} />
                Refresh
              </button>
              <button>
                <Columns3 size={16} />
                Columns
              </button>
            </div>
          </div>

          {loading ? (
            <div className="table-state">Loading services...</div>
          ) : services.length === 0 ? (
            <div className="table-state">
              <BriefcaseBusiness size={36} />
              <strong>No services found</strong>
              <span>Try changing your filters or add a new service.</span>
            </div>
          ) : (
            <div className="table-scroll">
              <table className="services-table">
                <thead>
                  <tr>
                    <th>Service</th>
                    <th>Business</th>
                    <th>Category</th>
                    <th>Price</th>
                    <th>Status</th>
                    <th>Approval</th>
                    <th>Added On</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {services.map((item) => {
                    const id = getId(item);
                    const statusText = serviceStatus(item);
                    const approvalText = approvalStatus(item);

                    return (
                      <tr key={id}>
                        <td>
                          <div className="service-cell">
                            <div className="service-image">
                              {item.image ? (
                                <img
                                  src={item.image}
                                  alt=""
                                  onError={(event) => {
                                    event.currentTarget.style.display = "none";
                                  }}
                                />
                              ) : (
                                <BriefcaseBusiness size={22} />
                              )}
                            </div>
                            <div>
                              <strong>{item.serviceName || "-"}</strong>
                              <small>ID: {item.serviceCode || "-"}</small>
                            </div>
                          </div>
                        </td>

                        <td>
                          <strong>{businessName(item)}</strong>
                          {item.business?.email && (
                            <small>{item.business.email}</small>
                          )}
                        </td>

                        <td>
                          <span className="category-pill">
                            {categoryName(item)}
                          </span>
                        </td>

                        <td>
                          <strong>{formatPrice(item.price)}</strong>
                          <small>{item.priceUnit || "Starting"}</small>
                        </td>

                        <td>
                          <span
                            className={`status-pill ${
                              statusText === "Active" ? "active" : "inactive"
                            }`}
                          >
                            <span />
                            {statusText}
                          </span>
                        </td>

                        <td>
                          <span
                            className={`approval-pill ${approvalText.toLowerCase()}`}
                          >
                            {approvalText === "Approved" && (
                              <CheckCircle2 size={13} />
                            )}
                            {approvalText === "Pending" && <Clock3 size={13} />}
                            {approvalText === "Rejected" && (
                              <XCircle size={13} />
                            )}
                            {approvalText}
                          </span>
                        </td>

                        <td>
                          <strong>{formatDate(item.createdAt)}</strong>
                          <small>
                            {item.createdAt
                              ? new Date(item.createdAt).toLocaleTimeString(
                                  "en-IN",
                                  { hour: "2-digit", minute: "2-digit" },
                                )
                              : ""}
                          </small>
                        </td>

                        <td>
                          <div className="row-actions">
                            <button
                              title="View"
                              onClick={() => setViewService(item)}
                            >
                              <Eye size={16} />
                            </button>
                            <button title="Edit" onClick={() => openEdit(item)}>
                              <Pencil size={16} />
                            </button>
                            <button
                              title={
                                item.status === false ? "Activate" : "Hide"
                              }
                              onClick={() => toggleStatus(item)}
                            >
                              {item.status === false ? (
                                <Eye size={16} />
                              ) : (
                                <EyeOff size={16} />
                              )}
                            </button>
                            <button
                              title="Delete"
                              className="danger"
                              onClick={() => removeService(item)}
                            >
                              <Trash2 size={16} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}

          <div className="pagination-row">
            <span>
              Page {page} of {totalPages}
            </span>

            <div className="pagination">
              <button
                disabled={page <= 1}
                onClick={() => setPage((value) => Math.max(value - 1, 1))}
              >
                <ChevronLeft size={17} />
              </button>

              <span className="current-page">{page}</span>

              <button
                disabled={page >= totalPages}
                onClick={() =>
                  setPage((value) => Math.min(value + 1, totalPages))
                }
              >
                <ChevronRight size={17} />
              </button>
            </div>

            <label className="rows-label">
              Rows per page
              <select
                value={limit}
                onChange={(event) => {
                  setLimit(Number(event.target.value));
                  setPage(1);
                }}
              >
                <option value={10}>10</option>
                <option value={20}>20</option>
                <option value={50}>50</option>
              </select>
            </label>
          </div>

          <div className="info-bar">
            <IndianRupee size={15} />
            Services are listed by businesses. Admins can approve, reject, edit,
            hide, or delete a service.
          </div>
        </div>

        {showForm && (
          <div className="modal-backdrop">
            <form className="service-modal" onSubmit={saveService}>
              <div className="modal-title">
                <div>
                  <h2>{editService ? "Edit Service" : "Add Service"}</h2>
                  <p>
                    {editService
                      ? "Update service information."
                      : "Create a service for a business."}
                  </p>
                </div>
                <button
                  type="button"
                  className="icon-close"
                  onClick={() => !saving && setShowForm(false)}
                >
                  <X size={20} />
                </button>
              </div>

              <div className="form-grid">
                <label>
                  Service Name
                  <input
                    required
                    value={form.serviceName}
                    onChange={(event) =>
                      setForm((value) => ({
                        ...value,
                        serviceName: event.target.value,
                      }))
                    }
                    placeholder="e.g. Premium Car Detailing"
                  />
                </label>

                <label>
                  Business
                  <select
                    required
                    value={form.business}
                    onChange={(event) =>
                      setForm((value) => ({
                        ...value,
                        business: event.target.value,
                      }))
                    }
                  >
                    <option value="">Select business</option>
                    {businesses.map((item) => (
                      <option key={item._id} value={item._id}>
                        {item.businessName}
                      </option>
                    ))}
                  </select>
                </label>

                <label>
                  Category
                  <select
                    required
                    value={form.category}
                    onChange={(event) =>
                      setForm((value) => ({
                        ...value,
                        category: event.target.value,
                      }))
                    }
                  >
                    <option value="">Select category</option>
                    {categories.map((item) => (
                      <option key={item._id} value={item._id}>
                        {item.name || item.title || item.categoryName}
                      </option>
                    ))}
                  </select>
                </label>

                <label>
                  Price
                  <input
                    type="number"
                    min="0"
                    value={form.price}
                    onChange={(event) =>
                      setForm((value) => ({
                        ...value,
                        price: event.target.value,
                      }))
                    }
                    placeholder="1999"
                  />
                </label>

                <label>
                  Price Unit
                  <select
                    value={form.priceUnit}
                    onChange={(event) =>
                      setForm((value) => ({
                        ...value,
                        priceUnit: event.target.value,
                      }))
                    }
                  >
                    <option>Starting</option>
                    <option>Per Visit</option>
                    <option>Per Hour</option>
                    <option>Per Month</option>
                    <option>Per Plate</option>
                    <option>Per Session</option>
                  </select>
                </label>

                <label>
                  Status
                  <select
                    value={String(form.status)}
                    onChange={(event) =>
                      setForm((value) => ({
                        ...value,
                        status: event.target.value === "true",
                      }))
                    }
                  >
                    <option value="true">Active</option>
                    <option value="false">Inactive / Hidden</option>
                  </select>
                </label>

                <label>
                  Approval
                  <select
                    value={form.approvalStatus}
                    onChange={(event) =>
                      setForm((value) => ({
                        ...value,
                        approvalStatus: event.target.value,
                      }))
                    }
                  >
                    <option>Pending</option>
                    <option>Approved</option>
                    <option>Rejected</option>
                  </select>
                </label>

                <label>
                  Image URL
                  <input
                    value={form.image}
                    onChange={(event) =>
                      setForm((value) => ({
                        ...value,
                        image: event.target.value,
                      }))
                    }
                    placeholder="https://..."
                  />
                </label>

                <label className="full-width">
                  Description
                  <textarea
                    rows={4}
                    value={form.description}
                    onChange={(event) =>
                      setForm((value) => ({
                        ...value,
                        description: event.target.value,
                      }))
                    }
                    placeholder="Describe the service..."
                  />
                </label>

                <label className="checkbox-label full-width">
                  <input
                    type="checkbox"
                    checked={form.featured}
                    onChange={(event) =>
                      setForm((value) => ({
                        ...value,
                        featured: event.target.checked,
                      }))
                    }
                  />
                  Featured service
                </label>
              </div>

              <div className="modal-footer">
                <button
                  type="button"
                  className="secondary-btn"
                  disabled={saving}
                  onClick={() => setShowForm(false)}
                >
                  Cancel
                </button>
                <button className="add-service-btn" disabled={saving}>
                  {saving
                    ? "Saving..."
                    : editService
                      ? "Update Service"
                      : "Create Service"}
                </button>
              </div>
            </form>
          </div>
        )}

        {viewService && (
          <div
            className="modal-backdrop"
            onMouseDown={() => setViewService(null)}
          >
            <div
              className="service-modal view-modal"
              onMouseDown={(event) => event.stopPropagation()}
            >
              <div className="modal-title">
                <div>
                  <h2>{viewService.serviceName}</h2>
                  <p>{viewService.serviceCode || "Service details"}</p>
                </div>
                <button
                  className="icon-close"
                  onClick={() => setViewService(null)}
                >
                  <X size={20} />
                </button>
              </div>

              <div className="view-grid">
                <div>
                  <span>Business</span>
                  <strong>{businessName(viewService)}</strong>
                </div>
                <div>
                  <span>Category</span>
                  <strong>{categoryName(viewService)}</strong>
                </div>
                <div>
                  <span>Price</span>
                  <strong>
                    {formatPrice(viewService.price)}{" "}
                    {viewService.priceUnit || "Starting"}
                  </strong>
                </div>
                <div>
                  <span>Status</span>
                  <strong>{serviceStatus(viewService)}</strong>
                </div>
                <div>
                  <span>Approval</span>
                  <strong>{approvalStatus(viewService)}</strong>
                </div>
                <div>
                  <span>Added On</span>
                  <strong>{formatDate(viewService.createdAt)}</strong>
                </div>
                <div className="full-width">
                  <span>Description</span>
                  <strong>
                    {viewService.description || "No description."}
                  </strong>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </AdminShell>
  );
}
