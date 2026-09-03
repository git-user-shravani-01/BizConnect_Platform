"use client";

import { useEffect, useMemo, useState } from "react";
import { useParams } from "next/navigation";
import {
  Search,
  Plus,
  RefreshCw,
  MoreHorizontal,
  Pencil,
  Trash2,
  X,
  Check,
  AlertCircle,
} from "lucide-react";

import AdminShell from "../../../components/AdminShell";
import { adminApi } from "../../../services/adminApi";
import {
  getAdminBusinesses,
  updateAdminBusiness,
  deleteAdminBusiness,
} from "../../../services/adminBusinessService";

import "./admin-section.css";

/* =========================================================
   SECTION LABELS
========================================================= */

const labels = {
  "users-management": "Users Management",
  businesses: "Businesses",
  services: "Services",
  products: "Products",
  enquiries: "Enquiries",
  reviews: "Reviews",
  categories: "Categories",
  "reports-analytics": "Reports & Analytics",
  "cms-management": "CMS Management",
  "promotions-offers": "Promotions & Offers",
  notifications: "Notifications",
  "payments-subscriptions": "Payments & Subscriptions",
  settings: "Settings",
  "support-help": "Support & Help",
  "audit-logs": "Audit Logs",
};

/* =========================================================
   SECTION DESCRIPTIONS
========================================================= */

const descriptions = {
  "users-management":
    "View and manage all registered users on the BizConnect platform.",

  businesses:
    "View and manage registered businesses on the BizConnect platform.",

  services: "Manage services available across the BizConnect platform.",

  products: "Manage products listed by businesses.",

  enquiries: "Monitor customer enquiries submitted to businesses.",

  reviews: "Monitor and manage reviews submitted by customers.",

  categories: "Manage business categories available on the platform.",

  "reports-analytics": "View platform reports and analytics.",

  "cms-management": "Manage website content and CMS pages.",

  "promotions-offers": "Manage promotional campaigns and offers.",

  notifications: "Manage platform notifications.",

  "payments-subscriptions": "Manage subscriptions and payment-related records.",

  settings: "Manage platform configuration and settings.",

  "support-help": "Manage support tickets and help requests.",

  "audit-logs": "Review administrative activities and audit logs.",
};

/* =========================================================
   FORM FIELD CONFIGURATION
========================================================= */

