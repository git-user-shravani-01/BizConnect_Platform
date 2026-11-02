const Business = require("../models/Business");
const slugify = require("slugify");

// Never return authentication credentials or private business identifiers from public APIs.
const PRIVATE_BUSINESS_FIELDS = [
  "password",
  "email",
  "ownerName",
  "gstNumber",
  "panNumber",
  "registrationNumber",
  "alternateMobile",
  "mobileOtp",
  "mobileOtpExpiry",
  "isMobileVerified",
  "role",
];

const toPublicBusiness = (business) => {
  if (!business) return business;
  const safeBusiness =
    typeof business.toObject === "function"
      ? business.toObject()
      : { ...business };

  PRIVATE_BUSINESS_FIELDS.forEach((field) => {
    delete safeBusiness[field];
  });

  return safeBusiness;
};

const toPublicBusinesses = (businesses = []) =>
  businesses.map(toPublicBusiness);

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
      data: toPublicBusiness(business),
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Get All Businesses
// ==========================================
// Get Businesses / Live Search
// ==========================================
exports.getBusinesses = async (req, res) => {
  try {
    const {
      search = "",
      q = "",
      city = "",
      category = "",
      page = 1,
      limit = 20,
      sort = "relevance",
    } = req.query;

    // Support both ?search= and ?q=
    const keyword = String(search || q).trim();

    const currentPage = Math.max(parseInt(page, 10) || 1, 1);
    const perPage = Math.min(Math.max(parseInt(limit, 10) || 20, 1), 100);

    const skip = (currentPage - 1) * perPage;

    const query = {};

    // ------------------------------------------
    // LIVE SEARCH
    // ------------------------------------------
    if (keyword) {
      // Escape regex special characters
      const safeKeyword = keyword.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

      const searchRegex = new RegExp(safeKeyword, "i");

      query.$or = [
        { businessName: searchRegex },
        { description: searchRegex },
        { subCategory: searchRegex },
        { businessType: searchRegex },
        { addressLine1: searchRegex },
        { addressLine2: searchRegex },
        { city: searchRegex },
        { state: searchRegex },
        { pincode: searchRegex },
        { additionalCategories: searchRegex },
      ];
    }

    // ------------------------------------------
    // CITY FILTER
    // ------------------------------------------
    if (city && city.trim() && city !== "Current Location") {
      query.city = {
        $regex: `^${city.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`,
        $options: "i",
      };
    }

    // ------------------------------------------
    // CATEGORY / SUBCATEGORY FILTER
    // ------------------------------------------
    if (category && category.trim()) {
      const safeCategory = category
        .trim()
        .replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

      const categoryRegex = new RegExp(safeCategory, "i");

      if (query.$or) {
        query.$and = [
          { $or: query.$or },
          {
            $or: [
              { subCategory: categoryRegex },
              { businessType: categoryRegex },
              { additionalCategories: categoryRegex },
            ],
          },
        ];

        delete query.$or;
      } else {
        query.$or = [
          { subCategory: categoryRegex },
          { businessType: categoryRegex },
          { additionalCategories: categoryRegex },
        ];
      }
    }

    // ------------------------------------------
    // TOTAL COUNT
    // ------------------------------------------
    const total = await Business.countDocuments(query);

    // ------------------------------------------
    // SORTING
    // ------------------------------------------
    let sortQuery = { updatedAt: -1 };

    if (sort === "rating") {
      sortQuery = {
        rating: -1,
        updatedAt: -1,
      };
    } else if (sort === "newest") {
      sortQuery = {
        createdAt: -1,
      };
    } else if (sort === "relevance") {
      sortQuery = {
        verified: -1,
        updatedAt: -1,
      };
    }

    // ------------------------------------------
    // FETCH ONLY MATCHING BUSINESSES
    // ------------------------------------------
    const businesses = await Business.find(query)
      .populate("category")
      .sort(sortQuery)
      .skip(skip)
      .limit(perPage)
      .lean();

    res.status(200).json({
      success: true,

      count: total,

      data: toPublicBusinesses(businesses),

      pagination: {
        page: currentPage,
        limit: perPage,
        total,
        totalPages: Math.ceil(total / perPage),
        hasNextPage: currentPage * perPage < total,
        hasPreviousPage: currentPage > 1,
      },

      search: keyword,
      city: city || "",
    });
  } catch (error) {
    console.error("Get Businesses / Search Error:", error);

    res.status(500).json({
      success: false,
      message: error.message || "Failed to load businesses",
      data: [],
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
      data: toPublicBusiness(business),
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
      data: toPublicBusiness(business),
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
      data: toPublicBusinesses(businesses),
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
            business.category.slug.toLowerCase() === category.toLowerCase(),
        ),
      );

    res.status(200).json({
      success: true,
      count: businesses.length,
      data: toPublicBusinesses(businesses),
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
      data: toPublicBusinesses(businesses),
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
      data: toPublicBusiness(business),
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
      data: toPublicBusinesses(businesses),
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
      data: toPublicBusinesses(businesses),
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

    const business = await Business.findByIdAndUpdate(businessId, updateData, {
      new: true,
      runValidators: true,
    }).select("-password -mobileOtp -mobileOtpExpiry");

    if (!business) {
      return res.status(404).json({
        success: false,
        message: "Business not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Business profile updated successfully",
      business: toPublicBusiness(business),
    });
  } catch (error) {
    console.error("Update Business Profile Error:", error);

    return res.status(500).json({
      success: false,
      message: error.message || "Failed to update business profile",
    });
  }
};
