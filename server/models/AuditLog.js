const mongoose = require("mongoose");

const auditLogSchema = new mongoose.Schema(
  {
    action: {
      type: String,
      required: true,
      index: true,
    },

    description: {
      type: String,
      required: true,
      trim: true,
    },

    category: {
      type: String,
      default: "General",
      index: true,
    },

    performedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
      index: true,
    },

    performedByName: {
      type: String,
      default: "Unknown",
    },

    performedByRole: {
      type: String,
      default: "user",
      index: true,
    },

    section: {
      type: String,
      default: "",
    },

    changes: {
      type: mongoose.Schema.Types.Mixed,
      default: {},
    },

    ipAddress: {
      type: String,
      default: "",
    },

    userAgent: {
      type: String,
      default: "",
    },

    metadata: {
      type: mongoose.Schema.Types.Mixed,
      default: {},
    },
  },
  {
    timestamps: true,
  },
);

auditLogSchema.virtual("id").get(function () {
  return this._id.toString();
});

auditLogSchema.virtual("timestamp").get(function () {
  return this.createdAt;
});

auditLogSchema.virtual("user").get(function () {
  return this.performedByName;
});

auditLogSchema.set("toJSON", {
  virtuals: true,
});

auditLogSchema.set("toObject", {
  virtuals: true,
});

auditLogSchema.index({
  createdAt: -1,
});

auditLogSchema.index({
  action: 1,
  createdAt: -1,
});

auditLogSchema.index({
  performedByRole: 1,
  createdAt: -1,
});

module.exports =
  mongoose.models.AuditLog || mongoose.model("AuditLog", auditLogSchema);
