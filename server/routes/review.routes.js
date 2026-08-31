const express = require("express");

const router = express.Router();

const {
  createReview,
  getReviews,
  updateReview,
  deleteReview,
  deleteMultipleReviews,
} = require("../controllers/review.controller");

const authMiddleware = require("../middleware/auth.middleware");

// ==========================================
// REVIEWS
// ==========================================

router.get("/", authMiddleware, getReviews);

router.post("/", createReview);

router.put("/:id", authMiddleware, updateReview);

router.delete("/:id", authMiddleware, deleteReview);

router.delete("/", authMiddleware, deleteMultipleReviews);

module.exports = router;
