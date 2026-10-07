const API_URL = "http://localhost:5000/api/auth";
const BUSINESS_API_URL = "http://localhost:5000/api/business-auth";

// ======================================
// User Registration
// ======================================

export const registerUser = async (userData) => {
  try {
    const response = await fetch(`${API_URL}/register`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        ...userData,
        role: "customer",
      }),
    });

    return await response.json();
  } catch (error) {
    console.error("Register User Error:", error);

    return {
      success: false,
      message: "Something went wrong",
    };
  }
};

// ======================================
// Business Registration
// ======================================

export const registerBusiness = async (formData) => {
  try {
    const data = new FormData();

    Object.keys(formData).forEach((key) => {
      if (
        formData[key] !== null &&
        formData[key] !== undefined &&
        formData[key] !== ""
      ) {
        data.append(key, formData[key]);
      }
    });

    const response = await fetch(
      "http://localhost:5000/api/business-auth/register",
      {
        method: "POST",
        body: data,
      },
    );

    const result = await response.json();

    console.log("Business registration response:", result);

    return result;
  } catch (error) {
    console.error("Business registration error:", error);

    return {
      success: false,
      message: error.message || "Registration failed",
    };
  }
};

// ======================================
// Login
// ======================================

export const login = async (loginData) => {
  try {
    const api = loginData.role === "business" ? BUSINESS_API_URL : API_URL;

    const response = await fetch(`${api}/login`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(loginData),
    });

    const result = await response.json();

    // ======================================
    // Save Business Authentication Token
    // ======================================

    if (result.success && result.token && loginData.role === "business") {
      localStorage.setItem("businessToken", result.token);
    }

    // ======================================
    // Save User Authentication Token
    // ======================================

    if (result.success && result.token && loginData.role !== "business") {
      localStorage.setItem("token", result.token);
    }

    return result;
  } catch (error) {
    console.error("Login Error:", error);

    return {
      success: false,
      message: "Something went wrong",
    };
  }
};

// ======================================
// Forgot Password
// ======================================

export const forgotPassword = async (data) => {
  try {
    const api = data.role === "business" ? BUSINESS_API_URL : API_URL;

    const response = await fetch(`${api}/forgot-password`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(data),
    });

    return await response.json();
  } catch (error) {
    console.error("Forgot Password Error:", error);

    return {
      success: false,
      message: "Something went wrong",
    };
  }
};

// ======================================
// Reset Password
// ======================================

export const resetPassword = async (data) => {
  try {
    const api = data.role === "business" ? BUSINESS_API_URL : API_URL;

    const response = await fetch(`${api}/reset-password`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(data),
    });

    return await response.json();
  } catch (error) {
    console.error("Reset Password Error:", error);

    return {
      success: false,
      message: "Something went wrong",
    };
  }
};

// ======================================
// Business Reset Password
// ======================================

export const resetBusinessPassword = async ({ token, password }) => {
  try {
    const response = await fetch(`${BUSINESS_API_URL}/reset-password`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        token,
        password,
      }),
    });

    return await response.json();
  } catch (error) {
    console.error("Business Reset Password Error:", error);

    return {
      success: false,
      message: "Something went wrong",
    };
  }
};
