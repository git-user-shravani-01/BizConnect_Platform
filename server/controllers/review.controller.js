const mongoose = require("mongoose");
const Review = require("../models/Review");

// ==========================================
// CREATE REVIEW
// ==========================================

exports.createReview = async (req, res) => {
  try {
    const { user, business, product, service, rating, comment, source } =
      req.body;

    if (!user || !business || !rating) {
      return res.status(400).json({
        success: false,
        message: "User, business and rating are required",
      });
    }

    const review = await Review.create({
      user,
      business,
      product: product || null,
      service: service || null,
      rating,
      comment: comment || "",
      source: source || "Website",
    });

    const populatedReview = await Review.findById(review._id)
      .populate("user")
      .populate("business")
      .populate("product")
      .populate("service");

    return res.status(201).json({
      success: true,
      message: "Review Added Successfully",
      data: populatedReview,
    });
  } catch (error) {
    console.error("Create Review Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to create review",
      error: error.message,
    });
  }
};

// ==========================================
// GET BUSINESS REVIEWS
// ==========================================

exports.getReviews = async (req, res) => {
  try {
    const businessId = req.user?.id;

    if (!businessId) {
      return res.status(401).json({
        success: false,
        message: "Business authentication required",
      });
    }

    const reviews = await Review.find({
      business: businessId,
    })
      .populate("user")
      .populate("business", "businessName")
      .populate("product")
      .populate("service")
      .sort({ createdAt: -1 });

    const totalReviews = reviews.length;

    const averageRating =
      totalReviews > 0
        ? reviews.reduce((sum, review) => sum + review.rating, 0) / totalReviews
        : 0;

    const positiveReviews = reviews.filter(
      (review) => review.rating >= 4,
    ).length;

    const pendingReviews = reviews.filter((review) => !review.status).length;

    return res.status(200).json({
      success: true,
      data: reviews,
      stats: {
        totalReviews,
        averageRating: Number(averageRating.toFixed(1)),
        positiveReviews,
        positivePercentage:
          totalReviews > 0
            ? Math.round((positiveReviews / totalReviews) * 100)
            : 0,
        pendingReviews,
      },
    });
  } catch (error) {
    console.error("Get Reviews Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch reviews",
      error: error.message,
    });
  }
};

// ==========================================
// UPDATE REVIEW / RESPOND
// ==========================================

exports.updateReview = async (req, res) => {
  try {
    const businessId = req.user?.id;

    if (!businessId) {
      return res.status(401).json({
        success: false,
        message: "Business authentication required",
      });
    }

    const review = await Review.findOne({
      _id: req.params.id,
      business: businessId,
    });

    if (!review) {
      return res.status(404).json({
        success: false,
        message: "Review not found",
      });
    }

    const { response, status } = req.body;

    if (response !== undefined) {
      review.response = response;
    }

    if (status !== undefined) {
      review.status = Boolean(status);
    }

    await review.save();

    const updatedReview = await Review.findById(review._id)
      .populate("user")
      .populate("business", "businessName")
      .populate("product")
      .populate("service");

    return res.status(200).json({
      success: true,
      message: "Review updated successfully",
      data: updatedReview,
    });
  } catch (error) {
    console.error("Update Review Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to update review",
      error: error.message,
    });
  }
};

// ==========================================
// DELETE ONE REVIEW
// ==========================================

exports.deleteReview = async (req, res) => {
  try {
    const businessId = req.user?.id;

    if (!businessId) {
      return res.status(401).json({
        success: false,
        message: "Business authentication required",
      });
    }

    const review = await Review.findOneAndDelete({
      _id: req.params.id,
      business: businessId,
    });

    if (!review) {
      return res.status(404).json({
        success: false,
        message: "Review Not Found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Review Deleted Successfully",
    });
  } catch (error) {
    console.error("Delete Review Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to delete review",
      error: error.message,
    });
  }
};

// ==========================================
// DELETE MULTIPLE REVIEWS
// ==========================================

exports.deleteMultipleReviews = async (req, res) => {
  try {
    const businessId = req.user?.id;
    const { ids } = req.body;

    if (!businessId) {
      return res.status(401).json({
        success: false,
        message: "Business authentication required",
      });
    }

    if (!Array.isArray(ids) || ids.length === 0) {
      return res.status(400).json({
        success: false,
        message: "Review IDs are required",
      });
    }

    const validIds = ids.filter((id) => mongoose.Types.ObjectId.isValid(id));

    if (!validIds.length) {
      return res.status(400).json({
        success: false,
        message: "No valid review IDs provided",
      });
    }

    const result = await Review.deleteMany({
      _id: { $in: validIds },
      business: businessId,
    });

    return res.status(200).json({
      success: true,
      message: `${result.deletedCount} review(s) deleted successfully`,
      deletedCount: result.deletedCount,
    });
  } catch (error) {
    console.error("Delete Multiple Reviews Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to delete reviews",
      error: error.message,
    });
  }
};
