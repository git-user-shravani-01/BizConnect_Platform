const mongoose = require("mongoose");

const helpFeedbackSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null },
    helpful: { type: Boolean, required: true },
    page: { type: String, default: "help-center" },
    articleId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "HelpArticle",
      default: null,
    },
  },
  { timestamps: true },
);

module.exports = mongoose.model("HelpFeedback", helpFeedbackSchema);
