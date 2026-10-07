const Business = require("../models/Business");
const Category = require("../models/Category");
const Service = require("../models/Service");
const Product = require("../models/Product");

exports.getHomeData = async (req, res) => {
  try {
    // ==========================================
    // BUSINESSES
    // ==========================================

    const businesses = await Business.find({
      status: true,
    })
      .populate("category")
      .sort({ updatedAt: -1 })
      .limit(12)
      .lean();

    // ==========================================
    // CATEGORIES
    // ==========================================

    const categories = await Category.find({
      status: true,
      parentCategory: null,
    })
      .sort({ sortOrder: 1, name: 1 })
      .lean();

    // ==========================================
    // REAL BUSINESS COUNT PER CATEGORY
    // ==========================================

    const categoryIds = categories.map((category) => category._id);

    const categoryBusinessCounts = await Business.aggregate([
      {
        $match: {
          status: true,
          category: {
            $in: categoryIds,
          },
        },
      },
      {
        $group: {
          _id: "$category",
          count: {
            $sum: 1,
          },
        },
      },
    ]);

    const countMap = {};

    categoryBusinessCounts.forEach((item) => {
      countMap[String(item._id)] = item.count;
    });

    const categoriesWithCounts = categories.map((category) => ({
      ...category,
      businessCount: countMap[String(category._id)] || 0,
    }));

    // ==========================================
    // SERVICES
    // ==========================================

    const services = await Service.find({
      status: true,
      approvalStatus: "Approved",
    })
      .populate("category")
      .populate("business", "businessName city state logo")
      .sort({ createdAt: -1 })
      .limit(12)
      .lean();

    // ==========================================
    // PRODUCTS
    // ==========================================

    const products = await Product.find({
      status: true,
    })
      .populate("category")
      .populate("business", "businessName city state logo")
      .sort({ createdAt: -1 })
      .limit(12)
      .lean();

    // ==========================================
    // RECENTLY UPDATED
    // ==========================================

    const recentlyUpdated = await Business.find({
      status: true,
    })
      .populate("category")
      .sort({ updatedAt: -1 })
      .limit(8)
      .lean();

    // ==========================================
    // RESPONSE
    // ==========================================

    return res.status(200).json({
      success: true,

      data: {
        businesses,

        featuredBusinesses: businesses,

        recentlyUpdated,
        recent: recentlyUpdated,

        categories: categoriesWithCounts,

        services,
        popularServices: services,

        products,
        trendingProducts: products,

        stats: {
          businesses: await Business.countDocuments({
            status: true,
          }),

          services: await Service.countDocuments({
            status: true,
            approvalStatus: "Approved",
          }),

          products: await Product.countDocuments({
            status: true,
          }),

          categories: categories.length,
        },
      },
    });
  } catch (error) {
    console.error("HOME API ERROR:", error);

    return res.status(500).json({
      success: false,
      message: error.message || "Failed to load homepage data",
    });
  }
};
