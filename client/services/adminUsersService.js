const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";

function getToken() {
  if (typeof window === "undefined") {
    return null;
  }

  return (
    localStorage.getItem("token") || localStorage.getItem("accessToken") || null
  );
}

function getHeaders() {
  const token = getToken();

  return {
    "Content-Type": "application/json",
    ...(token
      ? {
          Authorization: `Bearer ${token}`,
        }
      : {}),
  };
}

async function handleResponse(response) {
  let result;

  try {
    result = await response.json();
  } catch {
    throw new Error("Invalid response received from server.");
  }

  if (response.status === 401) {
    throw new Error(
      result?.message || "Authentication required. Please login again.",
    );
  }

  if (response.status === 403) {
    throw new Error(result?.message || "Admin access required.");
  }

  if (!response.ok) {
    throw new Error(
      result?.message || `Request failed with status ${response.status}`,
    );
  }

  if (result?.success === false) {
    throw new Error(result?.message || "Request failed.");
  }

  return result;
}

// ======================================================
// GET USERS
// ======================================================

export async function getAdminUsers() {
  const token = getToken();

  if (!token) {
    throw new Error("Authentication token not found. Please login again.");
  }

  const response = await fetch(`${API_BASE}/admin/users`, {
    method: "GET",
    headers: getHeaders(),
    cache: "no-store",
  });

  return handleResponse(response);
}

// ======================================================
// TOGGLE USER STATUS
// ======================================================

export async function toggleAdminUserStatus(userId, isActive) {
  const response = await fetch(
    `${API_BASE}/admin/users/${encodeURIComponent(userId)}/status`,
    {
      method: "PATCH",
      headers: getHeaders(),
      body: JSON.stringify({
        isActive,
      }),
    },
  );

  return handleResponse(response);
}

// ======================================================
// DELETE USER
// ======================================================

export async function deleteAdminUser(userId) {
  const response = await fetch(
    `${API_BASE}/admin/users/${encodeURIComponent(userId)}`,
    {
      method: "DELETE",
      headers: getHeaders(),
    },
  );

  return handleResponse(response);
}
