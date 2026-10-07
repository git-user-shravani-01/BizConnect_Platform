const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";

const getToken = () =>
  typeof window !== "undefined" ? localStorage.getItem("businessToken") : null;

const request = async (endpoint, options = {}) => {
  const token = getToken();
  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
    headers: {
      Accept: "application/json",
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(options.headers || {}),
    },
    cache: "no-store",
  });

  let data;
  try {
    data = await response.json();
  } catch {
    throw new Error(`Reports API returned invalid JSON (${response.status})`);
  }

  if (!response.ok) {
    throw new Error(data?.message || "Reports API request failed");
  }

  return data;
};

export const getReports = () => request("/reports");

export const generateReport = (payload) =>
  request("/reports/generate", {
    method: "POST",
    body: JSON.stringify(payload),
  });
