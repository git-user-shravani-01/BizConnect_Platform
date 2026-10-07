// ==========================================
// Service API Service
// ==========================================

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";

// ==========================================
// Get Business Token
// ==========================================

const getToken = () => {
  if (typeof window === "undefined") {
    return null;
  }

  return localStorage.getItem("businessToken");
};

// ==========================================
// Common Headers
// ==========================================

const getHeaders = () => {
  const token = getToken();

  return {
    "Content-Type": "application/json",
    ...(token
      ? {
          Authorization: `Bearer ${token}`,
        }
      : {}),
  };
};

// ==========================================
// GET BUSINESS SERVICES
// ==========================================

export const getBusinessServices = async ({
  search = "",
  category = "all",
  status = "all",
} = {}) => {
  const params = new URLSearchParams();

  if (search.trim()) {
    params.append("search", search.trim());
  }

  if (category && category !== "all") {
    params.append("category", category);
  }

  if (status && status !== "all") {
    params.append("status", status);
  }

  const queryString = params.toString();

  const response = await fetch(
    `${API_URL}/services/business${queryString ? `?${queryString}` : ""}`,
    {
      method: "GET",
      headers: getHeaders(),
      credentials: "include",
    },
  );

  const result = await response.json();

  if (!response.ok || !result?.success) {
    throw new Error(result?.message || "Unable to fetch business services");
  }

  return result;
};

// ==========================================
// CREATE SERVICE
// ==========================================

export const createService = async (serviceData) => {
  const response = await fetch(`${API_URL}/services`, {
    method: "POST",
    headers: getHeaders(),
    credentials: "include",
    body: JSON.stringify(serviceData),
  });

  const result = await response.json();

  if (!response.ok || !result?.success) {
    throw new Error(result?.message || "Unable to create service");
  }

  return result;
};
