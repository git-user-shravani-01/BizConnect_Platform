// ==========================================
// IMPORTS
// ==========================================

const express = require("express");
const cors = require("cors");
const cookieParser = require("cookie-parser");
const path = require("path");
require("dotenv").config();

const connectDatabase = require("./config/db");

// ==========================================
// ROUTES
// ==========================================

const categoryRoutes = require("./routes/category.routes");
const businessRoutes = require("./routes/business.routes");
const serviceRoutes = require("./routes/service.routes");
const productRoutes = require("./routes/product.routes");
const reviewRoutes = require("./routes/review.routes");
const homeRoutes = require("./routes/home.routes");
const authRoutes = require("./routes/auth.routes");
const enquiryRoutes = require("./routes/enquiry.routes");
const orderRoutes = require("./routes/order.routes");
const businessAuthRoutes = require("./routes/businessAuth.routes");
const otpRoutes = require("./routes/otp.routes");

const businessDashboardRoutes = require("./routes/businessDashboard.routes");
const businessProfileRoutes = require("./routes/businessProfile.routes");
const businessDetailsRoutes = require("./routes/businessDetails.routes");

const galleryRoutes = require("./routes/gallery.routes");
const promotionRoutes = require("./routes/promotion.routes");
const insightsRoutes = require("./routes/insights.routes");
const reportsRoutes = require("./routes/reports.routes");
const subscriptionRoutes = require("./routes/subscription.routes");

const settingsRoutes = require("./routes/settings.routes");
const teamPermissionsRoutes = require("./routes/teamPermissions.routes");

const userDashboardRoutes = require("./routes/userDashboard.routes");
const messageRoutes = require("./routes/message.routes");
const userReviewRoutes = require("./routes/userReview.routes");
const favoriteRoutes = require("./routes/favorite.routes");
const addressRoutes = require("./routes/address.routes");

const notificationRoutes = require("./routes/notification.routes");
const helpRoutes = require("./routes/help.routes");
const faqRoutes = require("./routes/faq.routes");

const adminDashboardRoutes = require("./routes/adminDashboard.routes");
const adminManagementRoutes = require("./routes/adminManagement.routes");
const adminUserRoutes = require("./routes/adminUser.routes");
const adminBusinessRoutes = require("./routes/adminBusiness.routes");
const adminServiceRoutes = require("./routes/adminService.routes");
const adminProductRoutes = require("./routes/adminProduct.routes");
const adminEnquiryRoutes = require("./routes/adminEnquiry.routes");
const adminReviewRoutes = require("./routes/adminReview.routes");
const adminCategoryRoutes = require("./routes/adminCategory.routes");
const adminCMSRoutes = require("./routes/adminCMS.routes");
const adminPromotionRoutes = require("./routes/adminPromotion.routes");
const adminNotificationRoutes = require("./routes/adminNotification.routes");
const adminPaymentSubscriptionRoutes = require("./routes/adminPaymentSubscription.routes");
const adminSettingsRoutes = require("./routes/adminSettings.routes");
const adminSupportRoutes = require("./routes/adminSupport.routes");

// ==========================================
// DATABASE
// ==========================================

// Database connection is awaited before the server starts.

// ==========================================
// EXPRESS APP
// ==========================================

const app = express();

// ==========================================
// CORS
// ==========================================

const configuredCorsOrigins = [
  "http://localhost:3000",
  "http://127.0.0.1:3000",
  ...(process.env.FRONTEND_URL || "").split(","),
  ...(process.env.CLIENT_URL || "").split(","),
  ...(process.env.CORS_ORIGINS || "").split(","),
].map((value) => value.trim()).filter(Boolean);

app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin || configuredCorsOrigins.includes(origin)) {
        return callback(null, true);
      }
      return callback(new Error(`Origin not allowed by CORS: ${origin}`));
    },
    credentials: true,
  }),
);

// ==========================================
// BODY PARSERS
// ==========================================

app.use(express.json({ limit: "20mb" }));
app.use(express.urlencoded({ extended: true, limit: "20mb" }));
app.use(cookieParser());

// ==========================================
// STATIC FILES
// ==========================================
//
// Actual folder:
//
// server/
// Ã¢â€â€Ã¢â€â‚¬Ã¢â€â‚¬ uploads/
//     Ã¢â€â€Ã¢â€â‚¬Ã¢â€â‚¬ products/
//         Ã¢â€Å“Ã¢â€â‚¬Ã¢â€â‚¬ chicken-biryani.jpg
//         Ã¢â€Å“Ã¢â€â‚¬Ã¢â€â‚¬ car-perfume.jpg
//         Ã¢â€Å“Ã¢â€â‚¬Ã¢â€â‚¬ interior-cleaner.jpg
//         Ã¢â€Å“Ã¢â€â‚¬Ã¢â€â‚¬ wheel-brush.jpg
//         Ã¢â€â€Ã¢â€â‚¬Ã¢â€â‚¬ glass-cleaner.jpg
//
// Primary URL:
// http://localhost:5000/uploads/products/chicken-biryani.jpg
//
// Compatibility URL:
// http://localhost:5000/updates/products/chicken-biryani.jpg
//
// Both point to the SAME physical uploads folder.
// ==========================================

