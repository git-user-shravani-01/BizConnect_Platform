// ==========================================
// Category API
// ==========================================

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";

// ==========================================
// BUSINESS TOKEN
// ==========================================

const getToken = () => {
  if (typeof window === "undefined") {
    return null;
  }

  return localStorage.getItem("businessToken");
};

// ==========================================
// GET CATEGORIES
// ==========================================

export const getCategories = async (params = {}) => {
  const token = getToken();
  const query = new URLSearchParams({ limit: "100", ...params }).toString();

  const response = await fetch(`${API_URL}/categories?${query}`, {
    method: "GET",
    headers: {
      "Content-Type": "application/json",

      ...(token
        ? {
            Authorization: `Bearer ${token}`,
          }
        : {}),
    },
    credentials: "include",
    cache: "no-store",
  });

  const result = await response.json();

  if (!response.ok || !result?.success) {
    throw new Error(result?.message || "Unable to fetch categories");
  }

  return result;
};
