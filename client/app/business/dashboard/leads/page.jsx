"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";

import DashboardLayout from "@/components/BusinessDashboard/Layout/DashboardLayout";

import {
  FiSearch,
  FiEye,
  FiCornerUpLeft,
  FiPhone,
  FiMail,
  FiMoreHorizontal,
  FiDownload,
  FiFilter,
  FiCalendar,
  FiUsers,
  FiMessageSquare,
  FiClock,
  FiCheckCircle,
  FiSettings,
  FiSend,
} from "react-icons/fi";

import {
  getUserEnquiries,
  updateEnquiry,
  deleteEnquiry,
} from "@/services/enquiryService";

import "./LeadsPage.css";

const TABS = ["All Enquiries", "New", "Pending", "Responded", "Closed", "Spam"];

const ITEMS_PER_PAGE = 10;

/*
  Backend enum:
  Pending | Contacted | Completed | Cancelled

  Frontend display:
  Pending | Responded | Closed

  We therefore send Contacted when the UI says Responded,
  and Completed when the UI says Closed.
*/
const normalizeStatus = (status) => {
  if (status === "Contacted" || status === "Responded") return "Responded";
  if (status === "Completed" || status === "Cancelled" || status === "Closed") {
    return "Closed";
  }
  if (status === "Spam") return "Spam";
  if (status === "New") return "New";
  return "Pending";
};

const backendStatusFor = (displayStatus) => {
  if (displayStatus === "Responded") return "Contacted";
  if (displayStatus === "Closed") return "Completed";
  return displayStatus;
};

