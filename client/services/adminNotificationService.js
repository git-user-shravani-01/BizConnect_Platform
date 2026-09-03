const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";

function getToken() {
  if (typeof window === "undefined") return null;

  return localStorage.getItem("token");
}

async function request(endpoint, options = {}) {
  const token = getToken();

  if (!token) {
    throw new Error("Authentication required. Please login again.");
  }

  const response = await fetch(`${API_URL}${endpoint}`, {
    ...options,
    headers: {
      Accept: "application/json",
      ...(options.body ? { "Content-Type": "application/json" } : {}),
      ...(options.headers || {}),
      Authorization: `Bearer ${token}`,
    },
    cache: "no-store",
  });

  let result = {};

  try {
    result = await response.json();
  } catch {
    result = {};
  }

  if (response.status === 401) {
    throw new Error(
      result?.message || "Invalid or expired authentication token",
    );
  }

  if (!response.ok) {
    throw new Error(
      result?.message ||
        result?.error ||
        `Request failed with status ${response.status}`,
    );
  }

  return result;
}

/* =========================
   GET NOTIFICATIONS
========================= */

export async function getAdminNotifications(params = {}) {
  const query = new URLSearchParams();

  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== "") {
      query.append(key, value);
    }
  });

  const queryString = query.toString();

  return request(`/admin/notifications${queryString ? `?${queryString}` : ""}`);
}

/* =========================
   CREATE
========================= */

export async function createAdminNotification(data) {
  return request("/admin/notifications", {
    method: "POST",
    body: JSON.stringify(data),
  });
}

/* =========================
   UPDATE STATUS
========================= */

export async function updateAdminNotificationStatus(id, status) {
  return request(`/admin/notifications/${id}/status`, {
    method: "PUT",
    body: JSON.stringify({ status }),
  });
}

/* =========================
   UPDATE
========================= */

export async function updateAdminNotification(id, data) {
  return request(`/admin/notifications/${id}`, {
    method: "PUT",
    body: JSON.stringify(data),
  });
}

/* =========================
   DELETE
========================= */

export async function deleteAdminNotification(id) {
  return request(`/admin/notifications/${id}`, {
    method: "DELETE",
  });
}

/* =========================
   RESEND
========================= */

export async function resendAdminNotification(id) {
  return request(`/admin/notifications/${id}/resend`, {
    method: "POST",
    body: JSON.stringify({}),
  });
}

/* =========================
   DUPLICATE
========================= */

export async function duplicateAdminNotification(id) {
  return request(`/admin/notifications/${id}/duplicate`, {
    method: "POST",
    body: JSON.stringify({}),
  });
}

/* =========================
   ANALYTICS
========================= */

export async function getNotificationAnalytics(id) {
  return request(`/admin/notifications/${id}/analytics`);
}

/* =========================
   DEFAULT EXPORT
========================= */

export default {
  getAdminNotifications,
  createAdminNotification,
  updateAdminNotificationStatus,
  updateAdminNotification,
  deleteAdminNotification,
  resendAdminNotification,
  duplicateAdminNotification,
  getNotificationAnalytics,
};