const formFields = {
  "users-management": [
    { name: "name", label: "Name", placeholder: "Enter user name" },
    { name: "email", label: "Email", placeholder: "Enter email" },
    { name: "mobile", label: "Mobile", placeholder: "Enter mobile number" },
    {
      name: "status",
      label: "Status",
      type: "select",
      options: ["Active", "Inactive", "Pending"],
    },
  ],

  businesses: [
    {
      name: "name",
      label: "Business Name",
      placeholder: "Enter business name",
    },
    {
      name: "ownerName",
      label: "Owner Name",
      placeholder: "Enter owner name",
    },
    {
      name: "email",
      label: "Email",
      placeholder: "Enter business email",
    },
    {
      name: "mobile",
      label: "Mobile",
      placeholder: "Enter mobile number",
    },
    {
      name: "status",
      label: "Status",
      type: "select",
      options: ["Active", "Inactive", "Pending"],
    },
  ],

  services: [
    {
      name: "name",
      label: "Service Name",
      placeholder: "Enter service name",
    },
    {
      name: "status",
      label: "Status",
      type: "select",
      options: ["Active", "Inactive", "Pending"],
    },
  ],

  products: [
    {
      name: "name",
      label: "Product Name",
      placeholder: "Enter product name",
    },
    {
      name: "status",
      label: "Status",
      type: "select",
      options: ["Active", "Inactive", "Pending"],
    },
  ],

  enquiries: [
    {
      name: "name",
      label: "Customer Name",
      placeholder: "Enter customer name",
    },
    {
      name: "type",
      label: "Type",
      placeholder: "Service / Product / Business",
    },
    {
      name: "status",
      label: "Status",
      type: "select",
      options: ["New", "Pending", "In Progress", "Replied", "Closed"],
    },
  ],

  reviews: [
    {
      name: "name",
      label: "Customer Name",
      placeholder: "Enter customer name",
    },
    {
      name: "type",
      label: "Type",
      placeholder: "Review",
    },
    {
      name: "status",
      label: "Status",
      type: "select",
      options: ["Published", "Pending", "Hidden"],
    },
  ],

  categories: [
    {
      name: "name",
      label: "Category Name",
      placeholder: "Enter category name",
    },
    {
      name: "status",
      label: "Status",
      type: "select",
      options: ["Active", "Inactive"],
    },
  ],

  "reports-analytics": [
    {
      name: "name",
      label: "Report Name",
      placeholder: "Enter report name",
    },
    {
      name: "status",
      label: "Status",
      type: "select",
      options: ["Ready", "Processing", "Pending"],
    },
  ],

  "cms-management": [
    {
      name: "name",
      label: "Page Name",
      placeholder: "Enter page name",
    },
    {
      name: "status",
      label: "Status",
      type: "select",
      options: ["Published", "Draft"],
    },
  ],

  "promotions-offers": [
    {
      name: "name",
      label: "Offer Name",
      placeholder: "Enter offer name",
    },
    {
      name: "status",
      label: "Status",
      type: "select",
      options: ["Active", "Scheduled", "Expired"],
    },
  ],

  notifications: [
    {
      name: "name",
      label: "Notification Name",
      placeholder: "Enter notification name",
    },
    {
      name: "status",
      label: "Status",
      type: "select",
      options: ["Sent", "Scheduled", "Draft"],
    },
  ],

  "payments-subscriptions": [
    {
      name: "name",
      label: "Plan Name",
      placeholder: "Enter plan name",
    },
    {
      name: "status",
      label: "Status",
      type: "select",
      options: ["Active", "Inactive", "Expired"],
    },
  ],

  settings: [
    {
      name: "name",
      label: "Setting Name",
      placeholder: "Enter setting name",
    },
    {
      name: "status",
      label: "Status",
      type: "select",
      options: ["Active", "Inactive"],
    },
  ],

  "support-help": [
    {
      name: "name",
      label: "Ticket",
      placeholder: "Enter ticket name",
    },
    {
      name: "status",
      label: "Status",
      type: "select",
      options: ["Open", "In Progress", "Closed"],
    },
  ],

  "audit-logs": [
    {
      name: "name",
      label: "Activity",
      placeholder: "Enter activity",
    },
    {
      name: "status",
      label: "Status",
      type: "select",
      options: ["Success", "Failed", "Warning"],
    },
  ],
};

/* =========================================================
   HELPERS
========================================================= */

function getDisplayName(row) {
  if (!row) return "—";

  return (
    row.name ||
    row.fullName ||
    row.businessName ||
    row.ownerName ||
    row.title ||
    row.customerName ||
    row.email ||
    row.id ||
    row._id ||
    "Unnamed"
  );
}

function getRowId(row, index) {
  return row?._id || row?.id || index + 1;
}

function getStatus(row) {
  if (!row) return "Active";

  if (typeof row.isActive === "boolean") {
    return row.isActive ? "Active" : "Inactive";
  }

  if (typeof row.status === "boolean") {
    return row.status ? "Active" : "Inactive";
  }

  return row.status || "Active";
}

function formatDate(date) {
  if (!date) return "—";

  try {
    return new Date(date).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  } catch {
    return "—";
  }
}

/* =========================================================
   PAGE
========================================================= */

