"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  AlertCircle,
  CalendarDays,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Clock3,
  Download,
  Eye,
  EyeOff,
  Flag,
  Filter,
  MoreHorizontal,
  RefreshCw,
  Search,
  Shield,
  Star,
  ThumbsUp,
  Trash2,
  X,
  XCircle,
} from "lucide-react";

import AdminShell from "../../../components/AdminShell";
import {
  bulkDeleteAdminReviews,
  bulkModerateAdminReviews,
  deleteAdminReview,
  getAdminReviewById,
  getAdminReviews,
  moderateAdminReview,
  updateAdminReview,
} from "../../../services/adminReviewsService";

import "./reviews.css";

const STATUS_OPTIONS = [
  "Approved",
  "Pending",
  "Rejected",
  "Reported",
  "Hidden",
];
const TYPE_OPTIONS = ["Service", "Product", "Business"];
const SOURCE_OPTIONS = ["Website", "Google", "Facebook", "Other"];
const LIMIT_OPTIONS = [10, 20, 50];

const formatDate = (value, withTime = false) => {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return withTime
    ? date.toLocaleString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      })
    : date.toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      });
};

const initials = (name) =>
  String(name || "U")
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() || "")
    .join("") || "U";

const escapeCsv = (value) => `"${String(value ?? "").replaceAll('"', '""')}"`;

function Stars({ rating, large = false }) {
  const value = Number(rating) || 0;
  return (
    <span
      className={`review-stars ${large ? "large" : ""}`}
      aria-label={`${value} out of 5 stars`}
    >
      {[1, 2, 3, 4, 5].map((star) => (
        <Star
          key={star}
          size={large ? 18 : 14}
          fill={star <= value ? "currentColor" : "none"}
        />
      ))}
    </span>
  );
}

