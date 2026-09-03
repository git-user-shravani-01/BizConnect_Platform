const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";

function getToken() {
  if (typeof window === "undefined") return "";
  return (
    localStorage.getItem("adminToken") ||
    localStorage.getItem("token") ||
    localStorage.getItem("authToken") ||
    localStorage.getItem("accessToken") ||
    ""
  );
}

async function request(path, options = {}) {
  const token = getToken();

  const response = await fetch(`${API_URL}${path}`, {
    ...options,
    headers: {
      ...(options.body ? { "Content-Type": "application/json" } : {}),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(options.headers || {}),
    },
    cache: "no-store",
  });

  const contentType = response.headers.get("content-type") || "";
  const result = contentType.includes("application/json")
    ? await response.json()
    : { success: response.ok, message: await response.text() };

  if (!response.ok) {
    throw new Error(result?.message || `Request failed (${response.status})`);
  }

  return result;
}

export async function getAdminPromotions(params = {}) {
  const query = new URLSearchParams();

  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== "") {
      query.set(key, String(value));
    }
  });

  return request(
    `/admin/promotions${query.toString() ? `?${query.toString()}` : ""}`,
  );
}

export async function getAdminPromotion(id) {
  return request(`/admin/promotions/${id}`);
}

export async function createAdminPromotion(payload) {
  return request("/admin/promotions", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export async function updateAdminPromotion(id, payload) {
  return request(`/admin/promotions/${id}`, {
    method: "PUT",
    body: JSON.stringify(payload),
  });
}

export async function updateAdminPromotionStatus(id, status) {
  return request(`/admin/promotions/${id}/status`, {
    method: "PATCH",
    body: JSON.stringify({ status }),
  });
}

export async function deleteAdminPromotion(id) {
  return request(`/admin/promotions/${id}`, {
    method: "DELETE",
  });
}

export async function duplicateAdminPromotion(id) {
  return request(`/admin/promotions/${id}/duplicate`, {
    method: "POST",
  });
}
