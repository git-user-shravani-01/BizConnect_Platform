const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";

const getToken = () => {
  if (typeof window === "undefined") return null;

  // BizConnect user pages currently use "token".
  // The fallbacks keep this service compatible with older login builds.
  return (
    localStorage.getItem("token") ||
    localStorage.getItem("userToken") ||
    localStorage.getItem("authToken") ||
    null
  );
};

const request = async (endpoint, options = {}) => {
  const token = getToken();

  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(options.headers || {}),
    },
  });

  const data = await response.json().catch(() => ({
    success: false,
    message: "Server returned an invalid response.",
  }));

  if (!response.ok) {
    throw new Error(
      data?.message || `Review API request failed (${response.status})`,
    );
  }

  return data;
};

// ============================================================
// USER / MY REVIEWS API
// ============================================================

export const getReviews = async () => request("/user-reviews");

export const createReview = async (reviewData) =>
  request("/user-reviews", {
    method: "POST",
    body: JSON.stringify(reviewData),
  });

export const updateReview = async (reviewId, reviewData) =>
  request(`/user-reviews/${encodeURIComponent(reviewId)}`, {
    method: "PUT",
    body: JSON.stringify(reviewData),
  });

export const deleteReview = async (reviewId) =>
  request(`/user-reviews/${encodeURIComponent(reviewId)}`, {
    method: "DELETE",
  });
