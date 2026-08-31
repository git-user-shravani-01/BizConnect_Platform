const mongoose = require("mongoose");

const helpArticleSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    description: { type: String, default: "" },
    content: { type: String, default: "" },
    category: { type: String, required: true, index: true },
    readTime: { type: Number, default: 2 },
    tags: [{ type: String, trim: true }],
    isPopular: { type: Boolean, default: true },
    isPublished: { type: Boolean, default: true },
    sortOrder: { type: Number, default: 0 },
  },
  { timestamps: true },
);

helpArticleSchema.index({
  title: "text",
  description: "text",
  content: "text",
  tags: "text",
});

module.exports = mongoose.model("HelpArticle", helpArticleSchema);
