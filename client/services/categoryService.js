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

export const getCategories = async () => {
  const token = getToken();

  const response = await fetch(`${API_URL}/categories`, {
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
