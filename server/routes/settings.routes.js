const express = require("express");
const router = express.Router();

const settingsController = require("../controllers/settings.controller");
const authMiddleware = require("../middleware/auth.middleware");

router.get("/", authMiddleware, settingsController.getSettings);
router.patch("/profile", authMiddleware, settingsController.updateProfile);
router.patch("/password", authMiddleware, settingsController.updatePassword);
router.patch(
  "/notifications",
  authMiddleware,
  settingsController.updateNotifications,
);
router.patch(
  "/preferences",
  authMiddleware,
  settingsController.updatePreferences,
);
router.patch("/security", authMiddleware, settingsController.updateSecurity);
router.patch(
  "/connected-accounts",
  authMiddleware,
  settingsController.updateConnectedAccount,
);
router.delete("/account", authMiddleware, settingsController.deleteAccount);

module.exports = router;
