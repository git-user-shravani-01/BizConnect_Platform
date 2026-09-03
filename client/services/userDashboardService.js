const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";

export const getUserDashboard = async (userId) => {
  try {
    const response = await fetch(
      `${API_URL}/user-dashboard?userId=${encodeURIComponent(userId)}`,
    );

    const result = await response.json();

    if (!response.ok) {
      return {
        success: false,
        message: result?.message || "Failed to load dashboard",
      };
    }

    return result;
  } catch (error) {
    console.error("User Dashboard Error:", error);

    return {
      success: false,
      message: "Unable to connect to server",
    };
  }
};
