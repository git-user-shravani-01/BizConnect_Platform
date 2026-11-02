"use client";

import { useEffect, useMemo, useState } from "react";
import {
  FiSearch,
  FiPlus,
  FiEye,
  FiEdit,
  FiTrash2,
  FiPauseCircle,
  FiPlayCircle,
  FiFolder,
  FiDownload,
  FiFilter,
  FiChevronDown,
  FiChevronLeft,
  FiChevronRight,
  FiPackage,
  FiCheckCircle,
  FiClock,
  FiStar,
  FiX,
} from "react-icons/fi";

import DashboardLayout from "@/components/BusinessDashboard/Layout/DashboardLayout";

import { getBusinessServices, createService, updateService, deleteService } from "@/services/serviceService";

import { getCategories } from "@/services/categoryService";

import "./ServicesPage.css";

export default function ServicesPage() {
  // ==========================================
  // STATE
  // ==========================================

  const [services, setServices] = useState([]);
  const [categories, setCategories] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("all");
  const [status, setStatus] = useState("all");

  const [activeTab, setActiveTab] = useState("all");

  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({
    total: 0,
    page: 1,
    limit: 7,
    totalPages: 1,
  });

  const [stats, setStats] = useState({
    totalServices: 0,
    activeServices: 0,
    inactiveServices: 0,
    totalViews: 0,
  });

  const [showAddModal, setShowAddModal] = useState(false);
  const [modalMode, setModalMode] = useState("create");
  const [selectedService, setSelectedService] = useState(null);

  const [form, setForm] = useState({
    serviceName: "",
    category: "",
    description: "",
    image: "",
    price: "",
    status: true,
  });

  const [saving, setSaving] = useState(false);

  // ==========================================
  // LOAD SERVICES
  // ==========================================

  const loadServices = async () => {
    try {
      setLoading(true);
      setError("");

      let selectedStatus = status;

      if (activeTab === "active") {
        selectedStatus = "active";
      }

      if (activeTab === "inactive") {
        selectedStatus = "inactive";
      }

      const result = await getBusinessServices({
        search,
        category,
        status: selectedStatus,
        page,
        limit: 7,
      });

      setServices(result?.data || []);

      setPagination(
        result?.pagination || {
          total: 0,
          page,
          limit: 7,
          totalPages: 1,
        },
      );

      setStats(
        result?.stats || {
          totalServices: 0,
          activeServices: 0,
          inactiveServices: 0,
          totalViews: 0,
        },
      );

      if (result?.categories?.length) {
        setCategories(result.categories);
      }
    } catch (err) {
      console.error("Services Load Error:", err);
      setError(err.message || "Unable to load services");
      setServices([]);
    } finally {
      setLoading(false);
    }
  };

  // ==========================================
  // INITIAL LOAD
  // ==========================================

  useEffect(() => {
    loadServices();
  }, [page, category, status, activeTab]);

  useEffect(() => {
    getCategories()
      .then((result) => setCategories(Array.isArray(result?.data) ? result.data : Array.isArray(result) ? result : []))
      .catch((err) => console.warn("Unable to load service categories:", err.message));
  }, []);

  // ==========================================
  // SEARCH DELAY
  // ==========================================

  useEffect(() => {
    const timer = setTimeout(() => {
      if (page !== 1) {
        setPage(1);
      } else {
        loadServices();
      }
    }, 350);

    return () => clearTimeout(timer);
  }, [search]);

  // ==========================================
  // FORM CHANGE
  // ==========================================

  const handleFormChange = (e) => {
    const { name, value } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // ==========================================
  // ADD SERVICE
  // ==========================================

  const handleCreateService = async (e) => {
    e.preventDefault();
    if (modalMode === "view") return;

    if (!form.serviceName.trim()) {
      return;
    }

    if (!form.category) {
      return;
    }

    try {
      setSaving(true);

      const payload = {
        serviceName: form.serviceName.trim(),
        category: form.category,
        description: form.description.trim(),
        image: form.image.trim(),
        price: Number(form.price || 0),
        status: Boolean(form.status),
      };
      if (modalMode === "edit" && selectedService?._id) {
        await updateService(selectedService._id, payload);
      } else {
        await createService(payload);
      }

      setShowAddModal(false);
      setSelectedService(null);
      setModalMode("create");

      setForm({
        serviceName: "",
        category: "",
        description: "",
        image: "",
        price: "",
        status: true,
      });

      setPage(1);

      await loadServices();
    } catch (err) {
      console.error("Create Service Error:", err);
      alert(err.message || "Unable to create service");
    } finally {
      setSaving(false);
    }
  };

  // ==========================================
  // TAB CHANGE
  // ==========================================

  const handleTabChange = (tab) => {
    setActiveTab(tab);
    setPage(1);

    if (tab !== "all") {
      setStatus(tab);
    } else {
      setStatus("all");
    }
  };

  // ==========================================
  // CATEGORY OPTIONS
  // ==========================================

  const categoryOptions = useMemo(() => {
    if (categories?.length) {
      return categories;
    }

    return [];
  }, [categories]);

  // ==========================================
  // PRICE FORMAT
  // ==========================================

  const formatPrice = (price) => {
    const value = Number(price || 0);

    return `₹${value.toLocaleString("en-IN")}`;
  };

  // ==========================================
  // PAGE NUMBERS
  // ==========================================

  const pageNumbers = useMemo(() => {
    const totalPages = pagination.totalPages || 1;

    return Array.from({ length: totalPages }, (_, index) => index + 1);
  }, [pagination.totalPages]);

  // ==========================================
  // CATEGORY NAME
  // ==========================================

  const getCategoryName = (service) => {
    if (!service?.category) {
      return "Uncategorized";
    }

    if (typeof service.category === "string") {
      const found = categoryOptions.find(
        (item) => String(item._id) === String(service.category),
      );

      return found?.name || "Uncategorized";
    }

    return (
      service.category.name || service.category.categoryName || "Uncategorized"
    );
  };

  // ==========================================
  // DESCRIPTION
  // ==========================================

  const getDescription = (service) => {
    if (service?.description) {
      return service.description;
    }

    return "Professional service";
  };

  return (
    <DashboardLayout>
      <div className="services-page">
        {/* ==========================================
            PAGE HEADER
        ========================================== */}

        <div className="services-header">
          <div>
            <h1>Services</h1>

            <p>
              Manage your services and showcase what you offer to customers.
            </p>
          </div>

          <div className="services-header-actions">
            <button
              type="button"
              className="secondary-btn"
              onClick={() => alert("Category management coming next")}
            >
              <FiFolder size={18} />
              Manage Categories
            </button>

            <button
              type="button"
              className="primary-btn"
              onClick={() => openServiceModal()}
            >
              <FiPlus size={19} />
              Add New Service
            </button>
          </div>
        </div>

        {/* ==========================================
            STAT CARDS
        ========================================== */}

        <div className="service-stats">
          <div className="stat-card stat-green">
            <div className="stat-icon">
              <FiPackage size={27} />
            </div>

            <div className="stat-content">
              <span>Total Services</span>

              <strong>{stats.totalServices}</strong>

              <small>Across all categories</small>
            </div>
          </div>

          <div className="stat-card stat-blue">
            <div className="stat-icon">
              <FiCheckCircle size={27} />
            </div>

            <div className="stat-content">
              <span>Active Services</span>

              <strong>{stats.activeServices}</strong>

              <small>Visible to customers</small>
            </div>
          </div>

          <div className="stat-card stat-orange">
            <div className="stat-icon">
              <FiClock size={27} />
            </div>

            <div className="stat-content">
              <span>Inactive Services</span>

              <strong>{stats.inactiveServices}</strong>

              <small>Not visible to customers</small>
            </div>
          </div>

          <div className="stat-card stat-purple">
            <div className="stat-icon">
              <FiStar size={27} />
            </div>

            <div className="stat-content">
              <span>Total Views</span>

              <strong>
                {Number(stats.totalViews || 0).toLocaleString("en-IN")}
              </strong>

              <small>This month</small>
            </div>
          </div>
        </div>

        {/* ==========================================
            MAIN SERVICE CARD
        ========================================== */}

        <div className="services-card">
          {/* TABS */}

          <div className="services-tabs">
            <button
              type="button"
              className={activeTab === "all" ? "active" : ""}
              onClick={() => handleTabChange("all")}
            >
              All Services
            </button>

            <button
              type="button"
              className={activeTab === "active" ? "active" : ""}
              onClick={() => handleTabChange("active")}
            >
              Active Services
            </button>

            <button
              type="button"
              className={activeTab === "inactive" ? "active" : ""}
              onClick={() => handleTabChange("inactive")}
            >
              Inactive Services
            </button>

            <button
              type="button"
              className="category-tab"
              onClick={() => alert("Category management coming next")}
            >
              Categories
            </button>

            <div className="tab-actions">
              <button
                type="button"
                className="manage-category-btn"
                onClick={() => alert("Category management coming next")}
              >
                <FiFolder size={17} />
                Manage Categories
              </button>

              <button
                type="button"
                className="tab-add-btn"
                onClick={() => openServiceModal()}
              >
                <FiPlus size={19} />
                Add New Service
              </button>
            </div>
          </div>

          {/* ==========================================
              FILTER BAR
          ========================================== */}

          <div className="service-filter-bar">
            <div className="service-search">
              <FiSearch size={18} />

              <input
                type="text"
                placeholder="Search services..."
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPage(1);
                }}
              />
            </div>

            <div className="service-select">
              <select
                value={category}
                onChange={(e) => {
                  setCategory(e.target.value);
                  setPage(1);
                }}
              >
                <option value="all">All Categories</option>

                {categoryOptions.map((item) => (
                  <option key={item._id} value={item._id}>
                    {item.name || item.categoryName}
                  </option>
                ))}
              </select>

              <FiChevronDown size={16} />
            </div>

            <div className="service-select">
              <select
                value={status}
                onChange={(e) => {
                  setStatus(e.target.value);
                  setActiveTab("all");
                  setPage(1);
                }}
              >
                <option value="all">All Status</option>
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
              </select>

              <FiChevronDown size={16} />
            </div>

            <button
              type="button"
              className="more-filter-btn"
              onClick={() => {
                setSearch("");
                setCategory("all");
                setStatus("all");
                setActiveTab("all");
                setPage(1);
              }}
            >
              <FiFilter size={17} />
              More Filters
            </button>

            <button
              type="button"
              className="export-btn"
              onClick={() => {
                const rows = services.map((service) => ({
                  Service: service.serviceName,
                  Category: getCategoryName(service),
                  Price: service.price,
                  Status: service.status ? "Active" : "Inactive",
                  Views: service.views || 0,
                }));

                const csv = [
                  Object.keys(rows[0] || {}).join(","),
                  ...rows.map((row) =>
                    Object.values(row)
                      .map((value) => `"${value}"`)
                      .join(","),
                  ),
                ].join("\n");

                const blob = new Blob([csv], {
                  type: "text/csv;charset=utf-8;",
                });

                const url = URL.createObjectURL(blob);

                const link = document.createElement("a");

                link.href = url;
                link.download = "services.csv";
                link.click();

                URL.revokeObjectURL(url);
              }}
            >
              <FiDownload size={17} />
              Export
            </button>
          </div>

          {/* ==========================================
              ERROR
          ========================================== */}

          {error && <div className="service-error">{error}</div>}

          {/* ==========================================
              TABLE
          ========================================== */}

          <div className="services-table-wrapper">
            {loading ? (
              <div className="service-loading">
                <div className="loading-spinner" />
                <span>Loading services...</span>
              </div>
            ) : services.length === 0 ? (
              <div className="empty-services">
                <div className="empty-icon">
                  <FiPackage size={40} />
                </div>

                <h3>No services found</h3>

                <p>Try changing your filters or add your first service.</p>

                <button
                  type="button"
                  className="primary-btn"
                  onClick={() => openServiceModal()}
                >
                  <FiPlus size={19} />
                  Add New Service
                </button>
              </div>
            ) : (
              <table className="services-table">
                <thead>
                  <tr>
                    <th>SERVICE</th>
                    <th>CATEGORY</th>
                    <th>PRICE RANGE</th>
                    <th>STATUS</th>
                    <th>VIEWS</th>
                    <th>ACTIONS</th>
                  </tr>
                </thead>

                <tbody>
                  {services.map((service, index) => (
                    <tr key={service._id}>
                      <td>
                        <div className="service-name-cell">
                          <div className="service-image">
                            {service.image ? (
                              <img
                                src={service.image}
                                alt={service.serviceName}
                                onError={(e) => {
                                  e.currentTarget.style.display = "none";
                                  e.currentTarget.nextElementSibling.style.display =
                                    "flex";
                                }}
                              />
                            ) : null}

                            <span
                              className="service-image-placeholder"
                              style={{
                                display: service.image ? "none" : "flex",
                              }}
                            >
                              <FiPackage size={25} />
                            </span>
                          </div>

                          <div>
                            <strong>{service.serviceName}</strong>

                            <span>{getDescription(service)}</span>
                          </div>
                        </div>
                      </td>

                      <td>
                        <span className="category-name">
                          {getCategoryName(service)}
                        </span>
                      </td>

                      <td>
                        <strong className="price-value">
                          {formatPrice(service.price)}
                        </strong>
                      </td>

                      <td>
                        <span
                          className={`status-badge ${
                            service.status ? "active" : "inactive"
                          }`}
                        >
                          {service.status ? "Active" : "Inactive"}
                        </span>
                      </td>

                      <td>
                        <strong className="views-value">
                          {Number(service.views || 0).toLocaleString("en-IN")}
                        </strong>
                      </td>

                      <td>
                        <div className="service-actions">
                          <button
                            type="button"
                            title="View"
                            onClick={() => openServiceModal(service, "view")}
                          >
                            <FiEye size={18} />
                          </button>

                          <button
                            type="button"
                            title="Edit"
                            onClick={() => openServiceModal(service, "edit")}
                          >
                            <FiEdit size={18} />
                          </button>

                          <button
                            type="button"
                            title={service.status ? "Deactivate" : "Activate"}
                            onClick={() => handleToggleService(service)}
                          >
                            {service.status ? (
                              <FiPauseCircle size={18} />
                            ) : (
                              <FiPlayCircle size={18} />
                            )}
                          </button>

                          <button
                            type="button"
                            title="Delete"
                            className="delete-action"
                            onClick={() => handleDeleteService(service)}
                          >
                            <FiTrash2 size={18} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>

          {/* ==========================================
              PAGINATION
          ========================================== */}

          {!loading && services.length > 0 && (
            <div className="services-pagination">
              <span>
                Showing {(pagination.page - 1) * pagination.limit + 1} to{" "}
                {Math.min(pagination.page * pagination.limit, pagination.total)}{" "}
                of {pagination.total} services
              </span>

              <div className="pagination-buttons">
                <button
                  type="button"
                  disabled={page <= 1}
                  onClick={() => setPage((prev) => Math.max(prev - 1, 1))}
                >
                  <FiChevronLeft size={18} />
                </button>

                {pageNumbers.map((number) => (
                  <button
                    type="button"
                    key={number}
                    className={page === number ? "current" : ""}
                    onClick={() => setPage(number)}
                  >
                    {number}
                  </button>
                ))}

                <button
                  type="button"
                  disabled={page >= pagination.totalPages}
                  onClick={() =>
                    setPage((prev) => Math.min(prev + 1, pagination.totalPages))
                  }
                >
                  <FiChevronRight size={18} />
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* ==========================================
          ADD SERVICE MODAL
      ========================================== */}

      {showAddModal && (
        <div
          className="service-modal-overlay"
          onClick={() => setShowAddModal(false)}
        >
          <div className="service-modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <div>
                <h2>{modalMode === "view" ? "View Service" : modalMode === "edit" ? "Edit Service" : "Add New Service"}</h2>
                <p>{modalMode === "view" ? "Service details." : modalMode === "edit" ? "Update your service details." : "Add a service to your business profile."}</p>
              </div>

              <button type="button" onClick={() => setShowAddModal(false)}>
                <FiX size={21} />
              </button>
            </div>

            <form className="service-form" onSubmit={handleCreateService}>
              <div className="form-group">
                <label>
                  Service Name <span>*</span>
                </label>

                <input
                  name="serviceName"
                  value={form.serviceName}
                  onChange={handleFormChange}
                  placeholder="Enter service name"
                  required
                  readOnly={modalMode === "view"}
                />
              </div>

              <div className="form-group">
                <label>
                  Category <span>*</span>
                </label>

                <select
                  name="category"
                  value={form.category}
                  onChange={handleFormChange}
                  required
                  disabled={modalMode === "view"}
                >
                  <option value="">Select category</option>

                  {categoryOptions.map((item) => (
                    <option key={item._id} value={item._id}>
                      {item.name || item.categoryName}
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>Starting Price</label>

                  <input
                    name="price"
                    type="number"
                    min="0"
                    value={form.price}
                    onChange={handleFormChange}
                    placeholder="₹ 0"
                    readOnly={modalMode === "view"}
                  />
                </div>

                <div className="form-group">
                  <label>Image URL</label>

                  <input
                    name="image"
                    value={form.image}
                    onChange={handleFormChange}
                    placeholder="https://..."
                    readOnly={modalMode === "view"}
                  />
                </div>
              </div>

              <div className="form-group">
                <label>Description</label>

                <textarea
                  name="description"
                  value={form.description}
                  onChange={handleFormChange}
                  placeholder="Describe your service..."
                  rows={4}
                  readOnly={modalMode === "view"}
                />
              </div>

              <div className="form-status">
                <label>Service Status</label>

                <label className="switch">
                  <input
                    type="checkbox"
                    checked={form.status}
                    disabled={modalMode === "view"}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, status: e.target.checked }))
                    }
                  />

                  <span />
                </label>

                <span>{form.status ? "Active" : "Inactive"}</span>
              </div>

              <div className="modal-actions">
                <button
                  type="button"
                  className="cancel-btn"
                  onClick={() => setShowAddModal(false)}
                >
                  Cancel
                </button>

                {modalMode !== "view" && (
                  <button type="submit" className="primary-btn" disabled={saving}>
                    {saving ? "Saving..." : <><FiPlus size={19} />{modalMode === "edit" ? "Save Changes" : "Create Service"}</>}
                  </button>
                )}
              </div>
            </form>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}
