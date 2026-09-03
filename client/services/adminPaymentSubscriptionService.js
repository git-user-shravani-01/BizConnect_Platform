const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";

function authHeaders(extra = {}) {
  const token =
    typeof window !== "undefined"
      ? localStorage.getItem("token") || localStorage.getItem("accessToken")
      : null;
  return {
    "Content-Type": "application/json",
    ...extra,
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
}

async function request(url, options = {}) {
  const response = await fetch(`${API_BASE}${url}`, {
    ...options,
    headers: authHeaders(options.headers),
    cache: "no-store",
  });
  const text = await response.text();
  let result = {};
  try {
    result = text ? JSON.parse(text) : {};
  } catch {}
  if (!response.ok) {
    throw new Error(result?.message || `API ${response.status}`);
  }
  return result;
}

export async function getPaymentDashboard(params = {}) {
  const qs = new URLSearchParams();
  Object.entries(params).forEach(([k, v]) => {
    if (
      v !== undefined &&
      v !== null &&
      v !== "" &&
      v !== "All Status" &&
      v !== "All Types"
    )
      qs.set(k, v);
  });
  return request(`/admin/payments-subscriptions?${qs.toString()}`);
}

export async function createAdminSubscription(payload) {
  return request("/admin/payments-subscriptions/subscriptions", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export async function exportPaymentTransactions(params = {}) {
  const qs = new URLSearchParams();
  Object.entries(params).forEach(([k, v]) => {
    if (v && v !== "All Status" && v !== "All Types") qs.set(k, v);
  });
  const token =
    typeof window !== "undefined"
      ? localStorage.getItem("token") || localStorage.getItem("accessToken")
      : "";
  const response = await fetch(
    `${API_BASE}/admin/payments-subscriptions/export?${qs.toString()}`,
    {
      headers: token ? { Authorization: `Bearer ${token}` } : {},
    },
  );
  if (!response.ok) {
    let msg = "Export failed";
    try {
      msg = (await response.json()).message || msg;
    } catch {}
    throw new Error(msg);
  }
  return response.blob();
}
