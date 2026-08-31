const User = require("../models/User");
const Business = require("../models/Business");
const Service = require("../models/Service");
const Product = require("../models/Product");
const Review = require("../models/Review");
const Enquiry = require("../models/Enquiry");
const Category = require("../models/Category");
const Subscription = require("../models/Subscription");
const Notification = require("../models/Notification");
const Report = require("../models/Report");

// ======================================================
// HELPER
// ======================================================

const safeCount = async (Model) => {
  try {
    if (!Model) return 0;
    return await Model.countDocuments();
  } catch (error) {
    console.log(
      `Count failed for ${Model?.modelName || "Unknown Model"}:`,
      error.message,
    );

    return 0;
  }
};

// ======================================================
// GET ADMIN DASHBOARD
// GET /api/admin/dashboard
// ======================================================

exports.getDashboard = async (req, res) => {
  try {
    console.log("=================================");
    console.log("ADMIN DASHBOARD REQUEST");
    console.log("Admin:", req.user);
    console.log("=================================");

    const [
      totalUsers,
      totalBusinesses,
      totalServices,
      totalProducts,
      totalReviews,
      totalEnquiries,
      totalCategories,
      totalSubscriptions,
      totalNotifications,
      totalReports,
    ] = await Promise.all([
      safeCount(User),
      safeCount(Business),
      safeCount(Service),
      safeCount(Product),
      safeCount(Review),
      safeCount(Enquiry),
      safeCount(Category),
      safeCount(Subscription),
      safeCount(Notification),
      safeCount(Report),
    ]);

    // --------------------------------------------------
    // USER COUNTS
    // --------------------------------------------------

    let activeUsers = 0;
    let inactiveUsers = 0;
    let adminUsers = 0;
    let businessUsers = 0;
    let customerUsers = 0;

    try {
      activeUsers = await User.countDocuments({
        isActive: true,
      });

      inactiveUsers = await User.countDocuments({
        isActive: false,
      });

      adminUsers = await User.countDocuments({
        role: "admin",
      });

      businessUsers = await User.countDocuments({
        role: "business",
      });

      customerUsers = await User.countDocuments({
        role: "customer",
      });
    } catch (error) {
      console.log("User statistics error:", error.message);
    }

    // --------------------------------------------------
    // RECENT USERS
    // --------------------------------------------------

    let recentUsers = [];

    try {
      recentUsers = await User.find({})
        .select("fullName email mobile role isActive createdAt")
        .sort({ createdAt: -1 })
        .limit(10)
        .lean();
    } catch (error) {
      console.log("Recent users error:", error.message);
    }

    // --------------------------------------------------
    // RECENT BUSINESSES
    // --------------------------------------------------

    let recentBusinesses = [];

    try {
      recentBusinesses = await Business.find({})
        .sort({ createdAt: -1 })
        .limit(10)
        .lean();
    } catch (error) {
      console.log("Recent businesses error:", error.message);
    }

    // --------------------------------------------------
    // RECENT REVIEWS
    // --------------------------------------------------

    let recentReviews = [];

    try {
      recentReviews = await Review.find({})
        .sort({ createdAt: -1 })
        .limit(10)
        .lean();
    } catch (error) {
      console.log("Recent reviews error:", error.message);
    }

    // --------------------------------------------------
    // RECENT ENQUIRIES
    // --------------------------------------------------

    let recentEnquiries = [];

    try {
      recentEnquiries = await Enquiry.find({})
        .sort({ createdAt: -1 })
        .limit(10)
        .lean();
    } catch (error) {
      console.log("Recent enquiries error:", error.message);
    }

    // --------------------------------------------------
    // RESPONSE
    // --------------------------------------------------

    return res.status(200).json({
      success: true,

      message: "Admin dashboard loaded successfully",

      admin: {
        id: req.user.id,
        role: req.user.role,
      },

      statistics: {
        users: totalUsers,
        businesses: totalBusinesses,
        services: totalServices,
        products: totalProducts,
        reviews: totalReviews,
        enquiries: totalEnquiries,
        categories: totalCategories,
        subscriptions: totalSubscriptions,
        notifications: totalNotifications,
        reports: totalReports,
      },

      users: {
        total: totalUsers,
        active: activeUsers,
        inactive: inactiveUsers,
        admins: adminUsers,
        businesses: businessUsers,
        customers: customerUsers,
      },

      recent: {
        users: recentUsers,
        businesses: recentBusinesses,
        reviews: recentReviews,
        enquiries: recentEnquiries,
      },

      generatedAt: new Date(),
    });
  } catch (error) {
    console.error("Admin dashboard error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to load admin dashboard",
      error: process.env.NODE_ENV === "development" ? error.message : undefined,
    });
  }
};

