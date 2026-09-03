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
      Accept: "application/json",
      ...(token
        ? {
            Authorization: `Bearer ${token}`,
          }
        : {}),
      ...(options.headers || {}),
    },
    cache: "no-store",
  });

  let data;

  try {
    data = await response.json();
  } catch {
    throw new Error(
      `Reports API returned invalid response (${response.status})`,
    );
  }

  if (!response.ok || data?.success === false) {
    throw new Error(
      data?.message || `Reports API request failed (${response.status})`,
    );
  }

  return data;
};

// GET REPORTS DASHBOARD DATA
export const getReports = async () => {
  return request("/reports");
};

// GENERATE REPORT
export const generateReport = async (reportData) => {
  return request("/reports/generate", {
    method: "POST",
    body: JSON.stringify(reportData),
  });
};

export default {
  getReports,
  generateReport,
};
