import api from "./api";

const getToken = () => {
  if (typeof window === "undefined") return null;

  return (
    localStorage.getItem("token") ||
    localStorage.getItem("accessToken") ||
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

// GET ALL PRODUCTS
export const getAdminProducts = async (params = {}) => {
  try {
    const response = await api.get("/admin/products", {
      ...authConfig(),
      params,
    });

    return response.data;
  } catch (error) {
    console.error(
      "Admin Products GET Error:",
      error.response?.data || error.message
    );

    throw new Error(
      error.response?.data?.message || "Failed to load products"
    );
  }
};

// GET SINGLE PRODUCT
export const getAdminProductById = async (id) => {
  try {
    const response = await api.get(
      `/admin/products/${id}`,
      authConfig()
    );

    return response.data;
  } catch (error) {
    console.error(
      "Admin Product GET Error:",
      error.response?.data || error.message
    );

    throw new Error(
      error.response?.data?.message || "Failed to load product"
    );
  }
};

// UPDATE PRODUCT
export const updateAdminProduct = async (id, data) => {
  try {
    const response = await api.patch(
      `/admin/products/${id}`,
      data,
      authConfig()
    );

    return response.data;
  } catch (error) {
    console.error(
      "Admin Product UPDATE Error:",
      error.response?.data || error.message
    );

    throw new Error(
      error.response?.data?.message || "Failed to update product"
    );
  }
};

// TOGGLE PRODUCT STATUS
export const toggleAdminProductStatus = async (id, status) => {
  try {
    const response = await api.patch(
      `/admin/products/${id}/status`,
      { status },
      authConfig()
    );

    return response.data;
  } catch (error) {
    console.error(
      "Admin Product STATUS Error:",
      error.response?.data || error.message
    );

    throw new Error(
      error.response?.data?.message || "Failed to update product status"
    );
  }
};

// DELETE PRODUCT
export const deleteAdminProduct = async (id) => {
  try {
    const response = await api.delete(
      `/admin/products/${id}`,
      authConfig()
    );

    return response.data;
  } catch (error) {
    console.error(
      "Admin Product DELETE Error:",
      error.response?.data || error.message
    );

    throw new Error(
      error.response?.data?.message || "Failed to delete product"
    );
  }
};