export default function LeadsPage() {
  const router = useRouter();

  const [enquiries, setEnquiries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All Status");
  const [serviceFilter, setServiceFilter] = useState("All Products / Services");
  const [activeTab, setActiveTab] = useState("All Enquiries");

  const [selectedIds, setSelectedIds] = useState([]);
  const [page, setPage] = useState(1);

  const [stats, setStats] = useState({
    total: 0,
    new: 0,
    pending: 0,
    responded: 0,
    closed: 0,
    spam: 0,
  });

  const loadEnquiries = async () => {
    try {
      setLoading(true);

      if (typeof window !== "undefined") {
        const token = localStorage.getItem("businessToken");

        // Do not block the page if the project uses another auth mechanism.
        // The API call itself remains the source of truth.
        if (!token) {
          console.warn("businessToken not found. Loading enquiries anyway.");
        }
      }

      const result = await getUserEnquiries();

      if (!result?.success) {
        throw new Error(result?.message || "Unable to load enquiries.");
      }

      const rows = Array.isArray(result.data) ? result.data : [];

      setEnquiries(rows);

      setStats({
        total: Number(result.stats?.total ?? result.count ?? rows.length),
        new: Number(result.stats?.new ?? 0),
        pending: Number(result.stats?.pending ?? 0),
        responded: Number(result.stats?.responded ?? 0),
        closed: Number(result.stats?.closed ?? 0),
        spam: Number(result.stats?.spam ?? 0),
      });

      // Remove selected IDs that no longer exist.
      const existingIds = new Set(rows.map((item) => item._id));
      setSelectedIds((current) => current.filter((id) => existingIds.has(id)));
    } catch (error) {
      console.error("Enquiries Loading Error:", error);
      alert(error?.message || "Unable to load enquiries.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadEnquiries();
  }, []);

  const serviceOptions = useMemo(() => {
    return [
      ...new Set(
        enquiries.map((item) => item?.service?.serviceName).filter(Boolean),
      ),
    ];
  }, [enquiries]);

  const filteredEnquiries = useMemo(() => {
    const query = search.trim().toLowerCase();

    return enquiries.filter((enquiry) => {
      const displayStatus = normalizeStatus(enquiry?.status);

      const matchesSearch =
        !query ||
        enquiry?.customerName?.toLowerCase().includes(query) ||
        enquiry?.email?.toLowerCase().includes(query) ||
        enquiry?.phone?.toLowerCase().includes(query) ||
        enquiry?.city?.toLowerCase().includes(query) ||
        enquiry?.message?.toLowerCase().includes(query) ||
        enquiry?.service?.serviceName?.toLowerCase().includes(query);

      const matchesStatus =
        statusFilter === "All Status" || displayStatus === statusFilter;

      const matchesService =
        serviceFilter === "All Products / Services" ||
        enquiry?.service?.serviceName === serviceFilter;

      const matchesTab =
        activeTab === "All Enquiries" || displayStatus === activeTab;

      return matchesSearch && matchesStatus && matchesService && matchesTab;
    });
  }, [enquiries, search, statusFilter, serviceFilter, activeTab]);

  useEffect(() => {
    setPage(1);
  }, [search, statusFilter, serviceFilter, activeTab]);

  const totalPages = Math.max(
    Math.ceil(filteredEnquiries.length / ITEMS_PER_PAGE),
    1,
  );

  const currentPage = Math.min(page, totalPages);

  const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;

  const paginatedEnquiries = filteredEnquiries.slice(
    startIndex,
    startIndex + ITEMS_PER_PAGE,
  );

  const currentIds = paginatedEnquiries
    .map((item) => item?._id)
    .filter(Boolean);

  const allSelected =
    currentIds.length > 0 && currentIds.every((id) => selectedIds.includes(id));

  const handleSelectAll = () => {
    if (allSelected) {
      setSelectedIds((current) =>
        current.filter((id) => !currentIds.includes(id)),
      );
    } else {
      setSelectedIds((current) => [...new Set([...current, ...currentIds])]);
    }
  };

  const handleSelect = (id) => {
    if (!id) return;

    setSelectedIds((current) =>
      current.includes(id)
        ? current.filter((item) => item !== id)
        : [...current, id],
    );
  };

  const handleStatusUpdate = async (id, displayStatus) => {
    if (!id || actionLoading) return;

    try {
      setActionLoading(true);

      const backendStatus = backendStatusFor(displayStatus);

      const result = await updateEnquiry(id, {
        status: backendStatus,
      });

      if (result?.success === false) {
        throw new Error(result?.message || "Unable to update enquiry.");
      }

      await loadEnquiries();
    } catch (error) {
      console.error("Update Enquiry Error:", error);
      alert(error?.message || "Unable to update enquiry.");
    } finally {
      setActionLoading(false);
    }
  };

  const handleMarkResponded = async (id) => {
    await handleStatusUpdate(id, "Responded");
  };

  const handleDeleteSelected = async () => {
    if (!selectedIds.length) {
      alert("Please select at least one enquiry.");
      return;
    }

    const confirmed = window.confirm(
      `Delete ${selectedIds.length} selected enquiry(s)?`,
    );

    if (!confirmed) return;

    try {
      setActionLoading(true);

      const results = await Promise.all(
        selectedIds.map((id) => deleteEnquiry(id)),
      );

      const failed = results.find((result) => result?.success === false);

      if (failed) {
        throw new Error(failed.message || "Unable to delete enquiries.");
      }

      setSelectedIds([]);
      await loadEnquiries();

      alert("Selected enquiries deleted successfully.");
    } catch (error) {
      console.error("Delete Enquiries Error:", error);
      alert(error?.message || "Unable to delete enquiries.");
    } finally {
      setActionLoading(false);
    }
  };

  const handleBulkResponded = async () => {
    if (!selectedIds.length) {
      alert("Please select at least one enquiry.");
      return;
    }

    try {
      setActionLoading(true);

      await Promise.all(
        selectedIds.map((id) =>
          updateEnquiry(id, {
            status: "Contacted",
          }),
        ),
      );

      setSelectedIds([]);
      await loadEnquiries();
    } catch (error) {
      console.error("Bulk Update Error:", error);
      alert(error?.message || "Unable to update enquiries.");
    } finally {
      setActionLoading(false);
    }
  };

  const handleExport = () => {
    if (!filteredEnquiries.length) {
      alert("No enquiries available to export.");
      return;
    }

    const headers = [
      "Customer Name",
      "Email",
      "Phone",
      "City",
      "Service",
      "Message",
      "Status",
      "Created At",
    ];

    const escapeCsv = (value) => {
      const text = String(value ?? "");
      return `"${text.replace(/"/g, '""')}"`;
    };

    const rows = filteredEnquiries.map((item) => [
      item?.customerName,
      item?.email,
      item?.phone,
      item?.city,
      item?.service?.serviceName || "General Enquiry",
      item?.message,
      normalizeStatus(item?.status),
      item?.createdAt,
    ]);

    const csv = [
      headers.map(escapeCsv).join(","),
      ...rows.map((row) => row.map(escapeCsv).join(",")),
    ].join("\n");

    const blob = new Blob([csv], {
      type: "text/csv;charset=utf-8;",
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = `bizconnect-enquiries-${new Date()
      .toISOString()
      .slice(0, 10)}.csv`;

    document.body.appendChild(link);
    link.click();
    link.remove();

    URL.revokeObjectURL(url);
  };

  const formatDate = (date) => {
    if (!date) return "—";

    const value = new Date(date);

    if (Number.isNaN(value.getTime())) return "—";

    return value.toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  const formatTime = (date) => {
    if (!date) return "";

    const value = new Date(date);

    if (Number.isNaN(value.getTime())) return "";

    return value.toLocaleTimeString("en-IN", {
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const getTabCount = (tab) => {
    if (tab === "All Enquiries") return stats.total;
    if (tab === "New") return stats.new;
    if (tab === "Pending") return stats.pending;
    if (tab === "Responded") return stats.responded;
    if (tab === "Closed") return stats.closed;
    if (tab === "Spam") return stats.spam;

    return 0;
  };

  if (loading) {
    return (
      <DashboardLayout>
        <main className="leads-page">
          <div className="leads-loading">Loading Leads / Enquiries...</div>
        </main>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <main className="leads-page">
        <section className="leads-header">
          <div>
            <h1>Leads / Enquiries</h1>
            <p>Manage all leads and enquiries from your customers.</p>
          </div>

          <div className="leads-header-actions">
            <button
              type="button"
              className="outline-btn"
              onClick={() => router.push("/business/dashboard/profile")}
            >
              <FiEye />
              View Public Profile
            </button>

            <button
              type="button"
              className="icon-header-btn"
              onClick={() => router.push("/business/dashboard/messages")}
              aria-label="Messages"
            >
              <FiMessageSquare />
            </button>

            <button type="button" className="profile-mini-btn">
              Rahul Sharma
            </button>
          </div>
        </section>

        <div className="leads-top-actions">
          <button type="button" className="outline-btn">
            <FiSettings />
            Manage Labels
          </button>

          <button type="button" className="primary-btn">
            <FiSend />
            Request Enquiries
          </button>
        </div>

        <section className="leads-stats">
          <article className="lead-stat-card green">
            <div className="lead-stat-icon">
              <FiUsers />
            </div>
            <div>
              <span>Total Enquiries</span>
              <strong>{stats.total}</strong>
              <small>All time enquiries</small>
            </div>
          </article>

          <article className="lead-stat-card blue">
            <div className="lead-stat-icon">
              <FiMessageSquare />
            </div>
            <div>
              <span>New Enquiries</span>
              <strong>{stats.new}</strong>
              <small>Last 7 days</small>
            </div>
          </article>

          <article className="lead-stat-card orange">
            <div className="lead-stat-icon">
              <FiClock />
            </div>
            <div>
              <span>Pending Enquiries</span>
              <strong>{stats.pending}</strong>
              <small>Awaiting response</small>
            </div>
          </article>

          <article className="lead-stat-card purple">
            <div className="lead-stat-icon">
              <FiCheckCircle />
            </div>
            <div>
              <span>Closed Enquiries</span>
              <strong>{stats.closed}</strong>
              <small>Successfully closed</small>
            </div>
          </article>
        </section>

        <section className="leads-content">
          <div className="filters-row">
            <div className="search-box">
              <FiSearch />
              <input
                type="text"
                placeholder="Search by name, email, phone or product..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option>All Status</option>
              <option>New</option>
              <option>Pending</option>
              <option>Responded</option>
              <option>Closed</option>
              <option>Spam</option>
            </select>

            <select
              value={serviceFilter}
              onChange={(e) => setServiceFilter(e.target.value)}
            >
              <option>All Products / Services</option>
              {serviceOptions.map((service) => (
                <option key={service} value={service}>
                  {service}
                </option>
              ))}
            </select>

            <button type="button" className="date-btn">
              <span>Select Date Range</span>
              <FiCalendar />
            </button>

            <button type="button" className="filter-btn">
              <FiFilter />
              More Filters
            </button>

            <button type="button" className="export-btn" onClick={handleExport}>
              <FiDownload />
              Export
            </button>
          </div>

          <div className="leads-tabs">
            {TABS.map((tab) => (
              <button
                type="button"
                key={tab}
                className={activeTab === tab ? "active" : ""}
                onClick={() => setActiveTab(tab)}
              >
                {tab} ({getTabCount(tab)})
              </button>
            ))}
          </div>

          <div className="leads-table-wrapper">
            <table className="leads-table">
              <thead>
                <tr>
                  <th>
                    <input
                      type="checkbox"
                      checked={allSelected}
                      onChange={handleSelectAll}
                      aria-label="Select all enquiries"
                    />
                  </th>
                  <th>ENQUIRY DETAILS</th>
                  <th>PRODUCT / SERVICE</th>
                  <th>STATUS</th>
                  <th>ENQUIRY DATE</th>
                  <th>LAST UPDATED</th>
                  <th>ACTIONS</th>
                </tr>
              </thead>

              <tbody>
                {paginatedEnquiries.length === 0 ? (
                  <tr>
                    <td colSpan="7" className="empty-state">
                      No enquiries found.
                    </td>
                  </tr>
                ) : (
                  paginatedEnquiries.map((enquiry) => {
                    const status = normalizeStatus(enquiry?.status);

                    const service =
                      enquiry?.service?.serviceName || "General Enquiry";

                    return (
                      <tr key={enquiry._id}>
                        <td>
                          <input
                            type="checkbox"
                            checked={selectedIds.includes(enquiry._id)}
                            onChange={() => handleSelect(enquiry._id)}
                            aria-label={`Select ${
                              enquiry.customerName || "enquiry"
                            }`}
                          />
                        </td>

                        <td>
                          <div className="customer-cell">
                            <div className="customer-avatar">
                              {(enquiry?.customerName || "C")
                                .charAt(0)
                                .toUpperCase()}
                            </div>

                            <div>
                              <strong>
                                {enquiry?.customerName || "Customer"}
                              </strong>
                              <span>{enquiry?.phone || "No phone"}</span>
                              <span>{enquiry?.email || "No email"}</span>
                            </div>
                          </div>
                        </td>

                        <td>
                          <div className="product-cell">
                            <strong>{service}</strong>
                            <span>{enquiry?.message || "No message"}</span>
                          </div>
                        </td>

                        <td>
                          <span
                            className={`status-badge ${status
                              .toLowerCase()
                              .replace(/\s+/g, "-")}`}
                          >
                            {status}
                          </span>
                        </td>

                        <td>
                          <div className="date-cell">
                            <span>{formatDate(enquiry?.createdAt)}</span>
                            <small>{formatTime(enquiry?.createdAt)}</small>
                          </div>
                        </td>

                        <td>
                          <div className="date-cell">
                            <span>{formatDate(enquiry?.updatedAt)}</span>
                            <small>{formatTime(enquiry?.updatedAt)}</small>
                          </div>
                        </td>

                        <td>
                          <div className="row-actions">
                            <button
                              type="button"
                              title="View"
                              onClick={() =>
                                router.push(
                                  `/business/dashboard/leads/${enquiry._id}`,
                                )
                              }
                            >
                              <FiEye />
                            </button>

                            <button
                              type="button"
                              title="Mark Responded"
                              disabled={actionLoading || status === "Responded"}
                              onClick={() => handleMarkResponded(enquiry._id)}
                            >
                              <FiCornerUpLeft />
                            </button>

                            <a
                              href={`tel:${enquiry?.phone || ""}`}
                              title="Call"
                            >
                              <FiPhone />
                            </a>

                            <a
                              href={`mailto:${enquiry?.email || ""}`}
                              title="Email"
                            >
                              <FiMail />
                            </a>

                            <button
                              type="button"
                              title="Close Enquiry"
                              disabled={actionLoading || status === "Closed"}
                              onClick={() =>
                                handleStatusUpdate(enquiry._id, "Closed")
                              }
                            >
                              <FiMoreHorizontal />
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

          <div className="leads-footer">
            <div className="bulk-actions">
              <label>
                <input
                  type="checkbox"
                  checked={allSelected}
                  onChange={handleSelectAll}
                />
                Select All
              </label>

              <button
                type="button"
                disabled={actionLoading || selectedIds.length === 0}
                onClick={handleBulkResponded}
              >
                Mark as Responded
              </button>

              <button
                type="button"
                className="delete-btn"
                disabled={actionLoading || selectedIds.length === 0}
                onClick={handleDeleteSelected}
              >
                Delete Selected
              </button>
            </div>

            <span className="showing-text">
              Showing {filteredEnquiries.length === 0 ? 0 : startIndex + 1} to{" "}
              {Math.min(
                startIndex + paginatedEnquiries.length,
                filteredEnquiries.length,
              )}{" "}
              of {filteredEnquiries.length} enquiries
            </span>

            <div className="pagination">
              <button
                type="button"
                disabled={currentPage === 1}
                onClick={() => setPage((current) => current - 1)}
              >
                ‹
              </button>

              {Array.from(
                { length: Math.min(totalPages, 5) },
                (_, index) => index + 1,
              ).map((number) => (
                <button
                  type="button"
                  key={number}
                  className={currentPage === number ? "active" : ""}
                  onClick={() => setPage(number)}
                >
                  {number}
                </button>
              ))}

              <button
                type="button"
                disabled={currentPage === totalPages}
                onClick={() => setPage((current) => current + 1)}
              >
                ›
              </button>
            </div>
          </div>
        </section>
      </main>
    </DashboardLayout>
  );
}
