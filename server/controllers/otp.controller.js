const User = require("../models/User");
const generateToken = require("../utils/generateToken");

const { sendOTP, verifyOTP } = require("../services/msg91Otp.service");

// ======================================
// Send OTP
// ======================================

exports.sendUserOTP = async (req, res) => {
  try {
    if (!req.body) {
      return res.status(400).json({
        success: false,
        message: "Request body is missing",
      });
    }

    const { mobile } = req.body;

    if (!mobile) {
      return res.status(400).json({
        success: false,
        message: "Mobile number is required",
      });
    }

    const user = await User.findOne({ mobile });

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    await sendOTP(mobile);

    return res.status(200).json({
      success: true,
      message: "OTP Sent Successfully",
    });
  } catch (error) {
    console.error("Send OTP Error:", error.response?.data || error.message);

    return res.status(500).json({
      success: false,
      message: error.response?.data?.message || "Failed to send OTP",
    });
  }
};

// ======================================
// Verify OTP
// ======================================

exports.verifyUserOTP = async (req, res) => {
  try {
    const { mobile, otp } = req.body;

    if (!mobile || !otp) {
      return res.status(400).json({
        success: false,
        message: "Mobile number and OTP are required",
      });
    }

    // Verify OTP with MSG91
    const verification = await verifyOTP(mobile, otp);

    console.log("MSG91 Verify Response:", verification);

    if (verification.type !== "success") {
      return res.status(400).json({
        success: false,
        message: verification.message || "Invalid OTP",
      });
    }

    const user = await User.findOne({ mobile });

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    user.isMobileVerified = true;
    await user.save();

    const token = generateToken(user._id);

    return res.status(200).json({
      success: true,
      message: "OTP Verified Successfully",
      token,
      user: {
        _id: user._id,
        fullName: user.fullName,
        email: user.email,
        mobile: user.mobile,
        role: user.role,
        profileImage: user.profileImage,
      },
    });

  } catch (error) {
    console.error(
      "Verify OTP Error:",
      error.response?.data || error.message
    );

    return res.status(500).json({
      success: false,
      message:
        error.response?.data?.message || "OTP Verification Failed",
    });
  }
};