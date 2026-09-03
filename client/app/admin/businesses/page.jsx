"use client";

import { useEffect, useMemo, useState } from "react";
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
  Store,
  MapPin,
  UserRound,
  Mail,
  Phone,
} from "lucide-react";

import AdminShell from "../../../components/AdminShell";

import {
  getAdminBusinesses,
  getAdminBusinessById,
  createAdminBusiness,
  updateAdminBusiness,
  deleteAdminBusiness,
} from "../../../services/adminBusinessService";

import "./businesses.css";

export default function BusinessesPage() {
  const [businesses, setBusinesses] = useState([]);

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All Categories");
  const [status, setStatus] = useState("All Status");
  const [verification, setVerification] = useState("All Verification");
  const [location, setLocation] = useState("All Locations");

  const [activeTab, setActiveTab] = useState("All Businesses");

  const [currentPage, setCurrentPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(10);

  const [menuId, setMenuId] = useState(null);

  const [viewBusiness, setViewBusiness] = useState(null);
  const [editBusiness, setEditBusiness] = useState(null);

  const [deleteId, setDeleteId] = useState(null);

  const [saving, setSaving] = useState(false);

  /* =========================================================
     LOAD BUSINESSES
  ========================================================= */

  const loadBusinesses = async (refresh = false) => {
    try {
      setError("");

      if (refresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      const result = await getAdminBusinesses();

      const data = Array.isArray(result?.data) ? result.data : [];

      setBusinesses(data);
    } catch (err) {
      console.error("Businesses load error:", err);

      setError(err?.message || "Failed to load businesses.");
      setBusinesses([]);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    loadBusinesses();
  }, []);

  /* =========================================================
     HELPERS
  ========================================================= */

  const getId = (business) => business?._id || business?.id;

  const getPhone = (business) =>
    business?.phone || business?.mobile || business?.phoneNumber || "-";

  const getAddress = (business) =>
    business?.address || business?.addressLine1 || "-";

  const isActive = (business) => {
    if (typeof business?.isActive === "boolean") {
      return business.isActive;
    }

    if (typeof business?.status === "boolean") {
      return business.status;
    }

    return String(business?.status || "").toLowerCase() === "active";
  };

  const isVerified = (business) => {
    if (typeof business?.isVerified === "boolean") {
      return business.isVerified;
    }

    return business?.verified === true;
  };

  const getBusinessStatus = (business) => {
    if (!isActive(business)) return "Inactive";

    if (
      String(business?.status || "").toLowerCase() === "rejected" ||
      String(business?.verificationStatus || "").toLowerCase() === "rejected"
    ) {
      return "Rejected";
    }

    if (!isVerified(business)) return "Pending";

    return "Active";
  };

  const getCategoryName = (business) => {
    if (!business?.category) return "Uncategorized";

    if (typeof business.category === "object") {
      return (
        business.category.name ||
        business.category.title ||
        business.category.categoryName ||
        "Uncategorized"
      );
    }

    return String(business.category);
  };

  const getLocation = (business) => {
    const city = business?.city || "";
    const state = business?.state || "";

    return [city, state].filter(Boolean).join(", ") || "-";
  };

  const formatDate = (date) => {
    if (!date) return "-";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  /* =========================================================
     FILTER OPTIONS
  ========================================================= */

  const categories = useMemo(() => {
    const values = businesses
      .map((business) => getCategoryName(business))
      .filter(Boolean);

    return ["All Categories", ...new Set(values)];
  }, [businesses]);

  const locations = useMemo(() => {
    const values = businesses
      .map((business) => getLocation(business))
      .filter((value) => value !== "-");

    return ["All Locations", ...new Set(values)];
  }, [businesses]);

  /* =========================================================
     STATISTICS
  ========================================================= */

  const stats = useMemo(() => {
    const total = businesses.length;

    const active = businesses.filter((business) => isActive(business)).length;

    const pending = businesses.filter(
      (business) => getBusinessStatus(business) === "Pending",
    ).length;

    const rejected = businesses.filter(
      (business) => getBusinessStatus(business) === "Rejected",
    ).length;

    const inactive = businesses.filter(
      (business) => !isActive(business),
    ).length;

    return {
      total,
      active,
      pending,
      rejected,
      inactive,
    };
  }, [businesses]);

  /* =========================================================
     FILTER DATA
  ========================================================= */

  const filteredBusinesses = useMemo(() => {
    const keyword = search.trim().toLowerCase();

    return businesses.filter((business) => {
      const name = String(
        business?.businessName || business?.name || "",
      ).toLowerCase();

      const owner = String(business?.ownerName || "").toLowerCase();

      const email = String(business?.email || "").toLowerCase();

      const phone = String(getPhone(business)).toLowerCase();

      const city = String(business?.city || "").toLowerCase();

      const categoryName = getCategoryName(business);

      const matchesSearch =
        !keyword ||
        name.includes(keyword) ||
        owner.includes(keyword) ||
        email.includes(keyword) ||
        phone.includes(keyword) ||
        city.includes(keyword);

      const matchesCategory =
        category === "All Categories" || categoryName === category;

      const businessStatus = getBusinessStatus(business);

      let matchesStatus = true;

      if (status !== "All Status") {
        matchesStatus = businessStatus === status;
      }

      let matchesVerification = true;

      if (verification === "Verified") {
        matchesVerification = isVerified(business);
      }

      if (verification === "Pending") {
        matchesVerification = !isVerified(business);
      }

      const matchesLocation =
        location === "All Locations" || getLocation(business) === location;

      let matchesTab = true;

      if (activeTab === "Active") {
        matchesTab = businessStatus === "Active";
      }

      if (activeTab === "Pending") {
        matchesTab = businessStatus === "Pending";
      }

      if (activeTab === "Rejected") {
        matchesTab = businessStatus === "Rejected";
      }

      if (activeTab === "Inactive / Hidden") {
        matchesTab = !isActive(business);
      }

      return (
        matchesSearch &&
        matchesCategory &&
        matchesStatus &&
        matchesVerification &&
        matchesLocation &&
        matchesTab
      );
    });
  }, [businesses, search, category, status, verification, location, activeTab]);

  /* =========================================================
     PAGINATION
  ========================================================= */

  const totalPages = Math.max(
    1,
    Math.ceil(filteredBusinesses.length / rowsPerPage),
  );

  const safePage = Math.min(currentPage, totalPages);

  const paginatedBusinesses = useMemo(() => {
    const start = (safePage - 1) * rowsPerPage;

    return filteredBusinesses.slice(start, start + rowsPerPage);
  }, [filteredBusinesses, safePage, rowsPerPage]);

  useEffect(() => {
    setCurrentPage(1);
  }, [
    search,
    category,
    status,
    verification,
    location,
    activeTab,
    rowsPerPage,
  ]);

  /* =========================================================
     RESET
  ========================================================= */

  const resetFilters = () => {
    setSearch("");
    setCategory("All Categories");
    setStatus("All Status");
    setVerification("All Verification");
    setLocation("All Locations");
    setActiveTab("All Businesses");
    setCurrentPage(1);
  };

  /* =========================================================
     DELETE
  ========================================================= */

  const handleDelete = async (business) => {
    const id = getId(business);

    if (!id) {
      alert("Business ID not found.");
      return;
    }

    const name = business?.businessName || business?.name || "this business";

    const confirmed = window.confirm(
      `Are you sure you want to delete "${name}"?`,
    );

    if (!confirmed) return;

    try {
      setDeleteId(id);

      await deleteAdminBusiness(id);

      setBusinesses((previous) =>
        previous.filter((item) => String(getId(item)) !== String(id)),
      );

      setMenuId(null);
    } catch (err) {
      alert(err?.message || "Failed to delete business.");
    } finally {
      setDeleteId(null);
    }
  };

  /* =========================================================
     EDIT
  ========================================================= */

  const handleEdit = (business) => {
    setEditBusiness({
      ...business,
      phone: business?.phone || business?.mobile || "",
    });

    setMenuId(null);
  };

  const handleSaveEdit = async (event) => {
    event.preventDefault();

    if (!editBusiness) return;

    const id = getId(editBusiness);

    if (!id) {
      alert("Business ID not found.");
      return;
    }

    try {
      setSaving(true);

      const payload = {
        businessName: editBusiness.businessName,
        ownerName: editBusiness.ownerName,
        email: editBusiness.email,
        mobile: editBusiness.mobile || editBusiness.phone || "",
        phone: editBusiness.phone || editBusiness.mobile || "",
        city: editBusiness.city,
        state: editBusiness.state,
        pincode: editBusiness.pincode,
        description: editBusiness.description,
        isActive: editBusiness.isActive,
        isVerified: editBusiness.isVerified,
        verified: editBusiness.verified,
        status: editBusiness.status,
      };

      const result = await updateAdminBusiness(id, payload);

      const updated = result?.data || result?.business || editBusiness;

      setBusinesses((previous) =>
        previous.map((business) =>
          String(getId(business)) === String(id)
            ? {
                ...business,
                ...updated,
              }
            : business,
        ),
      );

      setEditBusiness(null);
    } catch (err) {
      alert(err?.message || "Failed to update business.");
    } finally {
      setSaving(false);
    }
  };

  /* =========================================================
     VIEW
  ========================================================= */

  const handleView = async (business) => {
    try {
      const id = getId(business);

      if (!id) {
        setViewBusiness(business);
        return;
      }

      const result = await getAdminBusinessById(id);

      setViewBusiness(result?.data || result?.business || business);
    } catch (err) {
      console.error(err);
      setViewBusiness(business);
    }

    setMenuId(null);
  };

  /* =========================================================
     EXPORT
  ========================================================= */

  const handleExport = () => {
    const headers = [
      "Business",
      "Owner",
      "Email",
      "Phone",
      "Category",
      "Location",
      "Status",
      "Verification",
      "Rating",
      "Created",
    ];

    const rows = filteredBusinesses.map((business) => [
      business?.businessName || "",
      business?.ownerName || "",
      business?.email || "",
      getPhone(business),
      getCategoryName(business),
      getLocation(business),
      getBusinessStatus(business),
      isVerified(business) ? "Verified" : "Pending",
      business?.rating ?? 0,
      formatDate(business?.createdAt),
    ]);

    const csv = [headers, ...rows]
      .map((row) =>
        row
          .map((value) => `"${String(value).replaceAll('"', '""')}"`)
          .join(","),
      )
      .join("\n");

    const blob = new Blob([csv], {
      type: "text/csv;charset=utf-8;",
    });

    const url = URL.createObjectURL(blob);

    const link = document.createElement("a");

    link.href = url;
    link.download = "bizconnect-businesses.csv";

    link.click();

    URL.revokeObjectURL(url);
  };

  /* =========================================================
     RENDER
  ========================================================= */

  return (
    <AdminShell>
      <div className="businesses-page">
        {/* =====================================================
            HEADER
        ===================================================== */}

        <div className="businesses-header">
          <div>
            <div className="business-title-row">
              <Store size={27} />
              <h1>Businesses</h1>
            </div>

            <p>
              Manage all registered businesses, verify details, and control
              visibility.
            </p>
          </div>

          <div className="business-header-actions">
            <button
              className="refresh-btn"
              onClick={() => loadBusinesses(true)}
              disabled={refreshing}
            >
              <RefreshCw size={16} className={refreshing ? "spin" : ""} />

              {refreshing ? "Refreshing..." : "Refresh"}
            </button>

            <button
              className="add-business-btn"
              onClick={() => alert("Add Business form can be connected next.")}
            >
              <Plus size={17} />
              Add Business
            </button>
          </div>
        </div>

        {/* =====================================================
            ERROR
        ===================================================== */}

        {error && (
          <div className="business-error">
            {error}

            <button onClick={() => loadBusinesses()}>Retry</button>
          </div>
        )}

        {/* =====================================================
            STAT CARDS
        ===================================================== */}

        <div className="business-stats-grid">
          <StatCard
            icon={<Store size={23} />}
            title="Total Businesses"
            value={stats.total}
            type="blue"
          />

          <StatCard
            icon={<CheckCircle2 size={23} />}
            title="Active Businesses"
            value={stats.active}
            type="green"
          />

          <StatCard
            icon={<Clock3 size={23} />}
            title="Pending Approval"
            value={stats.pending}
            type="orange"
          />

          <StatCard
            icon={<XCircle size={23} />}
            title="Rejected Businesses"
            value={stats.rejected}
            type="red"
          />

          <StatCard
            icon={<EyeOff size={23} />}
            title="Inactive / Hidden"
            value={stats.inactive}
            type="purple"
          />
        </div>

        {/* =====================================================
            FILTER BOX
        ===================================================== */}

        <div className="business-filter-box">
          <div className="filter-search">
            <Search size={18} />

            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by business name, owner or phone..."
            />
          </div>

          <FilterSelect
            value={category}
            options={categories}
            onChange={setCategory}
          />

          <FilterSelect
            value={status}
            options={[
              "All Status",
              "Active",
              "Pending",
              "Rejected",
              "Inactive",
            ]}
            onChange={setStatus}
          />

          <FilterSelect
            value={verification}
            options={["All Verification", "Verified", "Pending"]}
            onChange={setVerification}
          />

          <FilterSelect
            value={location}
            options={locations}
            onChange={setLocation}
          />

          <button className="more-filter-btn">
            <SlidersHorizontal size={16} />
            More Filters
          </button>

          <button className="reset-btn" onClick={resetFilters}>
            <RotateCcw size={15} />
            Reset
          </button>
        </div>

        {/* =====================================================
            TABLE CARD
        ===================================================== */}

        <div className="business-table-card">
          {/* TABS */}

          <div className="business-tabs-row">
            <div className="business-tabs">
              {[
                ["All Businesses", stats.total],
                ["Active", stats.active],
                ["Pending", stats.pending],
                ["Rejected", stats.rejected],
                ["Inactive / Hidden", stats.inactive],
              ].map(([label, count]) => (
                <button
                  key={label}
                  className={
                    activeTab === label ? "business-tab active" : "business-tab"
                  }
                  onClick={() => setActiveTab(label)}
                >
                  {label}
                  <span>{count}</span>
                </button>
              ))}
            </div>

            <div className="table-tools">
              <button onClick={handleExport} className="table-tool-btn">
                <Download size={15} />
                Export
                <ChevronDown size={14} />
              </button>

              <button className="table-tool-btn">
                <Columns3 size={15} />
                Columns
              </button>
            </div>
          </div>

          {/* TABLE */}

          <div className="business-table-wrapper">
            <table className="business-table">
              <thead>
                <tr>
                  <th className="check-col">
                    <input type="checkbox" />
                  </th>

                  <th>Business</th>
                  <th>Owner</th>
                  <th>Category</th>
                  <th>Location</th>
                  <th>Status</th>
                  <th>Verification</th>
                  <th>Added On</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {loading ? (
                  <tr>
                    <td colSpan="9" className="table-message">
                      <RefreshCw size={20} className="spin" />
                      Loading businesses...
                    </td>
                  </tr>
                ) : paginatedBusinesses.length === 0 ? (
                  <tr>
                    <td colSpan="9" className="table-message">
                      <Store size={28} />

                      <strong>No businesses found</strong>

                      <span>Try changing your search or filters.</span>
                    </td>
                  </tr>
                ) : (
                  paginatedBusinesses.map((business) => {
                    const id = getId(business);

                    const businessStatus = getBusinessStatus(business);

                    return (
                      <tr key={id}>
                        <td>
                          <input type="checkbox" />
                        </td>

                        <td>
                          <div className="business-cell">
                            <div className="business-avatar">
                              {business?.logo ? (
                                <img src={business.logo} alt="" />
                              ) : (
                                <Store size={20} />
                              )}
                            </div>

                            <div>
                              <strong>
                                {business?.businessName ||
                                  business?.name ||
                                  "Unnamed Business"}
                              </strong>

                              <small>ID: {String(id || "").slice(-8)}</small>
                            </div>
                          </div>
                        </td>

                        <td>
                          <div className="owner-cell">
                            <UserRound size={15} />

                            <span>{business?.ownerName || "-"}</span>
                          </div>
                        </td>

                        <td>
                          <span className="category-badge">
                            {getCategoryName(business)}
                          </span>
                        </td>

                        <td>
                          <div className="location-cell">
                            <MapPin size={15} />

                            <span>
                              {getLocation(business)}

                              {business?.pincode && (
                                <small>{business.pincode}</small>
                              )}
                            </span>
                          </div>
                        </td>

                        <td>
                          <StatusBadge status={businessStatus} />
                        </td>

                        <td>
                          <VerificationBadge verified={isVerified(business)} />
                        </td>

                        <td>
                          <div className="date-cell">
                            {formatDate(business?.createdAt)}
                          </div>
                        </td>

                        <td>
                          <div className="action-buttons">
                            <button
                              title="View"
                              onClick={() => handleView(business)}
                            >
                              <Eye size={16} />
                            </button>

                            <button
                              title="Edit"
                              onClick={() => handleEdit(business)}
                            >
                              <Pencil size={16} />
                            </button>

                            <button
                              title="Delete"
                              disabled={deleteId === id}
                              onClick={() => handleDelete(business)}
                            >
                              <Trash2 size={16} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>

          {/* ===================================================
              PAGINATION
          =================================================== */}

          <div className="business-pagination">
            <div>
              Showing{" "}
              <strong>
                {filteredBusinesses.length === 0
                  ? 0
                  : (safePage - 1) * rowsPerPage + 1}
              </strong>{" "}
              to{" "}
              <strong>
                {Math.min(safePage * rowsPerPage, filteredBusinesses.length)}
              </strong>{" "}
              of <strong>{filteredBusinesses.length}</strong> businesses
            </div>

            <div className="pagination-controls">
              <button
                disabled={safePage === 1}
                onClick={() => setCurrentPage((page) => Math.max(1, page - 1))}
              >
                <ChevronLeft size={17} />
              </button>

              {Array.from(
                {
                  length: Math.min(totalPages, 5),
                },
                (_, index) => {
                  const page = index + 1;

                  return (
                    <button
                      key={page}
                      className={page === safePage ? "active" : ""}
                      onClick={() => setCurrentPage(page)}
                    >
                      {page}
                    </button>
                  );
                },
              )}

              <button
                disabled={safePage >= totalPages}
                onClick={() =>
                  setCurrentPage((page) => Math.min(totalPages, page + 1))
                }
              >
                <ChevronRight size={17} />
              </button>
            </div>

            <div className="rows-per-page">
              <span>Rows per page</span>

              <select
                value={rowsPerPage}
                onChange={(e) => setRowsPerPage(Number(e.target.value))}
              >
                <option value="10">10</option>
                <option value="20">20</option>
                <option value="50">50</option>
              </select>
            </div>
          </div>
        </div>
      </div>

      {/* =======================================================
          VIEW MODAL
      ======================================================= */}

      {viewBusiness && (
        <div className="modal-overlay" onClick={() => setViewBusiness(null)}>
          <div className="business-modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <div>
                <h2>Business Details</h2>

                <p>Complete business information</p>
              </div>

              <button onClick={() => setViewBusiness(null)}>
                <X size={20} />
              </button>
            </div>

            <div className="details-grid">
              <Detail label="Business Name" value={viewBusiness.businessName} />

              <Detail label="Owner" value={viewBusiness.ownerName} />

              <Detail label="Email" value={viewBusiness.email} />

              <Detail label="Phone" value={getPhone(viewBusiness)} />

              <Detail label="Category" value={getCategoryName(viewBusiness)} />

              <Detail label="Location" value={getLocation(viewBusiness)} />

              <Detail label="Pincode" value={viewBusiness.pincode} />

              <Detail label="Rating" value={viewBusiness.rating ?? 0} />

              <Detail
                label="Verification"
                value={isVerified(viewBusiness) ? "Verified" : "Pending"}
              />

              <Detail
                label="Created"
                value={formatDate(viewBusiness.createdAt)}
              />
            </div>

            <div className="detail-description">
              <label>Description</label>

              <p>{viewBusiness.description || "No description available."}</p>
            </div>
          </div>
        </div>
      )}

      {/* =======================================================
          EDIT MODAL
      ======================================================= */}

      {editBusiness && (
        <div className="modal-overlay" onClick={() => setEditBusiness(null)}>
          <div
            className="business-modal edit-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="modal-header">
              <div>
                <h2>Edit Business</h2>

                <p>Update business information</p>
              </div>

              <button onClick={() => setEditBusiness(null)}>
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSaveEdit}>
              <div className="edit-grid">
                <InputField
                  label="Business Name"
                  value={editBusiness.businessName || ""}
                  onChange={(value) =>
                    setEditBusiness({
                      ...editBusiness,
                      businessName: value,
                    })
                  }
                />

                <InputField
                  label="Owner Name"
                  value={editBusiness.ownerName || ""}
                  onChange={(value) =>
                    setEditBusiness({
                      ...editBusiness,
                      ownerName: value,
                    })
                  }
                />

                <InputField
                  label="Email"
                  value={editBusiness.email || ""}
                  onChange={(value) =>
                    setEditBusiness({
                      ...editBusiness,
                      email: value,
                    })
                  }
                />

                <InputField
                  label="Phone"
                  value={editBusiness.phone || editBusiness.mobile || ""}
                  onChange={(value) =>
                    setEditBusiness({
                      ...editBusiness,
                      phone: value,
                      mobile: value,
                    })
                  }
                />

                <InputField
                  label="City"
                  value={editBusiness.city || ""}
                  onChange={(value) =>
                    setEditBusiness({
                      ...editBusiness,
                      city: value,
                    })
                  }
                />

                <InputField
                  label="State"
                  value={editBusiness.state || ""}
                  onChange={(value) =>
                    setEditBusiness({
                      ...editBusiness,
                      state: value,
                    })
                  }
                />

                <InputField
                  label="Pincode"
                  value={editBusiness.pincode || ""}
                  onChange={(value) =>
                    setEditBusiness({
                      ...editBusiness,
                      pincode: value,
                    })
                  }
                />
              </div>

              <div className="modal-actions">
                <button
                  type="button"
                  className="cancel-btn"
                  onClick={() => setEditBusiness(null)}
                >
                  Cancel
                </button>

                <button type="submit" className="save-btn" disabled={saving}>
                  {saving ? "Saving..." : "Save Changes"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </AdminShell>
  );
}

/* =========================================================
   COMPONENTS
========================================================= */

function StatCard({ icon, title, value, type }) {
  return (
    <div className="stat-card">
      <div className={`stat-icon ${type}`}>{icon}</div>

      <div>
        <span>{title}</span>

        <strong>{value.toLocaleString()}</strong>
      </div>
    </div>
  );
}

function FilterSelect({ value, options, onChange }) {
  return (
    <div className="filter-select">
      <select value={value} onChange={(e) => onChange(e.target.value)}>
        {options.map((option) => (
          <option key={option} value={option}>
            {option}
          </option>
        ))}
      </select>

      <ChevronDown size={15} />
    </div>
  );
}

function StatusBadge({ status }) {
  const className = status.toLowerCase();

  return (
    <span className={`status-badge ${className}`}>
      <i />
      {status}
    </span>
  );
}

function VerificationBadge({ verified }) {
  return (
    <span
      className={
        verified ? "verification-badge verified" : "verification-badge pending"
      }
    >
      {verified ? <CheckCircle2 size={13} /> : <Clock3 size={13} />}

      {verified ? "Verified" : "Pending"}
    </span>
  );
}

function Detail({ label, value }) {
  return (
    <div className="detail-item">
      <label>{label}</label>

      <strong>{value || "-"}</strong>
    </div>
  );
}

function InputField({ label, value, onChange }) {
  return (
    <div className="input-field">
      <label>{label}</label>

      <input value={value} onChange={(e) => onChange(e.target.value)} />
    </div>
  );
}
