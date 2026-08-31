const Business = require("../models/Business");

// GET logged-in business profile
exports.getBusinessProfile = async (req, res) => {
  try {
    const businessId = req.user.id;

    const business = await Business.findById(businessId).select(
      "-password -mobileOtp -mobileOtpExpiry",
    );

    if (!business) {
      return res.status(404).json({
        success: false,
        message: "Business profile not found",
      });
    }

    return res.status(200).json({
      success: true,
      data: business,
    });
  } catch (error) {
    console.error("Get Business Profile Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to load business profile",
    });
  }
};

// UPDATE logged-in business profile
exports.updateBusinessProfile = async (req, res) => {
  try {
    const businessId = req.user.id;

    const allowedFields = [
      "businessName",
      "ownerName",
      "email",
      "mobile",
      "category",
      "subCategory",
      "businessType",
      "yearEstablished",
      "employees",
      "gstNumber",
      "panNumber",
      "registrationNumber",
      "description",
      "addressLine1",
      "addressLine2",
      "city",
      "state",
      "pincode",
      "logo",
      "banner",
    ];

    const updateData = {};

    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        updateData[field] = req.body[field];
      }
    });

    const business = await Business.findByIdAndUpdate(businessId, updateData, {
      new: true,
      runValidators: true,
    }).select("-password -mobileOtp -mobileOtpExpiry");

    if (!business) {
      return res.status(404).json({
        success: false,
        message: "Business profile not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Business profile updated successfully",
      data: business,
    });
  } catch (error) {
    console.error("Update Business Profile Error:", error);

    return res.status(500).json({
      success: false,
      message: error.message || "Failed to update business profile",
    });
  }
};
