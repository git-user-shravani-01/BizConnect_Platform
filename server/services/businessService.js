import api from "./api";

export const updateBusinessProfile = async (data) => {
  try {
    const token = localStorage.getItem("businessToken");

    if (!token) {
      return {
        success: false,
        message: "Business session expired. Please login again.",
      };
    }

    const response = await api.put("/business/profile", data, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    return response.data;
  } catch (error) {
    console.error("Update Business Profile Error:", error);

    return {
      success: false,
      message:
        error.response?.data?.message || "Unable to update business profile.",
    };
  }
};
