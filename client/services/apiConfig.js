// Centralized frontend API configuration.
// Production: set NEXT_PUBLIC_API_URL=https://YOUR-BACKEND.onrender.com/api
// Optional: set NEXT_PUBLIC_API_ORIGIN=https://YOUR-BACKEND.onrender.com
const configuredApiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";

export const API_BASE_URL = configuredApiUrl.replace(/\/+$/, "");
export const API_ORIGIN = (
  process.env.NEXT_PUBLIC_API_ORIGIN || API_BASE_URL.replace(/\/api$/i, "")
).replace(/\/+$/, "");

export const apiUrl = (path = "") => {
  const normalizedPath = String(path || "").replace(/^\/+/, "");
  return normalizedPath ? `${API_BASE_URL}/${normalizedPath}` : API_BASE_URL;
};

export const mediaUrl = (value, fallback = "") => {
  if (!value || typeof value !== "string") return fallback;
  const image = value.trim();
  if (!image) return fallback;
  if (/^https?:\/\//i.test(image)) return image;
  if (image.startsWith("/images/")) return image;
  return `${API_ORIGIN}/${image.replace(/^\/+/, "")}`;
};
