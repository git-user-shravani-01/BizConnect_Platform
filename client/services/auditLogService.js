const API_BASE_URL = "http://localhost:5000";

const getToken = () => {
  return (
    localStorage.getItem("token") ||
    localStorage.getItem("adminToken") ||
    sessionStorage.getItem("token") ||
    sessionStorage.getItem("adminToken") ||
    ""
  );
};

export const getAuditLogs = async () => {
  const token = getToken();

  const response = await fetch(`${API_BASE_URL}/api/admin/settings`, {
    method: "GET",
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Unable to load audit logs");
  }

  return data?.data?.auditLogs || [];
};

export default {
  getAuditLogs,
};
