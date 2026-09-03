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

/* =========================================================
   GET ALL ADMIN BUSINESSES
========================================================= */

export const getAdminBusinesses = async (params = {}) => {
  try {
    const response = await api.get("/admin/businesses", {
      ...authConfig(),
      params,
    });

    return response.data;
  } catch (error) {
    console.error(
      "Admin Businesses GET Error:",
      error.response?.data || error.message,
    );

    throw new Error(
      error.response?.data?.message || "Failed to load businesses",
    );
  }
};

/* =========================================================
   GET SINGLE BUSINESS
========================================================= */

export const getAdminBusinessById = async (id) => {
  try {
    const response = await api.get(`/admin/businesses/${id}`, authConfig());

    return response.data;
  } catch (error) {
    console.error(
      "Admin Business GET Error:",
      error.response?.data || error.message,
    );

    throw new Error(error.response?.data?.message || "Failed to load business");
  }
};

/* =========================================================
   CREATE BUSINESS
========================================================= */

export const createAdminBusiness = async (data) => {
  try {
    const response = await api.post("/admin/businesses", data, authConfig());

    return response.data;
  } catch (error) {
    console.error(
      "Admin Business CREATE Error:",
      error.response?.data || error.message,
    );

    throw new Error(
      error.response?.data?.message || "Failed to create business",
    );
  }
};

/* =========================================================
   UPDATE BUSINESS
========================================================= */

export const updateAdminBusiness = async (id, data) => {
  try {
    const response = await api.patch(
      `/admin/businesses/${id}`,
      data,
      authConfig(),
    );

    return response.data;
  } catch (error) {
    console.error(
      "Admin Business UPDATE Error:",
      error.response?.data || error.message,
    );

    throw new Error(
      error.response?.data?.message || "Failed to update business",
    );
  }
};

/* =========================================================
   DELETE BUSINESS
========================================================= */

export const deleteAdminBusiness = async (id) => {
  try {
    const response = await api.delete(`/admin/businesses/${id}`, authConfig());

    return response.data;
  } catch (error) {
    console.error(
      "Admin Business DELETE Error:",
      error.response?.data || error.message,
    );

    throw new Error(
      error.response?.data?.message || "Failed to delete business",
    );
  }
};
