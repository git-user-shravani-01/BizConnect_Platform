const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";

const getToken = () => {
  if (typeof window === "undefined") return null;

  return (
    localStorage.getItem("token") ||
    localStorage.getItem("userToken") ||
    localStorage.getItem("businessToken")
  );
};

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
    throw new Error(data?.message || "Favorites API request failed");
  }

  return data;
}

export const getFavorites = () => request("/favorites");

export const removeFavorite = (favoriteId) =>
  request(`/favorites/${favoriteId}`, {
    method: "DELETE",
  });

// Backend expects itemId + itemType.
// itemType must be: business | service | product
export const addFavorite = (itemId, itemType) =>
  request("/favorites", {
    method: "POST",
    body: JSON.stringify({
      itemId,
      itemType: String(itemType).toLowerCase(),
    }),
  });
