const User = require("../models/User");

// GET USER PROFILE DASHBOARD
const getUserDashboard = async (req, res) => {
  try {
    // We support the logged-in user's ID from auth middleware,
    // and also allow a userId query temporarily for Postman testing.
    const userId = req.user?.id || req.user?._id || req.query.userId;

    if (!userId) {
      return res.status(400).json({
        success: false,
        message: "User ID is required.",
      });
    }

    const user = await User.findById(userId).select(
      "-password -mobileOtp -mobileOtpExpiry",
    );

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found.",
      });
    }

    if (user.role !== "customer") {
      return res.status(403).json({
        success: false,
        message: "This dashboard is only available for users.",
      });
    }

    const data = {
      profile: {
        id: user._id,
        fullName: user.fullName,
        email: user.email,
        mobile: user.mobile,
        profileImage: user.profileImage,
        isVerified: user.isVerified,
        isActive: user.isActive,
        isMobileVerified: user.isMobileVerified,
        memberSince: user.createdAt,
      },

      stats: {
        enquiries: 0,
        reviews: 0,
        favorites: 0,
        addresses: 0,
        membership: "Premium",
      },

      favoriteServices: [],
      messages: [],
      enquiries: [],
      reviews: [],
      notifications: [],
      favoriteProducts: [],
      addresses: [],
    };

    return res.status(200).json({
      success: true,
      data,
    });
  } catch (error) {
    console.error("Get User Dashboard Error:", error);

    return res.status(500).json({
      success: false,
      message: error.message || "Failed to load user dashboard.",
    });
  }
};

module.exports = {
  getUserDashboard,
};
