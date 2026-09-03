const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";

// ==========================================
// GET BUSINESS TOKEN
// ==========================================

const getToken = () => {
  if (typeof window === "undefined") return null;

  return localStorage.getItem("businessToken");
};

// ==========================================
// COMMON REQUEST
// ==========================================

const request = async (endpoint, options = {}) => {
  const token = getToken();

  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,

    headers: {
      "Content-Type": "application/json",

      ...(token
        ? {
            Authorization: `Bearer ${token}`,
          }
        : {}),

      ...(options.headers || {}),
    },
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data?.message || "Gallery API request failed");
  }

  return data;
};

// ==========================================
// GET BUSINESS GALLERY
// ==========================================

export const getBusinessGallery = async () => {
  return request("/gallery");
};

// ==========================================
// CREATE GALLERY PHOTO
// ==========================================

export const createGalleryPhoto = async (photoData) => {
  return request("/gallery", {
    method: "POST",
    body: JSON.stringify(photoData),
  });
};

// ==========================================
// UPDATE GALLERY PHOTO
// ==========================================

export const updateGalleryPhoto = async (photoId, photoData) => {
  return request(`/gallery/${photoId}`, {
    method: "PUT",
    body: JSON.stringify(photoData),
  });
};

// ==========================================
// DELETE ONE PHOTO
// ==========================================

export const deleteGalleryPhoto = async (photoId) => {
  return request(`/gallery/${photoId}`, {
    method: "DELETE",
  });
};

// ==========================================
// DELETE MULTIPLE PHOTOS
// ==========================================

export const deleteMultipleGalleryPhotos = async (photoIds) => {
  return request("/gallery", {
    method: "DELETE",
    body: JSON.stringify({
      ids: photoIds,
    }),
  });
};
