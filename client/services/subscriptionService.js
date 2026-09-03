const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";

const getToken = () =>
  typeof window !== "undefined" ? localStorage.getItem("businessToken") : null;

const request = async (endpoint, options = {}) => {
  const token = getToken();
  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(options.headers || {}),
    },
  });

  const text = await response.text();
  let data = {};
  try {
    data = text ? JSON.parse(text) : {};
  } catch {
    data = { message: text };
  }

  if (!response.ok)
    throw new Error(data?.message || "Subscription API request failed");
  return data;
};

export const getSubscription = () => request("/subscription");
export const getInvoices = () => request("/subscription/invoices");
export const getPaymentMethods = () => request("/subscription/payment-methods");

export const updateAutoRenew = (autoRenew) =>
  request("/subscription/auto-renew", {
    method: "PUT",
    body: JSON.stringify({ autoRenew }),
  });

export const changePlan = (planName, planAmount) =>
  request("/subscription/change-plan", {
    method: "POST",
    body: JSON.stringify({ planName, planAmount }),
  });

export const renewSubscription = () =>
  request("/subscription/renew", { method: "POST" });

export const addPaymentMethod = (payload) =>
  request("/subscription/payment-methods", {
    method: "POST",
    body: JSON.stringify(payload),
  });

export const deletePaymentMethod = (id) =>
  request(`/subscription/payment-methods/${id}`, { method: "DELETE" });
