import api from "./api";

// GET logged-in business profile
export const getBusinessProfile = async () => {
  try {
    const token = localStorage.getItem("businessToken");

    const response = await api.get("/business-profile", {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    return response.data;
  } catch (error) {
    console.error(
      "Get Business Profile Error:",
      error.response?.data || error.message,
    );

    return {
      success: false,
      message:
        error.response?.data?.message || "Failed to load business profile",
    };
  }
};

// UPDATE logged-in business profile
export const updateBusinessProfile = async (data) => {
  try {
    const token = localStorage.getItem("businessToken");

    const response = await api.put("/business-profile", data, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    return response.data;
  } catch (error) {
    console.error(
      "Update Business Profile Error:",
      error.response?.data || error.message,
    );

    return {
      success: false,
      message:
        error.response?.data?.message || "Failed to update business profile",
    };
  }
};
