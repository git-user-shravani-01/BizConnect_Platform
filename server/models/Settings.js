const mongoose = require("mongoose");

const settingSchema = new mongoose.Schema(
  {
    business: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Business",
      default: null,
      unique: true,
      sparse: true,
    },
    businessName: { type: String, default: "" },
    ownerName: { type: String, default: "" },
    businessEmail: { type: String, default: "" },
    businessPhone: { type: String, default: "" },
    businessWebsite: { type: String, default: "" },
    businessCategory: { type: String, default: "Electronics Store" },
    preferredLanguage: { type: String, default: "English" },
    timeZone: { type: String, default: "(GMT+05:30) Asia/Kolkata" },
    dateFormat: { type: String, default: "22 Jun 2025" },
    timeFormat: { type: String, default: "12 Hour (01:30 PM)" },
    profileVisibility: { type: String, default: "Public" },
    showPhone: { type: String, default: "Show to all" },
    showEmail: { type: String, default: "Show to all" },
    showAddress: { type: String, default: "Show to all" },
    showHours: { type: String, default: "Show to all" },
    showWebsite: { type: String, default: "Show to all" },
    leadContact: { type: String, default: "WhatsApp" },
    hours: { type: mongoose.Schema.Types.Mixed, default: {} },
    preferences: { type: mongoose.Schema.Types.Mixed, default: {} },
  },
  { timestamps: true },
);

module.exports = mongoose.model("Settings", settingSchema);
