const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";

// ==========================================
// GET USER TOKEN
// ==========================================

const getToken = () => {
  if (typeof window === "undefined") return null;

  // User login token
  return localStorage.getItem("token");
};

// ==========================================
// COMMON REQUEST
// ==========================================

const request = async (endpoint, options = {}) => {
  try {
    const token = getToken();

    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
      ...options,
      headers: {
        "Content-Type": "application/json",

        ...(token
          ? {
              Authorization: `Bearer ${token}`,
            }
          : {}),

        ...(options.headers || {}),
      },
    });

    const data = await response.json().catch(() => ({
      success: false,
      message: "Invalid server response",
      data: [],
    }));

    if (!response.ok) {
      throw new Error(
        data?.message || `Review API request failed (${response.status})`,
      );
    }

    return data;
  } catch (error) {
    console.error("User Review API Error:", error);

    throw error;
  }
};

// ==========================================
// GET USER REVIEWS
// ==========================================

export const getReviews = async () => {
  return request("/user-reviews");
};

// ==========================================
// CREATE USER REVIEW
// ==========================================

export const createReview = async (reviewData) => {
  return request("/user-reviews", {
    method: "POST",
    body: JSON.stringify(reviewData),
  });
};

// ==========================================
// UPDATE USER REVIEW
// ==========================================

export const updateReview = async (reviewId, reviewData) => {
  if (!reviewId) {
    throw new Error("Review ID is required");
  }

  return request(`/user-reviews/${reviewId}`, {
    method: "PUT",
    body: JSON.stringify(reviewData),
  });
};

// ==========================================
// DELETE USER REVIEW
// ==========================================

export const deleteReview = async (reviewId) => {
  if (!reviewId) {
    throw new Error("Review ID is required");
  }

  return request(`/user-reviews/${reviewId}`, {
    method: "DELETE",
  });
};
