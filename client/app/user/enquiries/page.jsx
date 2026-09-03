"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  FiSearch,
  FiMapPin,
  FiHeart,
  FiMessageSquare,
  FiBell,
  FiUser,
  FiBriefcase,
  FiSettings,
  FiShield,
  FiCreditCard,
  FiHelpCircle,
  FiLogOut,
  FiFileText,
  FiSend,
  FiClock,
  FiCheckCircle,
  FiXCircle,
  FiCalendar,
  FiFilter,
  FiMoreVertical,
  FiEye,
  FiChevronLeft,
  FiChevronRight,
  FiPlus,
} from "react-icons/fi";

import {
  createEnquiry,
  getUserEnquiries,
  deleteEnquiry,
} from "@/services/enquiryService";

import "./Enquiries.css";

const getCurrentUser = () => {
  if (typeof window === "undefined") return null;

  try {
    return JSON.parse(localStorage.getItem("user") || "null");
  } catch {
    return null;
  }
};

const getUserId = (user) =>
  user?.id || user?._id || user?.userId || user?.profile?.id || null;

const normalizeStatus = (status) => {
  if (status === "Contacted") return "Responded";
  if (status === "Completed") return "Closed";
  if (status === "Cancelled") return "Closed";

  return status || "New";
};

const formatDate = (date) => {
  if (!date) return "-";

  return new Date(date).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const formatTime = (date) => {
  if (!date) return "";

  return new Date(date).toLocaleTimeString("en-IN", {
    hour: "2-digit",
    minute: "2-digit",
  });
};

export default function EnquiriesPage() {
  const [user, setUser] = useState(null);
  const [enquiries, setEnquiries] = useState([]);
  const [stats, setStats] = useState({
    total: 0,
    sent: 0,
    inProgress: 0,
    replied: 0,
    closed: 0,
  });

  const [activeTab, setActiveTab] = useState("All");
  const [search, setSearch] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showNewEnquiry, setShowNewEnquiry] = useState(false);
  const [newEnquiry, setNewEnquiry] = useState({
    business: "",
    message: "",
  });
  const [creating, setCreating] = useState(false);

  const [page, setPage] = useState(1);
  const rowsPerPage = 8;

  useEffect(() => {
    const currentUser = getCurrentUser();
    setUser(currentUser);
  }, []);

  const loadEnquiries = async () => {
    const currentUser = getCurrentUser();
    const userId = getUserId(currentUser);

    if (!userId) {
      setError("User session not found. Please login again.");
      setLoading(false);
      return;
    }

    setLoading(true);
    setError("");

    const result = await getUserEnquiries({
      user: currentUser,
      userId,
      search,
      status:
        activeTab === "All"
          ? ""
          : activeTab === "In Progress"
            ? "Pending"
            : activeTab === "Replied"
              ? "Responded"
              : activeTab,
      startDate,
      endDate,
    });

    if (!result.success) {
      setError(result.message || "Failed to load enquiries.");
      setEnquiries([]);
      setLoading(false);
      return;
    }

    setEnquiries(result.data || []);

    setStats(
      result.stats || {
        total: result.count || 0,
        sent: result.count || 0,
        inProgress: 0,
        replied: 0,
        closed: 0,
      },
    );

    setPage(1);
    setLoading(false);
  };

  useEffect(() => {
    if (user) {
      loadEnquiries();
    }
  }, [user, activeTab, startDate, endDate]);

  const filteredEnquiries = useMemo(() => {
    const value = search.trim().toLowerCase();

    if (!value) return enquiries;

    return enquiries.filter((item) => {
      const business = item.business?.businessName?.toLowerCase() || "";

      const service = item.service?.serviceName?.toLowerCase() || "";

      const message = item.message?.toLowerCase() || "";

      return (
        business.includes(value) ||
        service.includes(value) ||
        message.includes(value)
      );
    });
  }, [enquiries, search]);

  const totalPages = Math.max(
    1,
    Math.ceil(filteredEnquiries.length / rowsPerPage),
  );

  const paginated = filteredEnquiries.slice(
    (page - 1) * rowsPerPage,
    page * rowsPerPage,
  );

  const handleDelete = async (id) => {
    const confirmed = window.confirm("Delete this enquiry permanently?");

    if (!confirmed) return;

    const result = await deleteEnquiry(id);

    if (!result.success) {
      alert(result.message || "Unable to delete enquiry.");
      return;
    }

    await loadEnquiries();
  };

  const handleAction = (item) => {
    const status = normalizeStatus(item.status);
    const businessName = item.business?.businessName || "Business";
    const serviceName = item.service?.serviceName || "General Enquiry";

    if (status === "Responded") {
      alert(
        `Reply status: Replied\n\n${businessName}\n\n` +
          `The current Enquiry API does not provide a separate reply field. ` +
          `The enquiry is marked as Responded.`,
      );
      return;
    }

    if (status === "Closed") {
      alert(
        `Enquiry Summary\n\nBusiness: ${businessName}\nService: ${serviceName}\n` +
          `Status: Closed\nDate: ${formatDate(item.updatedAt)}\n\n` +
          `${item.message || "No additional details."}`,
      );
      return;
    }

    alert(
      `Enquiry Details\n\nBusiness: ${businessName}\nService: ${serviceName}\n` +
        `Status: ${status === "Pending" ? "In Progress" : status}\n` +
        `Date: ${formatDate(item.createdAt)}\n\n` +
        `${item.message || "No additional details."}`,
    );
  };

  const handleCreateEnquiry = async (event) => {
    event.preventDefault();

    if (!newEnquiry.business.trim()) {
      alert("Please enter the Business ID.");
      return;
    }

    if (!newEnquiry.message.trim()) {
      alert("Please enter your enquiry.");
      return;
    }

    const currentUser = getCurrentUser();

    if (!currentUser) {
      alert("User session not found. Please login again.");
      return;
    }

    const userId = getUserId(currentUser);

    setCreating(true);

    const result = await createEnquiry({
      business: newEnquiry.business.trim(),
      customerName: currentUser.fullName || currentUser.name || "Customer",
      email: currentUser.email || "",
      phone: currentUser.mobile || currentUser.phone || "",
      city: currentUser.city || "Pune",
      message: newEnquiry.message.trim(),
      status: "New",
      ...(userId ? { user: userId } : {}),
    });

    setCreating(false);

    if (!result?.success) {
      alert(result?.message || "Unable to create enquiry.");
      return;
    }

    setShowNewEnquiry(false);
    setNewEnquiry({ business: "", message: "" });
    await loadEnquiries();
    alert("Enquiry submitted successfully.");
  };

  const tabs = [
    {
      label: "All Enquiries",
      value: "All",
      count: stats.total,
    },
    {
      label: "In Progress",
      value: "In Progress",
      count: stats.inProgress,
    },
    {
      label: "Replied",
      value: "Replied",
      count: stats.replied,
    },
    {
      label: "Closed",
      value: "Closed",
      count: stats.closed,
    },
  ];

  return (
    <div className="enquiries-page">
      {/* SIDEBAR */}
      <aside className="enquiries-sidebar">
        <div className="enquiries-brand">
          <div className="brand-mark">◆</div>

          <div>
            <strong>BizConnect</strong>
            <small>INDIA</small>
          </div>
        </div>

        <div className="side-section-title">MAIN</div>

        <nav>
          <Link href="/user/profile" className="side-link">
            <FiSearch />
            <span>Explore</span>
          </Link>

          <Link href="/businesses" className="side-link">
            <FiBriefcase />
            <span>Businesses</span>
          </Link>

          <Link href="/services" className="side-link">
            <FiSettings />
            <span>Services</span>
          </Link>

          <Link href="/products" className="side-link">
            <FiBriefcase />
            <span>Products</span>
          </Link>

          <Link href="/deals" className="side-link">
            <FiHeart />
            <span>Deals & Offers</span>
          </Link>

          <Link href="/events" className="side-link">
            <FiCalendar />
            <span>Events</span>
          </Link>

          <Link href="/blog" className="side-link">
            <FiFileText />
            <span>Blog</span>
          </Link>
        </nav>

        <div className="side-divider" />

        <div className="side-section-title">MY ACCOUNT</div>

        <nav>
          <Link href="/user/profile" className="side-link">
            <FiUser />
            <span>My Profile</span>
          </Link>

          <Link href="/user/messages" className="side-link">
            <FiMessageSquare />
            <span>Messages</span>
          </Link>

          <Link href="/user/enquiries" className="side-link active">
            <FiFileText />
            <span>My Enquiries</span>

            <b>{stats.total}</b>
          </Link>

          <Link href="/user/reviews" className="side-link">
            <FiCheckCircle />
            <span>Reviews</span>
          </Link>

          <Link href="/user/favorites" className="side-link">
            <FiHeart />
            <span>Favorites</span>
          </Link>

          <Link href="/user/addresses" className="side-link">
            <FiMapPin />
            <span>My Addresses</span>
          </Link>

          <Link href="/user/notifications" className="side-link">
            <FiBell />
            <span>Notifications</span>
          </Link>
        </nav>

        <div className="side-divider" />

        <div className="side-section-title">ACCOUNT & SETTINGS</div>

        <nav>
          <Link href="/user/account-settings" className="side-link">
            <FiSettings />
            <span>Account & Settings</span>
          </Link>

          <Link href="/user/privacy-security" className="side-link">
            <FiShield />
            <span>Privacy & Security</span>
          </Link>

          <Link href="/user/payment-methods" className="side-link">
            <FiCreditCard />
            <span>Payment Methods</span>
          </Link>
        </nav>

        <div className="side-section-title help-title">HELP & SUPPORT</div>

        <nav>
          <Link href="/help" className="side-link">
            <FiHelpCircle />
            <span>Help Center</span>
          </Link>

          <Link href="/support" className="side-link">
            <FiMessageSquare />
            <span>Contact Support</span>
          </Link>

          <Link href="/faqs" className="side-link">
            <FiHelpCircle />
            <span>FAQs</span>
          </Link>
        </nav>

        <button
          className="logout-link"
          onClick={() => {
            localStorage.removeItem("token");
            localStorage.removeItem("user");
            window.location.href = "/";
          }}
        >
          <FiLogOut />
          Logout
        </button>
      </aside>

      {/* MAIN */}
      <main className="enquiries-main">
        {/* HEADER */}
        <header className="enquiries-header">
          <div className="global-search">
            <FiSearch />
            <input placeholder="Search businesses, services, products..." />
          </div>

          <button className="location-button">
            <FiMapPin />
            Pune
            <span>⌄</span>
          </button>

          <div className="header-spacer" />

          <button className="header-icon">
            <FiHeart />
          </button>

          <button className="header-icon notification">
            <FiMessageSquare />
            <b>3</b>
          </button>

          <button className="header-icon notification">
            <FiBell />
            <b>7</b>
          </button>

          <Link href="/user/profile" className="header-profile">
            <div className="header-avatar">
              {user?.fullName?.charAt(0)?.toUpperCase() || "U"}
            </div>

            <div>
              <strong>{user?.fullName || "Rahul Sharma"}</strong>
              <small>View Profile</small>
            </div>
          </Link>
        </header>

        {/* CONTENT */}
        <section className="enquiries-content">
          <div className="page-heading">
            <div>
              <h1>My Enquiries</h1>
              <p>Track all your enquiries and their status in one place.</p>
            </div>

            <button
              className="new-enquiry-button"
              onClick={() => setShowNewEnquiry(true)}
            >
              <FiPlus />
              New Enquiry
            </button>
          </div>

          {/* STATS */}
          <div className="stats-grid">
            <StatCard
              icon={<FiFileText />}
              title="Total Enquiries"
              value={stats.total}
              subtitle="All time"
              type="purple"
            />

            <StatCard
              icon={<FiSend />}
              title="Sent"
              value={stats.sent}
              subtitle="Enquiries sent"
              type="blue"
            />

            <StatCard
              icon={<FiClock />}
              title="In Progress"
              value={stats.inProgress}
              subtitle="Awaiting response"
              type="orange"
            />

            <StatCard
              icon={<FiCheckCircle />}
              title="Replied"
              value={stats.replied}
              subtitle="Businesses replied"
              type="green"
            />

            <StatCard
              icon={<FiXCircle />}
              title="Closed"
              value={stats.closed}
              subtitle="Completed / Closed"
              type="red"
            />
          </div>

          {/* FILTER BAR */}
          <div className="enquiry-toolbar">
            <div className="enquiry-tabs">
              {tabs.map((tab) => (
                <button
                  key={tab.value}
                  className={activeTab === tab.value ? "active" : ""}
                  onClick={() => setActiveTab(tab.value)}
                >
                  {tab.label}
                  <span>{tab.count}</span>
                </button>
              ))}
            </div>

            <div className="toolbar-actions">
              <label className="date-filter">
                <FiCalendar />

                <input
                  type="date"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                />

                <span>–</span>

                <input
                  type="date"
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                />
              </label>

              <button
                className="filter-button"
                onClick={() => {
                  setSearch("");
                  setStartDate("");
                  setEndDate("");
                  setActiveTab("All");
                }}
              >
                <FiFilter />
                Filter
              </button>
            </div>
          </div>

          {/* SEARCH */}
          <div className="table-search">
            <FiSearch />

            <input
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Search enquiries..."
            />
          </div>

          {error && <div className="enquiry-error">{error}</div>}

          {/* TABLE */}
          <div className="enquiry-table-wrapper">
            <table className="enquiry-table">
              <thead>
                <tr>
                  <th>BUSINESS / SERVICE</th>
                  <th>ENQUIRY CATEGORY</th>
                  <th>ENQUIRY DETAILS</th>
                  <th>ENQUIRY DATE</th>
                  <th>STATUS</th>
                  <th>LAST UPDATE</th>
                  <th>ACTIONS</th>
                </tr>
              </thead>

              <tbody>
                {loading ? (
                  <tr>
                    <td colSpan="7" className="table-state">
                      Loading enquiries...
                    </td>
                  </tr>
                ) : paginated.length === 0 ? (
                  <tr>
                    <td colSpan="7" className="table-state">
                      <FiFileText />
                      <strong>No enquiries found</strong>
                      <span>Your enquiries will appear here.</span>
                    </td>
                  </tr>
                ) : (
                  paginated.map((item) => {
                    const status = normalizeStatus(item.status);

                    const businessName =
                      item.business?.businessName || "Business";

                    const serviceName =
                      item.service?.serviceName || "General Enquiry";

                    const category = item.service ? "Service" : "Business";

                    return (
                      <tr key={item._id}>
                        <td>
                          <div className="business-cell">
                            <div className="business-avatar">
                              {businessName.charAt(0).toUpperCase()}
                            </div>

                            <div>
                              <strong>{businessName}</strong>

                              <small>
                                {category === "Service"
                                  ? serviceName
                                  : "Business"}
                              </small>

                              <small>
                                <FiMapPin />
                                {item.business?.city || item.city || "Pune"}
                              </small>
                            </div>
                          </div>
                        </td>

                        <td>
                          <span
                            className={`category-badge ${category.toLowerCase()}`}
                          >
                            {category}
                          </span>
                        </td>

                        <td>
                          <div className="details-cell">
                            <strong>{serviceName}</strong>

                            <span>{item.message || "Enquiry submitted"}</span>
                          </div>
                        </td>

                        <td>
                          <div className="date-cell">
                            <strong>{formatDate(item.createdAt)}</strong>

                            <span>{formatTime(item.createdAt)}</span>
                          </div>
                        </td>

                        <td>
                          <span
                            className={`status-badge ${status
                              .toLowerCase()
                              .replace(" ", "-")}`}
                          >
                            <i />
                            {status === "Pending" ? "In Progress" : status}
                          </span>
                        </td>

                        <td>
                          <div className="date-cell">
                            <strong>{formatDate(item.updatedAt)}</strong>

                            <span>{formatTime(item.updatedAt)}</span>
                          </div>
                        </td>

                        <td>
                          <div className="action-cell">
                            <button
                              className="view-button"
                              onClick={() => handleAction(item)}
                            >
                              {status === "Responded" ? (
                                <FiMessageSquare />
                              ) : status === "Closed" ? (
                                <FiFileText />
                              ) : (
                                <FiEye />
                              )}

                              {status === "Responded"
                                ? "View Reply"
                                : status === "Closed"
                                  ? "View Summary"
                                  : "View Details"}
                            </button>

                            <button
                              className="more-button"
                              onClick={() => handleDelete(item._id)}
                              title="Delete enquiry"
                            >
                              <FiMoreVertical />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>

            <div className="table-footer">
              <span>
                Showing{" "}
                {filteredEnquiries.length === 0
                  ? 0
                  : (page - 1) * rowsPerPage + 1}{" "}
                to {Math.min(page * rowsPerPage, filteredEnquiries.length)} of{" "}
                {filteredEnquiries.length} enquiries
              </span>

              <div className="pagination">
                <button
                  disabled={page === 1}
                  onClick={() => setPage((value) => Math.max(1, value - 1))}
                >
                  <FiChevronLeft />
                </button>

                <button className="current-page">{page}</button>

                <button
                  disabled={page >= totalPages}
                  onClick={() =>
                    setPage((value) => Math.min(totalPages, value + 1))
                  }
                >
                  <FiChevronRight />
                </button>
              </div>
            </div>
          </div>
        </section>

        {showNewEnquiry && (
          <div
            className="new-enquiry-modal-overlay"
            onMouseDown={(event) => {
              if (event.target === event.currentTarget) {
                setShowNewEnquiry(false);
              }
            }}
            style={{
              position: "fixed",
              inset: 0,
              zIndex: 9999,
              background: "rgba(15, 23, 42, 0.45)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              padding: "20px",
            }}
          >
            <form
              onSubmit={handleCreateEnquiry}
              style={{
                width: "min(520px, 100%)",
                background: "#fff",
                borderRadius: "18px",
                padding: "28px",
                boxShadow: "0 25px 80px rgba(0,0,0,.2)",
              }}
            >
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  marginBottom: "20px",
                }}
              >
                <div>
                  <h2 style={{ margin: 0 }}>New Enquiry</h2>
                  <p style={{ margin: "6px 0 0", color: "#64748b" }}>
                    Send an enquiry to a business.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => setShowNewEnquiry(false)}
                  style={{
                    border: 0,
                    background: "#f1f5f9",
                    borderRadius: "50%",
                    width: 36,
                    height: 36,
                    cursor: "pointer",
                  }}
                >
                  <FiXCircle />
                </button>
              </div>

              <label style={{ display: "block", marginBottom: 8 }}>
                Business ID
              </label>
              <input
                value={newEnquiry.business}
                onChange={(event) =>
                  setNewEnquiry((current) => ({
                    ...current,
                    business: event.target.value,
                  }))
                }
                placeholder="Enter business ID"
                style={{
                  width: "100%",
                  boxSizing: "border-box",
                  padding: "12px 14px",
                  border: "1px solid #dbe2ea",
                  borderRadius: 10,
                  marginBottom: 18,
                }}
              />

              <label style={{ display: "block", marginBottom: 8 }}>
                Your Enquiry
              </label>
              <textarea
                value={newEnquiry.message}
                onChange={(event) =>
                  setNewEnquiry((current) => ({
                    ...current,
                    message: event.target.value,
                  }))
                }
                placeholder="Write your enquiry..."
                rows={5}
                style={{
                  width: "100%",
                  boxSizing: "border-box",
                  padding: "12px 14px",
                  border: "1px solid #dbe2ea",
                  borderRadius: 10,
                  resize: "vertical",
                  marginBottom: 20,
                }}
              />

              <div
                style={{
                  display: "flex",
                  justifyContent: "flex-end",
                  gap: 10,
                }}
              >
                <button
                  type="button"
                  onClick={() => setShowNewEnquiry(false)}
                  style={{
                    padding: "11px 18px",
                    border: "1px solid #dbe2ea",
                    background: "#fff",
                    borderRadius: 10,
                    cursor: "pointer",
                  }}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={creating}
                  style={{
                    padding: "11px 18px",
                    border: 0,
                    background: "#6d5dfc",
                    color: "#fff",
                    borderRadius: 10,
                    cursor: creating ? "not-allowed" : "pointer",
                    opacity: creating ? 0.7 : 1,
                  }}
                >
                  {creating ? "Sending..." : "Send Enquiry"}
                </button>
              </div>
            </form>
          </div>
        )}
      </main>
    </div>
  );
}

function StatCard({ icon, title, value, subtitle, type }) {
  return (
    <div className={`stat-card ${type}`}>
      <div className="stat-icon">{icon}</div>

      <div>
        <span>{title}</span>
        <strong>{value}</strong>
        <small>{subtitle}</small>
      </div>
    </div>
  );
}
