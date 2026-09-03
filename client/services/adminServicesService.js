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

async function handleResponse(response) {
  let result = null;

  try {
    result = await response.json();
  } catch {
    throw new Error("Invalid response received from server.");
  }

  if (!response.ok || result?.success === false) {
    throw new Error(
      result?.message || `Request failed with status ${response.status}`,
    );
  }

  return result;
}

export async function getAdminServices(params = {}) {
  const query = new URLSearchParams();

  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== "") {
      query.append(key, String(value));
    }
  });

  const url = `${API_BASE}/admin/services${
    query.toString() ? `?${query.toString()}` : ""
  }`;

  const response = await fetch(url, {
    method: "GET",
    headers: getHeaders(),
    cache: "no-store",
  });

  return handleResponse(response);
}

export async function getAdminServiceById(id) {
  const response = await fetch(
    `${API_BASE}/admin/services/${encodeURIComponent(id)}`,
    {
      method: "GET",
      headers: getHeaders(),
      cache: "no-store",
    },
  );

  return handleResponse(response);
}

export async function createAdminService(data) {
  const response = await fetch(`${API_BASE}/admin/services`, {
    method: "POST",
    headers: getHeaders(),
    body: JSON.stringify(data),
  });

  return handleResponse(response);
}

export async function updateAdminService(id, data) {
  const response = await fetch(
    `${API_BASE}/admin/services/${encodeURIComponent(id)}`,
    {
      method: "PATCH",
      headers: getHeaders(),
      body: JSON.stringify(data),
    },
  );

  return handleResponse(response);
}

export async function toggleAdminServiceStatus(id) {
  const response = await fetch(
    `${API_BASE}/admin/services/${encodeURIComponent(id)}/status`,
    {
      method: "PATCH",
      headers: getHeaders(),
    },
  );

  return handleResponse(response);
}

export async function deleteAdminService(id) {
  const response = await fetch(
    `${API_BASE}/admin/services/${encodeURIComponent(id)}`,
    {
      method: "DELETE",
      headers: getHeaders(),
    },
  );

  return handleResponse(response);
}
