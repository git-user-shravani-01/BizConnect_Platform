"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import {
  FiBell,
  FiBriefcase,
  FiCalendar,
  FiChevronDown,
  FiChevronLeft,
  FiChevronRight,
  FiHeart,
  FiHome,
  FiInfo,
  FiMapPin,
  FiMessageSquare,
  FiPackage,
  FiSearch,
  FiSettings,
  FiShield,
  FiStar,
  FiTag,
  FiThumbsUp,
  FiUser,
  FiEdit3,
  FiTrash2,
  FiMoreVertical,
  FiCheckCircle,
  FiClock,
  FiEye,
  FiHeadphones,
} from "react-icons/fi";

import {
  getReviews,
  updateReview,
  deleteReview,
} from "@/services/reviewService";

import "./reviews.css";

const MAIN_NAV = [
  { label: "Explore", href: "/explore", icon: FiSearch },
  { label: "Businesses", href: "/businesses", icon: FiBriefcase },
  { label: "Services", href: "/services", icon: FiSettings },
  { label: "Products", href: "/user/products", icon: FiPackage },
  { label: "Deals & Offers", href: "/deals", icon: FiTag },
  { label: "Events", href: "/events", icon: FiCalendar },
  { label: "Blog", href: "/blog", icon: FiInfo },
];

const ACCOUNT_NAV = [
  { label: "My Profile", href: "/user/profile", icon: FiUser },
  { label: "Messages", href: "/user/messages", icon: FiMessageSquare },
  { label: "My Enquiries", href: "/user/enquiries", icon: FiBriefcase },
  { label: "Reviews", href: "/user/reviews", icon: FiStar },
  { label: "Favorites", href: "/user/favorites", icon: FiHeart },
  { label: "My Addresses", href: "/user/addresses", icon: FiHome },
  { label: "Notifications", href: "/user/notifications", icon: FiBell },
];

const SETTINGS_NAV = [
  { label: "Account & Settings", href: "/user/settings", icon: FiSettings },
  { label: "Privacy & Security", href: "/user/privacy", icon: FiShield },
  { label: "Payment Methods", href: "/user/payments", icon: FiBriefcase },
];

const REVIEWS_PER_PAGE = 6;

const idOf = (value) => {
  if (!value) return "";
  if (typeof value === "string") return value;
  return value._id || value.id || "";
};

const getStoredUser = () => {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem("user");
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
};

const userMatchesReview = (review, user) => {
  if (!user) return true;

  const reviewUser = review?.user || review?.customer || review?.createdBy;
  const userId = idOf(user);
  const reviewUserId = idOf(reviewUser);

  if (userId && reviewUserId) return userId === reviewUserId;

  const email = String(user.email || "").toLowerCase();
  const reviewEmail = String(
    reviewUser?.email || review?.email || review?.customerEmail || "",
  ).toLowerCase();

  if (email && reviewEmail) return email === reviewEmail;

  const mobile = String(user.mobile || "");
  const reviewMobile = String(
    reviewUser?.mobile || review?.mobile || review?.customerMobile || "",
  );

  if (mobile && reviewMobile) return mobile === reviewMobile;

  // If the API already returns only the current user's reviews,
  // don't accidentally hide them because the response has no user object.
  return !reviewUser && !review.email && !review.customerEmail;
};

const reviewStatus = (review) => {
  if (review?.response) return "Published";
  if (
    review?.status === false ||
    review?.status === "Pending" ||
    review?.status === "pending"
  ) {
    return "Pending";
  }
  return "Published";
};

const categoryOf = (review) => {
  if (review?.product) return "Product";
  if (review?.service) return "Service";
  if (review?.business) return "Business";
  return review?.category || "Service";
};

const businessOf = (review) => {
  const business =
    review?.business ||
    review?.businessId ||
    review?.provider ||
    review?.vendor;

  return {
    name:
      business?.businessName ||
      business?.name ||
      review?.businessName ||
      "BizConnect Business",
    logo: business?.logo || business?.profileImage || "",
    category:
      business?.category ||
      review?.categoryName ||
      categoryOf(review),
    city: business?.city || review?.city || "Pune",
  };
};

