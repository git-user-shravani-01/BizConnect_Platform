const mongoose = require("mongoose");

const UserSettingsSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      unique: true,
      index: true,
    },
    notifications: {
      messages: { type: Boolean, default: true },
      enquiries: { type: Boolean, default: true },
      offers: { type: Boolean, default: true },
      reviews: { type: Boolean, default: true },
      events: { type: Boolean, default: false },
    },
    preferences: {
      language: { type: String, default: "English (India)" },
      theme: { type: String, enum: ["light", "dark"], default: "light" },
      currency: { type: String, default: "INR (₹) - Indian Rupee" },
      distanceUnit: { type: String, default: "Kilometers (km)" },
    },
    security: { twoFactorEnabled: { type: Boolean, default: false } },
    connectedAccounts: {
      google: { type: Boolean, default: false },
      facebook: { type: Boolean, default: false },
      apple: { type: Boolean, default: false },
      whatsapp: { type: Boolean, default: false },
    },
  },
  { timestamps: true },
);

module.exports =
  mongoose.models.UserSettings ||
  mongoose.model("UserSettings", UserSettingsSchema);
