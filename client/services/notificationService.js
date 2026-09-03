const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";

const getToken = () => {
  if (typeof window === "undefined") return null;
  return (
    localStorage.getItem("token") ||
    localStorage.getItem("userToken") ||
    localStorage.getItem("businessToken")
  );
};

async function request(endpoint, options = {}) {
  const token = getToken();
  const response = await fetch(`${API_URL}${endpoint}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(options.headers || {}),
    },
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(data?.message || "Notifications API request failed");
  }
  return data;
}

export const getNotifications = ({
  filter = "all",
  page = 1,
  limit = 20,
} = {}) =>
  request(
    `/notifications?filter=${encodeURIComponent(filter)}&page=${page}&limit=${limit}`,
  );

export const markNotificationRead = (id) =>
  request(`/notifications/${id}/read`, { method: "PATCH" });

export const markAllNotificationsRead = () =>
  request("/notifications/read-all", { method: "PATCH" });

export const clearAllNotifications = () =>
  request("/notifications/clear-all", { method: "DELETE" });
