// ==========================================
// Business Product Service
// ==========================================

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";

// ==========================================
// Get Business Token
// ==========================================

const getToken = () => {
  if (typeof window === "undefined") {
    return null;
  }

  return localStorage.getItem("businessToken");
};

// ==========================================
// Common Headers
// ==========================================

const getHeaders = () => {
  const token = getToken();

  return {
    "Content-Type": "application/json",
    ...(token
      ? {
          Authorization: `Bearer ${token}`,
        }
      : {}),
  };
};

// ==========================================
// GET BUSINESS PRODUCTS
// ==========================================

export const getBusinessProducts = async ({
  search = "",
  category = "all",
  status = "all",
  stockStatus = "all",
  page = 1,
  limit = 7,
} = {}) => {
  const params = new URLSearchParams();

  if (search.trim()) {
    params.set("search", search.trim());
  }

  if (category && category !== "all") {
    params.set("category", category);
  }

  if (status && status !== "all") {
    params.set("status", status);
  }

  if (stockStatus && stockStatus !== "all") {
    params.set("stockStatus", stockStatus);
  }

  params.set("page", String(page));
  params.set("limit", String(limit));

  const response = await fetch(
    `${API_URL}/products/business?${params.toString()}`,
    {
      method: "GET",
      headers: getHeaders(),
      credentials: "include",
      cache: "no-store",
    },
  );

  const result = await response.json();

  if (!response.ok || !result?.success) {
    throw new Error(result?.message || "Unable to fetch business products");
  }

  return result;
};

// ==========================================
// CREATE PRODUCT
// ==========================================

export const createProduct = async (productData, imageFiles = []) => {
  const formData = new FormData();

  Object.entries(productData || {}).forEach(([key, value]) => {
    if (value === undefined || value === null) {
      return;
    }

    if (Array.isArray(value)) {
      formData.append(key, JSON.stringify(value));
    } else if (typeof value === "object") {
      formData.append(key, JSON.stringify(value));
    } else {
      formData.append(key, String(value));
    }
  });

  imageFiles.forEach((file) => {
    formData.append("images", file);
  });

  const token = getToken();

  const response = await fetch(`${API_URL}/products`, {
    method: "POST",
    headers: {
      ...(token
        ? {
            Authorization: `Bearer ${token}`,
          }
        : {}),
    },
    credentials: "include",
    body: formData,
  });

  const result = await response.json();

  if (!response.ok || !result?.success) {
    throw new Error(result?.message || "Unable to create product");
  }

  return result;
};

// ==========================================
// UPDATE PRODUCT
// ==========================================

export const updateProduct = async (
  productId,
  productData,
  imageFiles = [],
) => {
  if (!productId) {
    throw new Error("Product ID is required");
  }

  const formData = new FormData();

  Object.entries(productData || {}).forEach(([key, value]) => {
    if (value === undefined || value === null) {
      return;
    }

    if (Array.isArray(value)) {
      formData.append(key, JSON.stringify(value));
    } else if (typeof value === "object") {
      formData.append(key, JSON.stringify(value));
    } else {
      formData.append(key, String(value));
    }
  });

  imageFiles.forEach((file) => {
    formData.append("images", file);
  });

  const token = getToken();

  const response = await fetch(`${API_URL}/products/${productId}`, {
    method: "PUT",
    headers: {
      ...(token
        ? {
            Authorization: `Bearer ${token}`,
          }
        : {}),
    },
    credentials: "include",
    body: formData,
  });

  const result = await response.json();

  if (!response.ok || !result?.success) {
    throw new Error(result?.message || "Unable to update product");
  }

  return result;
};

// ==========================================
// DELETE PRODUCT
// ==========================================

export const deleteProduct = async (productId) => {
  if (!productId) {
    throw new Error("Product ID is required");
  }

  const token = getToken();

  const response = await fetch(`${API_URL}/products/${productId}`, {
    method: "DELETE",
    headers: {
      "Content-Type": "application/json",
      ...(token
        ? {
            Authorization: `Bearer ${token}`,
          }
        : {}),
    },
    credentials: "include",
  });

  const result = await response.json();

  if (!response.ok || !result?.success) {
    throw new Error(result?.message || "Unable to delete product");
  }

  return result;
};
