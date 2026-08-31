const express = require("express");
const authMiddleware = require("../middleware/authMiddleware");
const adminOnly = require("../middleware/adminOnly");
const controller = require("../controllers/adminPaymentSubscription.controller");

const router = express.Router();

router.get("/", authMiddleware, adminOnly, controller.getPaymentsDashboard);
router.get("/export", authMiddleware, adminOnly, controller.exportPayments);
router.post(
  "/subscriptions",
  authMiddleware,
  adminOnly,
  controller.createSubscription,
);

module.exports = router;
