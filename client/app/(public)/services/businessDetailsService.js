import api from "./api";

/*
=========================================================
BUSINESS DETAILS SERVICE
=========================================================
Handles all API communication for the Business Details
page.

Frontend:
  /business/dashboard/business-details

Backend:
  Business Profile API
=========================================================
*/

/*
=========================================================
GET BUSINESS DETAILS
=========================================================
*/
export const getBusinessProducts = async ({
  search = "",
  category = "all",
  status = "all",
  stockStatus = "all",
  page = 1,
  limit = 7,
} = {}) => {
  const params = new URLSearchParams();

  if (search) {
    params.append("search", search);
  }

  if (category && category !== "all") {
    params.append("category", category);
  }

  if (status && status !== "all") {
    params.append("status", status);
  }

  if (stockStatus && stockStatus !== "all") {
    params.append("stockStatus", stockStatus);
  }

  params.append("page", String(page));
  params.append("limit", String(limit));

  const response = await fetch(`${API_URL}/products?${params.toString()}`, {
    method: "GET",
    headers: {
      ...getHeaders(),
      "Content-Type": "application/json",
    },
    credentials: "include",
  });

  const result = await response.json();

  if (!response.ok || !result?.success) {
    throw new Error(result?.message || "Unable to fetch products");
  }

  return result;
};

/*
=========================================================
UPDATE BUSINESS DETAILS
=========================================================
*/
export const updateBusinessDetails = async (businessData) => {
  try {
    const response = await api.put("/business-profile", businessData);

    return {
      success: true,
      data: response.data?.data || response.data,
      message:
        response.data?.message || "Business details updated successfully",
    };
  } catch (error) {
    console.error(
      "Update Business Details Error:",
      error.response?.data || error.message,
    );

    return {
      success: false,
      data: null,
      message:
        error.response?.data?.message || "Unable to update business details",
    };
  }
};

/*
=========================================================
UPLOAD BUSINESS LOGO
=========================================================
*/
export const uploadBusinessLogo = async (file) => {
  try {
    const formData = new FormData();

    formData.append("logo", file);

    const response = await api.put("/business-profile/logo", formData, {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    });

    return {
      success: true,
      data: response.data?.data || response.data,
      message: response.data?.message || "Business logo updated successfully",
    };
  } catch (error) {
    console.error(
      "Upload Business Logo Error:",
      error.response?.data || error.message,
    );

    return {
      success: false,
      data: null,
      message:
        error.response?.data?.message || "Unable to upload business logo",
    };
  }
};

/*
=========================================================
UPLOAD BUSINESS COVER PHOTO
=========================================================
*/
export const uploadBusinessCover = async (file) => {
  try {
    const formData = new FormData();

    formData.append("banner", file);

    const response = await api.put("/business-profile/banner", formData, {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    });

    return {
      success: true,
      data: response.data?.data || response.data,
      message:
        response.data?.message || "Business cover photo updated successfully",
    };
  } catch (error) {
    console.error(
      "Upload Business Cover Error:",
      error.response?.data || error.message,
    );

    return {
      success: false,
      data: null,
      message:
        error.response?.data?.message ||
        "Unable to upload business cover photo",
    };
  }
};
