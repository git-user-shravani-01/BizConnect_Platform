const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";

export async function getAdminDashboard(params = {}) {
  const token =
    typeof window !== "undefined"
      ? localStorage.getItem("token") || localStorage.getItem("accessToken")
      : null;

  if (!token) {
    throw new Error("Authentication token not found. Please login again.");
  }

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

  const url = `${API_BASE_URL}/admin/dashboard${
    queryString ? `?${queryString}` : ""
  }`;

  console.log("Admin Dashboard API:", url);

  const response = await fetch(url, {
    method: "GET",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    cache: "no-store",
  });

  let result;

  try {
    result = await response.json();
  } catch {
    throw new Error("Invalid response received from admin server.");
  }

  console.log("Admin Dashboard Response:", result);

  if (response.status === 401) {
    localStorage.removeItem("token");
    localStorage.removeItem("accessToken");
    localStorage.removeItem("user");

    throw new Error("Your session has expired. Please login again.");
  }

  if (response.status === 403) {
    throw new Error(result?.message || "Admin access required.");
  }

  if (!response.ok || !result?.success) {
    throw new Error(result?.message || "Unable to load admin dashboard.");
  }

  return result;
}