// ======================================================
// GET SECTION DATA
// GET /api/admin/dashboard/:section
// ======================================================

exports.getSectionData = async (req, res) => {
  try {
    const { section } = req.params;

    let Model = null;

    switch (section) {
      case "users-management":
      case "users":
        Model = User;
        break;

      case "businesses":
      case "business-management":
        Model = Business;
        break;

      case "services":
        Model = Service;
        break;

      case "products":
        Model = Product;
        break;

      case "reviews":
        Model = Review;
        break;

      case "enquiries":
        Model = Enquiry;
        break;

      case "categories":
        Model = Category;
        break;

      case "payments-subscriptions":
      case "subscriptions":
        Model = Subscription;
        break;

      case "notifications":
        Model = Notification;
        break;

      case "reports-analytics":
      case "reports":
        Model = Report;
        break;

      default:
        return res.status(404).json({
          success: false,
          message: `Admin section '${section}' not found`,
        });
    }

    const data = await Model.find({}).sort({ createdAt: -1 }).limit(100).lean();

    return res.status(200).json({
      success: true,
      section,
      count: data.length,
      data,
    });
  } catch (error) {
    console.error("Admin section GET error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to load admin section",
      error: process.env.NODE_ENV === "development" ? error.message : undefined,
    });
  }
};

// ======================================================
// CREATE RECORD
// ======================================================

exports.createRecord = async (req, res) => {
  try {
    const { section } = req.params;

    let Model = null;

    switch (section) {
      case "users-management":
      case "users":
        Model = User;
        break;

      case "businesses":
        Model = Business;
        break;

      case "services":
        Model = Service;
        break;

      case "products":
        Model = Product;
        break;

      case "reviews":
        Model = Review;
        break;

      case "enquiries":
        Model = Enquiry;
        break;

      case "categories":
        Model = Category;
        break;

      default:
        return res.status(404).json({
          success: false,
          message: `Cannot create records in '${section}'`,
        });
    }

    const record = await Model.create(req.body);

    return res.status(201).json({
      success: true,
      message: "Record created successfully",
      section,
      data: record,
    });
  } catch (error) {
    console.error("Admin create error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to create record",
      error: process.env.NODE_ENV === "development" ? error.message : undefined,
    });
  }
};

// ======================================================
// UPDATE RECORD
// ======================================================

exports.updateRecord = async (req, res) => {
  try {
    const { section, id } = req.params;

    let Model = null;

    switch (section) {
      case "users-management":
      case "users":
        Model = User;
        break;

      case "businesses":
        Model = Business;
        break;

      case "services":
        Model = Service;
        break;

      case "products":
        Model = Product;
        break;

      case "reviews":
        Model = Review;
        break;

      case "enquiries":
        Model = Enquiry;
        break;

      case "categories":
        Model = Category;
        break;

      default:
        return res.status(404).json({
          success: false,
          message: `Cannot update records in '${section}'`,
        });
    }

    const updatedRecord = await Model.findByIdAndUpdate(id, req.body, {
      new: true,
      runValidators: true,
    });

    if (!updatedRecord) {
      return res.status(404).json({
        success: false,
        message: "Record not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Record updated successfully",
      section,
      data: updatedRecord,
    });
  } catch (error) {
    console.error("Admin update error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to update record",
      error: process.env.NODE_ENV === "development" ? error.message : undefined,
    });
  }
};

// ======================================================
// DELETE RECORD
// ======================================================

exports.deleteRecord = async (req, res) => {
  try {
    const { section, id } = req.params;

    let Model = null;

    switch (section) {
      case "users-management":
      case "users":
        Model = User;
        break;

      case "businesses":
        Model = Business;
        break;

      case "services":
        Model = Service;
        break;

      case "products":
        Model = Product;
        break;

      case "reviews":
        Model = Review;
        break;

      case "enquiries":
        Model = Enquiry;
        break;

      case "categories":
        Model = Category;
        break;

      default:
        return res.status(404).json({
          success: false,
          message: `Cannot delete records from '${section}'`,
        });
    }

    const deletedRecord = await Model.findByIdAndDelete(id);

    if (!deletedRecord) {
      return res.status(404).json({
        success: false,
        message: "Record not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Record deleted successfully",
      section,
      id,
    });
  } catch (error) {
    console.error("Admin delete error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to delete record",
      error: process.env.NODE_ENV === "development" ? error.message : undefined,
    });
  }
};