const uploadsPath = path.join(__dirname, "uploads");

// Correct route
app.use(
  "/uploads",
  express.static(uploadsPath, {
    fallthrough: true,
  }),
);

// Compatibility route because some existing product data/frontend
// is currently requesting /updates/...
app.use(
  "/updates",
  express.static(uploadsPath, {
    fallthrough: true,
  }),
);

// ==========================================
// MAIN PUBLIC API ROUTES
// ==========================================

app.use("/api/home", homeRoutes);

app.use("/api/auth", authRoutes);
app.use("/api/business-auth", businessAuthRoutes);
app.use("/api/otp", otpRoutes);

app.use("/api/categories", categoryRoutes);
app.use("/api/businesses", businessRoutes);
app.use("/api/services", serviceRoutes);
app.use("/api/products", productRoutes);
app.use("/api/reviews", reviewRoutes);
app.use("/api/enquiries", enquiryRoutes);
app.use("/api/orders", orderRoutes);

// ==========================================
// BUSINESS ROUTES
// ==========================================

app.use("/api/business-dashboard", businessDashboardRoutes);
app.use("/api/business-profile", businessProfileRoutes);
app.use("/api/business-details", businessDetailsRoutes);

app.use("/api/gallery", galleryRoutes);
app.use("/api/promotions", promotionRoutes);
app.use("/api/insights", insightsRoutes);
app.use("/api/reports", reportsRoutes);
app.use("/api/subscription", subscriptionRoutes);

// ==========================================
// SETTINGS & PERMISSIONS
// ==========================================

app.use("/api/settings", settingsRoutes);
app.use("/api/user/settings", settingsRoutes);

app.use("/api/team-permissions", teamPermissionsRoutes);

// ==========================================
// USER ROUTES
// ==========================================

app.use("/api/user-dashboard", userDashboardRoutes);
app.use("/api/messages", messageRoutes);
app.use("/api/user-reviews", userReviewRoutes);
app.use("/api/favorites", favoriteRoutes);
app.use("/api/addresses", addressRoutes);
app.use("/api/notifications", notificationRoutes);
app.use("/api/help", helpRoutes);
app.use("/api/faqs", faqRoutes);

// ==========================================
// ADMIN ROUTES
// ==========================================

app.use("/api/admin/dashboard", adminDashboardRoutes);
app.use("/api/admin/management", adminManagementRoutes);
app.use("/api/admin/users", adminUserRoutes);
app.use("/api/admin/businesses", adminBusinessRoutes);
app.use("/api/admin/services", adminServiceRoutes);
app.use("/api/admin/products", adminProductRoutes);
app.use("/api/admin/enquiries", adminEnquiryRoutes);
app.use("/api/admin/reviews", adminReviewRoutes);
app.use("/api/admin/categories", adminCategoryRoutes);
app.use("/api/admin/cms", adminCMSRoutes);
app.use("/api/admin/promotions", adminPromotionRoutes);
app.use("/api/admin/notifications", adminNotificationRoutes);
app.use("/api/admin/payments-subscriptions", adminPaymentSubscriptionRoutes);
app.use("/api/admin/settings", adminSettingsRoutes);
app.use("/api/admin/support", adminSupportRoutes);

// ==========================================
// HEALTH CHECK
// ==========================================

app.get("/", (req, res) => {
  res.status(200).json({
    success: true,
    message: "Ã°Å¸Å¡â‚¬ BizConnect API Running Successfully",
  });
});

// ==========================================
// STATIC FILE TEST
// ==========================================

app.get("/api/test-image", (req, res) => {
  res.status(200).json({
    success: true,
    message: "Static image server is working",
    images: {
      uploads: "http://localhost:5000/uploads/products/chicken-biryani.jpg",
      updates: "http://localhost:5000/updates/products/chicken-biryani.jpg",
    },
  });
});

// ==========================================
// 404
// ==========================================

app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: "API Route Not Found",
    path: req.originalUrl,
  });
});

// ==========================================
// GLOBAL ERROR HANDLER
// ==========================================

app.use((err, req, res, next) => {
  console.error("Global Error:", err);

  res.status(500).json({
    success: false,
    message: "Internal Server Error",
    error: process.env.NODE_ENV === "development" ? err.message : undefined,
  });
});

// ==========================================
// START SERVER
// ==========================================

const PORT = process.env.PORT || 5000;

const startServer = async () => {
  try {
    await connectDatabase();

    app.listen(PORT, () => {
  console.log("");
  console.log("==========================================");
  console.log("Ã°Å¸Å¡â‚¬ BizConnect Server Started");
  console.log(`Ã°Å¸â€œÂ¡ API: http://localhost:${PORT}`);
  console.log(`Ã°Å¸â€œÂ Uploads: http://localhost:${PORT}/uploads`);
  console.log(`Ã°Å¸â€œÂ Legacy uploads: http://localhost:${PORT}/updates`);
  console.log("==========================================");
  console.log("");

    });
  } catch (error) {
    console.error("BizConnect startup failed:", error);
    process.exit(1);
  }
};

startServer();
