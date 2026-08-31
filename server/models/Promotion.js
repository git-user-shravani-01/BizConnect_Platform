const mongoose = require("mongoose");

const promotionSchema = new mongoose.Schema(
  {
    business: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Business",
      required: true,
    },
    campaignName: {
      type: String,
      required: true,
      trim: true,
    },
    objective: {
      type: String,
      required: true,
      trim: true,
    },
    placements: {
      type: Array,
      default: [],
    },
    targetAudience: {
      type: Object,
      default: {},
    },
    duration: {
      type: Number,
      required: true,
    },
    customStart: String,
    customEnd: String,
    banner: {
      type: Object,
      default: null,
    },
    budget: {
      type: Number,
      default: 0,
    },
    gst: {
      type: Number,
      default: 0,
    },
    grandTotal: {
      type: Number,
      default: 0,
    },
    status: {
      type: String,
      enum: ["Draft", "Pending Payment", "Active", "Completed", "Cancelled"],
      default: "Draft",
    },
  },
  { timestamps: true },
);

module.exports = mongoose.model("Promotion", promotionSchema);
