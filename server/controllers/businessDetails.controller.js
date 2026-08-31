const Business = require("../models/Business");

// ==========================================
// GET BUSINESS DETAILS
// ==========================================

const getBusinessDetails = async (req, res) => {
  try {
    const businessId = req.user.id;

    const business = await Business.findById(businessId).select("-password");

    if (!business) {
      return res.status(404).json({
        success: false,
        message: "Business not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Business details fetched successfully",
      data: business,
    });
  } catch (error) {
    console.error("GET BUSINESS DETAILS ERROR:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch business details",
      error: error.message,
    });
  }
};

// ==========================================
// UPDATE BUSINESS DETAILS
// ==========================================

const updateBusinessDetails = async (req, res) => {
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

    const updatedBusiness = await Business.findByIdAndUpdate(
      businessId,
      { $set: updateData },
      {
        new: true,
        runValidators: true,
      },
    ).select("-password");

    if (!updatedBusiness) {
      return res.status(404).json({
        success: false,
        message: "Business not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Business details updated successfully",
      data: updatedBusiness,
    });
  } catch (error) {
    console.error("UPDATE BUSINESS DETAILS ERROR:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to update business details",
      error: error.message,
    });
  }
};

module.exports = {
  getBusinessDetails,
  updateBusinessDetails,
};
