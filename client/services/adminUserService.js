const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";

const getToken = () => {
  if (typeof window === "undefined") return null;

  return localStorage.getItem("token") || localStorage.getItem("accessToken");
};

const getHeaders = () => {
  const token = getToken();

  return {
    "Content-Type": "application/json",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
};

const handleResponse = async (response) => {
  let result = null;

  try {
    result = await response.json();
  } catch {
    result = null;
  }

  if (!response.ok) {
    if (response.status === 401 && typeof window !== "undefined") {
      console.error("Admin authentication failed.");
    }

    throw new Error(
      result?.message || `API request failed with status ${response.status}`,
    );
  }

  return result;
};

// ======================================================
// GET ALL ADMIN USERS
// GET /api/admin/users
// ======================================================

export const getAdminUsers = async () => {
  const response = await fetch(`${API_BASE}/admin/users`, {
    method: "GET",
    headers: getHeaders(),
    cache: "no-store",
  });

  return handleResponse(response);
};

// ======================================================
// GET SINGLE USER
// GET /api/admin/users/:id
// ======================================================

export const getAdminUser = async (id) => {
  if (!id) {
    throw new Error("User ID is required");
  }

  const response = await fetch(`${API_BASE}/admin/users/${id}`, {
    method: "GET",
    headers: getHeaders(),
    cache: "no-store",
  });

  return handleResponse(response);
};

// ======================================================
// TOGGLE USER STATUS
// PATCH /api/admin/users/:id/status
// ======================================================

export const toggleAdminUserStatus = async (id, isActive) => {
  if (!id) {
    throw new Error("User ID is required");
  }

  const response = await fetch(`${API_BASE}/admin/users/${id}/status`, {
    method: "PATCH",
    headers: getHeaders(),
    body: JSON.stringify({
      isActive,
    }),
  });

  return handleResponse(response);
};

// ======================================================
// DELETE USER
// DELETE /api/admin/users/:id
// ======================================================

export const deleteAdminUser = async (id) => {
  if (!id) {
    throw new Error("User ID is required");
  }

  const response = await fetch(`${API_BASE}/admin/users/${id}`, {
    method: "DELETE",
    headers: getHeaders(),
  });

  return handleResponse(response);
};
