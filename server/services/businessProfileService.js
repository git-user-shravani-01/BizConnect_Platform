import api from "./api";

export const getBusinessProfile = async () => {
  try {
    const token = localStorage.getItem("businessToken");

    if (!token) {
      return {
        success: false,
        message: "Business session expired. Please login again.",
      };
    }

    const response = await api.get("/business-profile", {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    return response.data;
  } catch (error) {
    console.error("Get Business Profile Error:", error);

    return {
      success: false,
      message:
        error.response?.data?.message ||
        "Unable to load business profile.",
    };
  }
};

export const updateBusinessProfile = async (profileData) => {
  try {
    const token = localStorage.getItem("businessToken");

    if (!token) {
      return {
        success: false,
        message: "Business session expired. Please login again.",
      };
    }

    const response = await api.put(
      "/business-profile",
      profileData,
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );

    return response.data;
  } catch (error) {
    console.error("Update Business Profile Error:", error);

    return {
      success: false,
      message:
        error.response?.data?.message ||
        "Unable to update business profile.",
    };
  }
};