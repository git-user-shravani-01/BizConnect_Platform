const mongoose = require("mongoose");

const reportSchema = new mongoose.Schema(
  {
    business: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Business",
      default: null,
    },
    reportName: { type: String, required: true, trim: true },
    type: { type: String, default: "Overview" },
    dateRange: { type: String, default: "24 May 2025 – 22 Jun 2025" },
    compareRange: { type: String, default: "24 Apr 2025 – 23 May 2025" },
    format: { type: String, enum: ["PDF", "Excel"], default: "PDF" },
  },
  { timestamps: true },
);

module.exports = mongoose.model("Report", reportSchema);
