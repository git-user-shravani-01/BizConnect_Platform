const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";

const getToken = () =>
  typeof window !== "undefined" ? localStorage.getItem("businessToken") : null;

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
  const text = await response.text();
  let data = {};
  try {
    data = text ? JSON.parse(text) : {};
  } catch {
    throw new Error("Invalid server response");
  }
  if (!response.ok)
    throw new Error(data?.message || "Insights API request failed");
  return data;
};

export const getInsights = async (params = {}) => {
  const query = new URLSearchParams(params).toString();
  return request(`/insights${query ? `?${query}` : ""}`);
};
