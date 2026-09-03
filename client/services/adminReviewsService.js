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

function headers() {
  const token = getToken();
  return {
    "Content-Type": "application/json",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
}

async function request(path, options = {}) {
  const response = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers: { ...headers(), ...(options.headers || {}) },
    cache: "no-store",
  });

  const body = await response.json().catch(() => null);
  if (!response.ok || body?.success === false) {
    throw new Error(body?.message || `Request failed (${response.status})`);
  }
  return body;
}

function queryString(params = {}) {
  const query = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== "") {
      query.set(key, String(value));
    }
  });
  return query.toString() ? `?${query.toString()}` : "";
}

export function getAdminReviews(params = {}) {
  return request(`/admin/reviews${queryString(params)}`);
}

export function getAdminReviewById(id) {
  if (!id) return Promise.reject(new Error("Review ID is missing"));
  return request(`/admin/reviews/${encodeURIComponent(id)}`);
}

export function moderateAdminReview(id, moderationStatus) {
  if (!id) return Promise.reject(new Error("Review ID is missing"));
  return request(`/admin/reviews/${encodeURIComponent(id)}/moderation`, {
    method: "PATCH",
    body: JSON.stringify({ moderationStatus }),
  });
}

export function updateAdminReview(id, payload) {
  if (!id) return Promise.reject(new Error("Review ID is missing"));
  return request(`/admin/reviews/${encodeURIComponent(id)}`, {
    method: "PATCH",
    body: JSON.stringify(payload),
  });
}

export function deleteAdminReview(id) {
  if (!id) return Promise.reject(new Error("Review ID is missing"));
  return request(`/admin/reviews/${encodeURIComponent(id)}`, {
    method: "DELETE",
  });
}

export function bulkModerateAdminReviews(ids, moderationStatus) {
  return request("/admin/reviews/bulk-moderation", {
    method: "PATCH",
    body: JSON.stringify({ ids, moderationStatus }),
  });
}

export function bulkDeleteAdminReviews(ids) {
  return request("/admin/reviews/bulk-delete", {
    method: "POST",
    body: JSON.stringify({ ids }),
  });
}
