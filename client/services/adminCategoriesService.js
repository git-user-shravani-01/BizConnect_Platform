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
  const result = await response.json().catch(() => null);
  if (!response.ok || result?.success === false) {
    throw new Error(result?.message || `Request failed (${response.status})`);
  }
  return result;
}

export const getAdminCategories = (params = {}) => {
  const query = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== "")
      query.set(key, String(value));
  });
  return request(`/admin/categories${query.toString() ? `?${query}` : ""}`);
};

export const getAdminCategoryById = (id) =>
  request(`/admin/categories/${encodeURIComponent(id)}`);

export const createAdminCategory = (data) =>
  request("/admin/categories", {
    method: "POST",
    body: JSON.stringify({ ...data, parentCategory: null }),
  });

export const createAdminSubcategory = (data) =>
  request("/admin/categories/subcategories", {
    method: "POST",
    body: JSON.stringify(data),
  });

export const updateAdminCategory = (id, data) =>
  request(`/admin/categories/${encodeURIComponent(id)}`, {
    method: "PATCH",
    body: JSON.stringify(data),
  });

export const updateAdminSubcategory = (id, data) =>
  request(`/admin/categories/subcategories/${encodeURIComponent(id)}`, {
    method: "PATCH",
    body: JSON.stringify(data),
  });

export const toggleAdminCategoryStatus = (id) =>
  request(`/admin/categories/${encodeURIComponent(id)}/status`, {
    method: "PATCH",
  });

export const toggleAdminSubcategoryStatus = (id) =>
  request(`/admin/categories/subcategories/${encodeURIComponent(id)}/status`, {
    method: "PATCH",
  });

export const deleteAdminCategory = (id) =>
  request(`/admin/categories/${encodeURIComponent(id)}`, { method: "DELETE" });

export const deleteAdminSubcategory = (id) =>
  request(`/admin/categories/subcategories/${encodeURIComponent(id)}`, {
    method: "DELETE",
  });
