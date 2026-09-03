const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";

function getToken() {
  if (typeof window === "undefined") return null;
  return (
    localStorage.getItem("token") ||
    localStorage.getItem("userToken") ||
    localStorage.getItem("accessToken") ||
    localStorage.getItem("businessToken")
  );
}

async function request(endpoint, options = {}) {
  const token = getToken();
  const response = await fetch(`${API_URL}${endpoint}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(options.headers || {}),
    },
    credentials: "include",
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok)
    throw new Error(data?.message || `Request failed (${response.status})`);
  return data;
}

export const getSettings = () => request("/user/settings");
export const updateProfile = (profile) =>
  request("/user/settings/profile", {
    method: "PATCH",
    body: JSON.stringify(profile),
  });
export const updatePassword = (payload) =>
  request("/user/settings/password", {
    method: "PATCH",
    body: JSON.stringify(payload),
  });
export const updateSettings = (settings) =>
  request("/user/settings", {
    method: "PATCH",
    body: JSON.stringify(settings),
  });
export const updateNotificationSettings = (notifications) =>
  request("/user/settings/notifications", {
    method: "PATCH",
    body: JSON.stringify(notifications),
  });
export const updatePreferences = (preferences) =>
  request("/user/settings/preferences", {
    method: "PATCH",
    body: JSON.stringify(preferences),
  });
export const updateSecuritySettings = (security) =>
  request("/user/settings/security", {
    method: "PATCH",
    body: JSON.stringify(security),
  });
export const updateConnectedAccount = (provider, connected) =>
  request("/user/settings/connected-accounts", {
    method: "PATCH",
    body: JSON.stringify({ provider, connected }),
  });
export const deleteAccount = () =>
  request("/user/settings/account", { method: "DELETE" });
