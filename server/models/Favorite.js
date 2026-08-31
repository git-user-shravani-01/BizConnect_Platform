const mongoose = require("mongoose");

const favoriteSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    item: {
      type: mongoose.Schema.Types.ObjectId,
      required: true,
      refPath: "itemModel",
    },

    itemModel: {
      type: String,
      required: true,
      enum: ["Business", "Service", "Product"],
    },
  },
  {
    timestamps: true,
  },
);

// Same user cannot favorite the same item twice.
favoriteSchema.index({ user: 1, item: 1, itemModel: 1 }, { unique: true });

module.exports = mongoose.model("Favorite", favoriteSchema);
