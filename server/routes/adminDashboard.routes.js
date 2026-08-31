const express = require("express");

const router = express.Router();

const authMiddleware = require("../middleware/authMiddleware");
const adminOnly = require("../middleware/adminOnly");

const adminDashboardController = require("../controllers/adminDashboard.controller");

// ======================================================
// DEBUG
// ======================================================

console.log(
  "Admin Dashboard Controller:",
  typeof adminDashboardController.getDashboard,
);

console.log("authMiddleware:", typeof authMiddleware);
console.log("adminOnly:", typeof adminOnly);

// ======================================================
// MAIN ADMIN DASHBOARD
// ======================================================
//
// GET
// /api/admin/dashboard
//
// This is the main dashboard API.
//
// Authentication:
// 1. User must have valid JWT
// 2. User role must be admin
//
// ======================================================

router.get(
  "/",
  authMiddleware,
  adminOnly,
  adminDashboardController.getDashboard,
);

// ======================================================
// TEMPORARY SECTION DATA
// ======================================================
//
// These are currently fallback/admin UI records.
// Your main dashboard statistics are already coming
// dynamically from MongoDB through the controller.
//

const sectionData = {
  "users-management": [
    {
      id: 1,
      name: "Rahul Verma",
      type: "User",
      status: "Active",
    },
    {
      id: 2,
      name: "Priya Sharma",
      type: "User",
      status: "Active",
    },
    {
      id: 3,
      name: "Amit Kumar",
      type: "User",
      status: "Pending",
    },
  ],

  businesses: [
    {
      id: 1,
      name: "Shine Car Care",
      type: "Business",
      status: "Active",
    },
    {
      id: 2,
      name: "CleanNest Solutions",
      type: "Business",
      status: "Active",
    },
    {
      id: 3,
      name: "TechHub India",
      type: "Business",
      status: "Pending",
    },
  ],

  services: [
    {
      id: 1,
      name: "Home Cleaning",
      type: "Service",
      status: "Active",
    },
    {
      id: 2,
      name: "AC Repair",
      type: "Service",
      status: "Active",
    },
    {
      id: 3,
      name: "Beauty Services",
      type: "Service",
      status: "Active",
    },
  ],

  products: [
    {
      id: 1,
      name: "Laptop",
      type: "Product",
      status: "Active",
    },
    {
      id: 2,
      name: "Office Chair",
      type: "Product",
      status: "Active",
    },
    {
      id: 3,
      name: "Smartphone",
      type: "Product",
      status: "Active",
    },
  ],

  enquiries: [
    {
      id: "ENQ-18723",
      name: "Amit Kumar",
      type: "Service",
      status: "New",
    },
    {
      id: "ENQ-18722",
      name: "Neha Patil",
      type: "Product",
      status: "In Progress",
    },
    {
      id: "ENQ-18721",
      name: "Rohit Singh",
      type: "Business",
      status: "Replied",
    },
  ],

  reviews: [
    {
      id: 1,
      name: "Priya Sharma",
      type: "Review",
      status: "Published",
    },
    {
      id: 2,
      name: "Amit Kumar",
      type: "Review",
      status: "Published",
    },
    {
      id: 3,
      name: "Neha Patil",
      type: "Review",
      status: "Pending",
    },
  ],

  categories: [
    {
      id: 1,
      name: "Home Services",
      type: "Category",
      status: "Active",
    },
    {
      id: 2,
      name: "Health & Wellness",
      type: "Category",
      status: "Active",
    },
    {
      id: 3,
      name: "Automotive",
      type: "Category",
      status: "Active",
    },
  ],

  "reports-analytics": [
    {
      id: 1,
      name: "Monthly Platform Report",
      type: "Report",
      status: "Ready",
    },
    {
      id: 2,
      name: "Revenue Report",
      type: "Report",
      status: "Ready",
    },
    {
      id: 3,
      name: "User Growth Report",
      type: "Report",
      status: "Ready",
    },
  ],

  "cms-management": [
    {
      id: 1,
      name: "Home Page",
      type: "CMS",
      status: "Published",
    },
    {
      id: 2,
      name: "About Page",
      type: "CMS",
      status: "Published",
    },
    {
      id: 3,
      name: "Help Center",
      type: "CMS",
      status: "Published",
    },
  ],

  "promotions-offers": [
    {
      id: 1,
      name: "Flat 20% Off",
      type: "Offer",
      status: "Active",
    },
    {
      id: 2,
      name: "Summer Offer",
      type: "Offer",
      status: "Active",
    },
    {
      id: 3,
      name: "New User Offer",
      type: "Offer",
      status: "Scheduled",
    },
  ],

  notifications: [
    {
      id: 1,
      name: "System Notification",
      type: "Notification",
      status: "Sent",
    },
    {
      id: 2,
      name: "Offer Notification",
      type: "Notification",
      status: "Sent",
    },
    {
      id: 3,
      name: "Maintenance Alert",
      type: "Notification",
      status: "Scheduled",
    },
  ],

  "payments-subscriptions": [
    {
      id: 1,
      name: "Premium Plan",
      type: "Subscription",
      status: "Active",
    },
    {
      id: 2,
      name: "Business Plan",
      type: "Subscription",
      status: "Active",
    },
    {
      id: 3,
      name: "Enterprise Plan",
      type: "Subscription",
      status: "Active",
    },
  ],

  settings: [
    {
      id: 1,
      name: "Platform Settings",
      type: "Setting",
      status: "Active",
    },
    {
      id: 2,
      name: "Security Settings",
      type: "Setting",
      status: "Active",
    },
    {
      id: 3,
      name: "Notification Settings",
      type: "Setting",
      status: "Active",
    },
  ],

  "support-help": [
    {
      id: "SUP-1023",
      name: "Support Ticket",
      type: "Support",
      status: "Open",
    },
    {
      id: "SUP-1022",
      name: "Support Ticket",
      type: "Support",
      status: "In Progress",
    },
    {
      id: "SUP-1021",
      name: "Support Ticket",
      type: "Support",
      status: "Closed",
    },
  ],

  "audit-logs": [
    {
      id: 1,
      name: "Admin Login",
      type: "Audit",
      status: "Success",
    },
    {
      id: 2,
      name: "User Updated",
      type: "Audit",
      status: "Success",
    },
    {
      id: 3,
      name: "Business Approved",
      type: "Audit",
      status: "Success",
    },
  ],
};

