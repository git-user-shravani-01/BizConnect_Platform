const mongoose = require("mongoose");

const helpCategorySchema = new mongoose.Schema(
  {
    key: { type: String, required: true, unique: true, trim: true },
    title: { type: String, required: true, trim: true },
    description: { type: String, default: "" },
    articleCount: { type: Number, default: 0 },
    icon: { type: String, default: "help-circle" },
    color: { type: String, default: "green" },
    sortOrder: { type: Number, default: 0 },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true },
);

module.exports = mongoose.model("HelpCategory", helpCategorySchema);
