const axios = require("axios");

const MSG91_AUTH_TOKEN = process.env.MSG91_AUTH_TOKEN;
const MSG91_TEMPLATE_ID = process.env.MSG91_TEMPLATE_ID;

const sendOTP = async (mobile) => {
  try {
    const response = await axios.post(
      "https://control.msg91.com/api/v5/otp",
      {
        mobile: `91${mobile}`,
        template_id: MSG91_TEMPLATE_ID,
      },
      {
        headers: {
          authkey: MSG91_AUTH_TOKEN,
          "Content-Type": "application/json",
        },
      },
    );

    return response.data;
  } catch (error) {
    console.log(error.response?.data || error.message);
    throw error;
  }
};

const verifyOTP = async (mobile, otp) => {
  try {
    const response = await axios.post(
      "https://control.msg91.com/api/v5/otp/verify",
      {
        mobile: `91${mobile}`,
        otp,
      },
      {
        headers: {
          authkey: MSG91_AUTH_TOKEN,
          "Content-Type": "application/json",
        },
      },
    );

    return response.data;
  } catch (error) {
    console.log(error.response?.data || error.message);
    throw error;
  }
};

module.exports = {
  sendOTP,
  verifyOTP,
};
