const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";

/* =========================================================
   AUTH HEADERS
========================================================= */

function getHeaders() {
  const token =
    typeof window !== "undefined"
      ? localStorage.getItem("token") || localStorage.getItem("accessToken")
      : null;

  return {
    "Content-Type": "application/json",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
}

/* =========================================================
   HANDLE API RESPONSE
========================================================= */

async function handleResponse(response) {
  let result = null;

  try {
    result = await response.json();
  } catch {
    throw new Error("Invalid response received from server.");
  }

  console.log("Admin API Response:", result);

  if (response.status === 401) {
    if (typeof window !== "undefined") {
      localStorage.removeItem("token");
      localStorage.removeItem("accessToken");
      localStorage.removeItem("user");
    }

    throw new Error("Your session has expired. Please login again.");
  }

  if (response.status === 403) {
    throw new Error(result?.message || "Admin access required.");
  }

  if (!response.ok) {
    throw new Error(
      result?.message || `API request failed (${response.status})`,
    );
  }

  if (result?.success === false) {
    throw new Error(result?.message || "Admin request failed.");
  }

  return result;
}

/* =========================================================
   ADMIN API
========================================================= */

export const adminApi = {
  /* -------------------------------------------------------
     GET SECTION DATA

     Backend:
     GET /api/admin/dashboard/:section
  ------------------------------------------------------- */

  async list(section) {
    if (!section) {
      throw new Error("Admin section is required.");
    }

    const url = `${API_BASE}/admin/dashboard/${encodeURIComponent(section)}`;

    console.log("Admin Section API:", url);

    const response = await fetch(url, {
      method: "GET",
      headers: getHeaders(),
      cache: "no-store",
    });

    return handleResponse(response);
  },

  /* -------------------------------------------------------
     CREATE RECORD

     Backend:
     POST /api/admin/dashboard/:section
  ------------------------------------------------------- */

  async create(section, payload = {}) {
    if (!section) {
      throw new Error("Admin section is required.");
    }

    const url = `${API_BASE}/admin/dashboard/${encodeURIComponent(section)}`;

    console.log("Admin Create API:", url);
    console.log("Payload:", payload);

    const response = await fetch(url, {
      method: "POST",
      headers: getHeaders(),
      body: JSON.stringify(payload),
    });

    return handleResponse(response);
  },

  /* -------------------------------------------------------
     UPDATE RECORD

     Backend:
     PATCH /api/admin/dashboard/:section/:id
  ------------------------------------------------------- */

  async update(section, id, payload = {}) {
    if (!section) {
      throw new Error("Admin section is required.");
    }

    if (!id) {
      throw new Error("Record ID is required.");
    }

    const url = `${API_BASE}/admin/dashboard/${encodeURIComponent(section)}/${encodeURIComponent(id)}`;

    console.log("Admin Update API:", url);
    console.log("Payload:", payload);

    const response = await fetch(url, {
      method: "PATCH",
      headers: getHeaders(),
      body: JSON.stringify(payload),
    });

    return handleResponse(response);
  },

  /* -------------------------------------------------------
     DELETE RECORD

     Backend:
     DELETE /api/admin/dashboard/:section/:id
  ------------------------------------------------------- */

  async remove(section, id) {
    if (!section) {
      throw new Error("Admin section is required.");
    }

    if (!id) {
      throw new Error("Record ID is required.");
    }

    const url = `${API_BASE}/admin/dashboard/${encodeURIComponent(section)}/${encodeURIComponent(id)}`;

    console.log("Admin Delete API:", url);

    const response = await fetch(url, {
      method: "DELETE",
      headers: getHeaders(),
    });

    return handleResponse(response);
  },

  /* -------------------------------------------------------
     GET MAIN ADMIN DASHBOARD

     Backend:
     GET /api/admin/dashboard
  ------------------------------------------------------- */

  async dashboard(params = {}) {
    const query = new URLSearchParams();

    if (params.range) {
      query.set("range", params.range);
    }

    if (params.startDate) {
      query.set("startDate", params.startDate);
    }

    if (params.endDate) {
      query.set("endDate", params.endDate);
    }

    const queryString = query.toString();

    const url = `${API_BASE}/admin/dashboard${
      queryString ? `?${queryString}` : ""
    }`;

    console.log("Admin Dashboard API:", url);

    const response = await fetch(url, {
      method: "GET",
      headers: getHeaders(),
      cache: "no-store",
    });

    return handleResponse(response);
  },
};