export default function AdminReviewsPage() {
  const [reviews, setReviews] = useState([]);
  const [stats, setStats] = useState({
    totalReviews: 0,
    approved: 0,
    pending: 0,
    rejected: 0,
    reported: 0,
    hidden: 0,
  });
  const [filters, setFilters] = useState({
    businesses: [],
    types: TYPE_OPTIONS,
    sources: SOURCE_OPTIONS,
  });
  const [pagination, setPagination] = useState({
    total: 0,
    page: 1,
    limit: 10,
    totalPages: 1,
  });

  const [search, setSearch] = useState("");
  const [type, setType] = useState("all");
  const [status, setStatus] = useState("all");
  const [rating, setRating] = useState("all");
  const [business, setBusiness] = useState("all");
  const [source, setSource] = useState("all");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [showMoreFilters, setShowMoreFilters] = useState(false);

  const [activeTab, setActiveTab] = useState("all");
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const [selected, setSelected] = useState([]);

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [viewReview, setViewReview] = useState(null);
  const [menuId, setMenuId] = useState(null);
  const [replyText, setReplyText] = useState("");
  const [showReply, setShowReply] = useState(false);

  const loadReviews = useCallback(
    async (refresh = false) => {
      try {
        if (refresh) setRefreshing(true);
        else setLoading(true);
        setError("");

        const result = await getAdminReviews({
          search,
          type,
          status,
          rating,
          business,
          source,
          startDate,
          endDate,
          page,
          limit,
        });

        setReviews(Array.isArray(result?.data) ? result.data : []);
        setStats(
          result?.stats || {
            totalReviews: 0,
            approved: 0,
            pending: 0,
            rejected: 0,
            reported: 0,
            hidden: 0,
          },
        );
        setFilters(
          result?.filters || {
            businesses: [],
            types: TYPE_OPTIONS,
            sources: SOURCE_OPTIONS,
          },
        );
        setPagination(
          result?.pagination || { total: 0, page, limit, totalPages: 1 },
        );
      } catch (err) {
        console.error("Admin reviews load error:", err);
        setError(err?.message || "Unable to load reviews.");
        setReviews([]);
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [
      search,
      type,
      status,
      rating,
      business,
      source,
      startDate,
      endDate,
      page,
      limit,
    ],
  );

  useEffect(() => {
    loadReviews();
  }, [loadReviews]);

  useEffect(() => {
    setPage(1);
  }, [
    search,
    type,
    status,
    rating,
    business,
    source,
    startDate,
    endDate,
    limit,
  ]);

  useEffect(() => {
    if (success) {
      const timer = setTimeout(() => setSuccess(""), 3500);
      return () => clearTimeout(timer);
    }
    return undefined;
  }, [success]);

  const tabData = useMemo(
    () => [
      ["all", "All Reviews", stats.totalReviews],
      ["Approved", "Approved", stats.approved],
      ["Pending", "Pending", stats.pending],
      ["Rejected", "Rejected", stats.rejected],
      ["Reported", "Reported", stats.reported],
      ["Hidden", "Hidden", stats.hidden],
    ],
    [stats],
  );

  const chooseTab = (value) => {
    setActiveTab(value);
    setStatus(value === "all" ? "all" : value);
    setPage(1);
  };

  const resetFilters = () => {
    setSearch("");
    setType("all");
    setStatus("all");
    setRating("all");
    setBusiness("all");
    setSource("all");
    setStartDate("");
    setEndDate("");
    setActiveTab("all");
    setPage(1);
  };

  const runAction = async (action, message) => {
    try {
      setSaving(true);
      setError("");
      setSuccess("");
      await action();
      setSuccess(message);
      setMenuId(null);
      setSelected([]);
      await loadReviews(true);
      if (viewReview) {
        try {
          const refreshed = await getAdminReviewById(
            viewReview.id || viewReview._id,
          );
          setViewReview(refreshed?.data || null);
        } catch {
          setViewReview(null);
        }
      }
    } catch (err) {
      console.error("Admin review action error:", err);
      setError(err?.message || "Action failed.");
    } finally {
      setSaving(false);
    }
  };

  const moderate = (review, moderationStatus) =>
    runAction(
      () => moderateAdminReview(review.id || review._id, moderationStatus),
      `Review marked as ${moderationStatus}.`,
    );

  const openView = async (review) => {
    try {
      setError("");
      const result = await getAdminReviewById(review.id || review._id);
      setViewReview(result?.data || review);
      setReplyText(result?.data?.response || review.response || "");
      setShowReply(false);
    } catch (err) {
      setError(err?.message || "Unable to load review details.");
    }
  };

  const saveReply = async () => {
    if (!viewReview) return;
    await runAction(
      () =>
        updateAdminReview(viewReview.id || viewReview._id, {
          response: replyText,
        }),
      "Review response saved successfully.",
    );
    setShowReply(false);
  };

  const removeReview = (review) => {
    const name =
      review.userDisplayName || review.user?.fullName || "this review";
    if (!window.confirm(`Delete ${name}'s review? This cannot be undone.`))
      return;
    runAction(
      () => deleteAdminReview(review.id || review._id),
      "Review deleted successfully.",
    );
    if (viewReview?.id === (review.id || review._id)) setViewReview(null);
  };

  const bulkAction = async (action) => {
    if (!selected.length) {
      setError("Select at least one review first.");
      return;
    }

    if (action === "delete") {
      if (
        !window.confirm(
          `Delete ${selected.length} selected review(s)? This cannot be undone.`,
        )
      )
        return;
      await runAction(
        () => bulkDeleteAdminReviews(selected),
        `${selected.length} review(s) deleted successfully.`,
      );
      return;
    }

    await runAction(
      () => bulkModerateAdminReviews(selected, action),
      `${selected.length} review(s) marked as ${action}.`,
    );
  };

  const visibleIds = reviews.map((review) => String(review.id || review._id));
  const allVisibleSelected =
    visibleIds.length > 0 && visibleIds.every((id) => selected.includes(id));

  const toggleAll = () => {
    setSelected((current) =>
      allVisibleSelected
        ? current.filter((id) => !visibleIds.includes(id))
        : [...new Set([...current, ...visibleIds])],
    );
  };

  const toggleOne = (id) => {
    const key = String(id);
    setSelected((current) =>
      current.includes(key)
        ? current.filter((item) => item !== key)
        : [...current, key],
    );
  };

  const exportReviews = () => {
    const rows = [
      [
        "Review ID",
        "User",
        "Email",
        "Business / Item",
        "Type",
        "Rating",
        "Status",
        "Source",
        "Review",
        "Date",
      ],
      ...reviews.map((item) => [
        item.id || item._id,
        item.userDisplayName,
        item.userEmail,
        item.itemName || item.businessName,
        item.type,
        item.rating,
        item.moderationStatus,
        item.source,
        item.comment,
        formatDate(item.createdAt, true),
      ]),
    ];

    const csv = rows.map((row) => row.map(escapeCsv).join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = "bizconnect-reviews.csv";
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    URL.revokeObjectURL(url);
  };

  const statusClass = (value) =>
    String(value || "Pending")
      .toLowerCase()
      .replaceAll(" ", "-");

  return (
    <AdminShell>
      <main
        className="reviews-admin-page"
        onClick={() => menuId && setMenuId(null)}
      >
        <header className="reviews-header">
          <div>
            <div className="reviews-breadcrumbs">
              <span>Dashboard</span>
              <b>›</b>
              <strong>Reviews</strong>
            </div>
            <h1>Reviews</h1>
            <p>Manage and moderate all reviews submitted on the platform.</p>
          </div>
          <button className="export-btn" onClick={exportReviews} type="button">
            <Download size={17} /> Export Reviews
          </button>
        </header>

        {error && (
          <div className="reviews-notice error">
            <AlertCircle size={18} />
            <span>{error}</span>
            <button onClick={() => setError("")} type="button">
              <X size={16} />
            </button>
          </div>
        )}
        {success && (
          <div className="reviews-notice success">
            <CheckCircle2 size={18} />
            <span>{success}</span>
            <button onClick={() => setSuccess("")} type="button">
              <X size={16} />
            </button>
          </div>
        )}

        <section className="review-stat-grid">
          <StatCard
            icon={<Star />}
            label="Total Reviews"
            value={stats.totalReviews}
            tone="green"
          />
          <StatCard
            icon={<ThumbsUp />}
            label="Approved"
            value={stats.approved}
            tone="blue"
          />
          <StatCard
            icon={<Clock3 />}
            label="Pending"
            value={stats.pending}
            tone="orange"
          />
          <StatCard
            icon={<XCircle />}
            label="Rejected"
            value={stats.rejected}
            tone="red"
          />
          <StatCard
            icon={<Shield />}
            label="Reported"
            value={stats.reported}
            tone="purple"
          />
          <StatCard
            icon={<EyeOff />}
            label="Hidden"
            value={stats.hidden}
            tone="gray"
          />
        </section>

        <section className="review-filter-card">
          <div className="review-filter-row">
            <label className="review-search">
              <Search size={17} />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search by user, business, service, product, keyword..."
              />
            </label>
            <Select
              label="Type"
              value={type}
              onChange={setType}
              options={TYPE_OPTIONS}
              allLabel="All Types"
            />
            <Select
              label="Status"
              value={status}
              onChange={setStatus}
              options={STATUS_OPTIONS}
              allLabel="All Status"
            />
            <Select
              label="Rating"
              value={rating}
              onChange={setRating}
              options={["5", "4", "3", "2", "1"]}
              allLabel="All Ratings"
            />
            <div className="date-range-field">
              <span>Date Range</span>
              <div className="date-inputs">
                <CalendarDays size={16} />
                <input
                  type="date"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                />
                <b>–</b>
                <input
                  type="date"
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                />
              </div>
            </div>
            <button
              className={`more-filter-btn ${showMoreFilters ? "active" : ""}`}
              type="button"
              onClick={() => setShowMoreFilters((v) => !v)}
            >
              <Filter size={16} /> More Filters
            </button>
            <button className="reset-btn" type="button" onClick={resetFilters}>
              <RefreshCw size={16} /> Reset
            </button>
          </div>

          {showMoreFilters && (
            <div className="more-filters-panel">
              <Select
                label="Business"
                value={business}
                onChange={setBusiness}
                options={filters.businesses || []}
                objectMode
                objectLabel="businessName"
                objectValue="_id"
                allLabel="All Businesses"
              />
              <Select
                label="Source"
                value={source}
                onChange={setSource}
                options={SOURCE_OPTIONS}
                allLabel="All Sources"
              />
            </div>
          )}
        </section>

        <section className="reviews-table-card">
          <div className="review-tabs-row">
            <div className="review-tabs">
              {tabData.map(([key, label, count]) => (
                <button
                  key={key}
                  type="button"
                  className={activeTab === key ? "active" : ""}
                  onClick={() => chooseTab(key)}
                >
                  {label}{" "}
                  <span>({Number(count || 0).toLocaleString("en-IN")})</span>
                </button>
              ))}
            </div>
            <div className="bulk-actions">
              <select
                value=""
                onChange={(e) => e.target.value && bulkAction(e.target.value)}
                disabled={!selected.length || saving}
              >
                <option value="">Bulk Actions</option>
                <option value="Approved">Approve</option>
                <option value="Rejected">Reject</option>
                <option value="Reported">Report</option>
                <option value="Hidden">Hide</option>
                <option value="delete">Delete</option>
              </select>
              <button
                type="button"
                title="Refresh"
                onClick={() => loadReviews(true)}
                disabled={refreshing}
              >
                <RefreshCw size={17} className={refreshing ? "spin" : ""} />
              </button>
            </div>
          </div>

          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th className="check-col">
                    <input
                      type="checkbox"
                      checked={allVisibleSelected}
                      onChange={toggleAll}
                    />
                  </th>
                  <th>Review</th>
                  <th>User</th>
                  <th>Business / Item</th>
                  <th>Type</th>
                  <th>Rating</th>
                  <th>Status</th>
                  <th>Date</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr>
                    <td colSpan="9">
                      <div className="table-state">
                        <RefreshCw className="spin" size={28} />
                        <strong>Loading reviews...</strong>
                      </div>
                    </td>
                  </tr>
                ) : reviews.length === 0 ? (
                  <tr>
                    <td colSpan="9">
                      <div className="table-state">
                        <Star size={30} />
                        <strong>No reviews found</strong>
                        <span>Try changing your filters or search.</span>
                      </div>
                    </td>
                  </tr>
                ) : (
                  reviews.map((review) => {
                    const id = String(review.id || review._id);
                    return (
                      <tr key={id}>
                        <td className="check-col">
                          <input
                            type="checkbox"
                            checked={selected.includes(id)}
                            onChange={() => toggleOne(id)}
                          />
                        </td>
                        <td className="review-cell">
                          <div className="review-copy">
                            <Stars rating={review.rating} />
                            <p>
                              {review.comment || "No review text provided."}
                            </p>
                          </div>
                        </td>
                        <td>
                          <div className="user-cell">
                            <Avatar review={review} />
                            <div>
                              <strong>{review.userDisplayName}</strong>
                              <span>{review.userEmail || "—"}</span>
                            </div>
                          </div>
                        </td>
                        <td>
                          <div className="business-cell">
                            <strong>
                              {review.itemName || review.businessName}
                            </strong>
                            <span>{review.businessName}</span>
                          </div>
                        </td>
                        <td>
                          <span
                            className={`type-pill ${String(review.type || "Business").toLowerCase()}`}
                          >
                            {review.type || "Business"}
                          </span>
                        </td>
                        <td>
                          <strong className="rating-number">
                            {Number(review.rating || 0).toFixed(1)}
                          </strong>
                        </td>
                        <td>
                          <span
                            className={`status-pill ${statusClass(review.moderationStatus)}`}
                          >
                            <i />
                            {review.moderationStatus}
                          </span>
                        </td>
                        <td>
                          <div className="date-cell">
                            {formatDate(review.createdAt)}
                            <span>
                              {formatDate(review.createdAt, true).split(
                                ", ",
                              )[1] || ""}
                            </span>
                          </div>
                        </td>
                        <td>
                          <div
                            className="row-actions"
                            onClick={(e) => e.stopPropagation()}
                          >
                            <button
                              type="button"
                              title="View review"
                              onClick={() => openView(review)}
                            >
                              <Eye size={16} />
                            </button>
                            <button
                              type="button"
                              title="More actions"
                              onClick={() =>
                                setMenuId(menuId === id ? null : id)
                              }
                            >
                              <MoreHorizontal size={16} />
                            </button>
                            {menuId === id && (
                              <div className="action-menu">
                                <button
                                  type="button"
                                  onClick={() => openView(review)}
                                >
                                  View Details
                                </button>
                                <button
                                  type="button"
                                  onClick={() => moderate(review, "Approved")}
                                >
                                  <Check size={14} /> Approve
                                </button>
                                <button
                                  type="button"
                                  onClick={() => moderate(review, "Rejected")}
                                >
                                  <XCircle size={14} /> Reject
                                </button>
                                <button
                                  type="button"
                                  onClick={() => moderate(review, "Reported")}
                                >
                                  <Flag size={14} /> Report
                                </button>
                                <button
                                  type="button"
                                  onClick={() => moderate(review, "Hidden")}
                                >
                                  <EyeOff size={14} /> Hide
                                </button>
                                <button
                                  className="danger"
                                  type="button"
                                  onClick={() => removeReview(review)}
                                >
                                  <Trash2 size={14} /> Delete
                                </button>
                              </div>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>

          <div className="table-footer">
            <span>
              Showing{" "}
              {reviews.length
                ? (pagination.page - 1) * pagination.limit + 1
                : 0}{" "}
              to{" "}
              {Math.min(pagination.page * pagination.limit, pagination.total)}{" "}
              of {Number(pagination.total || 0).toLocaleString("en-IN")} reviews
            </span>
            <div className="pagination">
              <button
                type="button"
                disabled={page <= 1 || loading}
                onClick={() => setPage((v) => Math.max(v - 1, 1))}
              >
                <ChevronLeft size={17} />
              </button>
              {pagination.totalPages <= 7 ? (
                Array.from(
                  { length: pagination.totalPages },
                  (_, index) => index + 1,
                ).map((number) => (
                  <button
                    key={number}
                    type="button"
                    className={page === number ? "active" : ""}
                    onClick={() => setPage(number)}
                  >
                    {number}
                  </button>
                ))
              ) : (
                <>
                  {[
                    1,
                    Math.max(2, page - 1),
                    page,
                    Math.min(pagination.totalPages - 1, page + 1),
                    pagination.totalPages,
                  ]
                    .filter((value, index, arr) => arr.indexOf(value) === index)
                    .map((number) => (
                      <button
                        key={number}
                        type="button"
                        className={page === number ? "active" : ""}
                        onClick={() => setPage(number)}
                      >
                        {number}
                      </button>
                    ))}
                </>
              )}
              <button
                type="button"
                disabled={page >= pagination.totalPages || loading}
                onClick={() =>
                  setPage((v) => Math.min(v + 1, pagination.totalPages))
                }
              >
                <ChevronRight size={17} />
              </button>
            </div>
            <label className="rows-limit">
              Rows per page{" "}
              <select
                value={limit}
                onChange={(e) => setLimit(Number(e.target.value))}
              >
                {LIMIT_OPTIONS.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
              <ChevronDown size={14} />
            </label>
          </div>
        </section>

        {viewReview && (
          <div
            className="drawer-backdrop"
            onMouseDown={() => setViewReview(null)}
          >
            <aside
              className="review-drawer"
              onMouseDown={(e) => e.stopPropagation()}
            >
              <div className="drawer-head">
                <div>
                  <span
                    className={`drawer-status ${statusClass(viewReview.moderationStatus)}`}
                  >
                    {viewReview.moderationStatus}
                  </span>
                  <small>
                    REV-
                    {String(viewReview.id || viewReview._id)
                      .slice(-6)
                      .toUpperCase()}
                  </small>
                </div>
                <button type="button" onClick={() => setViewReview(null)}>
                  <X size={19} />
                </button>
              </div>

              <section className="drawer-user">
                <Avatar review={viewReview} large />
                <div>
                  <strong>{viewReview.userDisplayName}</strong>
                  <span>{viewReview.userEmail}</span>
                  <span>{viewReview.userMobile || ""}</span>
                </div>
              </section>

              <div className="drawer-link-row">
                <button type="button">View User Profile ↗</button>
              </div>

              <div className="drawer-divider" />
              <Detail label="Business" value={viewReview.businessName} />
              <Detail
                label="Type"
                value={`${viewReview.type || "Business"} Review`}
              />
              <Detail
                label="Business / Service"
                value={viewReview.itemName || viewReview.businessName}
              />
              <div className="detail-row">
                <span>Rating</span>
                <div>
                  <Stars rating={viewReview.rating} large />
                  <b>{Number(viewReview.rating || 0).toFixed(1)}</b>
                </div>
              </div>
              <Detail label="Source" value={viewReview.source || "Website"} />
              <Detail
                label="Review Date"
                value={formatDate(viewReview.createdAt, true)}
              />

              <div className="drawer-review-text">
                <span>Review</span>
                <p>{viewReview.comment || "No review text provided."}</p>
              </div>

              {viewReview.response && (
                <div className="drawer-response">
                  <span>Admin Response</span>
                  <p>{viewReview.response}</p>
                </div>
              )}

              <div className="drawer-divider" />
              <h3>Actions</h3>
              <div className="drawer-actions">
                <button
                  className="approve"
                  disabled={saving}
                  onClick={() => moderate(viewReview, "Approved")}
                >
                  <Check size={15} /> Approve
                </button>
                <button
                  disabled={saving}
                  onClick={() => moderate(viewReview, "Rejected")}
                >
                  <XCircle size={15} /> Reject
                </button>
                <button
                  disabled={saving}
                  onClick={() => moderate(viewReview, "Hidden")}
                >
                  <EyeOff size={15} /> Hide
                </button>
                <button
                  className="danger-outline"
                  disabled={saving}
                  onClick={() => moderate(viewReview, "Reported")}
                >
                  <Flag size={15} /> Report
                </button>
                <button
                  className="delete-review"
                  disabled={saving}
                  onClick={() => removeReview(viewReview)}
                >
                  <Trash2 size={15} /> Delete Review
                </button>
              </div>

              <div className="drawer-reply">
                <button
                  type="button"
                  className="reply-toggle"
                  onClick={() => setShowReply((v) => !v)}
                >
                  {showReply ? "Close Reply" : "Reply to Review"}
                </button>
                {showReply && (
                  <div className="reply-box">
                    <textarea
                      value={replyText}
                      onChange={(e) => setReplyText(e.target.value)}
                      placeholder="Write an admin response..."
                    />
                    <button
                      type="button"
                      onClick={saveReply}
                      disabled={saving || !replyText.trim()}
                    >
                      {saving ? "Saving..." : "Save Response"}
                    </button>
                  </div>
                )}
              </div>

              <div className="drawer-timeline">
                <h3>Activity Timeline</h3>
                <TimelineDot
                  label="Review submitted"
                  date={formatDate(viewReview.createdAt, true)}
                  tone="green"
                />
                {viewReview.moderationStatus !== "Pending" && (
                  <TimelineDot
                    label={`Marked as ${viewReview.moderationStatus}`}
                    date={formatDate(viewReview.updatedAt, true)}
                    tone="blue"
                  />
                )}
              </div>
            </aside>
          </div>
        )}
      </main>
    </AdminShell>
  );
}

function StatCard({ icon, label, value, tone }) {
  return (
    <div className="review-stat-card">
      <div className={`review-stat-icon ${tone}`}>{icon}</div>
      <div>
        <span>{label}</span>
        <strong>{Number(value || 0).toLocaleString("en-IN")}</strong>
        <small>Live platform count</small>
      </div>
    </div>
  );
}

function Select({
  label,
  value,
  onChange,
  options,
  allLabel,
  objectMode = false,
  objectLabel = "name",
  objectValue = "_id",
}) {
  return (
    <label className="filter-select">
      <span>{label}</span>
      <div>
        <select value={value} onChange={(e) => onChange(e.target.value)}>
          <option value="all">{allLabel}</option>
          {options.map((option) => {
            const val = objectMode ? option[objectValue] : option;
            const text = objectMode ? option[objectLabel] : option;
            return (
              <option key={val} value={val}>
                {text}
              </option>
            );
          })}
        </select>
        <ChevronDown size={15} />
      </div>
    </label>
  );
}

function Avatar({ review, large = false }) {
  const src = review?.user?.profileImage;
  return (
    <div className={`review-avatar ${large ? "large" : ""}`}>
      {src ? (
        <img src={src} alt="" />
      ) : (
        initials(review?.userDisplayName || review?.user?.fullName)
      )}
    </div>
  );
}

function Detail({ label, value }) {
  return (
    <div className="detail-row">
      <span>{label}</span>
      <strong>{value || "—"}</strong>
    </div>
  );
}

function TimelineDot({ label, date, tone }) {
  return (
    <div className="timeline-item">
      <i className={tone} />
      <div>
        <small>{date || "—"}</small>
        <span>{label}</span>
      </div>
    </div>
  );
}
