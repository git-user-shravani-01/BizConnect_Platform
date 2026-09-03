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

export function getAdminEnquiries(params = {}) {
  const query = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== "") {
      query.set(key, String(value));
    }
  });
  const suffix = query.toString() ? `?${query.toString()}` : "";
  return request(`/admin/enquiries${suffix}`);
}

export function getAdminEnquiryById(id) {
  if (!id) return Promise.reject(new Error("Enquiry ID is missing"));
  return request(`/admin/enquiries/${encodeURIComponent(id)}`);
}

export function updateAdminEnquiry(id, payload) {
  if (!id) return Promise.reject(new Error("Enquiry ID is missing"));
  return request(`/admin/enquiries/${encodeURIComponent(id)}`, {
    method: "PATCH",
    body: JSON.stringify(payload),
  });
}

export function deleteAdminEnquiry(id) {
  if (!id) return Promise.reject(new Error("Enquiry ID is missing"));
  return request(`/admin/enquiries/${encodeURIComponent(id)}`, {
    method: "DELETE",
  });
}
