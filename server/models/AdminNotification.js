const mongoose = require("mongoose");

const adminNotificationSchema = new mongoose.Schema(
  {
    notificationId: { type: String, unique: true, index: true },
    title: { type: String, required: true, trim: true },
    message: { type: String, required: true, trim: true },

    audience: {
      type: String,
      enum: ["Users", "Businesses", "Users & Businesses"],
      default: "Users",
    },
    audienceFilter: { type: String, default: "All Users" },

    type: {
      type: String,
      enum: ["Promotion", "Account", "Update", "Reminder", "Alert"],
      default: "Update",
    },
    status: {
      type: String,
      enum: ["Sent", "Scheduled", "Draft", "Failed"],
      default: "Draft",
    },

    sentAt: { type: Date, default: null },
    scheduledAt: { type: Date, default: null },

    sentTo: { type: Number, default: 0 },
    delivered: { type: Number, default: 0 },
    opened: { type: Number, default: 0 },
    clicked: { type: Number, default: 0 },
    failed: { type: Number, default: 0 },

    createdBy: { type: String, default: "Admin" },
    createdOn: { type: Date, default: Date.now },

    metadata: { type: mongoose.Schema.Types.Mixed, default: {} },
  },
  { timestamps: true },
);

adminNotificationSchema.index({ status: 1, createdAt: -1 });
adminNotificationSchema.index({ audience: 1, type: 1 });

module.exports =
  mongoose.models.AdminNotification ||
  mongoose.model("AdminNotification", adminNotificationSchema);
