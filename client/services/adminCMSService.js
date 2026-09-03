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

async function request(path, options = {}) {
  const token = getToken();
  const response = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(options.headers || {}),
    },
    cache: "no-store",
  });

  const result = await response.json().catch(() => null);
  if (!response.ok || result?.success === false) {
    throw new Error(result?.message || `Request failed (${response.status})`);
  }
  return result;
}

export function getCMSPages(params = {}) {
  const qs = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== "")
      qs.set(key, String(value));
  });
  return request(`/admin/cms/pages${qs.toString() ? `?${qs.toString()}` : ""}`);
}

export const getCMSPageById = (id) =>
  request(`/admin/cms/pages/${encodeURIComponent(id)}`);

export const createCMSPage = (data) =>
  request("/admin/cms/pages", {
    method: "POST",
    body: JSON.stringify(data),
  });

export const updateCMSPage = (id, data) =>
  request(`/admin/cms/pages/${encodeURIComponent(id)}`, {
    method: "PATCH",
    body: JSON.stringify(data),
  });

export const toggleCMSPageStatus = (id) =>
  request(`/admin/cms/pages/${encodeURIComponent(id)}/status`, {
    method: "PATCH",
  });

export const duplicateCMSPage = (id) =>
  request(`/admin/cms/pages/${encodeURIComponent(id)}/duplicate`, {
    method: "POST",
  });

export const deleteCMSPage = (id) =>
  request(`/admin/cms/pages/${encodeURIComponent(id)}`, {
    method: "DELETE",
  });
