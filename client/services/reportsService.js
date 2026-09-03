const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";

function getToken() {
  if (typeof window === "undefined") return null;

  return (
    localStorage.getItem("token") ||
    localStorage.getItem("accessToken") ||
    localStorage.getItem("adminToken") ||
    null
  );
}

function getHeaders() {
  const token = getToken();

  return {
    "Content-Type": "application/json",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
}

async function request(endpoint, options = {}) {
  try {
    const response = await fetch(`${API_BASE}${endpoint}`, {
      ...options,
      headers: {
        ...getHeaders(),
        ...(options.headers || {}),
      },
      cache: "no-store",
    });

    const result = await response.json().catch(() => ({
      success: false,
      message: "Invalid server response",
    }));

    if (!response.ok || result?.success === false) {
      throw new Error(result?.message || `Request failed (${response.status})`);
    }

    return result;
  } catch (error) {
    console.error("Reports API Error:", error);

    return {
      success: false,
      message: error.message || "Unable to connect to server",
      data: null,
    };
  }
}

export const getReports = () => {
  return request("/reports");
};

export const generateReport = ({
  reportType = "Overview Report",
  dateRange = "24 May 2025 – 22 Jun 2025",
  compareRange = "24 Apr 2025 – 23 May 2025",
  format = "PDF",
} = {}) => {
  return request("/reports/generate", {
    method: "POST",
    body: JSON.stringify({
      reportType,
      dateRange,
      compareRange,
      format,
    }),
  });
};
