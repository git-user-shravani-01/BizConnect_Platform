const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";

const getToken = () => {
  if (typeof window === "undefined") return null;

  return (
    localStorage.getItem("token") ||
    localStorage.getItem("userToken") ||
    localStorage.getItem("businessToken")
  );
};

const request = async (endpoint, options = {}) => {
  const token = getToken();

  const response = await fetch(`${API_URL}${endpoint}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(options.headers || {}),
    },
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(data?.message || "Account settings API request failed");
  }

  return data;
};

/* ================================
   GET ACCOUNT SETTINGS
================================ */

export const getAccountSettings = () => request("/account/settings");

/* ================================
   UPDATE PROFILE
================================ */

export const updateProfile = (profileData) =>
  request("/account/profile", {
    method: "PUT",
    body: JSON.stringify(profileData),
  });

/* ================================
   UPDATE NOTIFICATION SETTINGS
================================ */

export const updateNotificationSettings = (notifications) =>
  request("/account/notifications", {
    method: "PUT",
    body: JSON.stringify(notifications),
  });

/* ================================
   UPDATE PREFERENCES
================================ */

export const updatePreferences = (preferences) =>
  request("/account/preferences", {
    method: "PUT",
    body: JSON.stringify(preferences),
  });

/* ================================
   UPDATE SECURITY
================================ */

export const updateSecurity = (security) =>
  request("/account/security", {
    method: "PUT",
    body: JSON.stringify(security),
  });

/* ================================
   CONNECT ACCOUNT
================================ */

export const connectAccount = (provider) =>
  request(`/account/connected/${provider}`, {
    method: "POST",
  });

/* ================================
   DISCONNECT ACCOUNT
================================ */

export const disconnectAccount = (provider) =>
  request(`/account/connected/${provider}`, {
    method: "DELETE",
  });
