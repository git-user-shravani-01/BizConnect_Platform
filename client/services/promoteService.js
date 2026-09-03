const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";

const getToken = () => {
  if (typeof window === "undefined") return null;

  return localStorage.getItem("businessToken");
};

const request = async (endpoint, options = {}) => {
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

  const text = await response.text();

  let data = {};

  try {
    data = text ? JSON.parse(text) : {};
  } catch {
    throw new Error("Server returned an invalid response.");
  }

  if (!response.ok) {
    throw new Error(
      data?.message || "Promotion API request failed",
    );
  }

  return data;
};

// ==========================================
// GET PROMOTION PACKAGES
// ==========================================

export const getPromotionPackages = async () => {
  return request("/promotions/packages");
};

// ==========================================
// CREATE PROMOTION
// ==========================================

export const createPromotion = async (promotionData) => {
  return request("/promotions", {
    method: "POST",
    body: JSON.stringify(promotionData),
  });
};

// ==========================================
// GET BUSINESS PROMOTIONS
// ==========================================

export const getPromotions = async () => {
  return request("/promotions");
};

// ==========================================
// GET SINGLE PROMOTION
// ==========================================

export const getPromotion = async (promotionId) => {
  return request(`/promotions/${promotionId}`);
};

// ==========================================
// UPDATE PROMOTION
// ==========================================

export const updatePromotion = async (promotionId, promotionData) => {
  return request(`/promotions/${promotionId}`, {
    method: "PUT",
    body: JSON.stringify(promotionData),
  });
};

// ==========================================
// DELETE PROMOTION
// ==========================================

export const deletePromotion = async (promotionId) => {
  return request(`/promotions/${promotionId}`, {
    method: "DELETE",
  });
};
