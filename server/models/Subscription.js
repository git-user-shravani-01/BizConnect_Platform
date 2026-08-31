const mongoose = require("mongoose");

const subscriptionSchema = new mongoose.Schema(
  {
    business: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Business",
      default: null,
    },
    planName: { type: String, default: "Premium Plan" },
    status: { type: String, default: "Active" },
    planAmount: { type: Number, default: 2499 },
    gstRate: { type: Number, default: 18 },
    validTill: {
      type: Date,
      default: () => new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
    },
    autoRenew: { type: Boolean, default: true },
    usage: {
      profileViews: {
        used: { type: Number, default: 3456 },
        limit: { type: Number, default: 5000 },
      },
      leads: {
        used: { type: Number, default: 231 },
        limit: { type: Number, default: 500 },
      },
      featuredListings: {
        used: { type: Number, default: 2 },
        limit: { type: Number, default: 5 },
      },
      galleryPhotos: {
        used: { type: Number, default: 128 },
        limit: { type: Number, default: 200 },
      },
      promoteAds: {
        used: { type: Number, default: 1 },
        limit: { type: Number, default: 3 },
      },
    },
    benefits: {
      type: [String],
      default: [
        "Priority listing in search results",
        "Premium badge on profile",
        "Unlimited business information",
        "Gallery with up to 200 photos",
        "5 featured listings",
        "Access to leads & enquiries",
        "Insights & reports",
        "Promote business (3 active campaigns)",
        "Priority customer support",
      ],
    },
  },
  { timestamps: true },
);

module.exports = mongoose.model("Subscription", subscriptionSchema);
