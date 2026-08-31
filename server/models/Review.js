const mongoose = require("mongoose");

const reviewSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },

    business: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Business",
      required: true,
      index: true,
    },

    product: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Product",
      default: null,
    },

    service: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Service",
      default: null,
    },

    rating: {
      type: Number,
      required: true,
      min: 1,
      max: 5,
    },

    comment: {
      type: String,
      trim: true,
      default: "",
      maxlength: 2000,
    },

    source: {
      type: String,
      enum: ["Website", "Google", "Facebook", "Other"],
      default: "Website",
    },

    response: {
      type: String,
      trim: true,
      default: "",
    },

    // Legacy field: false = not published, true = published.
    status: {
      type: Boolean,
      default: false,
      index: true,
    },

    // Admin moderation state. Existing records without this field are
    // normalized by the admin controller from the legacy status field.
    moderationStatus: {
      type: String,
      enum: ["Approved", "Pending", "Rejected", "Reported", "Hidden"],
      default: "Pending",
      index: true,
    },

    reportReason: {
      type: String,
      trim: true,
      default: "",
    },

    helpfulVotes: {
      type: Number,
      default: 0,
      min: 0,
    },
  },
  { timestamps: true },
);

reviewSchema.index({ user: 1, createdAt: -1 });
reviewSchema.index({ business: 1, status: 1, createdAt: -1 });
reviewSchema.index({ moderationStatus: 1, createdAt: -1 });

module.exports = mongoose.model("Review", reviewSchema);