export default function AdminSectionPage() {
  const params = useParams();

  const section = Array.isArray(params?.section)
    ? params.section[0]
    : params?.section;

  const title = labels[section] || "Admin";
  const description =
    descriptions[section] ||
    `Manage and monitor ${title.toLowerCase()} from the admin panel.`;

  const [rows, setRows] = useState([]);

  const [loading, setLoading] = useState(true);

  const [refreshing, setRefreshing] = useState(false);

  const [error, setError] = useState("");

  const [query, setQuery] = useState("");

  const [showAddModal, setShowAddModal] = useState(false);

  const [editingRow, setEditingRow] = useState(null);

  const [saving, setSaving] = useState(false);

  const [deletingId, setDeletingId] = useState(null);

  const [openMenu, setOpenMenu] = useState(null);

  const [formData, setFormData] = useState({});

  /* =======================================================
     LOAD DATA
  ======================================================= */

  const loadData = async (isRefresh = false) => {
    if (!section) return;

    try {
      setError("");

      if (isRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      let result;

      if (section === "businesses") {
        result = await getAdminBusinesses();
      } else {
        result = await adminApi.list(section);
      }

      console.log("Admin Section Result:", result);

      if (Array.isArray(result?.data)) {
        setRows(result.data);
      } else {
        setRows([]);
      }
    } catch (err) {
      console.error("Admin section load error:", err);

      setError(err?.message || "Unable to load this admin section.");

      setRows([]);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  /* =======================================================
     INITIAL LOAD
  ======================================================= */

  useEffect(() => {
    loadData();
  }, [section]);

  /* =======================================================
     SEARCH
  ======================================================= */

  const filteredRows = useMemo(() => {
    if (!query.trim()) {
      return rows;
    }

    const search = query.toLowerCase();

    return rows.filter((row) =>
      JSON.stringify(row).toLowerCase().includes(search),
    );
  }, [rows, query]);

  /* =======================================================
     OPEN ADD MODAL
  ======================================================= */

  const openAddModal = () => {
    const fields = formFields[section] || [
      {
        name: "name",
        label: "Name",
        placeholder: "Enter name",
      },
      {
        name: "status",
        label: "Status",
        type: "select",
        options: ["Active", "Inactive"],
      },
    ];

    const initialData = {};

    fields.forEach((field) => {
      initialData[field.name] =
        field.type === "select" ? field.options?.[0] || "" : "";
    });

    setFormData(initialData);
    setEditingRow(null);
    setShowAddModal(true);
    setOpenMenu(null);
  };

  /* =======================================================
     OPEN EDIT MODAL
  ======================================================= */

  const openEditModal = (row) => {
    setFormData({
      ...row,
      name:
        row.name ||
        row.fullName ||
        row.businessName ||
        row.title ||
        row.customerName ||
        "",
      status: getStatus(row),
    });

    setEditingRow(row);
    setShowAddModal(true);
    setOpenMenu(null);
  };

  /* =======================================================
     CLOSE MODAL
  ======================================================= */

  const closeModal = () => {
    if (saving) return;

    setShowAddModal(false);
    setEditingRow(null);
    setFormData({});
  };

  /* =======================================================
     FORM CHANGE
  ======================================================= */

  const handleFormChange = (e) => {
    const { name, value } = e.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  /* =======================================================
     SAVE RECORD
  ======================================================= */

  const handleSave = async (e) => {
    e.preventDefault();

    if (!formData.name?.trim()) {
      alert("Please enter a name.");
      return;
    }

    try {
      setSaving(true);

      let result;

      if (editingRow) {
        const id = editingRow._id || editingRow.id;

        if (section === "businesses") {
          result = await updateAdminBusiness(id, formData);
        } else {
          result = await adminApi.update(section, id, formData);
        }

        console.log("Update result:", result);

        /*
          Update local UI immediately.
        */

        setRows((previous) =>
          previous.map((row) => {
            const rowId = row._id || row.id;

            return String(rowId) === String(id)
              ? {
                  ...row,
                  ...formData,
                }
              : row;
          }),
        );

        alert(result?.message || "Record updated successfully.");
      } else {
        result = await adminApi.create(section, formData);

        console.log("Create result:", result);

        /*
          Add returned record to UI.
        */

        if (result?.data) {
          setRows((previous) => [result.data, ...previous]);
        } else {
          await loadData(true);
        }

        alert(result?.message || "Record created successfully.");
      }

      closeModal();
    } catch (err) {
      console.error("Save error:", err);

      alert(err?.message || "Unable to save record.");
    } finally {
      setSaving(false);
    }
  };

  /* =======================================================
     DELETE
  ======================================================= */

  const handleDelete = async (row) => {
    const id = row?._id || row?.id;

    if (!id) {
      alert("Record ID not found.");
      return;
    }

    const name = getDisplayName(row);

    const confirmed = window.confirm(
      `Are you sure you want to delete "${name}"?`,
    );

    if (!confirmed) return;

    try {
      setDeletingId(id);

      let result;

      if (section === "businesses") {
        result = await deleteAdminBusiness(id);
      } else {
        result = await adminApi.remove(section, id);
      }

      console.log("Delete result:", result);

      setRows((previous) =>
        previous.filter((item) => {
          const itemId = item?._id || item?.id;

          return String(itemId) !== String(id);
        }),
      );

      alert(result?.message || "Record deleted successfully.");
    } catch (err) {
      console.error("Delete error:", err);

      alert(err?.message || "Unable to delete record.");
    } finally {
      setDeletingId(null);
      setOpenMenu(null);
    }
  };

  /* =======================================================
     TABLE COLUMNS
  ======================================================= */

  const getColumns = () => {
    if (section === "users-management") {
      return ["ID", "User", "Email", "Mobile", "Role", "Status", "Created"];
    }

    if (section === "businesses") {
      return [
        "ID",
        "Business",
        "Owner",
        "Email",
        "Mobile",
        "Status",
        "Created",
      ];
    }

    if (section === "enquiries") {
      return ["ID", "Customer", "Type", "Status", "Created"];
    }

    if (section === "reviews") {
      return ["ID", "Customer", "Rating", "Status", "Created"];
    }

    return ["ID", "Name", "Status", "Created"];
  };

  const columns = getColumns();

  /* =======================================================
     RENDER TABLE ROW
  ======================================================= */

  const renderRow = (row, index) => {
    const id = getRowId(row, index);

    const status = getStatus(row);

    return (
      <tr key={id}>
        <td>
          <span className="record-id">{String(id).slice(-8)}</span>
        </td>

        {/* USERS */}

        {section === "users-management" && (
          <>
            <td>
              <div className="record-main">
                <strong>{row.fullName || row.name || "Unnamed User"}</strong>
              </div>
            </td>

            <td>{row.email || "—"}</td>

            <td>{row.mobile || "—"}</td>

            <td>
              <span className="role-badge">{row.role || "customer"}</span>
            </td>
          </>
        )}

        {/* BUSINESSES */}

        {section === "businesses" && (
          <>
            <td>
              <div className="record-main">
                <strong>
                  {row.businessName || row.name || "Unnamed Business"}
                </strong>
              </div>
            </td>

            <td>{row.ownerName || "—"}</td>

            <td>{row.email || "—"}</td>

            <td>{row.mobile || row.phone || "—"}</td>
          </>
        )}

        {/* ENQUIRIES */}

        {section === "enquiries" && (
          <>
            <td>
              <strong>{row.customerName || row.name || "—"}</strong>
            </td>

            <td>{row.type || (row.service ? "Service" : "Business")}</td>
          </>
        )}

        {/* REVIEWS */}

        {section === "reviews" && (
          <>
            <td>
              <strong>{row.name || row.customerName || "Customer"}</strong>
            </td>

            <td>{row.rating ? `${row.rating}/5` : "—"}</td>
          </>
        )}

        {/* DEFAULT */}

        {!["users-management", "businesses", "enquiries", "reviews"].includes(
          section,
        ) && (
          <td>
            <strong>{getDisplayName(row)}</strong>
          </td>
        )}

        {/* STATUS */}

        <td>
          <span
            className={`status status-${String(status)
              .toLowerCase()
              .replace(/\s+/g, "-")}`}
          >
            {status}
          </span>
        </td>

        {/* CREATED */}

        <td>{formatDate(row.createdAt)}</td>

        {/* ACTIONS */}

        <td className="actions-cell">
          <button
            type="button"
            className="dots"
            onClick={() => setOpenMenu(openMenu === id ? null : id)}
          >
            <MoreHorizontal size={18} />
          </button>

          {openMenu === id && (
            <div className="action-menu">
              <button type="button" onClick={() => openEditModal(row)}>
                <Pencil size={15} />
                Edit
              </button>

              <button
                type="button"
                className="delete-action"
                disabled={deletingId === id}
                onClick={() => handleDelete(row)}
              >
                <Trash2 size={15} />

                {deletingId === id ? "Deleting..." : "Delete"}
              </button>
            </div>
          )}
        </td>
      </tr>
    );
  };

  /* =======================================================
     RENDER
  ======================================================= */

  return (
    <AdminShell>
      <div className="section-page">
        {/* HEADER */}

        <div className="section-head">
          <div>
            <div className="section-title-row">
              <h1>{title}</h1>

              {!loading && <span className="count-badge">{rows.length}</span>}
            </div>

            <p>{description}</p>
          </div>

          <button type="button" className="primary" onClick={openAddModal}>
            <Plus size={17} />
            Add New
          </button>
        </div>

        {/* ERROR */}

        {error && (
          <div className="admin-error">
            <AlertCircle size={18} />

            <div>
              <strong>Unable to load data</strong>

              <p>{error}</p>
            </div>

            <button type="button" onClick={() => loadData()}>
              Retry
            </button>
          </div>
        )}

        {/* TOOLBAR */}

        <div className="section-toolbar">
          <div className="section-search">
            <Search size={17} />

            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={`Search ${title.toLowerCase()}...`}
            />

            {query && (
              <button
                type="button"
                className="clear-search"
                onClick={() => setQuery("")}
              >
                <X size={15} />
              </button>
            )}
          </div>

          <button
            type="button"
            onClick={() => loadData(true)}
            disabled={refreshing}
          >
            <RefreshCw size={16} className={refreshing ? "spin" : ""} />

            {refreshing ? "Refreshing..." : "Refresh"}
          </button>
        </div>

        {/* TABLE CARD */}

        <div className="section-card">
          {loading ? (
            <div className="loading-state">
              <RefreshCw size={25} className="spin" />

              <p>
                Loading {title.toLowerCase()}
                ...
              </p>
            </div>
          ) : filteredRows.length === 0 ? (
            <div className="empty">
              <div className="empty-icon">
                <Search size={25} />
              </div>

              <h3>No records found</h3>

              <p>
                {query
                  ? `No ${title.toLowerCase()} match your search.`
                  : `There are currently no ${title.toLowerCase()} records.`}
              </p>

              {query && (
                <button type="button" onClick={() => setQuery("")}>
                  Clear Search
                </button>
              )}
            </div>
          ) : (
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    {columns.map((column) => (
                      <th key={column}>{column}</th>
                    ))}

                    <th>Actions</th>
                  </tr>
                </thead>

                <tbody>{filteredRows.map(renderRow)}</tbody>
              </table>
            </div>
          )}
        </div>

        {/* FOOTER */}

        {!loading && rows.length > 0 && (
          <div className="section-footer">
            Showing <strong>{filteredRows.length}</strong> of{" "}
            <strong>{rows.length}</strong> records
          </div>
        )}
      </div>

      {/* =====================================================
          ADD / EDIT MODAL
      ===================================================== */}

      {showAddModal && (
        <div
          className="modal-overlay"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) {
              closeModal();
            }
          }}
        >
          <div className="admin-modal">
            {/* MODAL HEADER */}

            <div className="modal-header">
              <div>
                <h2>{editingRow ? "Edit Record" : "Add New Record"}</h2>

                <p>
                  {editingRow
                    ? `Update ${title.toLowerCase()} information.`
                    : `Create a new ${title.toLowerCase().replace(/s$/, "")}.`}
                </p>
              </div>

              <button
                type="button"
                className="modal-close"
                onClick={closeModal}
              >
                <X size={20} />
              </button>
            </div>

            {/* FORM */}

            <form className="admin-form" onSubmit={handleSave}>
              {(
                formFields[section] || [
                  {
                    name: "name",
                    label: "Name",
                    placeholder: "Enter name",
                  },
                  {
                    name: "status",
                    label: "Status",
                    type: "select",
                    options: ["Active", "Inactive"],
                  },
                ]
              ).map((field) => (
                <div className="form-field" key={field.name}>
                  <label>{field.label}</label>

                  {field.type === "select" ? (
                    <select
                      name={field.name}
                      value={formData[field.name] || ""}
                      onChange={handleFormChange}
                    >
                      {field.options.map((option) => (
                        <option key={option} value={option}>
                          {option}
                        </option>
                      ))}
                    </select>
                  ) : (
                    <input
                      type="text"
                      name={field.name}
                      value={formData[field.name] || ""}
                      onChange={handleFormChange}
                      placeholder={field.placeholder}
                    />
                  )}
                </div>
              ))}

              {/* MODAL ACTIONS */}

              <div className="modal-actions">
                <button
                  type="button"
                  className="cancel-btn"
                  onClick={closeModal}
                  disabled={saving}
                >
                  Cancel
                </button>

                <button type="submit" className="save-btn" disabled={saving}>
                  {saving ? (
                    <>
                      <RefreshCw size={16} className="spin" />
                      Saving...
                    </>
                  ) : (
                    <>
                      <Check size={16} />

                      {editingRow ? "Update" : "Create"}
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </AdminShell>
  );
}
