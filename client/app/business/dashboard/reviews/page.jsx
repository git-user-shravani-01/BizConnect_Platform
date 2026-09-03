"use client";

import { useEffect, useMemo, useState } from "react";
import {
  FiSearch,
  FiStar,
  FiMessageSquare,
  FiThumbsUp,
  FiClock,
  FiFilter,
  FiDownload,
  FiTrash2,
  FiChevronLeft,
  FiChevronRight,
  FiCornerUpLeft,
  FiEdit3,
  FiMoreHorizontal,
} from "react-icons/fi";

import DashboardLayout from "@/components/BusinessDashboard/Layout/DashboardLayout";
import {
  getReviews,
  updateReview,
  deleteReview,
} from "@/services/user-reviewservice";

import "./user-reviews.css";

const REVIEWS_PER_PAGE = 10;

export default function ReviewsPage() {
  const [reviews, setReviews] = useState([]);
  const [stats, setStats] = useState({
    totalReviews: 0,
    averageRating: 0,
    positiveReviews: 0,
    positivePercentage: 0,
    pendingReviews: 0,
  });

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [ratingFilter, setRatingFilter] = useState("All Ratings");
  const [statusFilter, setStatusFilter] = useState("All Status");
  const [sourceFilter, setSourceFilter] = useState("All Sources");

  const [selectedReviews, setSelectedReviews] = useState([]);
  const [page, setPage] = useState(1);

  const [replyReview, setReplyReview] = useState(null);
  const [replyText, setReplyText] = useState("");

  // ==========================================
  // LOAD REVIEWS
  // ==========================================

  const loadReviews = async () => {
    try {
      setLoading(true);
      setError("");

      const result = await getReviews();

      if (!result?.success) {
        throw new Error(result?.message || "Unable to load reviews");
      }

      setReviews(Array.isArray(result.data) ? result.data : []);

      setStats(
        result.stats || {
          totalReviews: 0,
          averageRating: 0,
          positiveReviews: 0,
          positivePercentage: 0,
          pendingReviews: 0,
        },
      );
    } catch (err) {
      console.error("Reviews Load Error:", err);
      setError(err.message || "Unable to load reviews");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadReviews();
  }, []);

  // ==========================================
  // FILTER
  // ==========================================

  const filteredReviews = useMemo(() => {
    const query = search.trim().toLowerCase();

    return reviews.filter((review) => {
      const userName =
        `${review.user?.firstName || ""} ${review.user?.lastName || ""}`.trim();

      const productName =
        review.product?.productName || review.product?.name || "";

      const serviceName =
        review.service?.serviceName || review.service?.name || "";

      const matchesSearch =
        !query ||
        userName.toLowerCase().includes(query) ||
        review.comment?.toLowerCase().includes(query) ||
        productName.toLowerCase().includes(query) ||
        serviceName.toLowerCase().includes(query);

      const matchesRating =
        ratingFilter === "All Ratings" ||
        Number(review.rating) === Number(ratingFilter);

      const reviewStatus = review.response
        ? "Responded"
        : review.status
          ? "Published"
          : "Pending";

      const matchesStatus =
        statusFilter === "All Status" || reviewStatus === statusFilter;

      const source = review.source || "Website";

      const matchesSource =
        sourceFilter === "All Sources" || source === sourceFilter;

      return matchesSearch && matchesRating && matchesStatus && matchesSource;
    });
  }, [reviews, search, ratingFilter, statusFilter, sourceFilter]);

  // ==========================================
  // PAGINATION
  // ==========================================

  const totalPages = Math.max(
    Math.ceil(filteredReviews.length / REVIEWS_PER_PAGE),
    1,
  );

  const startIndex = (page - 1) * REVIEWS_PER_PAGE;

  const paginatedReviews = filteredReviews.slice(
    startIndex,
    startIndex + REVIEWS_PER_PAGE,
  );

  useEffect(() => {
    setPage(1);
  }, [search, ratingFilter, statusFilter, sourceFilter]);

  // ==========================================
  // SELECT
  // ==========================================

  const currentPageIds = paginatedReviews.map((review) => review._id);

  const allVisibleSelected =
    currentPageIds.length > 0 &&
    currentPageIds.every((id) => selectedReviews.includes(id));

  const handleSelectAll = () => {
    if (allVisibleSelected) {
      setSelectedReviews((current) =>
        current.filter((id) => !currentPageIds.includes(id)),
      );
    } else {
      setSelectedReviews((current) => [
        ...new Set([...current, ...currentPageIds]),
      ]);
    }
  };

  const handleSelectReview = (id) => {
    setSelectedReviews((current) =>
      current.includes(id)
        ? current.filter((item) => item !== id)
        : [...current, id],
    );
  };

  // ==========================================
  // DELETE SELECTED
  // ==========================================

  const handleDeleteSelected = async () => {
    if (!selectedReviews.length) {
      alert("Please select at least one review.");
      return;
    }

    const idsToDelete = [...selectedReviews];

    const confirmed = window.confirm(
      `Are you sure you want to delete ${idsToDelete.length} selected review(s)?`,
    );

    if (!confirmed) return;

    try {
      await Promise.all(idsToDelete.map((id) => deleteReview(id)));

      setReviews((current) =>
        current.filter((review) => !idsToDelete.includes(review._id)),
      );

      setSelectedReviews([]);
      setPage(1);

      alert("Selected reviews deleted successfully.");
    } catch (err) {
      console.error("Delete Reviews Error:", err);
      alert(err.message || "Unable to delete reviews.");
      await loadReviews();
    }
  };

  const handleDeleteReview = async (reviewId) => {
    if (!reviewId) return;

    const confirmed = window.confirm(
      "Are you sure you want to delete this review?",
    );

    if (!confirmed) return;

    try {
      await deleteReview(reviewId);

      setReviews((current) =>
        current.filter((review) => review._id !== reviewId),
      );

      setSelectedReviews((current) => current.filter((id) => id !== reviewId));

      alert("Review deleted successfully.");
    } catch (err) {
      console.error("Delete Review Error:", err);
      alert(err.message || "Unable to delete review.");
      await loadReviews();
    }
  };

  // ==========================================
  // REPLY
  // ==========================================

  const openReply = (review) => {
    setReplyReview(review);
    setReplyText(review.response || "");
  };

  const handleReply = async () => {
    if (!replyReview) return;

    try {
      const result = await updateReview(replyReview._id, {
        response: replyText,
        status: true,
      });

      if (result?.success) {
        setReviews((current) =>
          current.map((review) =>
            review._id === replyReview._id ? result.data : review,
          ),
        );

        setReplyReview(null);
        setReplyText("");

        alert("Response saved successfully.");
      }
    } catch (err) {
      console.error("Reply Error:", err);
      alert(err.message || "Unable to respond.");
    }
  };

  // ==========================================
  // RENDER STARS
  // ==========================================

  const renderStars = (rating) => {
    return (
      <div className="review-stars">
        {[1, 2, 3, 4, 5].map((star) => (
          <FiStar
            key={star}
            size={14}
            className={star <= rating ? "filled-star" : "empty-star"}
          />
        ))}
      </div>
    );
  };

  return (
    <DashboardLayout>
      <main className="reviews-page">
        {/* HEADER */}

        <section className="reviews-header">
          <div>
            <h1>Reviews</h1>
            <p>Manage customer reviews and responses.</p>
          </div>

          <div className="reviews-header-actions">
            <button type="button">
              <FiStar />
              Review Settings
            </button>

            <button
              type="button"
              className="primary-review-button"
              onClick={() =>
                alert(
                  "Review request feature is ready for backend integration.",
                )
              }
            >
              <FiMessageSquare />
              Request Reviews
            </button>
          </div>
        </section>

        {/* STATS */}

        <section className="review-stats-grid">
          <div className="review-stat-card green">
            <div className="review-stat-icon">
              <FiStar />
            </div>

            <div>
              <span>Average Rating</span>
              <strong>{stats.averageRating}</strong>

              {renderStars(Math.round(stats.averageRating))}

              <small>Based on {stats.totalReviews} reviews</small>
            </div>
          </div>

          <div className="review-stat-card blue">
            <div className="review-stat-icon">
              <FiMessageSquare />
            </div>

            <div>
              <span>Total Reviews</span>
              <strong>{stats.totalReviews}</strong>
              <small>All time reviews</small>
            </div>
          </div>

          <div className="review-stat-card orange">
            <div className="review-stat-icon">
              <FiThumbsUp />
            </div>

            <div>
              <span>Positive Reviews</span>
              <strong>
                {stats.positiveReviews}
                <small> ({stats.positivePercentage}%)</small>
              </strong>

              <small>4★ and above</small>
            </div>
          </div>

          <div className="review-stat-card purple">
            <div className="review-stat-icon">
              <FiClock />
            </div>

            <div>
              <span>Pending Reviews</span>
              <strong>{stats.pendingReviews}</strong>
              <small>Awaiting response</small>
            </div>
          </div>
        </section>

        {/* FILTERS */}

        <section className="reviews-table-card">
          <div className="review-filters">
            <div className="review-search">
              <FiSearch />

              <input
                type="text"
                placeholder="Search reviews by name, product..."
                value={search}
                onChange={(event) => setSearch(event.target.value)}
              />
            </div>

            <select
              value={ratingFilter}
              onChange={(event) => setRatingFilter(event.target.value)}
            >
              <option>All Ratings</option>
              <option value="5">5 Stars</option>
              <option value="4">4 Stars</option>
              <option value="3">3 Stars</option>
              <option value="2">2 Stars</option>
              <option value="1">1 Star</option>
            </select>

            <select
              value={statusFilter}
              onChange={(event) => setStatusFilter(event.target.value)}
            >
              <option>All Status</option>
              <option>Published</option>
              <option>Responded</option>
              <option>Pending</option>
            </select>

            <select
              value={sourceFilter}
              onChange={(event) => setSourceFilter(event.target.value)}
            >
              <option>All Sources</option>
              <option>Website</option>
              <option>Google</option>
              <option>Facebook</option>
              <option>Other</option>
            </select>

            <button type="button" className="filter-button">
              <FiFilter />
              More Filters
            </button>

            <button type="button" className="export-button">
              <FiDownload />
              Export
            </button>
          </div>

          {/* TABLE */}

          {loading ? (
            <div className="reviews-state">Loading reviews...</div>
          ) : error ? (
            <div className="reviews-state error">{error}</div>
          ) : (
            <div className="reviews-table-wrapper">
              <table className="reviews-table">
                <thead>
                  <tr>
                    <th>REVIEWER</th>
                    <th>RATING</th>
                    <th>REVIEW</th>
                    <th>PRODUCT / SERVICE</th>
                    <th>SOURCE</th>
                    <th>STATUS</th>
                    <th>DATE</th>
                    <th>ACTIONS</th>
                  </tr>
                </thead>

                <tbody>
                  {paginatedReviews.map((review) => {
                    const userName =
                      `${review.user?.firstName || ""} ${
                        review.user?.lastName || ""
                      }`.trim() || "Customer";

                    const productName =
                      review.product?.productName || review.product?.name;

                    const serviceName =
                      review.service?.serviceName || review.service?.name;

                    const status = review.response
                      ? "Responded"
                      : review.status
                        ? "Published"
                        : "Pending";

                    return (
                      <tr key={review._id}>
                        <td>
                          <div className="reviewer-cell">
                            <div className="reviewer-avatar">
                              {userName.charAt(0)}
                            </div>

                            <div>
                              <strong>{userName}</strong>

                              <span className="verified-buyer">
                                ● Verified Buyer
                              </span>
                            </div>
                          </div>
                        </td>

                        <td>{renderStars(review.rating)}</td>

                        <td>
                          <div className="review-comment">
                            {review.comment || "No comment provided."}
                          </div>
                        </td>

                        <td>
                          <div className="product-service-cell">
                            <strong>
                              {productName || serviceName || "General Review"}
                            </strong>

                            <span>
                              {productName
                                ? "Product"
                                : serviceName
                                  ? "Service"
                                  : "Business"}
                            </span>
                          </div>
                        </td>

                        <td>{review.source || "Website"}</td>

                        <td>
                          <span
                            className={`review-status ${status
                              .toLowerCase()
                              .replace(" ", "-")}`}
                          >
                            {status}
                          </span>
                        </td>

                        <td>
                          <div className="review-date">
                            {review.createdAt
                              ? new Date(review.createdAt).toLocaleDateString(
                                  "en-GB",
                                  {
                                    day: "2-digit",
                                    month: "short",
                                    year: "numeric",
                                  },
                                )
                              : "—"}
                          </div>
                        </td>

                        <td>
                          <div className="review-actions">
                            <button
                              type="button"
                              title="Reply"
                              onClick={() => openReply(review)}
                            >
                              <FiCornerUpLeft />
                            </button>

                            <button
                              type="button"
                              title="Edit"
                              onClick={() => openReply(review)}
                            >
                              <FiEdit3 />
                            </button>

                            <button
                              type="button"
                              title="Delete"
                              onClick={() => handleDeleteReview(review._id)}
                            >
                              <FiMoreHorizontal />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}

                  {!paginatedReviews.length && (
                    <tr>
                      <td colSpan="8" className="empty-reviews">
                        No reviews found.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          )}

          {/* BOTTOM BAR */}

          <div className="reviews-bottom-bar">
            <div className="selection-area">
              <button type="button" onClick={handleSelectAll}>
                <input
                  type="checkbox"
                  checked={allVisibleSelected}
                  onChange={handleSelectAll}
                  onClick={(event) => event.stopPropagation()}
                />
                Select All
              </button>

              <span>{selectedReviews.length} selected</span>

              <button
                type="button"
                className="delete-review-button"
                disabled={!selectedReviews.length}
                onClick={handleDeleteSelected}
              >
                <FiTrash2 />
                Delete Selected
              </button>
            </div>

            <div className="review-pagination">
              <span>
                Showing {filteredReviews.length ? startIndex + 1 : 0} to{" "}
                {Math.min(
                  startIndex + REVIEWS_PER_PAGE,
                  filteredReviews.length,
                )}{" "}
                of {filteredReviews.length} reviews
              </span>

              <button
                type="button"
                disabled={page === 1}
                onClick={() => setPage((current) => Math.max(current - 1, 1))}
              >
                <FiChevronLeft />
              </button>

              {Array.from({ length: totalPages }, (_, index) => index + 1)
                .slice(0, 5)
                .map((number) => (
                  <button
                    type="button"
                    key={number}
                    className={page === number ? "active-page" : ""}
                    onClick={() => setPage(number)}
                  >
                    {number}
                  </button>
                ))}

              <button
                type="button"
                disabled={page === totalPages}
                onClick={() =>
                  setPage((current) => Math.min(current + 1, totalPages))
                }
              >
                <FiChevronRight />
              </button>
            </div>
          </div>
        </section>

        {/* REPLY MODAL */}

        {replyReview && (
          <div className="review-modal-overlay">
            <div className="review-modal">
              <h2>Respond to Review</h2>

              <p>Write a response to this customer review.</p>

              <textarea
                value={replyText}
                onChange={(event) => setReplyText(event.target.value)}
                placeholder="Write your response..."
                rows={5}
              />

              <div className="review-modal-actions">
                <button type="button" onClick={() => setReplyReview(null)}>
                  Cancel
                </button>

                <button
                  type="button"
                  className="primary-review-button"
                  onClick={handleReply}
                >
                  Save Response
                </button>
              </div>
            </div>
          </div>
        )}
      </main>
    </DashboardLayout>
  );
}