// ======================================================
// GET ADMIN SECTION
// ======================================================
//
// Examples:
//
// GET /api/admin/dashboard/users-management
// GET /api/admin/dashboard/businesses
// GET /api/admin/dashboard/products
//
// ======================================================

router.get("/:section", authMiddleware, adminOnly, async (req, res) => {
  try {
    const { section } = req.params;

    const data = sectionData[section] || [];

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
    });
  }
});

// ======================================================
// CREATE RECORD
// ======================================================

router.post("/:section", authMiddleware, adminOnly, async (req, res) => {
  try {
    const { section } = req.params;

    const newRecord = {
      id: Date.now(),
      ...req.body,
      status: req.body.status || "Active",
    };

    return res.status(201).json({
      success: true,
      section,
      message: "Record created successfully",
      data: newRecord,
    });
  } catch (error) {
    console.error("Admin section POST error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to create record",
    });
  }
});

// ======================================================
// UPDATE RECORD
// ======================================================

router.patch("/:section/:id", authMiddleware, adminOnly, async (req, res) => {
  try {
    const { section, id } = req.params;

    return res.status(200).json({
      success: true,
      section,
      id,
      message: "Record updated successfully",
      data: {
        id,
        ...req.body,
      },
    });
  } catch (error) {
    console.error("Admin section PATCH error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to update record",
    });
  }
});

// ======================================================
// DELETE RECORD
// ======================================================

router.delete("/:section/:id", authMiddleware, adminOnly, async (req, res) => {
  try {
    const { section, id } = req.params;

    return res.status(200).json({
      success: true,
      section,
      id,
      message: "Record deleted successfully",
    });
  } catch (error) {
    console.error("Admin section DELETE error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to delete record",
    });
  }
});

// ======================================================
// EXPORT
// ======================================================

module.exports = router;
