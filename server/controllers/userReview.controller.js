const mongoose = require("mongoose");
const Review = require("../models/Review");

// ============================================================
// USER REVIEWS CONTROLLER
// This controller is intentionally separate from the existing
// business-review controller.
//
// Existing /api/reviews is used by the business dashboard.
// User "My Reviews" uses /api/user-reviews.
// ============================================================

const getAuthenticatedUserId = (req) => req.user?.id || req.user?._id || null;

const rejectBusinessAccount = (req, res) => {
  const role = String(req.user?.role || req.user?.userType || "").toLowerCase();

  if (role === "business" || role === "vendor") {
    res.status(403).json({
      success: false,
      message: "Business accounts cannot use user review APIs",
    });
    return true;
  }

  return false;
};

const populateReview = (query) =>
  query
    .populate("user")
    .populate(
      "business",
      "businessName name category city state logo profileImage",
    )
    .populate("product", "name productName images price")
    .populate("service", "name serviceName category");

// ============================================================
// GET MY REVIEWS
// GET /api/user-reviews
// ============================================================

exports.getMyReviews = async (req, res) => {
  try {
    const userId = getAuthenticatedUserId(req);

    if (!userId || !mongoose.Types.ObjectId.isValid(userId)) {
      return res.status(401).json({
        success: false,
        message: "User authentication required",
      });
    }

    if (rejectBusinessAccount(req, res)) return;

    const reviews = await populateReview(
      Review.find({ user: userId }).sort({ createdAt: -1 }),
    );

    const totalReviews = reviews.length;
    const published = reviews.filter((review) => review.status === true).length;
    const pending = reviews.filter((review) => review.status !== true).length;
    const helpfulVotes = reviews.reduce(
      (sum, review) => sum + Number(review.helpfulVotes || 0),
      0,
    );

    const ratingSum = reviews.reduce(
      (sum, review) => sum + Number(review.rating || 0),
      0,
    );

    const averageRating =
      totalReviews > 0 ? Number((ratingSum / totalReviews).toFixed(1)) : 0;

    const distribution = [5, 4, 3, 2, 1].reduce((result, rating) => {
      result[rating] = reviews.filter(
        (review) => Number(review.rating) === rating,
      ).length;
      return result;
    }, {});

    return res.status(200).json({
      success: true,
      data: reviews,
      stats: {
        totalReviews,
        published,
        pending,
        helpfulVotes,
        averageRating,
        distribution,
      },
    });
  } catch (error) {
    console.error("Get My Reviews Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch your reviews",
      error: error.message,
    });
  }
};

// ============================================================
// CREATE REVIEW
// POST /api/user-reviews
//
// IMPORTANT:
// user is taken from the authenticated JWT.
// The client cannot create a review for another user.
// ============================================================

exports.createMyReview = async (req, res) => {
  try {
    const userId = getAuthenticatedUserId(req);

    if (!userId || !mongoose.Types.ObjectId.isValid(userId)) {
      return res.status(401).json({
        success: false,
        message: "User authentication required",
      });
    }

    if (rejectBusinessAccount(req, res)) return;

    const { business, product, service, rating, comment, source } = req.body;

    if (!business || !mongoose.Types.ObjectId.isValid(business)) {
      return res.status(400).json({
        success: false,
        message: "Valid business is required",
      });
    }

    const numericRating = Number(rating);

    if (
      !Number.isInteger(numericRating) ||
      numericRating < 1 ||
      numericRating > 5
    ) {
      return res.status(400).json({
        success: false,
        message: "Rating must be an integer between 1 and 5",
      });
    }

    if (comment !== undefined && typeof comment !== "string") {
      return res.status(400).json({
        success: false,
        message: "Comment must be text",
      });
    }

    const review = await Review.create({
      user: userId,
      business,
      product: product || null,
      service: service || null,
      rating: numericRating,
      comment: String(comment || "").trim(),
      source: ["Website", "Google", "Facebook", "Other"].includes(source)
        ? source
        : "Website",

      // New user reviews wait for business approval.
      status: false,
      helpfulVotes: 0,
    });

    const populatedReview = await populateReview(Review.findById(review._id));

    return res.status(201).json({
      success: true,
      message: "Review submitted successfully and is awaiting approval",
      data: populatedReview,
    });
  } catch (error) {
    console.error("Create My Review Error:", error);

    if (error.name === "ValidationError") {
      return res.status(400).json({
        success: false,
        message: error.message,
      });
    }

    return res.status(500).json({
      success: false,
      message: "Unable to create review",
      error: error.message,
    });
  }
};

// ============================================================
// UPDATE MY REVIEW
// PUT /api/user-reviews/:id
//
// User can edit rating/comment, but cannot:
// - change owner
// - change business
// - approve the review
// - add a business response
// ============================================================

exports.updateMyReview = async (req, res) => {
  try {
    const userId = getAuthenticatedUserId(req);

    if (!userId || !mongoose.Types.ObjectId.isValid(userId)) {
      return res.status(401).json({
        success: false,
        message: "User authentication required",
      });
    }

    if (rejectBusinessAccount(req, res)) return;

    const reviewId = req.params.id;

    if (!mongoose.Types.ObjectId.isValid(reviewId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid review ID",
      });
    }

    const review = await Review.findOne({
      _id: reviewId,
      user: userId,
    });

    if (!review) {
      return res.status(404).json({
        success: false,
        message: "Review not found",
      });
    }

    const { rating, comment } = req.body;

    if (rating !== undefined) {
      const numericRating = Number(rating);

      if (
        !Number.isInteger(numericRating) ||
        numericRating < 1 ||
        numericRating > 5
      ) {
        return res.status(400).json({
          success: false,
          message: "Rating must be an integer between 1 and 5",
        });
      }

      review.rating = numericRating;
    }

    if (comment !== undefined) {
      if (typeof comment !== "string") {
        return res.status(400).json({
          success: false,
          message: "Comment must be text",
        });
      }

      review.comment = comment.trim();
    }

    // Editing a review sends it back for approval.
    review.status = false;

    await review.save();

    const updatedReview = await populateReview(Review.findById(review._id));

    return res.status(200).json({
      success: true,
      message: "Review updated successfully and is awaiting approval",
      data: updatedReview,
    });
  } catch (error) {
    console.error("Update My Review Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to update review",
      error: error.message,
    });
  }
};

// ============================================================
// DELETE MY REVIEW
// DELETE /api/user-reviews/:id
// ============================================================

exports.deleteMyReview = async (req, res) => {
  try {
    const userId = getAuthenticatedUserId(req);

    if (!userId || !mongoose.Types.ObjectId.isValid(userId)) {
      return res.status(401).json({
        success: false,
        message: "User authentication required",
      });
    }

    if (rejectBusinessAccount(req, res)) return;

    const reviewId = req.params.id;

    if (!mongoose.Types.ObjectId.isValid(reviewId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid review ID",
      });
    }

    const review = await Review.findOneAndDelete({
      _id: reviewId,
      user: userId,
    });

    if (!review) {
      return res.status(404).json({
        success: false,
        message: "Review not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Review deleted successfully",
    });
  } catch (error) {
    console.error("Delete My Review Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to delete review",
      error: error.message,
    });
  }
};
