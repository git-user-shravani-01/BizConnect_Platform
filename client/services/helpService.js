const API_URL =
  (typeof process !== "undefined" && process.env?.NEXT_PUBLIC_API_URL) ||
  "http://localhost:5000/api";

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
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(data?.message || "Help Center request failed");
  }

  return data;
}

export const getHelpCenter = () => request("/help");

export const getHelpCategories = () => request("/help/categories");

export const getHelpArticles = (params = "") =>
  request(`/help/articles${params ? `?${params}` : ""}`);

export const getHelpArticle = (id) => request(`/help/articles/${id}`);

export const searchHelpArticles = (query) =>
  request(`/help/search?q=${encodeURIComponent(query)}`);

export const submitHelpFeedback = (payload) =>
  request("/help/feedback", {
    method: "POST",
    body: JSON.stringify(payload),
  });

export const submitHelpContact = (payload) =>
  request("/help/contact", {
    method: "POST",
    body: JSON.stringify(payload),
  });
