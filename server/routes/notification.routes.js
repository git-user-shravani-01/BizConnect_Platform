const express = require("express");

const router = express.Router();

const {
  getNotifications,
  markAsRead,
  markAllAsRead,
  clearAll,
} = require("../controllers/notification.controller");

const authMiddleware = require("../middleware/auth.middleware");

const Notification = require("../models/Notification");

// =====================================================
// TEMPORARY TEST ROUTE
// Remove this route after Postman testing is completed.
// =====================================================

router.post("/test", authMiddleware, async (req, res) => {
  try {
    const userId = req.user?.id || req.user?._id;

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "User authentication required",
      });
    }

    const notifications = await Notification.insertMany([
      {
        user: userId,
        type: "message",
        title: "New message received",
        message: "You have received a new message from Royal Car Spa Pune.",
        actionLabel: "View Message",
        isRead: false,
      },
      {
        user: userId,
        type: "offer",
        title: "Special offer for you!",
        message: "Royal Car Spa Pune has added a special offer for you.",
        actionLabel: "View Offer",
        isRead: false,
      },
      {
        user: userId,
        type: "update",
        title: "Business update",
        message: "A business you follow has posted a new update.",
        actionLabel: "View Update",
        isRead: false,
      },
      {
        user: userId,
        type: "enquiry",
        title: "Your enquiry was updated",
        message: "Your enquiry has received a new response.",
        actionLabel: "View Enquiry",
        isRead: false,
      },
      {
        user: userId,
        type: "review",
        title: "Your review is published",
        message: "Your review has been successfully published.",
        actionLabel: "View Review",
        isRead: false,
      },
      {
        user: userId,
        type: "favorite",
        title: "New favourite update",
        message: "There is a new update from one of your favourite businesses.",
        actionLabel: "View",
        isRead: false,
      },
      {
        user: userId,
        type: "system",
        title: "Welcome to BizConnect",
        message: "Your BizConnect account is ready to use.",
        actionLabel: "Explore",
        isRead: false,
      },
    ]);

    return res.status(201).json({
      success: true,
      message: "Test notifications created successfully",
      count: notifications.length,
      data: notifications,
    });
  } catch (error) {
    console.error("Create Test Notifications Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to create test notifications",
      error: error.message,
    });
  }
});

// =====================================================
// GET MY NOTIFICATIONS
// =====================================================

router.get("/", authMiddleware, getNotifications);

// =====================================================
// MARK ONE NOTIFICATION AS READ
// =====================================================

router.patch("/:id/read", authMiddleware, markAsRead);

// =====================================================
// MARK ALL NOTIFICATIONS AS READ
// IMPORTANT: keep this BEFORE /:id/read
// =====================================================

router.patch("/read-all", authMiddleware, markAllAsRead);

// =====================================================
// CLEAR ALL NOTIFICATIONS
// =====================================================

router.delete("/clear-all", authMiddleware, clearAll);

module.exports = router;