const commentOf = (review) =>
  review?.comment ||
  review?.review ||
  review?.text ||
  review?.message ||
  "No review text available.";

const helpfulOf = (review) =>
  Number(
    review?.helpfulVotes ??
      review?.helpfulVoteCount ??
      review?.helpfulCount ??
      review?.likes ??
      0,
  );

const dateOf = (review) => review?.createdAt || review?.updatedAt || review?.date;

const formatDate = (value) => {
  if (!value) return "—";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const initials = (name) =>
  String(name || "B")
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();

function Sidebar() {
  const pathname = usePathname();

  const renderGroup = (items) =>
    items.map((item) => {
      const Icon = item.icon;
      const active = pathname === item.href || pathname.startsWith(`${item.href}/`);

      return (
        <Link
          key={item.href}
          href={item.href}
          className={`reviews-nav-item ${active ? "active" : ""}`}
        >
          <Icon size={18} />
          <span>{item.label}</span>
        </Link>
      );
    });

  return (
    <aside className="reviews-sidebar">
      <Link href="/user/profile" className="reviews-brand">
        <span className="brand-mark">●</span>
        <span>
          <strong>BizConnect</strong>
          <small>INDIA</small>
        </span>
      </Link>

      <div className="reviews-side-section">
        <div className="reviews-side-title">MAIN</div>
        {renderGroup(MAIN_NAV)}
      </div>

      <div className="reviews-side-section">
        <div className="reviews-side-title">MY ACCOUNT</div>
        {renderGroup(ACCOUNT_NAV)}
      </div>

      <div className="reviews-side-section">
        <div className="reviews-side-title">ACCOUNT & SETTINGS</div>
        {renderGroup(SETTINGS_NAV)}
      </div>

      <div className="reviews-side-section">
        <div className="reviews-side-title">HELP & SUPPORT</div>
        <Link className="reviews-nav-item" href="/help">
          <FiInfo size={18} />
          <span>Help Center</span>
        </Link>
        <Link className="reviews-nav-item" href="/support">
          <FiMessageSquare size={18} />
          <span>Contact Support</span>
        </Link>
        <Link className="reviews-nav-item" href="/faqs">
          <FiInfo size={18} />
          <span>FAQs</span>
        </Link>
      </div>

      <div className="reviews-logout">
        <button
          type="button"
          className="reviews-nav-item"
          onClick={() => {
            localStorage.removeItem("token");
            localStorage.removeItem("userToken");
            localStorage.removeItem("authToken");
            localStorage.removeItem("user");
            window.location.href = "/login";
          }}
        >
          <FiChevronLeft size={18} />
          <span>Logout</span>
        </button>
      </div>
    </aside>
  );
}

export default function ReviewsPage() {
  const router = useRouter();

  const [user, setUser] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [activeTab, setActiveTab] = useState("All Reviews");
  const [ratingFilter, setRatingFilter] = useState("All Ratings");
  const [sortOrder, setSortOrder] = useState("Newest");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);

  const [menuReviewId, setMenuReviewId] = useState(null);
  const [editReview, setEditReview] = useState(null);
  const [editText, setEditText] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setUser(getStoredUser());
  }, []);

  const loadReviews = async () => {
    try {
      setLoading(true);
      setError("");

      const result = await getReviews();

      if (!result?.success) {
        throw new Error(result?.message || "Unable to load reviews.");
      }

      const rows = Array.isArray(result.data) ? result.data : [];

      setReviews(rows);
    } catch (err) {
      console.error("User Reviews Load Error:", err);
      setError(err.message || "Unable to load reviews.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadReviews();
  }, []);

  useEffect(() => {
    const closeMenu = () => setMenuReviewId(null);
    window.addEventListener("click", closeMenu);
    return () => window.removeEventListener("click", closeMenu);
  }, []);

  const userReviews = useMemo(
    () => reviews.filter((review) => userMatchesReview(review, user)),
    [reviews, user],
  );

  const stats = useMemo(() => {
    const total = userReviews.length;
    const published = userReviews.filter((r) => reviewStatus(r) === "Published").length;
    const pending = userReviews.filter((r) => reviewStatus(r) === "Pending").length;

    const helpful = userReviews.reduce((sum, r) => sum + helpfulOf(r), 0);
    const ratingSum = userReviews.reduce((sum, r) => sum + Number(r.rating || 0), 0);
    const average = total ? ratingSum / total : 0;

    const distribution = [5, 4, 3, 2, 1].map((rating) => ({
      rating,
      count: userReviews.filter((r) => Number(r.rating) === rating).length,
    }));

    return { total, published, pending, helpful, average, distribution };
  }, [userReviews]);

  const filteredReviews = useMemo(() => {
    const query = search.trim().toLowerCase();

    const rows = userReviews.filter((review) => {
      const business = businessOf(review);
      const category = categoryOf(review);

      const searchable = [
        business.name,
        business.category,
        business.city,
        category,
        commentOf(review),
        review?.product?.productName,
        review?.service?.serviceName,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();

      const matchesSearch = !query || searchable.includes(query);
      const matchesRating =
        ratingFilter === "All Ratings" ||
        Number(review.rating) === Number(ratingFilter);

      const status = reviewStatus(review);
      const matchesTab =
        activeTab === "All Reviews" ||
        (activeTab === "Pending" && status === "Pending") ||
        (activeTab === "Published" && status === "Published");

      return matchesSearch && matchesRating && matchesTab;
    });

    return rows.sort((a, b) => {
      const aDate = new Date(dateOf(a) || 0).getTime();
      const bDate = new Date(dateOf(b) || 0).getTime();
      return sortOrder === "Newest" ? bDate - aDate : aDate - bDate;
    });
  }, [userReviews, search, ratingFilter, activeTab, sortOrder]);

  useEffect(() => {
    setPage(1);
  }, [search, ratingFilter, activeTab, sortOrder]);

  const totalPages = Math.max(
    Math.ceil(filteredReviews.length / REVIEWS_PER_PAGE),
    1,
  );

  const currentReviews = filteredReviews.slice(
    (page - 1) * REVIEWS_PER_PAGE,
    page * REVIEWS_PER_PAGE,
  );

  const openEdit = (review) => {
    setEditReview(review);
    setEditText(commentOf(review));
    setMenuReviewId(null);
  };

  const saveEdit = async () => {
    if (!editReview || !editText.trim()) return;

    try {
      setSaving(true);

      const result = await updateReview(editReview._id, {
        comment: editText.trim(),
      });

      if (!result?.success) {
        throw new Error(result?.message || "Unable to update review.");
      }

      const updated = result.data || { ...editReview, comment: editText.trim() };

      setReviews((current) =>
        current.map((review) =>
          review._id === editReview._id ? updated : review,
        ),
      );

      setEditReview(null);
      setEditText("");
    } catch (err) {
      alert(err.message || "Unable to update review.");
    } finally {
      setSaving(false);
    }
  };

  const removeReview = async (reviewId) => {
    setMenuReviewId(null);

    if (!reviewId) return;
    if (!window.confirm("Are you sure you want to delete this review?")) return;

    try {
      const result = await deleteReview(reviewId);

      if (!result?.success) {
        throw new Error(result?.message || "Unable to delete review.");
      }

      setReviews((current) =>
        current.filter((review) => review._id !== reviewId),
      );

      if (page > 1 && currentReviews.length === 1) {
        setPage((current) => Math.max(1, current - 1));
      }
    } catch (err) {
      alert(err.message || "Unable to delete review.");
    }
  };

  const goPage = (nextPage) => {
    setPage(Math.min(Math.max(nextPage, 1), totalPages));
  };

  const renderStars = (rating) => {
    const value = Math.max(0, Math.min(5, Number(rating || 0)));

    return (
      <span className="stars" aria-label={`${value} out of 5 stars`}>
        {[1, 2, 3, 4, 5].map((star) => (
          <span key={star}>{star <= Math.round(value) ? "★" : "☆"}</span>
        ))}
      </span>
    );
  };

  return (
    <div className="reviews-page">
      <Sidebar />

      <main className="reviews-main">
        <header className="reviews-topbar">
          <div className="reviews-search">
            <FiSearch size={19} />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search businesses, services, products..."
            />
          </div>

          <button className="location-chip" type="button">
            <FiMapPin size={17} />
            Pune
            <FiChevronDown size={14} />
          </button>

          <div className="topbar-spacer" />

          <button className="top-icon" type="button" aria-label="Favorites">
            <FiHeart size={22} />
          </button>

          <button
            className="top-icon"
            type="button"
            aria-label="Messages"
            onClick={() => router.push("/user/messages")}
          >
            <FiMessageSquare size={21} />
            <span className="top-badge">3</span>
          </button>

          <button className="top-icon" type="button" aria-label="Notifications">
            <FiBell size={21} />
            <span className="top-badge">7</span>
          </button>

          <div className="user-mini">
            <div className="user-avatar">
              {String(user?.fullName || user?.name || "A")
                .trim()
                .charAt(0)
                .toUpperCase()}
            </div>
            <div>
              <strong>{user?.fullName || user?.name || "Amogh"}</strong>
              <span>View Profile</span>
            </div>
          </div>
        </header>

        <section className="reviews-content">
          <div className="reviews-heading">
            <div>
              <h1>My Reviews</h1>
              <p>Manage all the reviews you've shared on businesses and services.</p>
            </div>
          </div>

          <div className="stats-grid">
            <div className="stat-card">
              <div className="stat-icon"><FiStar size={29} /></div>
              <div>
                <div className="stat-label">Total Reviews</div>
                <div className="stat-value">{stats.total}</div>
                <div className="stat-sub">All time</div>
              </div>
            </div>

            <div className="stat-card">
              <div className="stat-icon"><FiEdit3 size={27} /></div>
              <div>
                <div className="stat-label">Published</div>
                <div className="stat-value">{stats.published}</div>
                <div className="stat-sub">Visible on listings</div>
              </div>
            </div>

            <div className="stat-card">
              <div className="stat-icon"><FiClock size={28} /></div>
              <div>
                <div className="stat-label">Pending</div>
                <div className="stat-value">{stats.pending}</div>
                <div className="stat-sub">Awaiting approval</div>
              </div>
            </div>

            <div className="stat-card">
              <div className="stat-icon"><FiThumbsUp size={28} /></div>
              <div>
                <div className="stat-label">Helpful Votes</div>
                <div className="stat-value">{stats.helpful}</div>
                <div className="stat-sub">From other users</div>
              </div>
            </div>
          </div>

          <div className="review-toolbar">
            <div className="review-tabs">
              {[
                ["All Reviews", stats.total],
                ["Pending", stats.pending],
                ["Published", stats.published],
              ].map(([label, count]) => (
                <button
                  key={label}
                  type="button"
                  className={`review-tab ${activeTab === label ? "active" : ""}`}
                  onClick={() => setActiveTab(label)}
                >
                  {label}
                  <span className="count-pill">{count}</span>
                </button>
              ))}
            </div>

            <div className="review-filters">
              <select
                className="select-control"
                value={ratingFilter}
                onChange={(e) => setRatingFilter(e.target.value)}
              >
                <option>All Ratings</option>
                <option value="5">5 Stars</option>
                <option value="4">4 Stars</option>
                <option value="3">3 Stars</option>
                <option value="2">2 Stars</option>
                <option value="1">1 Star</option>
              </select>

              <select
                className="select-control"
                value={sortOrder}
                onChange={(e) => setSortOrder(e.target.value)}
              >
                <option>Newest</option>
                <option>Oldest</option>
              </select>
            </div>
          </div>

          <div className="review-layout">
            <div className="review-table-wrap">
              {loading ? (
                <div className="loading-state">Loading reviews...</div>
              ) : error ? (
                <div className="error-state">
                  <div>{error}</div>
                  <button type="button" onClick={loadReviews}>Retry</button>
                </div>
              ) : (
                <>
                  <table className="review-table">
                    <thead>
                      <tr>
                        <th style={{ width: "19%" }}>Business / Service</th>
                        <th style={{ width: "10%" }}>Category</th>
                        <th style={{ width: "28%" }}>Review & Rating</th>
                        <th style={{ width: "10%" }}>Date</th>
                        <th style={{ width: "10%" }}>Status</th>
                        <th style={{ width: "10%" }}>Helpful Votes</th>
                        <th style={{ width: "6%" }}>Actions</th>
                      </tr>
                    </thead>

                    <tbody>
                      {currentReviews.length === 0 ? (
                        <tr>
                          <td colSpan="7">
                            <div className="empty-state">
                              <FiStar size={35} />
                              <div>No reviews found</div>
                              <small>Your reviews will appear here.</small>
                            </div>
                          </td>
                        </tr>
                      ) : (
                        currentReviews.map((review) => {
                          const business = businessOf(review);
                          const category = categoryOf(review);
                          const status = reviewStatus(review);

                          return (
                            <tr key={review._id}>
                              <td>
                                <div className="business-cell">
                                  {business.logo ? (
                                    <img
                                      className="business-logo"
                                      src={business.logo}
                                      alt=""
                                    />
                                  ) : (
                                    <div className="business-logo">
                                      {initials(business.name)}
                                    </div>
                                  )}

                                  <div>
                                    <div className="business-name">
                                      {business.name}
                                    </div>
                                    <div className="business-meta">
                                      {business.category}
                                    </div>
                                    <div className="business-meta">
                                      <FiMapPin size={10} /> {business.city}
                                    </div>
                                  </div>
                                </div>
                              </td>

                              <td>
                                <span
                                  className={`category-pill ${
                                    category === "Product"
                                      ? "category-product"
                                      : category === "Business"
                                        ? "category-business"
                                        : "category-service"
                                  }`}
                                >
                                  {category}
                                </span>
                              </td>

                              <td>
                                <div className="rating-row">
                                  {renderStars(review.rating)}
                                  <span className="rating-number">
                                    {Number(review.rating || 0).toFixed(1)}
                                  </span>
                                </div>
                                <div className="review-text">
                                  {commentOf(review)}
                                </div>
                              </td>

                              <td>{formatDate(dateOf(review))}</td>

                              <td>
                                <span
                                  className={`status-pill ${
                                    status === "Published"
                                      ? "status-published"
                                      : "status-pending"
                                  }`}
                                >
                                  {status === "Published" ? (
                                    <FiCheckCircle size={11} />
                                  ) : (
                                    <FiClock size={11} />
                                  )}
                                  &nbsp;{status}
                                </span>
                              </td>

                              <td>
                                <div className="helpful-cell">
                                  <FiThumbsUp size={16} />
                                  {helpfulOf(review)}
                                </div>
                              </td>

                              <td>
                                <button
                                  type="button"
                                  className="action-btn"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    setMenuReviewId((current) =>
                                      current === review._id ? null : review._id,
                                    );
                                  }}
                                  aria-label="Review actions"
                                >
                                  <FiMoreVertical size={18} />
                                </button>

                                {menuReviewId === review._id && (
                                  <div
                                    className="review-menu"
                                    onClick={(e) => e.stopPropagation()}
                                  >
                                    <button
                                      type="button"
                                      onClick={() => openEdit(review)}
                                    >
                                      <FiEdit3 size={13} /> Edit
                                    </button>
                                    <button
                                      type="button"
                                      className="danger"
                                      onClick={() => removeReview(review._id)}
                                    >
                                      <FiTrash2 size={13} /> Delete
                                    </button>
                                  </div>
                                )}
                              </td>
                            </tr>
                          );
                        })
                      )}
                    </tbody>
                  </table>

                  <div className="review-pagination">
                    <span className="page-summary">
                      Showing{" "}
                      {filteredReviews.length
                        ? (page - 1) * REVIEWS_PER_PAGE + 1
                        : 0}{" "}
                      to{" "}
                      {Math.min(page * REVIEWS_PER_PAGE, filteredReviews.length)}{" "}
                      of {filteredReviews.length} reviews
                    </span>

                    <div className="page-controls">
                      <button
                        type="button"
                        className="page-btn"
                        disabled={page <= 1}
                        onClick={() => goPage(page - 1)}
                      >
                        <FiChevronLeft size={15} />
                      </button>

                      {Array.from({ length: totalPages }, (_, index) => index + 1)
                        .slice(0, 5)
                        .map((pageNumber) => (
                          <button
                            type="button"
                            key={pageNumber}
                            className={`page-btn ${
                              page === pageNumber ? "active" : ""
                            }`}
                            onClick={() => goPage(pageNumber)}
                          >
                            {pageNumber}
                          </button>
                        ))}

                      <button
                        type="button"
                        className="page-btn"
                        disabled={page >= totalPages}
                        onClick={() => goPage(page + 1)}
                      >
                        <FiChevronRight size={15} />
                      </button>
                    </div>
                  </div>
                </>
              )}
            </div>

            <aside>
              <div className="side-card">
                <h3>Rating Overview</h3>

                <div className="rating-overview">
                  <div className="average-ring">
                    <div className="average-ring-inner">
                      <div className="average-number">
                        {stats.average ? stats.average.toFixed(1) : "0.0"}
                      </div>
                      <div className="average-stars">★★★★★</div>
                      <small>Average Rating</small>
                    </div>
                  </div>

                  <div className="rating-bars">
                    {stats.distribution.map((item) => {
                      const max = Math.max(
                        ...stats.distribution.map((x) => x.count),
                        1,
                      );
                      const percentage = (item.count / max) * 100;

                      return (
                        <div className="rating-bar-row" key={item.rating}>
                          <span>{item.rating}</span>
                          <span>★</span>
                          <div className="bar">
                            <div
                              className={`bar-fill ${
                                item.rating <= 2
                                  ? "danger"
                                  : item.rating === 3
                                    ? "warning"
                                    : ""
                              }`}
                              style={{ width: `${percentage}%` }}
                            />
                          </div>
                          <span>{item.count}</span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>

              <div className="side-card">
                <h3>About Reviews</h3>

                <div className="about-item">
                  <div className="about-icon"><FiCheckCircle /></div>
                  <div>Your reviews help other users share honest experiences and make better decisions.</div>
                </div>

                <div className="about-item">
                  <div className="about-icon"><FiEye /></div>
                  <div>Reviews need approval before they are visible on the listing.</div>
                </div>

                <div className="about-item">
                  <div className="about-icon"><FiEdit3 /></div>
                  <div>You can edit or delete your reviews anytime.</div>
                </div>

                <button
                  type="button"
                  className="support-btn"
                  onClick={() => router.push("/review-guidelines")}
                >
                  Review Guidelines →
                </button>
              </div>

              <div className="side-card help-card">
                <h3>Need Help?</h3>
                <p>If you face any issue with reviews or need assistance.</p>
                <button
                  type="button"
                  className="support-btn"
                  onClick={() => router.push("/support")}
                >
                  <FiHeadphones size={15} /> &nbsp; Contact Support
                </button>
              </div>
            </aside>
          </div>
        </section>
      </main>

      {editReview && (
        <div
          className="review-modal-backdrop"
          onMouseDown={() => !saving && setEditReview(null)}
        >
          <div
            className="review-modal"
            onMouseDown={(e) => e.stopPropagation()}
          >
            <h3>Edit Review</h3>

            <textarea
              value={editText}
              onChange={(e) => setEditText(e.target.value)}
              maxLength={1000}
            />

            <div className="review-modal-actions">
              <button
                type="button"
                className="cancel-review"
                disabled={saving}
                onClick={() => setEditReview(null)}
              >
                Cancel
              </button>

              <button
                type="button"
                className="save-review"
                disabled={saving || !editText.trim()}
                onClick={saveEdit}
              >
                {saving ? "Saving..." : "Save Review"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
