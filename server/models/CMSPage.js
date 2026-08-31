const mongoose = require("mongoose");

const cmsPageSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    slug: { type: String, required: true, trim: true, unique: true },
    category: { type: String, default: "Company", trim: true },
    status: {
      type: String,
      enum: ["Published", "Draft", "Hidden"],
      default: "Draft",
    },
    visibility: { type: String, default: "Visible on website" },
    description: { type: String, default: "" },
    content: { type: String, default: "" },
    createdBy: { type: String, default: "Admin" },
    updatedBy: { type: String, default: "Admin" },
  },
  { timestamps: true },
);

module.exports =
  mongoose.models.CMSPage || mongoose.model("CMSPage", cmsPageSchema);
