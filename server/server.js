// ==========================================
// Imports
// ==========================================

const express = require("express");
const cors = require("cors");
const cookieParser = require("cookie-parser");
require("dotenv").config();

const connectDatabase = require("./config/db");

const categoryRoutes = require("./routes/category.routes");
const businessRoutes = require("./routes/business.routes");
const serviceRoutes = require("./routes/service.routes");
const productRoutes = require("./routes/product.routes");
const reviewRoutes = require("./routes/review.routes");
const homeRoutes = require("./routes/home.routes");
const authRoutes = require("./routes/auth.routes");
const enquiryRoutes = require("./routes/enquiry.routes");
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
// Console 
// ==========================================

console.log("Admin Dashboard Routes:", typeof adminDashboardRoutes);
console.log("Admin Management Routes:", typeof adminManagementRoutes);


// ==========================================
// Connect Database
// ==========================================

connectDatabase();

// ==========================================
// App Configuration
// ==========================================

const app = express();

// ==========================================
// Middleware
// ==========================================

app.use(
  cors({
    origin: "http://localhost:3000",
    credentials: true,
  }),
);

app.use(express.json({ limit: "20mb" }));
app.use(express.urlencoded({ extended: true, limit: "20mb" }));
app.use(cookieParser());

// ==========================================
// Routes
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

// ==========================================
// Business Routes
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
// Settings & Permissions
// ==========================================

app.use("/api/settings", settingsRoutes);
app.use("/api/user/settings", settingsRoutes);

app.use("/api/team-permissions", teamPermissionsRoutes);

// ==========================================
// User Routes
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
// Admin Routes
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
app.use("/api/notifications", notificationRoutes);
app.use("/api/admin/notifications", adminNotificationRoutes);
app.use("/api/admin/payments-subscriptions", adminPaymentSubscriptionRoutes);
app.use("/api/admin/settings", adminSettingsRoutes);
app.use("/api/admin/management", adminManagementRoutes);
app.use("/api/admin/support", adminSupportRoutes);

// ==========================================
// Health Check
// ==========================================

app.get("/", (req, res) => {
  res.status(200).json({
    success: true,
    message: "🚀 BizConnect API Running Successfully",
  });
});

// ==========================================
// 404 Route
// ==========================================

app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: "API Route Not Found",
  });
});

// ==========================================
// Global Error Handler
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
// Start Server
// ==========================================

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`🚀 Server Running on http://localhost:${PORT}`);
});
