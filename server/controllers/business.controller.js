const Business = require("../models/Business");
const slugify = require("slugify");

// Create Business
exports.createBusiness = async (req, res) => {
  try {
    req.body.slug = slugify(req.body.businessName, {
      lower: true,
      strict: true,
      trim: true,
    });

    const business = await Business.create(req.body);

    res.status(201).json({
      success: true,
      message: "Business Created Successfully",
      data: business,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Get All Businesses
exports.getBusinesses = async (req, res) => {
  try {
    const businesses = await Business.find({});

    res.status(200).json({
      success: true,
      data: businesses,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Get Business By ID
exports.getBusinessById = async (req, res) => {
  try {
    const business = await Business.findById(req.params.id).populate(
      "category",
    );

    if (!business) {
      return res.status(404).json({
        success: false,
        message: "Business not found",
      });
    }

    res.status(200).json({
      success: true,
      data: business,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Get Business By Slug
exports.getBusinessBySlug = async (req, res) => {
  try {
    const business = await Business.findOne({
      slug: req.params.slug,
    }).populate("category");

    if (!business) {
      return res.status(404).json({
        success: false,
        message: "Business not found",
      });
    }

    res.status(200).json({
      success: true,
      data: business,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Search Businesses
exports.searchBusinesses = async (req, res) => {
  try {
    const keyword = req.query.keyword || "";

    const businesses = await Business.find({
      $or: [
        { businessName: { $regex: keyword, $options: "i" } },
        { city: { $regex: keyword, $options: "i" } },
        { description: { $regex: keyword, $options: "i" } },
      ],
    }).populate("category");

    res.status(200).json({
      success: true,
      count: businesses.length,
      data: businesses,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// ==========================================
// Filter Businesses by Category
// ==========================================
exports.getBusinessesByCategory = async (req, res) => {
  try {
    const { category } = req.params;

    const businesses = await Business.find()
      .populate("category")
      .then((data) =>
        data.filter(
          (business) =>
            business.category &&
            business.category.slug.toLowerCase() === category.toLowerCase()
        )
      );

    res.status(200).json({
      success: true,
      count: businesses.length,
      data: businesses,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// ==========================================
// Filter Businesses by City
// ==========================================
exports.getBusinessesByCity = async (req, res) => {
  try {
    const { city } = req.params;

    const businesses = await Business.find({
      city: { $regex: `^${city}$`, $options: "i" },
    }).populate("category");

    res.status(200).json({
      success: true,
      count: businesses.length,
      data: businesses,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Update Business
exports.updateBusiness = async (req, res) => {
  try {
    const business = await Business.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });

    if (!business) {
      return res.status(404).json({
        success: false,
        message: "Business not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Business updated successfully",
      data: business,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Delete Business
exports.deleteBusiness = async (req, res) => {
  try {
    const business = await Business.findByIdAndDelete(req.params.id);

    if (!business) {
      return res.status(404).json({
        success: false,
        message: "Business not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Business deleted successfully",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// ==========================================
// Get Featured Businesses
// ==========================================
exports.getFeaturedBusinesses = async (req, res) => {
  try {
    const businesses = await Business.find({
      verified: true,
      status: true,
    }).populate("category");

    res.status(200).json({
      success: true,
      count: businesses.length,
      data: businesses,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// ==========================================
// Recently Updated Businesses
// ==========================================
exports.getRecentlyUpdatedBusinesses = async (req, res) => {
  try {
    const businesses = await Business.find({ status: true })
      .populate("category")
      .sort({ updatedAt: -1 })
      .limit(8);

    res.status(200).json({
      success: true,
      count: businesses.length,
      data: businesses,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};


// ==========================================
// Update Logged-in Business Profile
// ==========================================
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

    if (updateData.businessName) {
      updateData.slug = slugify(updateData.businessName, {
        lower: true,
        strict: true,
        trim: true,
      });
    }

    const business = await Business.findByIdAndUpdate(
      businessId,
      updateData,
      {
        new: true,
        runValidators: true,
      },
    ).select("-password -mobileOtp -mobileOtpExpiry");

    if (!business) {
      return res.status(404).json({
        success: false,
        message: "Business not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Business profile updated successfully",
      business,
    });
  } catch (error) {
    console.error("Update Business Profile Error:", error);

    return res.status(500).json({
      success: false,
      message: error.message || "Failed to update business profile",
    });
  }
};