import api from "./api";

const getToken = () => {
  if (typeof window === "undefined") return null;

  return (
    localStorage.getItem("token") ||
    localStorage.getItem("accessToken") ||
    localStorage.getItem("businessToken") ||
    localStorage.getItem("adminToken")
  );
};

const authConfig = () => {
  const token = getToken();

  return token
    ? {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    : {};
};

// GET PRODUCTS BELONGING TO LOGGED-IN BUSINESS
export const getBusinessProducts = async () => {
  try {
    const response = await api.get(
      "/products/business",
      authConfig()
    );

    return response.data;
  } catch (error) {
    console.error(
      "Business Products GET Error:",
      error.response?.data || error.message
    );

    throw new Error(
      error.response?.data?.message ||
        "Failed to load business products"
    );
  }
};

// GET SINGLE PRODUCT
export const getBusinessProductById = async (id) => {
  try {
    const response = await api.get(
      `/products/${id}`,
      authConfig()
    );

    return response.data;
  } catch (error) {
    console.error(
      "Business Product GET Error:",
      error.response?.data || error.message
    );

    throw new Error(
      error.response?.data?.message ||
        "Failed to load product"
    );
  }
};

// CREATE PRODUCT
export const createBusinessProduct = async (data) => {
  try {
    const response = await api.post(
      "/products",
      data,
      authConfig()
    );

    return response.data;
  } catch (error) {
    console.error(
      "Business Product CREATE Error:",
      error.response?.data || error.message
    );

    throw new Error(
      error.response?.data?.message ||
        "Failed to create product"
    );
  }
};

// UPDATE PRODUCT
export const updateBusinessProduct = async (id, data) => {
  try {
    const response = await api.put(
      `/products/${id}`,
      data,
      authConfig()
    );

    return response.data;
  } catch (error) {
    console.error(
      "Business Product UPDATE Error:",
      error.response?.data || error.message
    );

    throw new Error(
      error.response?.data?.message ||
        "Failed to update product"
    );
  }
};

// DELETE PRODUCT
export const deleteBusinessProduct = async (id) => {
  try {
    const response = await api.delete(
      `/products/${id}`,
      authConfig()
    );

    return response.data;
  } catch (error) {
    console.error(
      "Business Product DELETE Error:",
      error.response?.data || error.message
    );

    throw new Error(
      error.response?.data?.message ||
        "Failed to delete product"
    );
  }
};

// TOGGLE ACTIVE / INACTIVE
export const toggleBusinessProductStatus = async (id, status) => {
  return updateBusinessProduct(id, {
    status: Boolean(status),
  });
};