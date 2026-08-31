const express = require("express");
const router = express.Router();

const authMiddleware = require("../middleware/authMiddleware");
const adminOnly = require("../middleware/adminOnly");

const {
  getReviews,
  getReviewById,
  moderateReview,
  updateReview,
  deleteReview,
  bulkModerateReviews,
  bulkDeleteReviews,
} = require("../controllers/adminReview.controller");

router.get("/", authMiddleware, adminOnly, getReviews);
router.get("/:id", authMiddleware, adminOnly, getReviewById);
router.patch(
  "/bulk-moderation",
  authMiddleware,
  adminOnly,
  bulkModerateReviews,
);
router.post("/bulk-delete", authMiddleware, adminOnly, bulkDeleteReviews);
router.patch("/:id/moderation", authMiddleware, adminOnly, moderateReview);
router.patch("/:id", authMiddleware, adminOnly, updateReview);
router.delete("/:id", authMiddleware, adminOnly, deleteReview);

module.exports = router;
