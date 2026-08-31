const express = require("express");
const router = express.Router();

const {
  getMyReviews,
  createMyReview,
  updateMyReview,
  deleteMyReview,
} = require("../controllers/userReview.controller");

const authMiddleware = require("../middleware/auth.middleware");

// ============================================================
// USER / MY REVIEWS
// ============================================================

// Get only the authenticated user's reviews.
router.get("/", authMiddleware, getMyReviews);

// Create review as the authenticated user.
// user ID is NOT accepted from the request body.
router.post("/", authMiddleware, createMyReview);

// Edit only a review owned by the authenticated user.
router.put("/:id", authMiddleware, updateMyReview);

// Delete only a review owned by the authenticated user.
router.delete("/:id", authMiddleware, deleteMyReview);

module.exports = router;
