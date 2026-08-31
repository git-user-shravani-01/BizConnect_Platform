const express = require("express");

const authMiddleware = require("../middleware/authMiddleware");
const adminOnly = require("../middleware/adminOnly");

const {
  getAdminNotifications,
  getAdminNotification,
  createAdminNotification,
  updateAdminNotificationStatus,
  duplicateAdminNotification,
  deleteAdminNotification,
} = require("../controllers/adminNotification.controller");

const router = express.Router();

router.get("/", authMiddleware, adminOnly, getAdminNotifications);
router.get("/:id", authMiddleware, adminOnly, getAdminNotification);
router.post("/", authMiddleware, adminOnly, createAdminNotification);
router.patch(
  "/:id/status",
  authMiddleware,
  adminOnly,
  updateAdminNotificationStatus,
);
router.post(
  "/:id/duplicate",
  authMiddleware,
  adminOnly,
  duplicateAdminNotification,
);
router.delete("/:id", authMiddleware, adminOnly, deleteAdminNotification);

module.exports = router;
