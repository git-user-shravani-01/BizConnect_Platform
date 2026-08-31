const axios = require("axios");

const BASE_URL = "https://control.msg91.com/api/v5/otp";

// ======================================
// Send OTP
// ======================================

const sendOTP = async (mobile) => {
  try {
    console.log("Sending OTP to:", mobile);

    const response = await axios.post(
      "https://control.msg91.com/api/v5/otp",
      {
        mobile: `91${mobile}`,
        template_id: process.env.MSG91_TEMPLATE_ID,
      },
      {
        headers: {
          authkey: process.env.MSG91_AUTH_TOKEN,
          "Content-Type": "application/json",
        },
      },
    );

    console.log("MSG91 Response:");
    console.log(response.data);

    return response.data;
  } catch (error) {
    console.log("========== MSG91 ERROR ==========");
    console.log(error.response?.status);
    console.log(error.response?.data);
    console.log(error.message);
    console.log("================================");

    throw error;
  }
};

// ======================================
// Verify OTP
// ======================================

const verifyOTP = async (mobile, otp) => {
  try {
    const response = await axios.post(
      `${BASE_URL}/verify`,
      {
        mobile: `91${mobile}`,
        otp,
      },
      {
        headers: {
          authkey: process.env.MSG91_AUTH_TOKEN,
          "Content-Type": "application/json",
        },
      },
    );

    return response.data;
  } catch (error) {
    console.error(
      "MSG91 Verify OTP Error:",
      error.response?.data || error.message,
    );

    throw error;
  }
};

module.exports = {
  sendOTP,
  verifyOTP,
};
