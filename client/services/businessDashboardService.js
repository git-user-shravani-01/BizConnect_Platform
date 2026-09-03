import api from "./api";

export const getBusinessDashboard = async () => {
  try {
    const token = localStorage.getItem("businessToken");

    if (!token) {
      return {
        success: false,
        message: "Business session expired. Please login again.",
      };
    }

    const response = await api.get("/business-dashboard", {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    return response.data;
  } catch (error) {
    console.error("Business Dashboard Error:", error);

    return {
      success: false,
      message:
        error.response?.data?.message || "Unable to load business dashboard.",
    };
  }
};
