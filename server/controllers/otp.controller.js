const User = require("../models/User");
const { sendOTP, verifyOTP } = require("../services/msg91.service");

// ============================================================
// SEND USER OTP
// ============================================================

exports.sendUserOTP = async (req, res) => {
  try {
    const mobile = String(req.body.mobile || "").replace(/\D/g, "");

    if (!/^[0-9]{10}$/.test(mobile)) {
      return res.status(400).json({
        success: false,
        message: "Please enter a valid 10 digit mobile number",
      });
    }

    const user = await User.findOne({
      mobile,
    });

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "No user found with this mobile number",
      });
    }

    await sendOTP(mobile);

    return res.json({
      success: true,
      message: "OTP sent successfully",
    });
  } catch (error) {
    console.error(
      "SEND USER OTP ERROR:",
      error.response?.data || error.message,
    );

    return res.status(500).json({
      success: false,
      message: "Unable to send OTP",
      error: error.response?.data || error.message,
    });
  }
};

// ============================================================
// VERIFY USER OTP
// ============================================================

exports.verifyUserOTP = async (req, res) => {
  try {
    const mobile = String(req.body.mobile || "").replace(/\D/g, "");

    const otp = String(req.body.otp || "").trim();

    if (!/^[0-9]{10}$/.test(mobile)) {
      return res.status(400).json({
        success: false,
        message: "Please enter a valid 10 digit mobile number",
      });
    }

    if (!/^[0-9]{4,6}$/.test(otp)) {
      return res.status(400).json({
        success: false,
        message: "Please enter a valid OTP",
      });
    }

    const user = await User.findOne({
      mobile,
    });

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    const result = await verifyOTP(mobile, otp);

    if (result?.type && String(result.type).toLowerCase() === "error") {
      return res.status(400).json({
        success: false,
        message: result.message || "Invalid OTP",
      });
    }

    user.isMobileVerified = true;
    await user.save();

    return res.json({
      success: true,
      message: "Mobile number verified successfully",
    });
  } catch (error) {
    console.error(
      "VERIFY USER OTP ERROR:",
      error.response?.data || error.message,
    );

    return res.status(400).json({
      success: false,
      message: error.response?.data?.message || "Invalid or expired OTP",
    });
  }
};
